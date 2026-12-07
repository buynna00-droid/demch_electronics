import Image from "next/image";
import styles from "./brand-loading.module.css";

export function BrandLoading({ entrance = false, leaving = false }: { entrance?: boolean; leaving?: boolean }) {
  return <div className={`${styles.screen} ${entrance ? styles.entrance : ""}`} data-leaving={leaving || undefined} role="status" aria-label="DEMCH — ачаалж байна">
    <div className={styles.symbol} aria-hidden="true">
      <div className={styles.triangle}><div className={styles.fill}><svg className={styles.water} viewBox="0 0 680 300" preserveAspectRatio="none"><path d="M0 22 Q42 0 85 22 T170 22 T255 22 T340 22 T425 22 T510 22 T595 22 T680 22 V300 H0 Z" /></svg></div></div>
      <Image src="/brand/demch-symbol.png" alt="" width={340} height={283} unoptimized loading="eager" className={styles.logo} />
    </div>
  </div>;
}
