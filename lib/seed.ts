import clientPromise from './mongodb';
import { pages } from '../data/site';
import { createPasswordHash } from './auth';

export async function seedDatabase() {
  const client = await clientPromise;
  const db = client.db('literature-edit');
  const collection = db.collection('pages');
  // Existing content is never replaced. Upserts plus a unique index make retries safe.
  await collection.createIndex({ slug: 1 }, { unique: true });
  await collection.bulkWrite(pages.map(page => ({ updateOne: {
    filter: { slug: page.slug }, update: { $setOnInsert: { ...page } }, upsert: true,
  } })));
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (username && password) {
    if (password.length < 12) throw new Error('ADMIN_PASSWORD must contain at least 12 characters');
    const admins = db.collection('admins');
    await admins.createIndex({ username: 1 }, { unique: true });
    await admins.updateOne({ username }, { $setOnInsert: { username, password: createPasswordHash(password), createdAt: new Date() } }, { upsert: true });
  }
}
