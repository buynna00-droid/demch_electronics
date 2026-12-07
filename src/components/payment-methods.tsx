import { QrCode, CreditCard, Smartphone, Landmark, Truck, CalendarRange } from "lucide-react";
import { paymentOptions } from "@/server/payments";
import styles from "@/app/home.module.css";
import { MotionGroup } from "./motion-group";

const icons = { card: CreditCard, qpay: QrCode, socialpay: Smartphone, "bank-transfer": Landmark, cod: Truck, carepay: CalendarRange };
export function PaymentMethods() {
  return <MotionGroup repeat className={styles.paymentMethods}>
    <div className={styles.paymentHeading}><h3 className="eyebrow">ТӨЛБӨРИЙН СОНГОЛТУУД</h3></div>
    <div className={styles.paymentGrid} role="list" aria-label="Төлбөрийн сонголтууд">{paymentOptions().map(method => { const Icon = icons[method.id]; return <div key={method.id} className={styles.paymentTile} role="listitem"><span className={styles.paymentIcon}><Icon size={24} strokeWidth={1.5} aria-hidden="true" /></span><strong>{method.id === "carepay" ? "Carepay" : method.name}</strong><small>{method.enabled ? "Боломжтой" : "Холболт хүлээгдэж байна"}</small></div>; })}</div>
  </MotionGroup>;
}
