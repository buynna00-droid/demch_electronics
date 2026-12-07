import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { CommerceError, hash } from "./commerce.ts";
import { database } from "./database.ts";

const cookieName = "demch_guest";
export async function guest(create = false) {
  const jar = await cookies();
  let token = jar.get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    if (!create) return null;
    token = randomBytes(32).toString("hex");
    jar.set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60*60*24*30 });
  }
  return hash(token);
}
export function verifyOrigin(request: Request) {
  const expected = process.env.APP_ORIGIN || (process.env.NODE_ENV !== "production" ? new URL(request.url).origin : "");
  if (!expected || request.headers.get("origin") !== expected || request.headers.get("sec-fetch-site") === "cross-site") throw new CommerceError("Хүсэлтийн эх сурвалж зөвшөөрөгдөөгүй.", 403);
}
export async function body(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) throw new CommerceError("JSON хүсэлт шаардлагатай.", 415);
  const reader = request.body?.getReader();
  if (!reader) throw new CommerceError("Хоосон хүсэлт.");
  const chunks: Uint8Array[] = []; let size = 0;
  for (;;) { const { value, done } = await reader.read(); if (done) break; size += value.byteLength; if (size > 16_384) { await reader.cancel(); throw new CommerceError("Хүсэлт хэт том байна.", 413); } chunks.push(value); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw new CommerceError("Хүсэлтийн бүтэц буруу."); }
}
export async function rateLimit(key: string, limit: number) {
  const db = await database();
  const result = await db.query<{ hits: number }>(`INSERT INTO rate_limits(key,window_start,hits) VALUES($1,now(),1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN rate_limits.window_start<now()-interval '1 minute' THEN 1 ELSE rate_limits.hits+1 END, window_start=CASE WHEN rate_limits.window_start<now()-interval '1 minute' THEN now() ELSE rate_limits.window_start END RETURNING hits`, [key]);
  if (result.rows[0].hits > limit) throw new CommerceError("Олон хүсэлт илгээлээ. Нэг минутын дараа дахин оролдоно уу.", 429);
}
export function json(data: unknown, status = 200) { return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } }); }
export function failure(error: unknown) {
  if (error instanceof CommerceError) return json({ error: error.message }, error.status);
  // Avoid logging customer bodies, credentials or provider details.
  console.error("Commerce request failed", error instanceof Error ? error.name : "unknown");
  return json({ error: "Үйлчилгээ түр боломжгүй байна. Дараа дахин оролдоно уу." }, 503);
}
