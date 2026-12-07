"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { CartView } from "@/server/commerce";
import type { CartPreferences } from "@/domain/checkout";

type Context = { cart: CartView | null; loading: boolean; busy: boolean; error: string; reload: () => Promise<void>; preferences: (value: CartPreferences) => Promise<boolean>; change: (productId: string, quantity: number, mode: "add" | "set") => Promise<boolean> };
const CartContext = createContext<Context | null>(null);
async function fetchCart(signal?: AbortSignal): Promise<CartView> {
  const response = await fetch("/api/cart", { headers: { "x-demch-request": "1" }, cache: "no-store", signal });
  const data = await response.json(); if (!response.ok) throw new Error(data.error); return data;
}
export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(), requestVersion = useRef(0), mutationLock = useRef(false);
  const [cart, setCart] = useState<CartView | null>(null);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const reload = useCallback(async () => {
    if (mutationLock.current) return;
    const version = ++requestVersion.current;
    setLoading(true); setError("");
    try { const data = await fetchCart(); if (version === requestVersion.current) setCart(data); }
    catch (error) { if (version === requestVersion.current) setError(error instanceof Error ? error.message : "Сагс ачаалж чадсангүй."); }
    finally { if (version === requestVersion.current) setLoading(false); }
  }, []);
  useEffect(() => {
    const controller = new AbortController(), version = ++requestVersion.current;
    fetchCart(controller.signal).then(data => { if (version === requestVersion.current) { setCart(data); setError(""); } }).catch(error => { if (!controller.signal.aborted && version === requestVersion.current) setError(error instanceof Error ? error.message : "Сагс ачаалж чадсангүй."); }).finally(() => { if (!controller.signal.aborted && version === requestVersion.current) setLoading(false); });
    return () => controller.abort();
  }, [pathname]);
  async function change(productId: string, quantity: number, mode: "add" | "set") {
    if (mutationLock.current || loading) return false;
    mutationLock.current = true; ++requestVersion.current;
    setBusy(true); setError("");
    try { const response = await fetch("/api/cart", { method: mode === "add" ? "POST" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId,quantity }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setCart(data); return true; }
    catch (error) { setError(error instanceof Error ? error.message : "Сагс шинэчилж чадсангүй."); return false; }
    finally { mutationLock.current = false; setBusy(false); }
  }
  async function preferences(value: CartPreferences) {
    if(mutationLock.current || loading)return false;
    mutationLock.current=true; ++requestVersion.current; setBusy(true);setError("");
    try {const response=await fetch("/api/cart",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(value)});const data=await response.json();if(!response.ok)throw new Error(data.error);setCart(data);return true;}
    catch(error){setError(error instanceof Error ? error.message : "Сонголт хадгалж чадсангүй.");return false;}
    finally{mutationLock.current=false;setBusy(false);}
  }
  return <CartContext.Provider value={{ cart,loading,busy,error,reload,change,preferences }}>{children}</CartContext.Provider>;
}
export function useCart() { const context = useContext(CartContext); if (!context) throw new Error("CartProvider missing"); return context; }
