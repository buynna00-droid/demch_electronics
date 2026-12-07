import type { Database } from "../db.ts";
export async function applyShoppingFlowMigration(db: Database) {
  await db.transaction(async sql => {
    await sql.query(`SELECT pg_advisory_xact_lock(402701)`);
    if ((await sql.query(`SELECT version FROM schema_migrations WHERE version=6`)).rows.length) return;
    await sql.query(`ALTER TABLE accounts ADD COLUMN name text, ADD COLUMN phone text`);
    await sql.query(`ALTER TABLE carts ADD COLUMN preferences jsonb NOT NULL DEFAULT '{"region":"ulaanbaatar","installation":false}'::jsonb CHECK(jsonb_typeof(preferences)='object')`);
    await sql.query(`ALTER TABLE orders ADD COLUMN delivery_preferred_date date, ADD COLUMN delivery_preferred_time text NOT NULL DEFAULT ''`);
    await sql.query(`CREATE TABLE order_documents (order_id uuid REFERENCES orders(id), kind text NOT NULL CHECK(kind IN ('order_email','ebarimt')), recipient_email text NOT NULL, status text NOT NULL DEFAULT 'awaiting_configuration' CHECK(status IN ('awaiting_configuration','pending','sent','failed')), provider_reference text, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(order_id,kind))`);
    await sql.query(`INSERT INTO schema_migrations(version) VALUES(6)`);
  });
}
