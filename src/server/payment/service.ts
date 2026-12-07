import { createHash,randomUUID } from "node:crypto";
import { z } from "zod";
import type { Database } from "../db.ts";
import { PaymentUnavailable,verifiedPaymentSchema,type PaymentGateway,type RawNotification,type PaymentRequest } from "./contracts.ts";

export async function beginPayment(db:Database,sessionHash:string,orderId:string,idempotencyKey:string,gateway:PaymentGateway,accountId?:string) {
  if(!gateway.configured || !gateway.merchantReference)throw new PaymentUnavailable();
  z.uuid().parse(orderId);z.uuid().parse(idempotencyKey);
  const attempt=await db.transaction(async sql=>{
    const order=(await sql.query(`SELECT o.*,p.method FROM orders o JOIN payments p ON p.order_id=o.id WHERE o.id=$1 AND ((o.account_id IS NOT NULL AND o.account_id=$3) OR (o.account_id IS NULL AND o.session_hash=$2)) FOR UPDATE OF o`,[orderId,sessionHash,accountId ?? null])).rows[0];
    if(!order)throw new Error("Order not accessible.");
    if(order.method!==gateway.id)throw new Error("Payment method does not match the order.");
    const previous=(await sql.query(`SELECT * FROM payment_attempts WHERE idempotency_key=$1`,[idempotencyKey])).rows[0];
    if(previous){if(previous.order_id!==orderId || previous.provider!==gateway.id)throw new Error("Idempotency key conflict.");return previous;}
    if(order.payment_status==="paid")throw new Error("Order already paid.");
    if((await sql.query(`SELECT id FROM payment_attempts WHERE order_id=$1 AND status='pending'`,[orderId])).rows.length)throw new Error("Payment is already awaiting verification.");
    const id=randomUUID();
    const result=await sql.query(`INSERT INTO payment_attempts(id,order_id,provider,merchant_reference,idempotency_key,amount_mnt,currency) VALUES($1,$2,$3,$4,$5,$6,'MNT') RETURNING *`,[id,orderId,gateway.id,gateway.merchantReference,idempotencyKey,order.total_mnt]);
    await sql.query(`UPDATE payments SET status='pending' WHERE order_id=$1`,[orderId]);
    await sql.query(`UPDATE orders SET payment_status='pending' WHERE id=$1`,[orderId]);
    return result.rows[0];
  });
  if(attempt.provider_reference || attempt.status!=="pending")return {attemptId:String(attempt.id),providerReference:attempt.provider_reference as string|null,status:String(attempt.status)};
  const request:PaymentRequest={attemptId:String(attempt.id),orderId,idempotencyKey,amountMnt:Number(attempt.amount_mnt),currency:"MNT",merchantReference:String(attempt.merchant_reference)};
  // Failures remain pending: a timeout is not proof that the provider created no payment.
  const created=z.object({providerReference:z.string().trim().min(1).max(200)}).strict().parse(await gateway.createPayment(request));
  await db.transaction(async sql=>{
    const current=(await sql.query(`SELECT provider_reference FROM payment_attempts WHERE id=$1 FOR UPDATE`,[attempt.id])).rows[0];
    if(current.provider_reference && current.provider_reference!==created.providerReference)throw new Error("Provider violated payment idempotency.");
    await sql.query(`UPDATE payment_attempts SET provider_reference=$2 WHERE id=$1`,[attempt.id,created.providerReference]);
  });
  return {attemptId:String(attempt.id),providerReference:created.providerReference,status:"pending"};
}

/** No public route calls this until a real gateway and its official verification rules exist. */
export async function processPaymentNotification(db:Database,gateway:PaymentGateway,notification:RawNotification) {
  if(!gateway.configured || !gateway.merchantReference)throw new PaymentUnavailable();
  if(notification.body.byteLength>65_536)throw new Error("Payment notification too large.");
  const event=verifiedPaymentSchema.parse(await gateway.verifyNotification(notification));
  if(event.provider!==gateway.id || event.merchantReference!==gateway.merchantReference)throw new Error("Provider or merchant mismatch.");
  const digest=createHash("sha256").update(JSON.stringify(event)).digest("hex");
  return db.transaction(async sql=>{
    // Lock order first, matching beginPayment and allowing only one consistent settlement.
    const reference=(await sql.query(`SELECT order_id FROM payment_attempts WHERE id=$1`,[event.attemptId])).rows[0];
    if(!reference)throw new Error("Unknown payment attempt.");
    const order=(await sql.query(`SELECT o.*,p.method FROM orders o JOIN payments p ON p.order_id=o.id WHERE o.id=$1 FOR UPDATE OF o`,[reference.order_id])).rows[0];
    const attempt=(await sql.query(`SELECT * FROM payment_attempts WHERE id=$1 FOR UPDATE`,[event.attemptId])).rows[0];
    const duplicate=(await sql.query(`SELECT digest FROM payment_events WHERE provider=$1 AND event_id=$2`,[gateway.id,event.eventId])).rows[0];
    if(duplicate){if(duplicate.digest!==digest)throw new Error("Payment event identifier conflict.");return {duplicate:true,status:String(order.payment_status)};}
    if(attempt.provider!==gateway.id || order.method!==gateway.id || attempt.merchant_reference!==event.merchantReference || attempt.provider_reference!==event.providerReference || Number(attempt.amount_mnt)!==event.amountMnt || Number(order.total_mnt)!==event.amountMnt || order.currency!==event.currency)throw new Error("Payment verification does not match the stored order/attempt.");
    if(event.status==="paid") {
      const settlement=(await sql.query(`SELECT attempt_id,transaction_reference FROM payment_events WHERE provider=$1 AND status='paid' AND (transaction_reference=$2 OR attempt_id=$3)`,[gateway.id,event.transactionReference,event.attemptId])).rows;
      if(settlement.length){
        if(settlement.some(row=>row.attempt_id!==event.attemptId || row.transaction_reference!==event.transactionReference))throw new Error("Conflicting settlement; reconciliation required.");
        return {duplicate:true,status:String(order.payment_status)};
      }
    }
    if(attempt.status!=="pending" && attempt.status!==event.status)throw new Error("Terminal payment conflict; reconciliation required.");
    if(order.payment_status==="paid" && attempt.status!=="paid")throw new Error("Order already settled by another attempt; reconciliation required.");
    await sql.query(`INSERT INTO payment_events(provider,event_id,attempt_id,digest,status,transaction_reference) VALUES($1,$2,$3,$4,$5,$6)`,[gateway.id,event.eventId,event.attemptId,digest,event.status,event.transactionReference]);
    if(attempt.status===event.status)return {duplicate:false,status:String(order.payment_status)};
    await sql.query(`UPDATE payment_attempts SET status=$2 WHERE id=$1`,[event.attemptId,event.status]);
    await sql.query(`UPDATE payments SET status=$2,transaction_reference=COALESCE($3,transaction_reference) WHERE order_id=$1`,[order.id,event.status,event.transactionReference ? `${gateway.id}:${event.transactionReference}`:null]);
    await sql.query(`UPDATE orders SET payment_status=$2 WHERE id=$1`,[order.id,event.status]);
    await sql.query(`INSERT INTO order_events(id,order_id,type) VALUES($1,$2,$3)`,[randomUUID(),order.id,`payment.${event.status}`]);
    await sql.query(`INSERT INTO integration_outbox(id,order_id,event_type,payload_version) VALUES($1,$2,'payment.updated',1)`,[randomUUID(),order.id]);
    return {duplicate:false,status:event.status};
  });
}

export async function requestPaymentCancellation(db:Database,sessionHash:string,attemptId:string,gateway:PaymentGateway,accountId?:string) {
  if(!gateway.configured || !gateway.merchantReference)throw new PaymentUnavailable();
  z.uuid().parse(attemptId);
  const attempt=(await db.query(`SELECT a.* FROM payment_attempts a JOIN orders o ON o.id=a.order_id WHERE a.id=$1 AND ((o.account_id IS NOT NULL AND o.account_id=$3) OR (o.account_id IS NULL AND o.session_hash=$2))`,[attemptId,sessionHash,accountId ?? null])).rows[0];
  if(!attempt || attempt.provider!==gateway.id || attempt.merchant_reference!==gateway.merchantReference)throw new Error("Payment attempt not accessible.");
  if(attempt.status!=="pending" || !attempt.provider_reference)throw new Error("Payment is not cancellable; reconcile its status first.");
  await gateway.requestCancellation(String(attempt.provider_reference));
  return {status:"awaiting-verification" as const};
}
