import { database } from "@/server/database";
import { currentAccount } from "@/server/auth";
import { createOrder, CommerceError } from "@/server/commerce";
import { paymentOptions } from "@/server/payments";
import { body, failure, guest, json, rateLimit, verifyOrigin } from "@/server/http";
export const runtime = "nodejs";
export async function GET() {
  try {
    const account=await currentAccount();
    if(!account)throw new CommerceError("Захиалгаа үргэлжлүүлэхийн тулд нэвтэрнэ үү.",401);
    return json({account,payments:paymentOptions().map(method=>({...method,instructions:{}}))});
  }catch(error){return failure(error);}
}
export async function POST(request: Request) {
  try {
    verifyOrigin(request);
    const account = await currentAccount();
    if (!account) throw new CommerceError("Захиалга өгөхийн тулд бүртгүүлэх эсвэл нэвтэрнэ үү.", 401);
    const session = await guest();
    if (!session) throw new CommerceError("Эхлээд сагсаа нээнэ үү.", 401);
    await rateLimit(`checkout:${session}`, 10);
    const raw=await body(request);
    if(!raw || typeof raw!=="object" || Array.isArray(raw))throw new CommerceError("Захиалгын мэдээллээ шалгана уу.");
    const result = await createOrder(await database(),session,{...raw,email:account.email},paymentOptions(),account.id);
    return json({ url: `/orders/${result.id}`, replayed: result.replayed }, result.replayed ? 200 : 201);
  } catch (error) { return failure(error); }
}
