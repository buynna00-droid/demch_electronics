import { z } from "zod";
export const methods = ["qpay", "socialpay", "card", "bank-transfer", "cod", "carepay"] as const;
export type PaymentMethod = typeof methods[number];
export const paymentNames: Record<PaymentMethod, string> = { qpay: "QPay", socialpay: "SocialPay", card: "Банкны карт", "bank-transfer": "Банкны шилжүүлэг", cod: "Хүргэлтийн үед төлөх", carepay: "Carepay — Хувааж төлөх боломж" };
const text = (min: number, max: number) => z.string().trim().min(min).max(max);
export const checkoutSchema = z.object({
  idempotencyKey: z.uuid(), quote: z.string().regex(/^[a-f0-9]{64}$/),
  name: text(2, 100), phone: z.string().trim().regex(/^\+?\d[\d ]{6,21}\d$/),
  email: z.union([z.literal(""), z.email().max(254)]),
  region: z.enum(["ulaanbaatar", "rural"]), address: text(10, 500), notes: text(0, 1000),
  delivery: z.object({ preferredDate: z.union([z.literal(""), z.iso.date()]), preferredTime: text(0, 100) }).strict().default({preferredDate:"",preferredTime:""}),
  paymentMethod: z.enum(methods),
  installation: z.object({ requested: z.boolean(), productIds: z.array(text(1,100)).max(50).optional(), address: text(0, 500), preferredDate: z.union([z.literal(""), z.iso.date()]), preferredTime: text(0, 100), instructions: text(0, 1000) }).strict(),
}).strict().superRefine((value, ctx) => {
  if (value.installation.requested && value.installation.address.length < 10) ctx.addIssue({ code: "custom", path: ["installation", "address"], message: "Суурилуулах хаягийг дэлгэрэнгүй оруулна уу." });
  if (value.installation.preferredDate && value.installation.preferredDate < new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ulaanbaatar", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())) ctx.addIssue({ code: "custom", path: ["installation", "preferredDate"], message: "Өнгөрсөн өдөр сонгох боломжгүй." });
  if (value.delivery.preferredDate && value.delivery.preferredDate < new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ulaanbaatar", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())) ctx.addIssue({ code: "custom", path: ["delivery", "preferredDate"], message: "Өнгөрсөн өдөр сонгох боломжгүй." });
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export const cartMutationSchema = z.object({ productId: text(1, 100), quantity: z.number().int().min(0).max(99) }).strict();
export const cartPreferencesSchema = z.object({region:z.enum(["ulaanbaatar","rural"]),installation:z.boolean(),installationProductIds:z.array(text(1,100)).max(50).optional()}).strict();
export type CartPreferences = z.infer<typeof cartPreferencesSchema>;
export function canRequestInstallation(line: {installationEligible:boolean|null}) { return line.installationEligible !== false; }
export function installationSelection(lines: {productId:string;installationEligible:boolean|null;installationRequired:boolean}[], preferences:CartPreferences) {
  return lines.filter(line=>canRequestInstallation(line) && (line.installationRequired || (preferences.installation && (preferences.installationProductIds === undefined || preferences.installationProductIds.includes(line.productId))))).map(line=>line.productId);
}
export function money(value: number | null) { return value === null ? "Баталгаажуулж байна" : `${new Intl.NumberFormat("mn-MN").format(value)}₮`; }
