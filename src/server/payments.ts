import { methods, paymentNames, type PaymentMethod } from "../domain/checkout.ts";
export type PaymentOption = { id: PaymentMethod; name: string; enabled: boolean; reason: string; instructions: Record<string, string> };
export function paymentOptions(env: NodeJS.ProcessEnv = process.env): PaymentOption[] {
  return methods.filter(id => id !== "card").map((id): PaymentOption => {
    const enabled = id === "cod" ? env.ENABLE_COD === "true" : id === "bank-transfer" ? env.ENABLE_BANK_TRANSFER === "true" && !!env.BANK_NAME?.trim() && !!env.BANK_ACCOUNT?.trim() && !!env.BANK_BENEFICIARY?.trim() : false;
    return { id, name: paymentNames[id], enabled, reason: enabled ? (id === "cod" ? "Төлбөр төлөгдөөгүй төлөвтэй захиалга бүртгэнэ." : "Банкны мэдээлэл захиалгын дараа харагдана. Шилжүүлгийг ажилтан баталгаажуулна.") : id === "carepay" ? "Тусдаа санхүүжилтийн сонголт. Нөхцөл, холболт баталгаажуулж байна." : "Одоогоор идэвхжээгүй.", instructions: id === "bank-transfer" && enabled ? { bank: env.BANK_NAME!, account: env.BANK_ACCOUNT!, beneficiary: env.BANK_BENEFICIARY! } : {} };
  });
}
