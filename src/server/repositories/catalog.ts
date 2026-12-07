import type { Sql } from "../db.ts";
import type { Product, Category } from "../../domain/catalog.ts";
import { offer, type OfferRow } from "../commerce.ts";
import type { ProductImage,ProductVariant } from "../../domain/models.ts";
export interface CatalogSource {
  products(): Promise<Product[]>;
  categories(): Promise<Category[]>;
  images(productId: string): Promise<ProductImage[]>;
  variants(productId: string): Promise<ProductVariant[]>;
}
export class LocalCatalogSource implements CatalogSource {
  private sql: Sql;
  constructor(sql: Sql) { this.sql = sql; }
  async products(): Promise<Product[]> {
    const result = await this.sql.query<OfferRow>(`SELECT p.*,b.name AS brand_name FROM products p LEFT JOIN brands b ON b.id=p.brand_id WHERE p.status='active' ORDER BY p.id`);
    return result.rows.map(row => { const approved = offer(row); return { ...row.content, id:row.id,slug:row.slug,categoryId:row.category_id as Product["categoryId"],brand:row.brand_name as string | null,model:row.model as string | null,sku:row.sku as string | null,warrantyMonths:row.warranty_months as number | null,price:approved.regular,salePrice:approved.unit!==approved.regular?approved.unit:null,availability:approved.stock===null?"unknown":approved.stock>0?"available":"unavailable" }; });
  }
  async categories(): Promise<Category[]> {
    return (await this.sql.query<Category & Record<string,unknown>>(`SELECT id,slug,name,description FROM categories ORDER BY CASE id WHEN 'water' THEN 1 WHEN 'air' THEN 2 WHEN 'filters' THEN 3 ELSE 4 END`)).rows;
  }
  async images(productId: string): Promise<ProductImage[]> {
    const result = await this.sql.query(`SELECT * FROM product_images WHERE product_id=$1 AND approved=true ORDER BY position`,[productId]);
    return result.rows.map(r=>({id:String(r.id),productId:String(r.product_id),path:String(r.path),altMn:String(r.alt_mn),position:Number(r.position),approved:true,sourceReference:r.source_reference as string | null}));
  }
  async variants(productId: string): Promise<ProductVariant[]> {
    const result = await this.sql.query(`SELECT * FROM product_variants WHERE product_id=$1 AND approved=true ORDER BY sku NULLS LAST,id`,[productId]);
    return result.rows.map(r=>({id:String(r.id),productId:String(r.product_id),sku:r.sku as string|null,model:r.model as string|null,attributes:r.attributes as Record<string,string>,priceMnt:r.price_mnt as number|null,approved:true,sourceReference:r.source_reference as string|null}));
  }
}
