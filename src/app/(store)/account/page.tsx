import Link from "next/link";
import { currentAccount } from "@/server/auth";
import { database } from "@/server/database";
import { AccountForm, LogoutButton } from "@/components/account-form";
import { PageIntro } from "@/components/page-intro";
import { Card, ButtonLink } from "@/components/ui";
import { money } from "@/domain/checkout";
export const metadata = { title: "Миний бүртгэл", robots: { index: false, follow: false } };
export default async function AccountPage() {
  const account = await currentAccount();
  if (!account) return <div className="container"><PageIntro label="МИНИЙ ХЭСЭГ" title="Тавтай морил." description="Бүртгэлээрээ нэвтэрч захиалгуудаа хараарай." /><AccountForm /></div>;
  const orders = (await (await database()).query<{id:string;number:string;total_mnt:string}>(`SELECT id,number,total_mnt FROM orders WHERE account_id=$1 ORDER BY created_at DESC LIMIT 50`,[account.id])).rows;
  return <div className="container section"><PageIntro label="МИНИЙ ХЭСЭГ" title="Миний бүртгэл" description={account.email} /><div className="stack"><LogoutButton /><ButtonLink href="/checkout">Захиалгаа үргэлжлүүлэх</ButtonLink><h2>Миний захиалгууд</h2>{orders.length ? orders.map(order=><Card key={order.id}><Link href={`/orders/${order.id}`}>{order.number}</Link><p>{money(Number(order.total_mnt))}</p></Card>) : <p className="muted">Захиалга хараахан байхгүй байна.</p>}</div></div>;
}
