"use client";
import { useId, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { StoreIcon } from "./store-icon";
import styles from "./navigation.module.css";

export function HeaderUtility({ kind, lastOrderHref }: { kind: "search" | "profile"; lastOrderHref?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const search = kind === "search";
  const title = search ? "Бүтээгдэхүүн хайх" : "Миний хэсэг";
  return <>
    <button ref={trigger} className={styles.iconButton} aria-label={title} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>{search ? <StoreIcon name="search" /> : <StoreIcon name="profile" />}</button>
    <dialog ref={dialog} className={styles.utilityDialog} aria-labelledby={titleId} onClose={() => trigger.current?.focus()} onClick={event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close(); } }}>
      <div className={styles.utilityTitle}><h2 id={titleId}>{title}</h2><button className={styles.iconButton} aria-label="Хаах" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button></div>
      {search ? <form action="/products" method="get" className={styles.searchForm}><label htmlFor={`${titleId}-query`}>Бүтээгдэхүүний нэр, брэнд</label><div><input id={`${titleId}-query`} name="q" type="search" placeholder="Жишээ: PURIDAY" maxLength={200} required /><button type="submit" aria-label="Хайх"><StoreIcon name="search" /></button></div></form> : <div className={styles.profileLinks}><p>Худалдан авалт хийхдээ бүртгүүлж эсвэл нэвтэрнэ үү. Зөвлөгөө авахад бүртгэл шаардахгүй.</p><Link href="/account" onClick={() => dialog.current?.close()}>Миний бүртгэл / Нэвтрэх →</Link><Link href="/cart" onClick={() => dialog.current?.close()}>Миний сагс →</Link>{lastOrderHref && <Link href={lastOrderHref} onClick={() => dialog.current?.close()}>Сүүлийн захиалгаа үзэх →</Link>}<Link href="/contact" onClick={() => dialog.current?.close()}>Тусламж авах →</Link></div>}
    </dialog>
  </>;
}
