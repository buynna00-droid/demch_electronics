import { PaymentStatusBadge, OrderPaymentInstructions, OrderDeliveryAndDocuments } from "@/components/order-payment";
import { notFound } from "next/navigation";
import { currentAccount } from "@/server/auth";
import { guest } from "@/server/http";
import { database } from "@/server/database";
import { ownedOrder } from "@/server/commerce";
import { money,paymentNames,type PaymentMethod } from "@/domain/checkout";
import { Badge,ButtonLink,Card } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import styles from "@/components/commerce.module.css";
export const metadata = { title:"Захиалгын мэдээлэл", robots:{index:false,follow:false} };
export default async function OrderPage({params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id)) notFound();
  const session = await guest();
  const account = await currentAccount();
  if (!session && !account) notFound();
  const order = await ownedOrder(await database(),session ?? "",id,account?.id);
  if (!order) notFound();
  return <div className="container"><PageIntro label="ЗАХИАЛГА ХАДГАЛАГДЛАА" title="Захиалгыг хүлээн авлаа." description="Төлбөр, хүргэлт болон суурилуулалтын цаг тусдаа баталгаажна." /><div className={styles.layout}><Card className="stack"><h2>Захиалгын дугаар</h2><p className={styles.orderNumber}>{order.number}</p><PaymentStatusBadge status={order.payment_status} />{order.items.map(item => <div key={item.product_id}><h3>{item.name}</h3><p>{item.quantity} × {money(item.unit_mnt)}</p></div>)}<dl className={styles.totals}><div><dt>Бүтээгдэхүүн</dt><dd>{money(Number(order.subtotal_mnt))}</dd></div><div><dt>Хөнгөлөлт</dt><dd>{money(Number(order.discount_mnt))}</dd></div><div><dt>Нийт</dt><dd>{money(Number(order.total_mnt))}</dd></div></dl><h3>Хүргэлтийн мэдээлэл</h3><p>{order.customer_name} · {order.phone}</p><p>{order.address}</p>{order.notes && <p>{order.notes}</p>}<OrderDeliveryAndDocuments delivery={order.delivery} documents={order.documents} />{order.installation && <div className="stack"><h3>Суурилуулалтын хүсэлт</h3><Badge tone="warning">Хүсэлт бүртгэгдсэн — цаг баталгаажаагүй</Badge><p>{order.installation.address}</p>{order.installation.preferred_date && <p>Хүссэн өдөр: {order.installation.preferred_date}</p>}<p>{order.installation.preferred_time}</p><p>{order.installation.instructions}</p></div>}</Card><Card className={styles.summary}><h2>{paymentNames[order.method as PaymentMethod]}</h2><OrderPaymentInstructions status={order.payment_status} method={order.method} instructions={order.instructions} number={order.number} /><p className="small muted">Автомат имэйл, SMS илгээгээгүй. Энэ browser дахь хувийн session-аар захиалгаа дахин үзэж болно.</p><ButtonLink href="/products">Бүтээгдэхүүн үзэх</ButtonLink><ButtonLink href="tel:90371313" variant="secondary">Захиалгын талаар лавлах</ButtonLink></Card></div></div>;
}
