import crypto from "node:crypto";
import type { Db } from "mongodb";

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
type Attempt = { _id: string; count: number; expiresAt: Date };

// Counts per visitor and username, so a stranger cannot lock the owner out.
export function loginLimiter(db: Db, request: Request, username: string) {
  const attempts = db.collection<Attempt>("login_attempts");
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const _id = crypto.createHash("sha256").update(`${address}|${username.toLowerCase()}`).digest("hex");
  return {
    blocked: async () => {
      const entry = await attempts.findOne({ _id });
      return !!entry && entry.expiresAt > new Date() && entry.count >= MAX_FAILURES;
    },
    fail: async () => {
      await attempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
      await attempts.deleteOne({ _id, expiresAt: { $lte: new Date() } });
      await attempts.updateOne({ _id }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + WINDOW_MS) } }, { upsert: true });
    },
    clear: async () => { await attempts.deleteOne({ _id }); },
  };
}
