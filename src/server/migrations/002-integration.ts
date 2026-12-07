import type { Database } from "../db.ts";

export async function applyIntegrationMigration(db: Database) {
  await db.transaction(async sql => {
    await sql.query(`SELECT pg_advisory_xact_lock(402701)`);
    if ((await sql.query(`SELECT version FROM schema_migrations WHERE version=2`)).rows.length) return;
    const statements = [
      `CREATE TABLE brands (id text PRIMARY KEY, name text NOT NULL UNIQUE)`,
      `INSERT INTO brands(id,name) SELECT DISTINCT content->>'brand',content->>'brand' FROM products WHERE nullif(content->>'brand','') IS NOT NULL`,
      `ALTER TABLE products ADD COLUMN brand_id text REFERENCES brands(id), ADD COLUMN sku text UNIQUE, ADD COLUMN model text, ADD COLUMN warranty_months integer CHECK(warranty_months>=0), ADD COLUMN status text NOT NULL DEFAULT 'active' CHECK(status IN ('draft','active','archived')), ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now()`,
      `UPDATE products SET brand_id=content->>'brand', model=content->>'model', warranty_months=(content->>'warrantyMonths')::integer`,
      `CREATE TABLE product_images (id uuid PRIMARY KEY, product_id text NOT NULL REFERENCES products(id), path text NOT NULL, alt_mn text NOT NULL CHECK(length(trim(alt_mn))>0), position integer NOT NULL CHECK(position>=0), approved boolean NOT NULL DEFAULT false, source_reference text, UNIQUE(product_id,position), CHECK(NOT approved OR source_reference IS NOT NULL))`,
      `CREATE TABLE product_variants (id uuid PRIMARY KEY, product_id text NOT NULL REFERENCES products(id), sku text UNIQUE, model text, attributes jsonb NOT NULL DEFAULT '{}', price_mnt integer CHECK(price_mnt>=0), approved boolean NOT NULL DEFAULT false, source_reference text, CHECK(jsonb_typeof(attributes)='object'), CHECK(NOT approved OR source_reference IS NOT NULL))`,
      `CREATE TABLE product_accessories (product_id text REFERENCES products(id), accessory_id text REFERENCES products(id), PRIMARY KEY(product_id,accessory_id), CHECK(product_id<>accessory_id))`,
      `CREATE TABLE customers (id uuid PRIMARY KEY, name text NOT NULL, phone text NOT NULL, email text, created_at timestamptz NOT NULL DEFAULT now())`,
      `ALTER TABLE orders ADD COLUMN customer_id uuid REFERENCES customers(id)`,
      // One historical customer snapshot per order; do not merge people by phone or email.
      `INSERT INTO customers(id,name,phone,email,created_at) SELECT id,customer_name,phone,email,created_at FROM orders`,
      `UPDATE orders SET customer_id=id`,
      `ALTER TABLE orders ALTER COLUMN customer_id SET NOT NULL`,
      `ALTER TABLE order_items ADD COLUMN sku_snapshot text, ADD COLUMN model_snapshot text, ADD COLUMN warranty_months_snapshot integer CHECK(warranty_months_snapshot>=0)`,
      `CREATE TABLE order_events (id uuid PRIMARY KEY, order_id uuid NOT NULL REFERENCES orders(id), type text NOT NULL CHECK(type IN ('order.received','payment.paid','payment.failed','payment.cancelled')), detail jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now())`,
      `CREATE TABLE service_records (id uuid PRIMARY KEY, customer_id uuid NOT NULL REFERENCES customers(id), order_id uuid REFERENCES orders(id), product_id text NOT NULL REFERENCES products(id), installation_date date, filter_type text, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','scheduled','completed','cancelled')), notes text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(id,product_id))`,
      `CREATE TABLE filter_replacement_schedules (id uuid PRIMARY KEY, service_id uuid NOT NULL REFERENCES service_records(id), interval_months integer CHECK(interval_months>0), next_expected_date date, source_reference text, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','due','completed','cancelled')), CHECK(next_expected_date IS NULL OR (interval_months IS NOT NULL AND source_reference IS NOT NULL)))`,
      `CREATE TABLE contact_inquiries (id uuid PRIMARY KEY, customer_id uuid REFERENCES customers(id), product_id text REFERENCES products(id), kind text NOT NULL CHECK(kind IN ('general','installation','filter-replacement','warranty')), name text NOT NULL, phone text NOT NULL, email text, message text NOT NULL, status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','in_progress','closed')), created_at timestamptz NOT NULL DEFAULT now())`,
      `ALTER TABLE orders DROP CONSTRAINT orders_payment_status_check`,
      `ALTER TABLE orders ADD CONSTRAINT orders_payment_status_check CHECK(payment_status IN ('unpaid','pending','paid','failed','cancelled'))`,
      `ALTER TABLE payments DROP CONSTRAINT payments_status_check`,
      `ALTER TABLE payments ADD CONSTRAINT payments_status_check CHECK(status IN ('unpaid','pending','paid','failed','cancelled'))`,
      `CREATE TABLE payment_attempts (id uuid PRIMARY KEY, order_id uuid NOT NULL REFERENCES payments(order_id), provider text NOT NULL CHECK(provider IN ('qpay','socialpay','card','carepay')), merchant_reference text NOT NULL, idempotency_key uuid NOT NULL UNIQUE, amount_mnt bigint NOT NULL CHECK(amount_mnt>=0), currency text NOT NULL CHECK(currency='MNT'), status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','failed','cancelled')), provider_reference text, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(provider,provider_reference))`,
      `CREATE UNIQUE INDEX one_pending_payment_per_order ON payment_attempts(order_id) WHERE status='pending'`,
      `CREATE TABLE payment_events (provider text NOT NULL, event_id text NOT NULL, attempt_id uuid NOT NULL REFERENCES payment_attempts(id), digest text NOT NULL, status text NOT NULL CHECK(status IN ('paid','failed','cancelled')), transaction_reference text, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(provider,event_id))`,
      `CREATE UNIQUE INDEX one_settlement_transaction ON payment_events(provider,transaction_reference) WHERE status='paid'`,
      `CREATE TABLE integration_outbox (id uuid PRIMARY KEY, order_id uuid NOT NULL REFERENCES orders(id), event_type text NOT NULL CHECK(event_type IN ('order.created','payment.updated')), payload_version integer NOT NULL CHECK(payload_version=1), status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','delivered','failed')), attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0), available_at timestamptz NOT NULL DEFAULT now(), lease_token uuid, lease_until timestamptz, last_error_code text, external_reference text, created_at timestamptz NOT NULL DEFAULT now(), delivered_at timestamptz)`,
      `CREATE UNIQUE INDEX one_order_created_event ON integration_outbox(order_id) WHERE event_type='order.created'`,
      `ALTER TABLE integration_outbox ADD COLUMN payload jsonb CHECK(payload IS NULL OR jsonb_typeof(payload)='object')`,
      `CREATE TABLE product_source_references (system text NOT NULL, product_id text NOT NULL REFERENCES products(id), external_id text NOT NULL, source_version text, PRIMARY KEY(system,product_id), UNIQUE(system,external_id))`,
      `CREATE TABLE order_source_references (system text NOT NULL, order_id uuid NOT NULL REFERENCES orders(id), external_id text NOT NULL, PRIMARY KEY(system,order_id), UNIQUE(system,external_id))`,
      `CREATE TABLE integration_inbox (system text NOT NULL, batch_id text NOT NULL, digest text NOT NULL, payload jsonb NOT NULL, status text NOT NULL DEFAULT 'awaiting_review' CHECK(status IN ('awaiting_review','rejected')), received_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(system,batch_id))`,
      `CREATE INDEX products_category_status_idx ON products(category_id,status)`,
      `CREATE INDEX orders_customer_idx ON orders(customer_id)`,
      `CREATE INDEX orders_session_created_idx ON orders(session_hash,created_at DESC)`,
      `CREATE INDEX order_events_order_idx ON order_events(order_id,created_at)`,
      `CREATE INDEX outbox_pending_idx ON integration_outbox(status,available_at)`,
      `CREATE INDEX services_customer_idx ON service_records(customer_id,status)`,
    ];
    for (const statement of statements) await sql.query(statement);
    await sql.query(`INSERT INTO schema_migrations(version) VALUES(2)`);
  });
}
