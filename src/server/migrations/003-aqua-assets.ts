import type { Database } from "../db.ts";
import { aquaFilterStages } from "../../content/aqua.ts";

export async function applyAquaAssetsMigration(db: Database) {
  await db.transaction(async sql => {
    await sql.query(`SELECT pg_advisory_xact_lock(402701)`);
    if ((await sql.query(`SELECT version FROM schema_migrations WHERE version=3`)).rows.length) return;
    await sql.query(`UPDATE products SET content=jsonb_set(content,'{filterStages}',$1::jsonb), updated_at=now() WHERE id='aqua'`, [JSON.stringify(aquaFilterStages)]);
    const images = [
      ["a5a00000-0000-4000-8000-000000000001", "/images/products/aqua/aqua-five-stage.png", "AQUA 5 шатлалт ус цэвэршүүлэгчийн иж бүрдэл — хэрэглэгчээс өгсөн зураг", "client-attachment:f9a02524-24e3-46d0-b3a7-5506ea0908d5"],
      ["a5a00000-0000-4000-8000-000000000002", "/images/products/aqua/filter-stages.png", "AQUA ус цэвэршүүлэгчийн таван шүүлтүүрийн тайлбар", "client-attachment:270348f1-8a2b-4084-8f81-d36114d90421"],
    ];
    for (const [id, path, alt, source] of images) {
      await sql.query(`INSERT INTO product_images(id,product_id,path,alt_mn,position,approved,source_reference) SELECT $1,'aqua',$2,$3,COALESCE(MAX(position)+1,0),true,$4 FROM product_images WHERE product_id='aqua' ON CONFLICT(id) DO NOTHING`, [id, path, alt, source]);
    }
    await sql.query(`INSERT INTO schema_migrations(version) VALUES(3)`);
  });
}
