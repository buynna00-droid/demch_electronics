"use client";
import { StoreIcon } from "./store-icon";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { Columns2, X } from "lucide-react";
import type { Product } from "@/domain/catalog";
import { money } from "@/domain/checkout";
import styles from "./product-detail.module.css";

const key = "demch-wishlist";
function savedIds(): string[] {
  try { const ids: unknown = JSON.parse(localStorage.getItem(key) ?? "[]"); return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : []; } catch { return []; }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback); window.addEventListener("demch-wishlist-change", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("demch-wishlist-change", callback); };
}
export function ProductTools({ product, products }: { product: Product; products: Product[] }) {
  const saved = useSyncExternalStore(subscribe, () => savedIds().includes(product.id), () => false);
  const [message, setMessage] = useState("");
  const [otherId, setOtherId] = useState(products.find(item => item.id !== product.id)?.id ?? "");
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const other = products.find(item => item.id === otherId);
  const labels = [...new Set([...product.specs, ...(other?.specs ?? [])].map(([label]) => label))];
  function toggle() {
    try { const ids = savedIds(); localStorage.setItem(key, JSON.stringify(saved ? ids.filter(id => id !== product.id) : [...ids, product.id])); window.dispatchEvent(new Event("demch-wishlist-change")); setMessage(saved ? "Хүслийн жагсаалтаас хаслаа." : "Энэ browser-ийн хүслийн жагсаалтад хадгаллаа."); }
    catch { setMessage("Browser-д хадгалах боломжгүй байна."); }
  }
  return <div className={styles.productTools}><div className={styles.toolButtons}>
    <button type="button" aria-label="Хүслийн жагсаалт" title="Хүслийн жагсаалт" aria-pressed={saved} onClick={toggle}><StoreIcon name="heart" size={22} strokeWidth={saved ? 2.5 : 1.8} /></button>
    <button type="button" aria-label="Бүтээгдэхүүн харьцуулах" title="Харьцуулах" onClick={() => dialog.current?.showModal()}><Columns2 size={20} aria-hidden="true" /></button>
  </div><span className={styles.toolMessage} role="status">{message}</span>
    <dialog ref={dialog} aria-labelledby={headingId} className={styles.compareDialog}><div className={styles.dialogHead}><h2 id={headingId}>Бүтээгдэхүүн харьцуулах</h2><button type="button" aria-label="Хаах" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button></div>
      <label className={styles.compareSelect}>Харьцуулах бүтээгдэхүүн<select value={otherId} onChange={event => setOtherId(event.target.value)}>{products.filter(item => item.id !== product.id).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      {other && <div className={styles.compareTable} tabIndex={0} role="region" aria-labelledby={headingId}><table><caption className="sr-only">Хоёр бүтээгдэхүүний үнэ болон үзүүлэлт</caption><thead><tr><th scope="col">Мэдээлэл</th><th scope="col">{product.name}</th><th scope="col">{other.name}</th></tr></thead><tbody><tr><th scope="row">Үнэ</th><td>{money(product.salePrice ?? product.price)}</td><td>{money(other.salePrice ?? other.price)}</td></tr><tr><th scope="row">SKU</th><td>{product.sku ?? "—"}</td><td>{other.sku ?? "—"}</td></tr>{labels.map(label => <tr key={label}><th scope="row">{label}</th><td>{product.specs.find(([name]) => name === label)?.[1] ?? "—"}</td><td>{other.specs.find(([name]) => name === label)?.[1] ?? "—"}</td></tr>)}</tbody></table></div>}
    </dialog>
  </div>;
}
