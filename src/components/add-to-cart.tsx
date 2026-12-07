"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./cart-provider";
// Native control styling shared with Button, without circular imports through ui.tsx.
import styles from "./ui.module.css";
export function AddToCart({ productId, quantityControl = false, compact = false }: { productId: string; quantityControl?: boolean; compact?: boolean }) {
  const { change,loading,busy,error } = useCart();
  const [quantity,setQuantity] = useState(1), [added,setAdded] = useState(false);
  return <div className={compact ? styles.compactCart : "stack"}>
    {quantityControl && <div className={styles.quantityRow}><span>Тоо ширхэг</span><div className={styles.quantityStepper} role="group" aria-label="Тоо ширхэг сонгох"><button type="button" aria-label="Тоо ширхэг хасах" disabled={busy || quantity <= 1} onClick={() => { setAdded(false); setQuantity(Math.max(1, quantity - 1)); }}>−</button><input aria-label="Сагсанд нэмэх тоо ширхэг" type="number" min="1" max="99" value={quantity} disabled={busy} onChange={event => { setAdded(false); setQuantity(Number(event.target.value)); }} /><button type="button" aria-label="Тоо ширхэг нэмэх" disabled={busy || quantity >= 99} onClick={() => { setAdded(false); setQuantity(Math.min(99, quantity + 1)); }}>+</button></div></div>}
    <button className={`${styles.button} ${styles.primary}`} disabled={loading || busy || !Number.isInteger(quantity) || quantity < 1 || quantity > 99} onClick={async () => { setAdded(false); setAdded(await change(productId,quantity,"add")); }}>{busy ? "Шинэчилж байна…" : "Сагсанд нэмэх"}</button>
    <p role="status" className="small">{added ? <Link href="/cart">Сагсанд нэмэгдлээ · Сагс үзэх</Link> : error || ""}</p>
  </div>;
}
