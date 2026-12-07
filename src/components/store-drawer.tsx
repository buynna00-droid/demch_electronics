"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { StoreIcon } from "./store-icon";
import { PurchasePanel } from "./purchase-panel";
import { AccountPanel } from "./account-panel";
import nav from "./navigation.module.css";
import styles from "./store-drawer.module.css";

export function StoreDrawer({ kind, count }: { kind: "cart" | "profile"; count?: number }) {
  const dialog=useRef<HTMLDialogElement>(null), trigger=useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false);
  const titleId=useId(), pathname=usePathname();
  const title=kind==="cart" ? "Таны сагс" : "Миний бүртгэл";
  useEffect(()=>{dialog.current?.close();},[pathname]);
  useEffect(()=>{
    if(!open)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=previous;};
  },[open]);
  return <>
    <button ref={trigger} className={nav.iconButton} aria-label={kind==="cart" ? `Сагс${count ? `, ${count} ширхэг` : ""}` : "Миний хэсэг"} aria-haspopup="dialog" onClick={()=>{setOpen(true);dialog.current?.showModal();}}><StoreIcon name={kind==="cart" ? "bag" : "profile"} />{kind==="cart" && !!count && <span className="small">{count}</span>}</button>
    <dialog ref={dialog} className={styles.drawer} aria-labelledby={titleId} onClose={()=>{setOpen(false);trigger.current?.focus();}} onClick={event=>{
      if(event.target===event.currentTarget){const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)dialog.current?.close();}
      if((event.target as HTMLElement).closest("a[href]"))dialog.current?.close();
    }}>
      <div className={styles.heading}><h2 id={titleId}>{title}</h2><button className={nav.iconButton} aria-label="Хаах" onClick={()=>dialog.current?.close()}><X size={22} /></button></div>
      <div className={styles.content}>{open && (kind==="cart" ? <PurchasePanel /> : <AccountPanel />)}</div>
    </dialog>
  </>;
}
