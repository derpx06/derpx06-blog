type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Per-key fixed window. In-memory, so it is per instance — enough to blunt
 * credential stuffing against a single-box deploy.
 *
 * ponytail: in-memory counter. Move to Redis if this ever runs multi-instance.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  bucket.count += 1;
  if (buckets.size > 5000) {
    for (const [entryKey, entry] of buckets) if (entry.resetAt <= now) buckets.delete(entryKey);
  }
  return bucket.count <= limit;
}

export function clientKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0].trim() || "local";
  return `${scope}:${ip}`;
}

let rateIndexReady: Promise<void> | null = null;

/**
 * Same limit, but counted in MongoDB so every serverless instance shares it.
 * For the sign-in and password routes, where per-instance counting would let an
 * attacker simply spread attempts across instances. Falls back to the in-memory
 * counter if Mongo is unreachable, so an outage never locks everyone out.
 */
export async function sharedRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  try {
    const { connectToDatabase } = await import("@/lib/mongodb");
    const { db } = await connectToDatabase();
    const collection = db.collection<{ _id: string; count: number; expireAt: Date }>("rate_limits");
    rateIndexReady ||= collection.createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 }).then(() => {});
    await rateIndexReady;

    const doc = await collection.findOneAndUpdate(
      { _id: key },
      [
        {
          $set: {
            // A missing or past expireAt starts a fresh window; both fields read the pre-update document.
            count: { $cond: [{ $lte: ["$expireAt", "$$NOW"] }, 1, { $add: [{ $ifNull: ["$count", 0] }, 1] }] },
            expireAt: { $cond: [{ $lte: ["$expireAt", "$$NOW"] }, { $add: ["$$NOW", windowMs] }, "$expireAt"] },
          },
        },
      ],
      { upsert: true, returnDocument: "after" },
    );
    return (doc?.count ?? 1) <= limit;
  } catch {
    rateIndexReady = null;
    return rateLimit(key, limit, windowMs);
  }
}
