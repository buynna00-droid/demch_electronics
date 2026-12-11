"use client";
import Link from "next/link";
import { Truck, Info, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "./cart-provider";
import { CartProductRow } from "./cart-product-row";
import { money } from "@/domain/checkout";
import styles from "./commerce.module.css";
import glass from "./liquid-glass.module.css";

export function CartView({ compact = false, onContinue }: { compact?: boolean; onContinue?: () => void }) {
  const { cart, loading, busy, error, reload, preferences } = useCart();
  if (loading) return <p role="status">Сагс ачаалж байна…</p>;
  if (!cart) {
    return (
      <div className="stack">
        <p role="alert" className={glass.alertBox}>{error || "Сагс ачаалж чадсангүй."}</p>
        <button type="button" className={glass.glossyButton} onClick={reload}>Дахин оролдох</button>
      </div>
    );
  }
  return (
    <div className="stack">
      {error && <p role="alert" className={glass.alertBox}>{error}</p>}
      {cart.lines.length ? (
        <div className={`${styles.layout} ${compact ? styles.compactLayout : ""}`}>
          <div className="stack">
            {cart.lines.map(line => <CartProductRow key={line.productId} line={line} />)}
            <div className={`${styles.form} ${styles.cartServices}`}>
              <h3>Хүргэлт, суурилуулалт</h3>
              <label>
                <span><Truck size={16} aria-hidden="true" /> Хүргэлтийн байршил</span>
                <select
                  disabled={busy}
                  value={cart.preferences.region}
                  onChange={event => preferences({ ...cart.preferences, region: event.target.value as "ulaanbaatar" | "rural" })}
                >
                  <option value="ulaanbaatar">Улаанбаатар — үнэгүй хүргэлт</option>
                  <option value="rural">Орон нутаг — тээврийн нөхцөл тохиролцоно</option>
                </select>
              </label>
            </div>
            <div className={styles.serviceNote}>
              <Info size={18} aria-hidden="true" />
              <div>
                <strong>Анхаарах зүйл</strong>
                <p>Улаанбаатарт бүтээгдэхүүний хүргэлт үнэгүй. Суурилуулалтын төлбөр, нөхцөл, хүссэн цагийг ажилтантай тусад нь тохиролцоно. Төлбөртэй суурилуулалтын зардал сагсны дүнд ороогүй.</p>
              </div>
            </div>
          </div>

          <div className={styles.summary}>
            <div className={glass.orb} aria-hidden="true">
              <ShoppingBag size={28} strokeWidth={2.1} />
            </div>
            <h2>Сагсны дүн</h2>
            <dl className={styles.totals}>
              <div><dt>Бүтээгдэхүүн</dt><dd>{money(cart.subtotal)}</dd></div>
              {!!cart.discount && <div><dt>Хөнгөлөлт</dt><dd>{money(cart.discount)}</dd></div>}
              <div><dt>Хүргэлт</dt><dd>{cart.preferences.region === "ulaanbaatar" ? "Үнэгүй" : "Тохиролцоно"}</dd></div>
              <div><dt>Нийт</dt><dd>{cart.preferences.region === "ulaanbaatar" ? money(cart.total) : "Тээврийн төлбөр тооцоогүй"}</dd></div>
            </dl>
            {!cart.ready && <p className="small muted">Үнэ, нөөц баталгаажсан үед захиалга үүсгэнэ.</p>}
            {onContinue ? (
              <button type="button" className={glass.glossyButton} disabled={busy} onClick={onContinue}>
                <span>Захиалга үргэлжлүүлэх</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            ) : (
              <Link href="/checkout" className={glass.glossyButton}>
                <span>Захиалга үргэлжлүүлэх</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
            <Link href="/products" className={glass.glassButton}>Худалдан авалт үргэлжлүүлэх</Link>
            <p className="small muted" style={{ textAlign: "center" }}>Сагс энэ төхөөрөмжид 30 хоног хадгалагдана.</p>
          </div>
        </div>
      ) : (
        <div className={compact ? glass.stageEmbedded : glass.stage}>
          {!compact && (
            <>
              <span className={glass.splashLeft} aria-hidden="true" />
              <span className={glass.splashRight} aria-hidden="true" />
              <span className={`${glass.droplet} ${glass.drop1}`} aria-hidden="true" />
              <span className={`${glass.droplet} ${glass.drop2}`} aria-hidden="true" />
              <span className={`${glass.droplet} ${glass.drop3}`} aria-hidden="true" />
              <span className={`${glass.droplet} ${glass.drop4}`} aria-hidden="true" />
            </>
          )}
          <div className={`${glass.glassCard} ${compact ? glass.glassCardEmbedded : ""}`}>
            <div className={glass.orb} aria-hidden="true">
              <ShoppingBag size={28} strokeWidth={2.1} />
            </div>
            <h2 className={glass.cardTitle}>Таны сагс хоосон байна.</h2>
            <p className={glass.cardSubtitle}>Бүтээгдэхүүнээ сонгож сагсандаа нэмээрэй.</p>
            <div style={{ marginTop: 22 }}>
              <Link href="/products" className={glass.glossyButton}>Бүтээгдэхүүн үзэх</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
