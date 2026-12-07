"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AccountForm, LogoutButton } from "./account-form";
import { Button, ButtonLink, Card } from "./ui";
import { money } from "@/domain/checkout";

type AccountData = { account: {id:string;email:string;name:string|null;phone:string|null} | null; orders: {id:string;number:string;total_mnt:string}[] };
export function AccountPanel() {
  const [data,setData] = useState<AccountData | null>(null);
  const [error,setError] = useState("");
  const [revision,setRevision] = useState(0);
  const reload = () => {setData(null);setError("");setRevision(value=>value+1);};
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/account",{cache:"no-store",signal:controller.signal}).then(async response=>{
      const result=await response.json();
      if(!response.ok) throw new Error(result.error || "Мэдээлэл ачаалж чадсангүй.");
      setData(result);
    }).catch(error=>{if(!controller.signal.aborted)setError(error instanceof Error ? error.message : "Сүлжээний алдаа.");});
    return ()=>controller.abort();
  },[revision]);
  if(error) return <div className="stack"><p role="alert">{error}</p><Button onClick={reload}>Дахин оролдох</Button></div>;
  if(!data) return <p role="status">Бүртгэл ачаалж байна…</p>;
  if(!data.account) return <AccountForm embedded onAuthenticated={reload} />;
  return <div className="stack">{data.account.name && <h2>{data.account.name}</h2>}<p className="muted" style={{overflowWrap:"anywhere"}}>{data.account.email}</p><LogoutButton onLoggedOut={reload} /><ButtonLink href="/checkout">Захиалгаа үргэлжлүүлэх</ButtonLink><h2>Миний захиалгууд</h2>{data.orders.length ? data.orders.map(order=><Card key={order.id}><Link style={{overflowWrap:"anywhere"}} href={`/orders/${order.id}`}>{order.number}</Link><p>{money(Number(order.total_mnt))}</p></Card>) : <p className="muted">Захиалга хараахан байхгүй байна.</p>}<ButtonLink href="/contact" variant="quiet">Зөвлөгөө, тусламж авах</ButtonLink></div>;
}
