import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import styles from "./storefront.module.css";
import { BrandLogo } from "./brand-logo";

export function SiteFooter() {
  return <footer className={styles.footer}><div className={`container ${styles.footerGrid}`}>
    <div className={styles.footerIdentity}><Link href="/#main" className={styles.footerBrand}><BrandLogo size="footer" /></Link><p>Цэвэр ус. Цэвэр агаар. Эрүүл амьдрал.<br />Таны гэр бүлд зориулсан цэвэршүүлэлтийн шийдэл.</p><div className={styles.footerLinks}><Link href="/">Нүүр</Link><Link href="/about">Бидний тухай</Link><Link href="/contact">Холбоо барих</Link></div></div>
    <div className={styles.footerSocial}><a href="tel:90371313"><Phone size={22} strokeWidth={1.6} aria-hidden="true" /><span>90371313</span></a><a href="tel:88373953"><Phone size={22} strokeWidth={1.6} aria-hidden="true" /><span>88373953</span></a><a href="mailto:demchelectronics@gmail.com"><Mail size={24} strokeWidth={1.6} aria-hidden="true" /><span>demchelectronics@gmail.com</span></a><a href="https://www.facebook.com/profile.php?id=100057286697122" target="_blank" rel="noopener noreferrer"><svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.5a24 24 0 0 0-3-.2c-3 0-5 1.8-5 5.2V9H7v4h3v8z" /></svg><span>Facebook<span className="sr-only"> (шинэ цонхонд)</span></span></a></div>
  </div><div className={`container ${styles.footerNote}`}><span>© {new Date().getFullYear()} Дэмч Электроникс ХХК</span><Link href="/privacy">Privacy Policy</Link></div></footer>;
}
