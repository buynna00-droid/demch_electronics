"use client";
import Link from "next/link";
import { Minus, Plus, Trash2, ShieldCheck } from "lucide-react";
import { useId } from "react";
import { CartThumbnail } from "./cart-thumbnail";
import { useCart } from "./cart-provider";
import { canRequestInstallation, installationSelection, money } from "@/domain/checkout";
import type { CartLine } from "@/server/commerce";
import styles from "./commerce.module.css";

export function CartProductRow({ line }: {line:CartLine}) {
  const {cart,busy,change,preferences}=useCart();
  const group=useId();
  if(!cart)return null;
  const selectedIds=installationSelection(cart.lines,cart.preferences);
  const selected=selectedIds.includes(line.productId);
  function choose(installation:boolean) {
    if(!cart)return;
    const ids=selectedIds.filter(id=>id!==line.productId);
    if(installation)ids.push(line.productId);
    void preferences({...cart.preferences,installation:ids.length>0,installationProductIds:ids});
  }
  return <article className={styles.productRow}>
    <Link href={`/products/${line.slug}`} aria-label={line.name}><CartThumbnail line={line} /></Link>
    <div className={styles.productCopy}><Link href={`/products/${line.slug}`}><h2>{line.name}</h2></Link>{line.installationEligible && <span className={styles.installBadge}><ShieldCheck size={14} aria-hidden="true" />Суурилуулалт боломжтой</span>}<p className={styles.productPrice}>{money(line.unit)}</p>{line.issue && <p className={styles.cartNotice}>{line.issue}</p>}</div>
    <button className={`${styles.removeItem} ${styles.rowRemove}`} disabled={busy} aria-label={`${line.name} — сагснаас хасах`} onClick={()=>change(line.productId,0,"set")}><Trash2 size={16} /></button>
    <fieldset className={styles.productChoices} disabled={busy}><legend>Сонголт</legend>
      <label data-selected={!selected}><input type="radio" name={group} checked={!selected} disabled={line.installationRequired} onChange={()=>choose(false)} />Зөвхөн бүтээгдэхүүн</label>
      <label data-selected={selected}><input type="radio" name={group} checked={selected} disabled={!canRequestInstallation(line)} onChange={()=>choose(true)} /><span>Бүтээгдэхүүн + суурилуулалт{canRequestInstallation(line) && <small>{cart.preferences.region==="ulaanbaatar" ? (line.productId==="aqua" ? "Улаанбаатарт үнэгүй" : "Суурилуулалтын төлбөр тохиролцоно") : "Орон нутгийн нөхцөл тохиролцоно"}</small>}</span></label>
      {line.installationEligible === null && <p className={styles.cartNotice}>Суурилуулалтын хүсэлтийн боломж, нөхцөлийг ажилтан баталгаажуулна.</p>}
      {line.installationEligible === false && <p className={styles.cartNotice}>Энэ бүтээгдэхүүнд суурилуулалтын үйлчилгээ боломжгүй.</p>}
      <div className={styles.miniQuantity}><button type="button" disabled={line.quantity<=1} aria-label={`${line.name} — тоо хасах`} onClick={()=>change(line.productId,line.quantity-1,"set")}><Minus size={14} /></button><output aria-label="Тоо ширхэг">{line.quantity}</output><button type="button" disabled={line.quantity>=99} aria-label={`${line.name} — тоо нэмэх`} onClick={()=>change(line.productId,line.quantity+1,"set")}><Plus size={14} /></button></div>
    </fieldset>
  </article>;
}
