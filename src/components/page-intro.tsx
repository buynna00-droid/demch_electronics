import Link from "next/link";
import styles from "./storefront.module.css";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return <nav className={styles.breadcrumb} aria-label="Хуудасны зам"><Link href="/">Нүүр</Link>{items.map((item, index) => <span className="row" key={index}><span aria-hidden="true">/</span>{item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</span>)}</nav>;
}
export function PageIntro({ label, title, description }: { label: string; title: string; description: string }) {
  return <div className={styles.intro}><span className="eyebrow">{label}</span><h1>{title}</h1><p>{description}</p></div>;
}
