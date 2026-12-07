import { z } from "zod";
const identifier=z.string().trim().min(1).max(200);
const money=z.number().int().min(0).max(2_147_483_647);
export const catalogBatchSchema=z.object({
  version:z.literal(1), batchId:identifier, cursor:z.string().max(500).nullable(),
  products:z.array(z.object({
    externalId:identifier, sourceVersion:identifier, localProductId:identifier.nullable(),
    name:z.string().min(1).max(300), brand:z.string().max(100).nullable(),
    categoryId:z.enum(["water","air","filters","other"]), model:z.string().max(100).nullable(),sku:z.string().max(100).nullable(),
    description:z.string().max(20000), specifications:z.array(z.object({name:z.string().min(1).max(200),value:z.string().max(2000),provenance:z.enum(["client-promotional","manufacturer-verified"])}).strict()).max(100),
    priceMnt:money.nullable(),saleMnt:money.nullable(),stock:z.number().int().min(0).nullable(),
    pricingApproved:z.boolean(),saleApproved:z.boolean(),saleStartsAt:z.iso.datetime().nullable(),saleEndsAt:z.iso.datetime().nullable(),inventoryAuthority:z.enum(["unconfirmed","local","external"]),
    images:z.array(z.object({url:z.url().refine(value=>value.startsWith("https://")),altMn:z.string().min(1).max(500),approved:z.boolean(),sourceReference:identifier}).strict()).max(50),
    sourceReference:identifier, status:z.enum(["draft","active","archived"]),
  }).strict().superRefine((product,ctx)=>{
    if(product.pricingApproved && product.priceMnt===null)ctx.addIssue({code:"custom",message:"Approved price cannot be unknown."});
    if(product.saleMnt!==null && (product.priceMnt===null || product.saleMnt>=product.priceMnt))ctx.addIssue({code:"custom",message:"Sale must be below regular price."});
    if(product.saleApproved && (product.saleMnt===null || !product.saleStartsAt || !product.saleEndsAt || product.saleEndsAt<=product.saleStartsAt))ctx.addIssue({code:"custom",message:"Approved sale requires a valid interval."});
  })).max(1000),
}).strict();
export type CatalogBatch=z.infer<typeof catalogBatchSchema>;
export const acknowledgementSchema=z.object({eventId:z.uuid(),externalOrderId:identifier,accepted:z.literal(true)}).strict();
export type IntegrationAcknowledgement=z.infer<typeof acknowledgementSchema>;
export type OrderEnvelope={
  version:1;eventId:string;eventType:"order.created"|"payment.updated";
  order:{id:string;number:string;currency:"MNT";totalMnt:number;paymentStatus:string;paymentMethod:string;
    customer:{name:string;phone:string;email:string|null};delivery:{region:string;address:string};notes:string;
    items:{productId:string;name:string;quantity:number;unitMnt:number;sku:string|null;model:string|null}[];
    installation:{address:string;preferredDate:string|null;preferredTime:string;instructions:string;status:string}|null;
  };
};
export class IntegrationUnavailable extends Error {
  constructor() {super("Internal system integration is not configured; no external request was made.");}
}
export interface InternalSystemAdapter {
  readonly system:string;
  readonly capabilities:{catalogRead:boolean;orderWrite:boolean;paymentWrite:boolean;externalInventoryReservation:boolean};
  readCatalog(cursor:string|null):Promise<CatalogBatch>;
  deliverOrder(event:OrderEnvelope):Promise<IntegrationAcknowledgement>;
}
export interface InventoryGateway {
  readonly authority:"external";
  readonly configured:boolean;
  reserve(request:{orderId:string;idempotencyKey:string;items:{externalProductId:string;quantity:number}[]}):Promise<{reference:string;expiresAt:string}>;
  release(reference:string,idempotencyKey:string):Promise<void>;
}
