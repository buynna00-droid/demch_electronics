import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./brand-marquee.module.css";
const brands = ["PURIDAY", "STEVOOR", "AQUA", "MACRO", "SAMSUNG"];

export function BrandMarquee() {
  return <div className={styles.marquee}>
    <div className={styles.viewport} role="region" aria-label="Брэндээр бүтээгдэхүүн сонгох">
      <div className={styles.track} data-brand-track>
        {[false, true].map(copy => <div key={String(copy)} className={styles.group} aria-hidden={copy || undefined}>{brands.map(brand => <Link key={brand} href={`/products?brand=${brand}`} tabIndex={copy ? -1 : undefined}>{brand}<ArrowUpRight size={20} aria-hidden="true" /></Link>)}</div>)}
      </div>
    </div>
  </div>;
}
