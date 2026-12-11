"use client";
import { canRequestInstallation } from "@/domain/checkout";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, RefreshCw } from "lucide-react";
import { useCart } from "./cart-provider";
import { checkoutSchema, money, installationSelection } from "@/domain/checkout";
import type { PaymentOption } from "@/server/payments";
import type { Account } from "@/server/accounts";
import { CartThumbnail } from "./cart-thumbnail";
import styles from "./commerce.module.css";
import glass from "./liquid-glass.module.css";

export function CheckoutForm({ payments, account, compact = false, onAuthenticationRequired }: { payments: PaymentOption[]; account: Account; compact?: boolean; onAuthenticationRequired?: () => void }) {
  const { cart, loading, error: cartError, reload } = useCart();
  const router = useRouter();
  const [stage, setStage] = useState<"details" | "payment">("details");
  const [regionChoice, setRegion] = useState<string | null>(null);
  const [installationChoice, setRequested] = useState<boolean | null>(null);
  const region = regionChoice ?? cart?.preferences.region ?? "ulaanbaatar";
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const canInstall = cart?.lines.some(canRequestInstallation) ?? false;
  const mustInstall = cart?.lines.some(line => line.installationRequired) ?? false;
  const selectedInstallationIds = cart
    ? installationSelection(cart.lines, installationChoice === null ? cart.preferences : { region: cart.preferences.region, installation: installationChoice })
    : [];
  const needsInstallation = selectedInstallationIds.length > 0;
  const enabled = payments.some(payment => payment.enabled);

  if (loading && !cart) return <p role="status">Сагс ачаалж байна…</p>;
  if (!cart) {
    return (
      <div className="stack">
        <p role="alert" className={glass.alertBox}>{cartError || "Сагс ачаалж чадсангүй."}</p>
        <button type="button" className={glass.glossyButton} onClick={reload}>Дахин оролдох</button>
      </div>
    );
  }
  if (!cart.lines.length) {
    return (
      <div className={`${glass.glassCard} ${compact ? glass.glassCardEmbedded : ""}`} style={{ marginInline: "auto", marginTop: 40 }}>
        <div className={glass.orb} aria-hidden="true">
          <CreditCard size={28} strokeWidth={2.1} />
        </div>
        <h2 className={glass.cardTitle}>Сагс хоосон байна.</h2>
        <div className={glass.formStack}>
          {cart.lastOrder && <Link href={`/orders/${cart.lastOrder.id}`} className={glass.glassButton}>Сүүлийн захиалгаа үзэх</Link>}
          <Link href="/products" className={glass.glossyButton}>Бүтээгдэхүүн сонгох</Link>
        </div>
      </div>
    );
  }

  return (
    <form
      className={`${styles.form} ${styles.layout} ${compact ? styles.compactLayout : ""}`}
      onSubmit={async event => {
        event.preventDefault();
        if (sending) return;
        if (compact && stage === "details") {
          setStage("payment");
          return;
        }
        setError("");
        const form = new FormData(event.currentTarget);
        const value = (key: string) => String(form.get(key) ?? "");
        let idempotencyKey: string;
        try {
          idempotencyKey = sessionStorage.getItem(`demch-checkout:${cart.quote}`) || crypto.randomUUID();
          sessionStorage.setItem(`demch-checkout:${cart.quote}`, idempotencyKey);
        } catch {
          setError("Захиалгын давтан илгээлтийг хамгаалахын тулд browser session storage шаардлагатай.");
          return;
        }
        const payload = {
          idempotencyKey,
          quote: cart.quote,
          name: value("name"),
          phone: value("phone"),
          email: account.email,
          region: value("region"),
          address: value("address"),
          notes: value("notes"),
          delivery: { preferredDate: value("deliveryDate"), preferredTime: value("deliveryTime") },
          paymentMethod: value("paymentMethod"),
          installation: {
            requested: needsInstallation,
            productIds: needsInstallation ? selectedInstallationIds : [],
            address: needsInstallation ? value("installationAddress") : "",
            preferredDate: needsInstallation ? value("preferredDate") : "",
            preferredTime: needsInstallation ? value("preferredTime") : "",
            instructions: needsInstallation ? value("instructions") : "",
          },
        };
        const parsed = checkoutSchema.safeParse(payload);
        if (!parsed.success) {
          setError("Нэр, утас, хаяг, төлбөрийн арга болон суурилуулалтын талбаруудаа шалгана уу.");
          return;
        }
        setSending(true);
        try {
          const response = await fetch("/api/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(parsed.data),
          });
          const data = await response.json();
          if (response.status === 401) {
            onAuthenticationRequired?.();
            router.refresh();
            throw new Error(data.error);
          }
          if (!response.ok) throw new Error(data.error);
          sessionStorage.removeItem(`demch-checkout:${cart.quote}`);
          router.push(data.url);
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Хариу ирсэнгүй. Ижил мэдээллээр дахин оролдвол захиалга давхардахгүй.");
          setSending(false);
        }
      }}
    >
      <div className="stack">
        <p className="small muted">Захиалгын мэдээлэлд ашиглах бүртгэл: {account.email}</p>
        <div className="stack" style={{ display: compact && stage === "payment" ? "none" : undefined }}>
          <fieldset disabled={sending}>
            <legend>Холбоо барих мэдээлэл</legend>
            <label>Овог, нэр<input name="name" defaultValue={account.name ?? ""} autoComplete="name" required minLength={2} maxLength={100} /></label>
            <label>Утас<input name="phone" defaultValue={account.phone ?? ""} type="tel" autoComplete="tel" required maxLength={24} pattern={"\\+?\\d[\\d ]{6,21}\\d"} /></label>
            <label>Бүртгэлтэй имэйл<input name="email" type="email" value={account.email} readOnly autoComplete="email" maxLength={254} /></label>
          </fieldset>

          <fieldset disabled={sending}>
            <legend>Хүргэлтийн мэдээлэл</legend>
            <label>
              Байршил
              <select name="region" value={region} onChange={event => setRegion(event.target.value)}>
                <option value="ulaanbaatar">Улаанбаатар</option>
                <option value="rural">Орон нутаг</option>
              </select>
            </label>
            <label>Дэлгэрэнгүй хаяг<textarea name="address" autoComplete="street-address" required minLength={10} maxLength={500} /></label>
            <label>Хүргүүлэх хүссэн өдөр<input name="deliveryDate" type="date" /></label>
            <label>
              Тохиромжтой цаг
              <select name="deliveryTime" defaultValue="">
                <option value="">Сонгохгүй</option>
                <option>Өглөө</option>
                <option>Өдөр</option>
                <option>Орой</option>
              </select>
            </label>
            <p className="small muted">Хүссэн өдөр, цагийг ажилтан баталгаажуулна.</p>
            <label>Захиалгын нэмэлт тайлбар<textarea name="notes" maxLength={1000} /></label>
            {region === "rural" && (
              <p className={styles.warning}>
                Тээврийн төлбөр, нөхцөлийг ажилтантай тохиролцоно уу. Орон нутгийн онлайн checkout одоогоор идэвхгүй. <a href="tel:90371313">90371313</a>
              </p>
            )}
          </fieldset>

          <fieldset disabled={sending}>
            <legend>Суурилуулалтын хүсэлт</legend>
            <label className={styles.choice}>
              <input type="checkbox" checked={needsInstallation} disabled={!canInstall || mustInstall} onChange={event => setRequested(event.target.checked)} />
              <span>Мэргэжлийн суурилуулалт хүсэх{mustInstall && " (энэ бүтээгдэхүүнд шаардлагатай)"}</span>
            </label>
            {!canInstall && <p className="small muted">Энэ сагсны бүтээгдэхүүнүүдийн суурилуулалтын нөхцөл баталгаажаагүй. Ажилтнаас лавлана уу.</p>}
            {needsInstallation && (
              <>
                <label>Суурилуулах хаяг<textarea name="installationAddress" required minLength={10} maxLength={500} /></label>
                <label>Хүссэн өдөр (заавал биш)<input name="preferredDate" type="date" /></label>
                <label>Хүссэн цаг (заавал биш)<input name="preferredTime" maxLength={100} /></label>
                <label>Нэмэлт заавар<textarea name="instructions" maxLength={1000} /></label>
              </>
            )}
            <p className="small muted">Хүсэлт хадгалагдах боловч цаг автоматаар баталгаажихгүй. Ажилтан холбогдож тохиролцоно.</p>
          </fieldset>

          {compact && (
            <button type="submit" className={glass.glossyButton}>
              <span>Төлбөрийн сонголт руу</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          )}
        </div>

        <fieldset disabled={sending || (compact && stage === "details")} style={{ display: compact && stage === "details" ? "none" : undefined }}>
          <legend>Төлбөрийн арга</legend>
          {payments.map(payment => (
            <label className={styles.choice} key={payment.id}>
              <input type="radio" name="paymentMethod" value={payment.id} disabled={!payment.enabled} required />
              <span>
                <strong>{payment.name}</strong>
                <small>{payment.reason}</small>
              </span>
            </label>
          ))}
          {!enabled && <p className={styles.warning}>Төлбөрийн арга хараахан идэвхжээгүй тул захиалга үүсгэх боломжгүй.</p>}
          <p className="small muted">Төлбөрийн арга сонгох нь төлбөр төлөгдсөн гэсэн үг биш.</p>
          <p className="small muted">И-Баримт, имэйл илгээх холболт бэлтгэгдэж байна.</p>
        </fieldset>

        {compact && stage === "payment" && (
          <button type="button" className={glass.glassButton} disabled={sending} onClick={() => setStage("details")}>
            Хүргэлтийн мэдээлэл засах
          </button>
        )}
      </div>

      <div className={styles.summary} style={{ display: compact && stage === "details" ? "none" : undefined }}>
        <div className={glass.orb} aria-hidden="true">
          <CheckCircle2 size={28} strokeWidth={2.1} />
        </div>
        <h2>Захиалгаа шалгах</h2>
        {cart.lines.map(line => (
          <div key={line.productId} className={styles.checkoutLine}>
            <CartThumbnail line={line} />
            <div>
              <p>{line.name} × {line.quantity}</p>
              <p className="small muted">{money(line.unit === null ? null : line.unit * line.quantity)}</p>
              {line.issue && <p className={styles.warning}>{line.issue}</p>}
            </div>
          </div>
        ))}
        <dl className={styles.totals}>
          <div><dt>Бүтээгдэхүүн</dt><dd>{money(cart.subtotal)}</dd></div>
          <div><dt>Хөнгөлөлт</dt><dd>{money(cart.discount)}</dd></div>
          <div><dt>Хүргэлт</dt><dd>{region === "ulaanbaatar" ? "Үнэгүй" : "Тохиролцоно"}</dd></div>
          <div><dt>Нийт</dt><dd>{region === "ulaanbaatar" ? money(cart.total) : "Тооцоогүй"}</dd></div>
        </dl>
        {error && <p role="alert" className={glass.alertBox}>{error}</p>}
        {!cart.ready && <p className={styles.warning}>Үнэ, нөөц баталгаажсан үед захиалга үүсгэнэ.</p>}
        <button
          type="submit"
          className={glass.glossyButton}
          disabled={sending || loading || !cart.ready || !enabled || region !== "ulaanbaatar"}
        >
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>{sending ? "Захиалга хадгалж байна…" : "Захиалга үүсгэх"}</span>
        </button>
        <button type="button" className={glass.glassButton} disabled={sending} onClick={reload}>
          <RefreshCw size={15} aria-hidden="true" />
          <span>Үнэ, нөөц шинэчлэх</span>
        </button>
        {!compact && <Link href="/cart" className={glass.glassButton}>Сагс руу буцах</Link>}
        <p className="small muted" style={{ textAlign: "center" }}>
          Захиалга хадгалагдсаны дараа дугаар гарна. Төлбөр болон суурилуулалтын цаг тусдаа баталгаажна. Төлбөртэй суурилуулалтын зардал захиалгын дүнд ороогүй бөгөөд ажилтантай тусад нь тохиролцоно.
        </p>
      </div>
    </form>
  );
}
