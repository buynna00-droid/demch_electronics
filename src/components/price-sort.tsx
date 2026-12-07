"use client";
import { ArrowDownUp, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import styles from "./catalog.module.css";

export function PriceSort({ action, sort, context }: { action: string; sort?: string; context: Record<string, string | undefined> }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <form action={action} method="get" className={styles.sort} aria-busy={pending}>
    {Object.entries(context).map(([name, value]) => value ? <input key={name} name={name} value={value} type="hidden" /> : null)}
    <ArrowDownUp size={18} aria-hidden="true" /><select aria-label="Үнээр эрэмбэлэх" name="sort" value={sort ?? ""} disabled={pending} onChange={event => {
      const params = new URLSearchParams();
      Object.entries(context).forEach(([name, value]) => { if (value) params.set(name, value); });
      if (event.target.value) params.set("sort", event.target.value);
      startTransition(() => router.push(`${action}${params.size ? `?${params}` : ""}`, { scroll: false }));
    }}><option value="">Эрэмбэ</option><option value="price-asc">Үнэ: багаас их</option><option value="price-desc">Үнэ: ихээс бага</option></select><ChevronDown size={16} aria-hidden="true" />
    <noscript><button type="submit">Эрэмбэлэх</button></noscript>
  </form>;
}
