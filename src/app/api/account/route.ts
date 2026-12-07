import { cookies } from "next/headers";
import { accountCookie, currentAccount } from "@/server/auth";
import { authenticate, accountTokenHash, credentialsSchema } from "@/server/accounts";
import { database } from "@/server/database";
import { body, failure, json, rateLimit, verifyOrigin } from "@/server/http";
import { CommerceError } from "@/server/commerce";
export const runtime = "nodejs";

export async function GET() {
  try {
    const account = await currentAccount();
    const orders = account ? (await (await database()).query(`SELECT id,number,total_mnt FROM orders WHERE account_id=$1 ORDER BY created_at DESC LIMIT 50`,[account.id])).rows : [];
    return json({ account, orders });
  } catch (error) { return failure(error); }
}
export async function POST(request: Request) {
  try {
    verifyOrigin(request);
    await rateLimit("account:global", 40);
    const parsed = credentialsSchema.safeParse(await body(request));
    if (!parsed.success) throw new CommerceError("Бүртгэлийн нэр, утас, имэйл болон 12–128 тэмдэгттэй нууц үгээ шалгана уу.");
    await rateLimit(`account:${accountTokenHash(parsed.data.email)}`, 5);
    const jar = await cookies();
    const result = await authenticate(await database(), parsed.data, jar.get(accountCookie)?.value);
    jar.set(accountCookie, result.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return json({ account: result.account }, parsed.data.mode === "register" ? 201 : 200);
  } catch (error) { return failure(error); }
}
export async function DELETE(request: Request) {
  try {
    verifyOrigin(request);
    const jar = await cookies(), token = jar.get(accountCookie)?.value;
    if (token) await (await database()).query(`DELETE FROM account_sessions WHERE token_hash=$1`, [accountTokenHash(token)]);
    jar.delete(accountCookie);
    return json({ loggedOut: true });
  } catch (error) { return failure(error); }
}
