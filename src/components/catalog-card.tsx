import Link from "next/link";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import type { Product } from "@/domain/catalog";
import type { ProductImage } from "@/domain/models";
import { money } from "@/domain/checkout";
import { AddToCart } from "./add-to-cart";
import styles from "./catalog.module.css";

export function CatalogCard({ product, image, onPreview, selected }: { product: Product; image?: ProductImage; onPreview?: () => void; selected?: boolean }) {
  const href = `/products/${product.slug}`;
  const visual = <>
      {image ? <Image src={image.path} alt={image.altMn} fill sizes="(max-width: 639px) 90vw, (max-width: 1199px) 42vw, 26vw" unoptimized /> : <span className={styles.placeholder} aria-hidden="true"><ImageOff size={36} strokeWidth={1} aria-hidden="true" /><span>Зураг хүлээгдэж байна</span></span>}
      {product.brand && <span className={styles.brand}>{product.brand}</span>}<span className="sr-only">{product.name} — {onPreview ? "томруулж харах" : "дэлгэрэнгүй"}</span>
  </>;
  return <article className={styles.card}>
    {onPreview ? <button type="button" className={styles.image} onClick={onPreview} aria-pressed={selected}>{visual}</button> : <Link href={href} className={styles.image}>{visual}</Link>}
    <h3><Link href={href}>{product.name}</Link></h3>
    <p className={styles.price}>{product.price === null ? "Үнийг лавлана уу" : <>{product.salePrice !== null && <del>{money(product.price)}</del>} {money(product.salePrice ?? product.price)}</>}</p>
    <div className={styles.actions}><AddToCart productId={product.id} compact /><Link href={href}>Дэлгэрэнгүй</Link></div>
  </article>;
}
