import { cookies } from "next/headers";
import { database } from "./database";
import { accountForToken } from "./accounts";

export const accountCookie = "demch_account";
export async function currentAccount() {
  const token = (await cookies()).get(accountCookie)?.value;
  if (!token) return null;
  return accountForToken(await database(), token);
}
