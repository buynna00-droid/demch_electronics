import type { Database } from "../db.ts";
export async function applyAquaOfferMigration(db: Database) {
  await db.transaction(async sql => {
    await sql.query(`SELECT pg_advisory_xact_lock(402701)`);
    if ((await sql.query(`SELECT version FROM schema_migrations WHERE version=4`)).rows.length) return;
    await sql.query(`UPDATE products SET price_mnt=170000, price_approved=true, sale_mnt=NULL, sale_approved=false, sale_start=NULL, sale_end=NULL, source_reference=$1, approved_at=now(), updated_at=now(), content=content || $2::jsonb WHERE id='aqua'`, ["client-confirmed:aqua-price-gift-2026-12", JSON.stringify({ description: "", gift: "Зэв, элс, шороо, хөгц шүүх шүршүүрийн толгой" })]);
    await sql.query(`INSERT INTO schema_migrations(version) VALUES(4)`);
  });
}
