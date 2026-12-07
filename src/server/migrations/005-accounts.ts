import type { Database } from "../db.ts";

export async function applyAccountsMigration(db: Database) {
  await db.transaction(async sql => {
    await sql.query(`SELECT pg_advisory_xact_lock(402701)`);
    if ((await sql.query(`SELECT version FROM schema_migrations WHERE version=5`)).rows.length) return;
    await sql.query(`CREATE TABLE accounts (id uuid PRIMARY KEY, email text UNIQUE NOT NULL CHECK(email=lower(email)), password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`);
    await sql.query(`CREATE TABLE account_sessions (token_hash text PRIMARY KEY, account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`);
    await sql.query(`CREATE INDEX account_sessions_expiry_idx ON account_sessions(expires_at)`);
    await sql.query(`ALTER TABLE orders ADD COLUMN account_id uuid REFERENCES accounts(id)`);
    await sql.query(`CREATE INDEX orders_account_created_idx ON orders(account_id,created_at DESC)`);
    await sql.query(`INSERT INTO schema_migrations(version) VALUES(5)`);
  });
}
