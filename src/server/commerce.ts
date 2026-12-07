import { createHash, randomUUID } from "node:crypto";
import type { Database, Sql, Row } from "./db.ts";
import { checkoutSchema, cartPreferencesSchema, canRequestInstallation, type CartPreferences } from "../domain/checkout.ts";
import type { PaymentOption } from "./payments.ts";
import type { Product } from "../domain/catalog.ts";
import type { PaymentStatus } from "../domain/models.ts";

export class CommerceError extends Error { status: number; constructor(message: string, status = 400) { super(message); this.status = status; } }
export const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export type OfferRow = Row & { id: string; slug: string; content: Product; price_mnt: number | null; sale_mnt: number | null; price_approved: boolean; sale_approved: boolean; sale_start: string | Date | null; sale_end: string | Date | null; stock: number | null; stock_approved: boolean; inventory_authority: string; installation_eligible: boolean | null; installation_required: boolean };
export function offer(row: OfferRow, now = Date.now()) {
  const regular = row.price_approved ? row.price_mnt : null;
  const sale = regular !== null && row.sale_approved && row.sale_mnt !== null && row.sale_start && row.sale_end && +new Date(row.sale_start) <= now && +new Date(row.sale_end) > now ? row.sale_mnt : null;
  return { regular, unit: sale ?? regular, stock: row.stock_approved && row.inventory_authority === "local" ? row.stock : null };
}
export type CartLine = { productId: string; slug: string; name: string; image: {path:string;alt:string} | null; quantity: number; regular: number | null; unit: number | null; stock: number | null; installationEligible: boolean | null; installationRequired: boolean; issue: string | null };
export type CartView = { lines: CartLine[]; preferences: CartPreferences; subtotal: number | null; discount: number | null; total: number | null; quote: string; ready: boolean; revision: number; lastOrder: { id: string; number: string } | null };
export async function ensureCart(sql: Sql, session: string) {
  await sql.query(`INSERT INTO carts(session_hash,expires_at) VALUES($1,now()+interval '30 days') ON CONFLICT(session_hash) DO NOTHING`, [session]);
}
export async function readCart(sql: Sql, session: string, accountId?: string): Promise<CartView> {
  const cart = await sql.query<{ revision: number; preferences: CartPreferences }>(`SELECT revision,preferences FROM carts WHERE session_hash=$1 AND expires_at>now()`, [session]);
  const revision = cart.rows[0]?.revision ?? 0;
  const result = cart.rows.length ? await sql.query<OfferRow & { quantity: number; image: {path:string;alt:string} | null }>(`SELECT p.*,ci.quantity,(SELECT jsonb_build_object('path',i.path,'alt',i.alt_mn) FROM product_images i WHERE i.product_id=p.id AND i.approved=true ORDER BY i.position LIMIT 1) AS image FROM cart_items ci JOIN products p ON p.id=ci.product_id WHERE ci.session_hash=$1 ORDER BY p.id`, [session]) : { rows: [] };
  const lines = result.rows.map(row => {
    const { regular, unit, stock } = offer(row);
    const issue = row.status !== "active" ? "Бүтээгдэхүүн идэвхгүй болсон." : unit === null ? "Үнэ баталгаажаагүй." : stock === null ? "Нөөц баталгаажаагүй." : stock < row.quantity ? "Хүрэлцэх нөөцгүй." : null;
    return { productId: row.id, slug: row.slug, name: row.content.name, image: row.image, quantity: row.quantity, regular, unit, stock, installationEligible: row.installation_eligible, installationRequired: row.installation_required, issue };
  });
  const priced = lines.every(line => line.unit !== null && line.regular !== null);
  const subtotal = priced ? lines.reduce((sum, line) => sum + line.regular! * line.quantity, 0) : null;
  const total = priced ? lines.reduce((sum, line) => sum + line.unit! * line.quantity, 0) : null;
  const preferences=cart.rows[0]?.preferences ?? {region:"ulaanbaatar" as const,installation:false};
  if(preferences.installationProductIds)preferences.installationProductIds=preferences.installationProductIds.filter(id=>lines.some(line=>line.productId===id && canRequestInstallation(line)));
  const recent = await sql.query<{ id: string; number: string }>(`SELECT id,number FROM orders WHERE session_hash=$1 AND (account_id IS NULL OR account_id=$2) ORDER BY created_at DESC LIMIT 1`, [session,accountId ?? null]);
  return { lines, preferences, subtotal, total, discount: priced ? subtotal! - total! : null, ready: lines.length > 0 && lines.every(line => !line.issue), revision, quote: hash(JSON.stringify({ revision, lines, total })), lastOrder: recent.rows[0] ?? null };
}
export async function saveCartPreferences(db: Database, session: string, raw: unknown) {
  const parsed=cartPreferencesSchema.safeParse(raw);
  if(!parsed.success) throw new CommerceError("Хүргэлт, суурилуулалтын сонголтоо шалгана уу.");
  await db.transaction(async sql=>{
    await ensureCart(sql,session);
    await sql.query(`SELECT session_hash FROM carts WHERE session_hash=$1 FOR UPDATE`,[session]);
    if(parsed.data.installationProductIds) {
      const current=await readCart(sql,session);
      if(parsed.data.installationProductIds.some(id=>!current.lines.some(line=>line.productId===id && canRequestInstallation(line)))) throw new CommerceError("Суурилуулалтын боломж баталгаажаагүй бүтээгдэхүүн сонгосон байна.");
    }
    await sql.query(`UPDATE carts SET preferences=$2::jsonb,revision=revision+1,expires_at=now()+interval '30 days' WHERE session_hash=$1`,[session,JSON.stringify(parsed.data)]);
  });
  return readCart(db,session);
}
export async function mutateCart(db: Database, session: string, productId: string, quantity: number, mode: "set" | "add") {
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99 || (mode === "add" && quantity === 0)) throw new CommerceError("Тоо ширхэг 1–99 байна.");
  await db.transaction(async sql => {
    await ensureCart(sql, session);
    const cart = await sql.query(`SELECT session_hash FROM carts WHERE session_hash=$1 AND expires_at>now() FOR UPDATE`, [session]);
    if (!cart.rows.length) throw new CommerceError("Сагсны хугацаа дууссан. Хуудсаа шинэчилнэ үү.", 409);
    const product = await sql.query(`SELECT id,status FROM products WHERE id=$1`, [productId]);
    if (!product.rows.length) throw new CommerceError("Бүтээгдэхүүн олдсонгүй.", 404);
    if (quantity > 0 && product.rows[0].status !== "active") throw new CommerceError("Бүтээгдэхүүн идэвхгүй болсон.",409);
    const items = await sql.query<{ product_id: string; quantity: number }>(`SELECT product_id,quantity FROM cart_items WHERE session_hash=$1`, [session]);
    const prior = items.rows.find(item => item.product_id === productId);
    const amount = mode === "add" ? (prior?.quantity ?? 0) + quantity : quantity;
    if (amount > 99 || (!prior && items.rows.length >= 50)) throw new CommerceError("Сагсны зөвшөөрөгдөх хэмжээг хэтрүүллээ.");
    if (amount === 0) await sql.query(`DELETE FROM cart_items WHERE session_hash=$1 AND product_id=$2`, [session, productId]);
    else await sql.query(`INSERT INTO cart_items(session_hash,product_id,quantity) VALUES($1,$2,$3) ON CONFLICT(session_hash,product_id) DO UPDATE SET quantity=$3`, [session,productId,amount]);
    await sql.query(`UPDATE carts SET revision=revision+1,expires_at=now()+interval '30 days' WHERE session_hash=$1`, [session]);
  });
  return readCart(db, session);
}
export async function createOrder(db: Database, session: string, raw: unknown, options: PaymentOption[], accountId?: string) {
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) throw new CommerceError("Холбоо барих мэдээлэл, хаяг болон суурилуулалтын талбаруудаа шалгана уу.");
  const input = parsed.data;
  const requestHash = hash(JSON.stringify(input));
  return db.transaction(async sql => {
    // Same-session requests serialize before the idempotency lookup, including after the cart has been cleared.
    const cart = await sql.query(`SELECT session_hash FROM carts WHERE session_hash=$1 AND expires_at>now() FOR UPDATE`, [session]);
    if (!cart.rows.length) throw new CommerceError("Сагс олдсонгүй. Дахин нээнэ үү.", 409);
    const prior = await sql.query<{ id: string; request_hash: string; account_id: string | null }>(`SELECT id,request_hash,account_id FROM orders WHERE session_hash=$1 AND idempotency_key=$2`, [session,input.idempotencyKey]);
    if (prior.rows[0]) {
      if (prior.rows[0].account_id !== (accountId ?? null)) throw new CommerceError("Энэ захиалгад хандах эрхгүй.", 403);
      if (prior.rows[0].request_hash !== requestHash) throw new CommerceError("Дахин оролдлогын мэдээлэл өөрчлөгдсөн. Сагсаа шинэчилнэ үү.", 409);
      return { id: prior.rows[0].id, replayed: true };
    }
    const method = options.find(p => p.id === input.paymentMethod && p.enabled);
    if (!method || !["cod", "bank-transfer"].includes(method.id)) throw new CommerceError("Сонгосон төлбөрийн арга идэвхжээгүй.", 409);
    if (input.region !== "ulaanbaatar") throw new CommerceError("Орон нутгийн тээврийн төлбөрийг ажилтантай эхлээд тохиролцоно уу.", 409);
    // Stable lock order prevents two different carts overselling the same products.
    await sql.query(`SELECT p.id FROM products p JOIN cart_items ci ON ci.product_id=p.id WHERE ci.session_hash=$1 ORDER BY p.id FOR UPDATE OF p`, [session]);
    const current = await readCart(sql, session);
    if (!current.ready) throw new CommerceError("Сагсны үнэ эсвэл нөөц баталгаажаагүй, эсвэл сагс хоосон байна.", 409);
    if (current.quote !== input.quote) throw new CommerceError("Үнэ, нөөц эсвэл сагс өөрчлөгдсөн. Шинэчилж дахин шалгана уу.", 409);
    if (input.installation.requested && !current.lines.some(line => canRequestInstallation(line))) throw new CommerceError("Энэ сагсанд суурилуулалт авах бүтээгдэхүүн баталгаажаагүй.");
    if (!input.installation.requested && current.lines.some(line => line.installationRequired)) throw new CommerceError("Энэ бүтээгдэхүүнд суурилуулалтын хүсэлт шаардлагатай.");
    const installationIds=input.installation.requested ? input.installation.productIds ?? current.lines.filter(canRequestInstallation).map(line=>line.productId) : [];
    if(input.installation.requested && (!installationIds.length || installationIds.some(id=>!current.lines.some(line=>line.productId===id && canRequestInstallation(line))))) throw new CommerceError("Суурилуулах бүтээгдэхүүний сонголтоо шалгана уу.");
    if(current.lines.some(line=>line.installationRequired && !installationIds.includes(line.productId))) throw new CommerceError("Шаардлагатай суурилуулалтыг сонгоно уу.");
    const id = randomUUID(), number = `DEMCH-${id.toUpperCase()}`, customerId=randomUUID();
    await sql.query(`INSERT INTO customers(id,name,phone,email) VALUES($1,$2,$3,$4)`,[customerId,input.name,input.phone,input.email || null]);
    await sql.query(`INSERT INTO orders(id,number,session_hash,idempotency_key,request_hash,status,payment_status,currency,subtotal_mnt,discount_mnt,delivery_mnt,total_mnt,customer_name,phone,email,region,address,notes,customer_id) VALUES($1,$2,$3,$4,$5,'received','unpaid','MNT',$6,$7,0,$8,$9,$10,$11,$12,$13,$14,$15)`, [id,number,session,input.idempotencyKey,requestHash,current.subtotal,current.discount,current.total,input.name,input.phone,input.email || null,input.region,input.address,input.notes,customerId]);
    if (accountId) await sql.query(`UPDATE orders SET account_id=$2 WHERE id=$1`, [id,accountId]);
    await sql.query(`UPDATE orders SET delivery_preferred_date=$2,delivery_preferred_time=$3 WHERE id=$1`,[id,input.delivery.preferredDate || null,input.delivery.preferredTime]);
    if(accountId) {
      const owner=(await sql.query<{email:string}>(`SELECT email FROM accounts WHERE id=$1`,[accountId])).rows[0];
      await sql.query(`INSERT INTO order_documents(order_id,kind,recipient_email) VALUES($1,'order_email',$2),($1,'ebarimt',$2)`,[id,owner.email]);
    }
    for (const line of current.lines) {
      const reserved = await sql.query(`UPDATE products SET stock=stock-$2 WHERE id=$1 AND stock>=$2 AND stock_approved=true AND inventory_authority='local' RETURNING id`, [line.productId,line.quantity]);
      if (!reserved.rows.length) throw new CommerceError("Нөөц хүрэлцэхгүй болсон. Сагсаа шинэчилнэ үү.", 409);
      await sql.query(`INSERT INTO order_items(order_id,product_id,name,quantity,regular_mnt,unit_mnt,sku_snapshot,model_snapshot,warranty_months_snapshot) SELECT $1,id,$3,$4,$5,$6,sku,model,warranty_months FROM products WHERE id=$2`, [id,line.productId,line.name,line.quantity,line.regular,line.unit]);
      if (installationIds.includes(line.productId)) await sql.query(`INSERT INTO service_records(id,customer_id,order_id,product_id,notes) VALUES($1,$2,$3,$4,$5)`,[randomUUID(),customerId,id,line.productId,input.installation.instructions]);
    }
    await sql.query(`INSERT INTO payments(order_id,method,instructions) VALUES($1,$2,$3::jsonb)`, [id,method.id,JSON.stringify(method.instructions)]);
    if (input.installation.requested) await sql.query(`INSERT INTO installation_requests(order_id,status,address,preferred_date,preferred_time,instructions) VALUES($1,'requested',$2,$3,$4,$5)`, [id,input.installation.address,input.installation.preferredDate || null,input.installation.preferredTime,input.installation.instructions]);
    await sql.query(`INSERT INTO order_events(id,order_id,type) VALUES($1,$2,'order.received')`,[randomUUID(),id]);
    await sql.query(`INSERT INTO integration_outbox(id,order_id,event_type,payload_version) VALUES($1,$2,'order.created',1)`,[randomUUID(),id]);
    await sql.query(`DELETE FROM cart_items WHERE session_hash=$1`, [session]);
    await sql.query(`UPDATE carts SET revision=revision+1 WHERE session_hash=$1`, [session]);
    return { id, replayed: false };
  });
}
export type OrderRecord = Row & { id: string; number: string; status: string; payment_status: PaymentStatus; total_mnt: string | number; subtotal_mnt: string | number; discount_mnt: string | number; customer_name: string; phone: string; email: string | null; address: string; notes: string; method: string; instructions: Record<string,string> };
export async function ownedOrder(sql: Sql, session: string, id: string, accountId?: string) {
  const result = await sql.query<OrderRecord>(`SELECT o.*,p.method,p.instructions FROM orders o JOIN payments p ON p.order_id=o.id WHERE o.id=$1 AND ((o.account_id IS NOT NULL AND o.account_id=$3) OR (o.account_id IS NULL AND o.session_hash=$2))`, [id,session,accountId ?? null]);
  if (!result.rows[0]) return null;
  const items = await sql.query<Row & { product_id: string; name: string; quantity: number; regular_mnt: number; unit_mnt: number }>(`SELECT product_id,name,quantity,regular_mnt,unit_mnt FROM order_items WHERE order_id=$1 ORDER BY product_id`, [id]);
  const installation = await sql.query<Row & { status: string; address: string; preferred_date: string | null; preferred_time: string; instructions: string }>(`SELECT status,address,preferred_date::text AS preferred_date,preferred_time,instructions FROM installation_requests WHERE order_id=$1`, [id]);
  const documents=await sql.query<{kind:string;status:string;recipient_email:string}>(`SELECT kind,status,recipient_email FROM order_documents WHERE order_id=$1 ORDER BY kind`,[id]);
  const delivery=await sql.query<{date:string|null;time:string}>(`SELECT delivery_preferred_date::text AS date,delivery_preferred_time AS time FROM orders WHERE id=$1`,[id]);
  return { ...result.rows[0], items: items.rows, installation: installation.rows[0] ?? null, documents:documents.rows, delivery:delivery.rows[0] };
}
