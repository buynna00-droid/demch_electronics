import { randomUUID } from "node:crypto";
import type { Database } from "../db.ts";
import { acknowledgementSchema,IntegrationUnavailable,type InternalSystemAdapter,type OrderEnvelope } from "./contracts.ts";
import { canonicalJson } from "./canonical-json.ts";

/** Explicit worker operation. Nothing schedules this or sends customer data by default. */
export async function deliverNextEvent(db:Database,adapter:InternalSystemAdapter) {
  if(!adapter.capabilities.orderWrite || adapter.system==="unconfigured") throw new IntegrationUnavailable();
  const token=randomUUID();
  const claimed=await db.transaction(async sql=>{
    await sql.query(`UPDATE integration_outbox SET status='failed',lease_token=NULL,lease_until=NULL,last_error_code='LEASE_EXPIRED' WHERE status='processing' AND lease_until<now() AND attempts>=5`);
    const row=(await sql.query(`SELECT * FROM integration_outbox e WHERE (status='pending' AND available_at<=now() OR status='processing' AND lease_until<now()) AND attempts<5 AND (event_type='order.created' OR ($1::boolean AND EXISTS(SELECT 1 FROM order_source_references r WHERE r.order_id=e.order_id AND r.system=$2))) ORDER BY created_at,id FOR UPDATE SKIP LOCKED LIMIT 1`,[adapter.capabilities.paymentWrite,adapter.system])).rows[0];
    if(!row)return null;
    await sql.query(`UPDATE integration_outbox SET status='processing',attempts=attempts+1,lease_token=$2,lease_until=now()+interval '2 minutes' WHERE id=$1`,[row.id,token]);
    const order=(await sql.query(`SELECT o.*,p.method FROM orders o JOIN payments p ON p.order_id=o.id WHERE o.id=$1`,[row.order_id])).rows[0];
    const items=(await sql.query(`SELECT * FROM order_items WHERE order_id=$1 ORDER BY product_id`,[row.order_id])).rows;
    const installation=(await sql.query(`SELECT *,preferred_date::text AS date_text FROM installation_requests WHERE order_id=$1`,[row.order_id])).rows[0];
    const snapshot:OrderEnvelope=(row.payload as OrderEnvelope|null) ?? {version:1,eventId:String(row.id),eventType:row.event_type as OrderEnvelope["eventType"],order:{id:String(order.id),number:String(order.number),currency:"MNT",totalMnt:Number(order.total_mnt),paymentStatus:String(order.payment_status),paymentMethod:String(order.method),customer:{name:String(order.customer_name),phone:String(order.phone),email:order.email as string|null},delivery:{region:String(order.region),address:String(order.address)},notes:String(order.notes),items:items.map(item=>({productId:String(item.product_id),name:String(item.name),quantity:Number(item.quantity),unitMnt:Number(item.unit_mnt),sku:item.sku_snapshot as string|null,model:item.model_snapshot as string|null})),installation:installation?{address:String(installation.address),preferredDate:installation.date_text as string|null,preferredTime:String(installation.preferred_time),instructions:String(installation.instructions),status:String(installation.status)}:null}};
    const envelope=JSON.parse(canonicalJson(snapshot)) as OrderEnvelope;
    if(!row.payload) await sql.query(`UPDATE integration_outbox SET payload=$2::jsonb WHERE id=$1`,[row.id,JSON.stringify(envelope)]);
    return {envelope,attempts:Number(row.attempts)+1};
  });
  if(!claimed)return {status:"idle" as const};
  try {
    const ack=acknowledgementSchema.parse(await adapter.deliverOrder(claimed.envelope));
    if(ack.eventId!==claimed.envelope.eventId)throw new Error("Mismatched acknowledgement.");
    return await db.transaction(async sql=>{
      const current=(await sql.query(`SELECT status,lease_token FROM integration_outbox WHERE id=$1 FOR UPDATE`,[ack.eventId])).rows[0];
      if(current.lease_token!==token || current.status!=="processing")return {status:"lease-lost" as const};
      await sql.query(`INSERT INTO order_source_references(system,order_id,external_id) VALUES($1,$2,$3) ON CONFLICT(system,order_id) DO NOTHING`,[adapter.system,claimed.envelope.order.id,ack.externalOrderId]);
      const mapping=(await sql.query(`SELECT external_id FROM order_source_references WHERE system=$1 AND order_id=$2`,[adapter.system,claimed.envelope.order.id])).rows[0];
      if(mapping.external_id!==ack.externalOrderId)throw new Error("External order mapping conflict.");
      await sql.query(`UPDATE integration_outbox SET status='delivered',external_reference=$2,delivered_at=now(),lease_token=NULL,lease_until=NULL,last_error_code=NULL WHERE id=$1`,[ack.eventId,ack.externalOrderId]);
      return {status:"delivered" as const};
    });
  } catch {
    await db.query(`UPDATE integration_outbox SET status=$3,available_at=now()+interval '1 minute',lease_token=NULL,lease_until=NULL,last_error_code='DELIVERY_FAILED' WHERE id=$1 AND lease_token=$2`,[claimed.envelope.eventId,token,claimed.attempts>=5?"failed":"pending"]);
    return {status:claimed.attempts>=5?"failed" as const:"retry-pending" as const};
  }
}
