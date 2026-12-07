import Image from "next/image";
import styles from "./brand-logo.module.css";

export function BrandLogo({ size = "header" }: { size?: "header" | "footer" }) {
  return <span className={`${styles.logo} ${styles[size]}`}><Image src="/brand/demch-symbol.png" alt="DEMCH Electronics компанийн лого" width={340} height={283} unoptimized loading={size === "header" ? "eager" : "lazy"} /><span className={styles.name} aria-hidden="true"><strong>DEMCH</strong><span>ELECTRONICS</span></span></span>;
}
