import { MongoClient, type Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

/**
 * Returns a cached MongoDB database handle suitable for Next.js serverless
 * functions on Vercel (reuses the connection across warm invocations).
 */
export async function getDb(): Promise<Db> {
  const uri = (process.env.MONGODB_URI ?? "").trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
    });
    global._mongoClientPromise = client.connect();
  }

  const client = await global._mongoClientPromise;
  const dbName = (process.env.MONGODB_DB ?? "devama").trim() || "devama";
  return client.db(dbName);
}
