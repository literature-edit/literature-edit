import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

const uri = process.env.MONGODB_URI;
// Fail quickly so public pages can use their fallback content during an outage.
const options = { serverSelectionTimeoutMS: 5000 };

// Kept on globalThis so development hot reloads reuse one connection pool.
const store = globalThis as typeof globalThis & { _mongoClientPromise?: Promise<MongoClient> };

// Connects on first use, rather than on import, so one failed attempt is not permanent.
export default function getClient(): Promise<MongoClient> {
  if (!store._mongoClientPromise) {
    const client = new MongoClient(uri, options);
    const attempt = client.connect().catch((error) => {
      // A failed client cannot be reused. Forget it so the next request reconnects.
      if (store._mongoClientPromise === attempt) store._mongoClientPromise = undefined;
      void client.close().catch(() => {});
      throw error;
    });
    store._mongoClientPromise = attempt;
  }
  return store._mongoClientPromise;
}
