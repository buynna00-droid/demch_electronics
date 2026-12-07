import { database } from "@/server/database";
import { currentAccount } from "@/server/auth";
import { ensureCart, readCart, mutateCart, saveCartPreferences, CommerceError } from "@/server/commerce";
import { body, failure, guest, json, rateLimit, verifyOrigin } from "@/server/http";
import { cartMutationSchema } from "@/domain/checkout";
export const runtime = "nodejs";
export async function GET(request: Request) {
  try {
    if (request.headers.get("x-demch-request") !== "1") throw new CommerceError("Зөвшөөрөгдөөгүй хүсэлт.", 403);
    await rateLimit("cart-read-global", 600);
    const session = (await guest(true))!;
    const db = await database(); await ensureCart(db,session);
    return json(await readCart(db,session,(await currentAccount())?.id));
  } catch (error) { return failure(error); }
}
async function update(request: Request, mode: "add" | "set") {
  try {
    verifyOrigin(request);
    await rateLimit("cart-mutation-global", 600);
    const parsed = cartMutationSchema.safeParse(await body(request));
    if (!parsed.success) throw new CommerceError("Бүтээгдэхүүн, тоо ширхэгээ шалгана уу.");
    const session = (await guest(true))!; await rateLimit(`cart:${session}`, 60);
    return json(await mutateCart(await database(),session,parsed.data.productId,parsed.data.quantity,mode));
  } catch (error) { return failure(error); }
}
export const POST = (request: Request) => update(request,"add");
export const PATCH = (request: Request) => update(request,"set");
export async function PUT(request: Request) {
  try {
    verifyOrigin(request);
    const session=(await guest(true))!;
    await rateLimit(`cart:${session}`,60);
    return json(await saveCartPreferences(await database(),session,await body(request)));
  } catch(error) { return failure(error); }
}
