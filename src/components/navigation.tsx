"use client";
import { StoreIcon } from "./store-icon";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import styles from "./navigation.module.css";
import { StoreDrawer } from "./store-drawer";
import { HeaderUtility } from "./header-utility";
import { BrandLogo } from "./brand-logo";

export type NavLink = { label: string; href: string };
type Props = { links: NavLink[]; categories: NavLink[]; homeHref: string; cartHref?: string; cartCount?: number; currentHref?: string; lastOrderHref?: string };

export function Navigation({ links, categories, homeHref, cartHref, cartCount, currentHref }: Props) {
  const header = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dropdown = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const updateScroll = () => { if (header.current) header.current.dataset.scrolled = String(window.scrollY > 24); };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    function dismiss(event: PointerEvent) {
      if (dropdown.current && !dropdown.current.contains(event.target as Node)) dropdown.current.open = false;
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && dropdown.current?.open) {
        dropdown.current.open = false;
        dropdown.current.querySelector("summary")?.focus();
      }
    }
    const desktop = window.matchMedia("(min-width: 64rem)");
    const resize = () => { if (desktop.matches) drawer.current?.close(); };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", resize);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", resize);
      document.body.style.overflow = "";
    };
  }, []);

  function closeDrawer() { drawer.current?.close(); }
  const navigationLinks = (items: NavLink[], mobile = false) => items.map(link => <Link key={link.href} href={link.href} aria-current={currentHref === link.href ? "page" : undefined} onClick={mobile ? closeDrawer : undefined}>{link.label}</Link>);
  const categoryLinks = (mobile = false) => categories.map(category => <Link key={category.href} href={category.href} aria-current={currentHref === category.href ? "page" : undefined} onClick={() => { if (dropdown.current) dropdown.current.open = false; if (mobile) closeDrawer(); }}>{category.label}</Link>);

  return <header ref={header} className={`${styles.header} ${currentHref === "/" ? styles.overlay : ""}`}>
    <div className={`container ${styles.bar}`}>
      <Link className={styles.wordmark} href={homeHref === "/" ? "/#main" : homeHref} aria-label="DEMCH Electronics — Нүүр"><BrandLogo /></Link>
      <nav className={styles.desktop} aria-label="Үндсэн цэс">
        {navigationLinks(links.slice(0, 1))}
        <details ref={dropdown} className={styles.dropdown} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false; }}>
          <summary>Бүтээгдэхүүн <ChevronDown size={16} aria-hidden="true" /></summary>
          <div className={styles.categoryMenu}><span className="eyebrow">Бүтээгдэхүүний ангилал</span>{categoryLinks()}</div>
        </details>
        {navigationLinks(links.slice(1))}
      </nav>
      <div className={styles.actions}>
        {cartHref && <HeaderUtility kind="search" />}
        {cartHref ? <StoreDrawer kind="cart" count={cartCount} /> : <span className={styles.cartPending}><StoreIcon name="bag" /><span>Сагс удахгүй</span></span>}
        {cartHref && <StoreDrawer kind="profile" />}
        <button ref={menuButton} className={`${styles.iconButton} ${styles.mobileToggle}`} aria-label="Цэс нээх" aria-haspopup="dialog" onClick={() => { drawer.current?.showModal(); document.body.style.overflow = "hidden"; }}><Menu size={23} /></button>
      </div>
    </div>
    <dialog ref={drawer} className={styles.drawer} aria-labelledby="drawer-title" onClose={() => { document.body.style.overflow = ""; menuButton.current?.focus(); }} onClick={event => { if (event.target === event.currentTarget) closeDrawer(); }}>
      <div className={styles.drawerInner}>
        <div className={styles.drawerTop}><h2 id="drawer-title">Цэс</h2><button className={styles.iconButton} aria-label="Цэс хаах" onClick={closeDrawer}><X /></button></div>
        <nav className={styles.mobileNav} aria-label="Гар утасны үндсэн цэс">{navigationLinks(links.slice(0, 1), true)}<details><summary>Бүтээгдэхүүн</summary><div className={styles.mobileCategories}>{categoryLinks(true)}</div></details>{navigationLinks(links.slice(1), true)}</nav>
        <a className={styles.phone} href="tel:90371313">Зөвлөгөө авах · 90371313</a>
      </div>
    </dialog>
  </header>;
}
