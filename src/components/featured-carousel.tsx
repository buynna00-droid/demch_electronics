import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ImageOff } from "lucide-react";
import type { Product } from "@/domain/catalog";
import type { ProductImage } from "@/domain/models";
import styles from "./featured-carousel.module.css";

export function FeaturedCarousel({ items }: { items: { product: Product; image?: ProductImage }[] }) {
  return <div className={styles.grid}>{items.map(({ product, image }) => {
    const href = `/products/${product.slug}`;
    return <article className={styles.card} key={product.id}>
      <Link href={href} className={styles.visual} aria-label={`${product.name} — дэлгэрэнгүй`}>
        {image ? <Image src={image.path} alt={image.altMn} fill sizes="(max-width: 539px) 100vw, (max-width: 1000px) 50vw, 25vw" unoptimized /> : <span className={styles.placeholder}><ImageOff size={32} strokeWidth={1} aria-hidden="true" />Зураг хүлээгдэж байна</span>}
      </Link>
      <div className={styles.caption}><h3><Link href={href}>{product.name}</Link></h3><Link href={href} className={styles.arrow} aria-label={`${product.name} — дэлгэрэнгүй`}><ChevronRight size={18} aria-hidden="true" /></Link></div>
    </article>;
  })}</div>;
}
