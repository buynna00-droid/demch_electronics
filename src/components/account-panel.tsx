"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, User } from "lucide-react";
import { AccountForm, LogoutButton } from "./account-form";
import { money } from "@/domain/checkout";
import glass from "./liquid-glass.module.css";

type AccountData = {
  account: { id: string; email: string; name: string | null; phone: string | null } | null;
  orders: { id: string; number: string; total_mnt: string }[];
};

export function AccountPanel() {
  const [data, setData] = useState<AccountData | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const reload = () => {
    setData(null);
    setError("");
    setRevision(value => value + 1);
  };
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/account", { cache: "no-store", signal: controller.signal })
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Мэдээлэл ачаалж чадсангүй.");
        setData(result);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Сүлжээний алдаа.");
      });
    return () => controller.abort();
  }, [revision]);

  if (error) {
    return (
      <div className="stack">
        <p role="alert" className={glass.alertBox}>{error}</p>
        <button type="button" className={glass.glossyButton} onClick={reload}>Дахин оролдох</button>
      </div>
    );
  }
  if (!data) return <p role="status">Бүртгэл ачаалж байна…</p>;
  if (!data.account) return <AccountForm embedded onAuthenticated={reload} />;

  return (
    <div className={glass.stageEmbedded}>
      <div className={`${glass.glassCard} ${glass.glassCardEmbedded}`}>
        <div className={glass.orb} aria-hidden="true">
          <User size={30} strokeWidth={2.1} />
        </div>
        {data.account.name && <h2 className={glass.cardTitle}>{data.account.name}</h2>}
        <p className={glass.cardSubtitle} style={{ overflowWrap: "anywhere" }}>{data.account.email}</p>

        <div className={glass.formStack}>
          <Link href="/checkout" className={glass.glossyButton}>
            <ShoppingBag size={18} aria-hidden="true" />
            <span>Захиалгаа үргэлжлүүлэх</span>
          </Link>
          <LogoutButton onLoggedOut={reload} />
        </div>

        <div className={glass.divider}>Миний захиалгууд</div>
        <div className="stack" style={{ textAlign: "left" }}>
          {data.orders.length ? (
            data.orders.map(order => (
              <div key={order.id} className={glass.glassPanel} style={{ padding: "12px 14px", borderRadius: 16 }}>
                <Link style={{ overflowWrap: "anywhere", fontWeight: 600, color: "#0b335c" }} href={`/orders/${order.id}`}>
                  {order.number}
                </Link>
                <p className={glass.hintText} style={{ marginTop: 4 }}>{money(Number(order.total_mnt))}</p>
              </div>
            ))
          ) : (
            <p className={glass.hintText} style={{ textAlign: "center" }}>Захиалга хараахан байхгүй байна.</p>
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <Link href="/contact" className={glass.glassButton}>Зөвлөгөө, тусламж авах</Link>
        </div>
      </div>
    </div>
  );
}
