/** Shared data contracts. Monetary values are integer whole MNT, never floating point. */
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "cancelled";
export type ProductStatus = "draft" | "active" | "archived";
export interface Brand { id: string; name: string }
export interface ProductImage { id: string; productId: string; path: string; altMn: string; position: number; approved: boolean; sourceReference: string | null }
export interface ProductVariant { id: string; productId: string; sku: string | null; model: string | null; attributes: Record<string,string>; priceMnt: number | null; approved: boolean; sourceReference: string | null }
export interface Customer { id: string; name: string; phone: string; email: string | null }
export interface OrderItemSnapshot { productId: string; name: string; quantity: number; regularMnt: number; unitMnt: number; sku: string | null; model: string | null; warrantyMonths: number | null }
export interface ServiceRecord { id: string; customerId: string; orderId: string | null; productId: string; installationDate: string | null; filterType: string | null; status: "pending" | "scheduled" | "completed" | "cancelled"; notes: string }
export interface FilterReplacementSchedule { id: string; serviceId: string; intervalMonths: number | null; nextExpectedDate: string | null; sourceReference: string | null; status: "pending" | "due" | "completed" | "cancelled" }
