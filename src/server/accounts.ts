import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { z } from "zod";
import type { Database, Sql } from "./db.ts";
import { CommerceError } from "./commerce.ts";

const credentialFields = {
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  password: z.string().min(12).max(128),
};
export const credentialsSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("login"), ...credentialFields }).strict(),
  z.object({ mode: z.literal("register"), ...credentialFields, name: z.string().trim().min(2).max(100), phone: z.string().trim().regex(/^\+?\d[\d ]{6,21}\d$/) }).strict(),
]);
export type Account = { id: string; email: string; name: string | null; phone: string | null };
export const accountTokenHash = (value: string) => createHash("sha256").update(value).digest("hex");
function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => error ? reject(error) : resolve(key)));
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await derive(password, salt)).toString("hex")}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [salt, encoded] = stored.split(":");
  if (!/^[a-f0-9]{32}$/.test(salt ?? "") || !/^[a-f0-9]{128}$/.test(encoded ?? "")) return false;
  return timingSafeEqual(await derive(password, salt), Buffer.from(encoded, "hex"));
}
export async function accountForToken(sql: Sql, token: string | undefined): Promise<Account | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return (await sql.query<Account>(`SELECT a.id,a.email,a.name,a.phone FROM account_sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=$1 AND s.expires_at>now()`, [accountTokenHash(token)])).rows[0] ?? null;
}
export async function authenticate(db: Database, raw: unknown, previousToken?: string) {
  const parsed = credentialsSchema.safeParse(raw);
  if (!parsed.success) throw new CommerceError("Бүртгэлийн нэр, утас, имэйл болон 12–128 тэмдэгттэй нууц үгээ шалгана уу.");
  const { email, password } = parsed.data;
  let account: Account;
  if (parsed.data.mode === "register") {
    const stored = await hashPassword(password);
    const result = await db.query<Account>(`INSERT INTO accounts(id,email,password_hash,name,phone) VALUES($1,$2,$3,$4,$5) ON CONFLICT(email) DO NOTHING RETURNING id,email,name,phone`, [randomUUID(),email,stored,parsed.data.name,parsed.data.phone]);
    if (!result.rows[0]) throw new CommerceError("Бүртгэл үүсгэх боломжгүй. Өмнө бүртгүүлсэн бол нэвтэрнэ үү.", 409);
    account = result.rows[0];
  } else {
    const row = (await db.query<Account & { password_hash: string }>(`SELECT id,email,name,phone,password_hash FROM accounts WHERE email=$1`, [email])).rows[0];
    // Unknown accounts still perform the same expensive password derivation.
    const valid = await verifyPassword(password, row?.password_hash ?? `${"0".repeat(32)}:${"0".repeat(128)}`);
    if (!row || !valid) throw new CommerceError("Имэйл эсвэл нууц үг буруу байна.", 401);
    account = { id: row.id, email: row.email, name: row.name, phone: row.phone };
  }
  const token = randomBytes(32).toString("hex");
  await db.transaction(async sql => {
    if (previousToken) await sql.query(`DELETE FROM account_sessions WHERE token_hash=$1`, [accountTokenHash(previousToken)]);
    await sql.query(`DELETE FROM account_sessions WHERE expires_at<=now()`);
    await sql.query(`INSERT INTO account_sessions(token_hash,account_id,expires_at) VALUES($1,$2,now()+interval '30 days')`, [accountTokenHash(token),account.id]);
  });
  return { account, token };
}
