"use client";
import { Truck, Info } from "lucide-react";
import { useCart } from "./cart-provider";
import { Button, ButtonLink, Card } from "./ui";
import { CartProductRow } from "./cart-product-row";
import { money } from "@/domain/checkout";
import styles from "./commerce.module.css";

export function CartView({ compact = false, onContinue }: { compact?: boolean; onContinue?: () => void }) {
  const { cart,loading,busy,error,reload,preferences } = useCart();
  if (loading) return <p role="status">Сагс ачаалж байна…</p>;
  if (!cart) return <div className="stack"><p role="alert">{error || "Сагс ачаалж чадсангүй."}</p><Button onClick={reload}>Дахин оролдох</Button></div>;
  return <div className="stack">{error && <p role="alert">{error}</p>}{cart.lines.length ? <div className={`${styles.layout} ${compact ? styles.compactLayout : ""}`}>
    <div className="stack">{cart.lines.map(line=><CartProductRow key={line.productId} line={line} />)}
    <div className={`${styles.form} ${styles.cartServices}`}><h3>Хүргэлт, суурилуулалт</h3><label><span><Truck size={16} aria-hidden="true" /> Хүргэлтийн байршил</span><select disabled={busy} value={cart.preferences.region} onChange={event=>preferences({...cart.preferences,region:event.target.value as "ulaanbaatar"|"rural"})}><option value="ulaanbaatar">Улаанбаатар — үнэгүй хүргэлт</option><option value="rural">Орон нутаг — тээврийн нөхцөл тохиролцоно</option></select></label></div>
    <div className={styles.serviceNote}><Info size={18} aria-hidden="true" /><div><strong>Анхаарах зүйл</strong><p>Улаанбаатарт бүтээгдэхүүний хүргэлт үнэгүй. Суурилуулалтын төлбөр, нөхцөл, хүссэн цагийг ажилтантай тусад нь тохиролцоно. Төлбөртэй суурилуулалтын зардал сагсны дүнд ороогүй.</p></div></div>
    </div>
    <Card className={styles.summary}><h2>Сагсны дүн</h2><dl className={styles.totals}><div><dt>Бүтээгдэхүүн</dt><dd>{money(cart.subtotal)}</dd></div>{!!cart.discount && <div><dt>Хөнгөлөлт</dt><dd>{money(cart.discount)}</dd></div>}<div><dt>Хүргэлт</dt><dd>{cart.preferences.region==="ulaanbaatar" ? "Үнэгүй" : "Тохиролцоно"}</dd></div><div><dt>Нийт</dt><dd>{cart.preferences.region==="ulaanbaatar" ? money(cart.total) : "Тээврийн төлбөр тооцоогүй"}</dd></div></dl>
    {!cart.ready && <p className="small muted">Үнэ, нөөц баталгаажсан үед захиалга үүсгэнэ.</p>}
    {onContinue ? <Button disabled={busy} onClick={onContinue}>Захиалга үргэлжлүүлэх</Button> : <ButtonLink href="/checkout">Захиалга үргэлжлүүлэх</ButtonLink>}
    <ButtonLink href="/products" variant="quiet">Худалдан авалт үргэлжлүүлэх</ButtonLink><p className="small muted">Сагс энэ төхөөрөмжид 30 хоног хадгалагдана.</p></Card>
  </div> : <div className="stack"><h2>Таны сагс хоосон байна.</h2><p className="muted">Бүтээгдэхүүнээ сонгож сагсандаа нэмээрэй.</p><ButtonLink href="/products">Бүтээгдэхүүн үзэх</ButtonLink></div>}</div>;
}
