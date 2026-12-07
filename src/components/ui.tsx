import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { ImageOff } from "lucide-react";
import Link from "next/link";
import { AddToCart } from "./add-to-cart";
import { money } from "@/domain/checkout";
import styles from "./ui.module.css";

type Variant = "primary" | "secondary" | "quiet";
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean };
export function Button({ variant = "primary", loading, disabled, className = "", children, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${styles.button} ${styles[variant]} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{loading && <span className={styles.spinner} aria-hidden="true" />}{children}</button>;
}
export function ButtonLink({ variant = "primary", className = "", href = "#", ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant }) {
  return <Link href={href} className={`${styles.button} ${styles[variant]} ${className}`} {...props} />;
}
export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "success" | "warning" | "error"; children: ReactNode }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}
export function Card({ className = "", ...props }: HTMLAttributes<HTMLElement>) {
  return <article className={`${styles.card} ${className}`} {...props} />;
}
export function Field({ id, label, hint, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; hint?: string; error?: string }) {
  const description = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return <div className={styles.field}>
    <label htmlFor={id}>{label}{props.required && <span aria-hidden="true"> *</span>}</label>
    <input id={id} aria-describedby={description} aria-invalid={!!error} {...props} />
    {hint && <p id={`${id}-hint`} className="small muted">{hint}</p>}
    {error && <p id={`${id}-error`} className={styles.errorText}>{error}</p>}
  </div>;
}
export function ProductCard({ brand, name, description, inquiryHref, detailHref, productId, price = null, salePrice = null }: { brand: string; name: string; description: string; inquiryHref: string; detailHref?: string; productId?: string; price?: number | null; salePrice?: number | null }) {
  return <Card className={styles.product}>
    <div className={styles.productImage}><ImageOff size={28} strokeWidth={1.3} aria-hidden="true" /><span>Бүтээгдэхүүний зураг<br />хүлээгдэж байна</span></div>
    <div className={styles.productBody}>
      <span className="eyebrow">{brand}</span><h3>{detailHref ? <Link href={detailHref}>{name}</Link> : name}</h3><p className="small muted">{description}</p>
      <p className={styles.priceNote}>{price === null ? "Үнийг лавлана уу" : <>{salePrice !== null && <del>{money(price)} </del>}{money(salePrice ?? price)}</>}</p>
      {detailHref && <ButtonLink href={detailHref} aria-label={`${name} — дэлгэрэнгүй`}>Дэлгэрэнгүй</ButtonLink>}
      {productId && <AddToCart productId={productId} />}
      <ButtonLink href={inquiryHref} variant="secondary" aria-label={`${name} — үнэ лавлах`}>Үнэ лавлах</ButtonLink>
    </div>
  </Card>;
}
export function Accordion({ title, children }: { title: string; children: ReactNode }) {
  return <details className={styles.accordion}><summary>{title}<span aria-hidden="true">+</span></summary><div>{children}</div></details>;
}
