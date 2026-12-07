import { categories, products } from "../domain/catalog.ts";
import type { Database } from "./db.ts";
import { applyIntegrationMigration } from "./migrations/002-integration.ts";
import { applyAquaAssetsMigration } from "./migrations/003-aqua-assets.ts";
import { applyAquaOfferMigration } from "./migrations/004-aqua-offer.ts";

import { applyAccountsMigration } from "./migrations/005-accounts.ts";
import { applyShoppingFlowMigration } from "./migrations/006-shopping-flow.ts";

// Numbered migration 1. Add future migrations; never overwrite approved source data on startup.
export async function initializeDatabase(db: Database, targetVersion = 6) {
  await db.transaction(async sql => {
    await sql.query(`CREATE TABLE IF NOT EXISTS schema_migrations (version integer PRIMARY KEY)`);
    await sql.query(`SELECT pg_advisory_xact_lock(402701)`);
    const existing = await sql.query(`SELECT version FROM schema_migrations WHERE version=1`);
    if (existing.rows.length) return;
    const statements = [
      `CREATE TABLE categories (id text PRIMARY KEY CHECK (id IN ('water','air','filters','other')), slug text UNIQUE NOT NULL, name text NOT NULL, description text NOT NULL)`,
      `CREATE TABLE products (
        id text PRIMARY KEY, slug text UNIQUE NOT NULL, category_id text NOT NULL REFERENCES categories(id), content jsonb NOT NULL,
        price_mnt integer CHECK (price_mnt >= 0), sale_mnt integer CHECK (sale_mnt >= 0), price_approved boolean NOT NULL DEFAULT false,
        sale_approved boolean NOT NULL DEFAULT false, sale_start timestamptz, sale_end timestamptz,
        stock integer CHECK (stock >= 0), stock_approved boolean NOT NULL DEFAULT false,
        inventory_authority text NOT NULL DEFAULT 'unconfirmed' CHECK (inventory_authority IN ('unconfirmed','local')),
        installation_eligible boolean, installation_required boolean NOT NULL DEFAULT false,
        source_reference text, approved_at timestamptz,
        CHECK (sale_mnt IS NULL OR (price_mnt IS NOT NULL AND sale_mnt < price_mnt)),
        CHECK (NOT sale_approved OR (sale_mnt IS NOT NULL AND sale_start IS NOT NULL AND sale_end > sale_start)),
        CHECK (NOT installation_required OR installation_eligible IS TRUE),
        CHECK (NOT price_approved OR (price_mnt IS NOT NULL AND source_reference IS NOT NULL AND approved_at IS NOT NULL)),
        CHECK (NOT stock_approved OR (stock IS NOT NULL AND inventory_authority='local' AND source_reference IS NOT NULL AND approved_at IS NOT NULL))
      )`,
      `CREATE TABLE carts (session_hash text PRIMARY KEY, revision integer NOT NULL DEFAULT 0, expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`,
      `CREATE TABLE cart_items (session_hash text REFERENCES carts(session_hash) ON DELETE CASCADE, product_id text REFERENCES products(id), quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 99), PRIMARY KEY(session_hash,product_id))`,
      `CREATE TABLE orders (
        id uuid PRIMARY KEY, number text UNIQUE NOT NULL, session_hash text NOT NULL,
        idempotency_key uuid NOT NULL, request_hash text NOT NULL, status text NOT NULL CHECK(status='received'),
        payment_status text NOT NULL CHECK(payment_status='unpaid'), currency text NOT NULL CHECK(currency='MNT'),
        subtotal_mnt bigint NOT NULL CHECK(subtotal_mnt>=0), discount_mnt bigint NOT NULL CHECK(discount_mnt>=0),
        delivery_mnt integer NOT NULL CHECK(delivery_mnt>=0), total_mnt bigint NOT NULL CHECK(total_mnt>=0),
        customer_name text NOT NULL, phone text NOT NULL, email text, region text NOT NULL, address text NOT NULL, notes text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(session_hash,idempotency_key),
        CHECK(total_mnt=subtotal_mnt-discount_mnt+delivery_mnt)
      )`,
      `CREATE TABLE order_items (order_id uuid REFERENCES orders(id), product_id text REFERENCES products(id), name text NOT NULL, quantity integer NOT NULL CHECK(quantity>0), regular_mnt integer NOT NULL CHECK(regular_mnt>=0), unit_mnt integer NOT NULL CHECK(unit_mnt>=0 AND unit_mnt<=regular_mnt), PRIMARY KEY(order_id,product_id))`,
      `CREATE TABLE payments (order_id uuid PRIMARY KEY REFERENCES orders(id), method text NOT NULL CHECK(method IN ('qpay','socialpay','card','bank-transfer','cod','carepay')), status text NOT NULL DEFAULT 'unpaid' CHECK(status='unpaid'), transaction_reference text UNIQUE, instructions jsonb NOT NULL)`,
      `CREATE TABLE installation_requests (order_id uuid PRIMARY KEY REFERENCES orders(id), status text NOT NULL CHECK(status='requested'), address text NOT NULL, preferred_date date, preferred_time text NOT NULL, instructions text NOT NULL)`,
      `CREATE TABLE rate_limits (key text PRIMARY KEY, window_start timestamptz NOT NULL, hits integer NOT NULL CHECK(hits>0))`,
    ];
    for (const statement of statements) await sql.query(statement);
    for (const c of categories) await sql.query(`INSERT INTO categories(id,slug,name,description) VALUES($1,$2,$3,$4)`, [c.id,c.slug,c.name,c.description]);
    for (const p of products) await sql.query(`INSERT INTO products(id,slug,category_id,content) VALUES($1,$2,$3,$4::jsonb)`, [p.id,p.slug,p.categoryId,JSON.stringify(p)]);
    await sql.query(`INSERT INTO schema_migrations(version) VALUES(1)`);
  });
  if (targetVersion >= 2) await applyIntegrationMigration(db);
  if (targetVersion >= 3) await applyAquaAssetsMigration(db);
  if (targetVersion >= 4) await applyAquaOfferMigration(db);
  if (targetVersion >= 5) await applyAccountsMigration(db);
  if (targetVersion >= 6) await applyShoppingFlowMigration(db);
}
