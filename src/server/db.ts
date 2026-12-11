import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import path from "node:path";
import { mkdirSync } from "node:fs";

export type Row = Record<string, unknown>;
export interface Sql { query<T extends Row = Row>(sql: string, values?: unknown[]): Promise<{ rows: T[] }> }
export interface Database extends Sql { transaction<T>(work: (sql: Sql) => Promise<T>): Promise<T>; close(): Promise<void> }

export function createLocalDatabase(directory?: string): Database {
  if (directory) mkdirSync(directory, { recursive: true });
  const engine = new PGlite(directory);
  // Serialize all operations, including reads, around transactions on the single local connection.
  let queue: Promise<unknown> = Promise.resolve();
  const locked = <T>(work: () => Promise<T>) => {
    const result = queue.then(work);
    queue = result.catch(() => undefined);
    return result;
  };
  return {
    query: <T extends Row>(sql: string, values?: unknown[]) => locked(() => engine.query<T>(sql, values)),
    transaction: <T>(work: (sql: Sql) => Promise<T>) => locked(() => engine.transaction(tx => work({ query: <R extends Row>(sql: string, values?: unknown[]) => tx.query<R>(sql, values) }))),
    close: () => locked(() => engine.close()),
  };
}
export function createPostgresDatabase(url: string): Database {
  const needsNeonSsl = /\.neon\.tech(?:[:/]|$)/i.test(url) && !/[?&]sslmode=/i.test(url);
  const pool = new pg.Pool({
    connectionString: url,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ...(needsNeonSsl ? { ssl: { rejectUnauthorized: true } } : {}),
  });
  return {
    query: (sql, values) => pool.query(sql, values),
    async transaction(work) {
      const client = await pool.connect();
      try { await client.query("BEGIN"); const result = await work(client); await client.query("COMMIT"); return result; }
      catch (error) { await client.query("ROLLBACK"); throw error; }
      finally { client.release(); }
    },
    close: () => pool.end(),
  };
}
const shared = globalThis as typeof globalThis & { demchDatabase?: Database; demchDatabaseReady?: Promise<void> };
export function getDatabase(): Database {
  if (!shared.demchDatabase) {
    const connectionUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (connectionUrl) shared.demchDatabase = createPostgresDatabase(connectionUrl);
    else {
      if (process.env.NODE_ENV === "production") throw new Error("Production requires DATABASE_URL; local storage is development only.");
      shared.demchDatabase = createLocalDatabase(path.resolve(/* turbopackIgnore: true */ process.env.LOCAL_DATABASE_PATH || ".data/commerce"));
    }
  }
  return shared.demchDatabase;
}
