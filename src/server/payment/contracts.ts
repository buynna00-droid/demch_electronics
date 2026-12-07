import { z } from "zod";
export const onlineProviders=["qpay","socialpay","card","carepay"] as const;
export type OnlineProvider=typeof onlineProviders[number];
export type PaymentRequest={attemptId:string;orderId:string;idempotencyKey:string;amountMnt:number;currency:"MNT";merchantReference:string};
export type RawNotification={body:Uint8Array;headers:Readonly<Record<string,string>>};
const identifier=z.string().trim().min(1).max(200);
export const verifiedPaymentSchema=z.object({
  provider:z.enum(onlineProviders),eventId:identifier,attemptId:z.uuid(),providerReference:identifier,
  merchantReference:identifier,amountMnt:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),currency:z.literal("MNT"),
  status:z.enum(["paid","failed","cancelled"]),transactionReference:identifier.nullable(),occurredAt:z.iso.datetime(),
}).strict().refine(value=>value.status!=="paid" || value.transactionReference!==null,{message:"A settlement reference is required for paid events."});
export type VerifiedPayment=z.infer<typeof verifiedPaymentSchema>;
export class PaymentUnavailable extends Error {constructor(){super("Payment provider is not configured. No transaction was initiated.");}}
export interface PaymentGateway {
  readonly id:OnlineProvider;
  readonly configured:boolean;
  readonly merchantReference:string|null;
  /** Must use the same provider idempotency key on retry, including ambiguous timeouts. */
  createPayment(request:PaymentRequest):Promise<{providerReference:string}>;
  /** Official signature/authentication/replay checks AND authoritative status verification belong here. */
  verifyNotification(notification:RawNotification):Promise<VerifiedPayment>;
  /** Cancellation is only a request. Do not mark locally cancelled without authoritative verification. */
  requestCancellation(providerReference:string):Promise<void>;
}
