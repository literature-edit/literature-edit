// A fresh local MongoDB prevents tests from modifying the configured database.
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createHash } from 'node:crypto';
import { createServer } from 'node:net';
import { MongoClient } from 'mongodb';
import { pages } from '../data/site.ts';

const directory = await mkdtemp(join(tmpdir(), 'literature-edit-test-'));
const env = { ...process.env, MONGODB_URI: 'mongodb://127.0.0.1:27119', JWT_SECRET: 'isolated-test-secret', NEXT_TELEMETRY_DISABLED: '1' };
const children = [];
const launch = (command, args, options = {}) => {
  const child = spawn(command, args, { env, stdio: 'inherit', ...options });
  children.push(child);
  return child;
};
const run = async (args) => {
  const child = launch(process.execPath, args);
  const [code] = await once(child, 'exit');
  if (code !== 0) throw new Error(`${args.join(' ')} failed (${code})`);
};
let client;
try {
  for (const port of [27119, 3100]) {
    const probe = createServer();
    probe.listen(port, '127.0.0.1');
    await once(probe, 'listening');
    await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
  }
  launch('mongod', ['--dbpath', directory, '--port', '27119', '--bind_ip', '127.0.0.1', '--quiet', '--logpath', join(directory, 'mongo.log')]);
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      client = await new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 500 }).connect();
      break;
    } catch {
      if (attempt === 39) throw new Error('Temporary MongoDB did not start');
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }
  const options = await client.db('admin').command({ getCmdLineOpts: 1 });
  if (options.parsed?.storage?.dbPath !== directory) throw new Error('Refusing to write to a database outside the temporary test directory');
  const db = client.db('literature-edit');
  await db.collection('pages').insertMany(structuredClone(pages));
  await db.collection('admins').insertOne({ username: 'qa-admin', password: createHash('sha256').update('qa-password-only').digest('hex') });
  await run(['node_modules/next/dist/bin/next', 'build']);
  const server = launch(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', '3100', '-H', '127.0.0.1']);
  for (let attempt = 0; attempt < 60; attempt++) {
    try { if ((await fetch('http://127.0.0.1:3100/admin/login')).ok) break; } catch {}
    if (server.exitCode !== null || attempt === 59) throw new Error('Test server did not start');
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  await run(['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client?.close();
  for (const child of children.reverse()) {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
      await once(child, 'exit');
    }
  }
  await rm(directory, { recursive: true, force: true });
}
