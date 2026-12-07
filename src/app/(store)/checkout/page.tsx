import { PageIntro, Breadcrumbs } from "@/components/page-intro";
import { CheckoutForm } from "@/components/checkout-form";
import { paymentOptions } from "@/server/payments";
import { currentAccount } from "@/server/auth";
import { AccountForm } from "@/components/account-form";
export const metadata = { title: "Захиалга үүсгэх", robots: { index: false, follow: false } };
export default async function CheckoutPage() {
  const account = await currentAccount();
  return <div className="container"><Breadcrumbs items={[{ label: "Сагс",href:"/cart" },{label:"Захиалга"}]} /><PageIntro label="ЗАХИАЛГЫН МЭДЭЭЛЭЛ" title="Захиалгаа бэлтгэе." description="Худалдан авалт хийхэд бүртгэл шаардлагатай. Зөвлөгөө авах, холбоо барихад бүртгэл шаардахгүй." />{account ? <CheckoutForm account={account} payments={paymentOptions().map(p => ({...p,instructions:{}}))} /> : <AccountForm checkout />}</div>;
}
