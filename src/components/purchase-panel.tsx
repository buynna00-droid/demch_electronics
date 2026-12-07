"use client";
import { useEffect, useRef, useState } from "react";
import { CartView } from "./cart-view";
import { AccountForm } from "./account-form";
import { CheckoutForm } from "./checkout-form";
import { Button } from "./ui";
import type { Account } from "@/server/accounts";
import type { PaymentOption } from "@/server/payments";
import styles from "./store-drawer.module.css";

export function PurchasePanel() {
  const [step,setStep]=useState<"cart"|"loading"|"auth"|"checkout">("cart");
  const [data,setData]=useState<{account:Account;payments:PaymentOption[]} | null>(null);
  const [error,setError]=useState("");
  const heading=useRef<HTMLParagraphElement>(null);
  const active=useRef(true);
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  useEffect(()=>{if(step!=="cart")heading.current?.focus();},[step]);
  async function proceed() {
    setStep("loading");setError("");
    try {const response=await fetch("/api/checkout",{cache:"no-store"});if(!active.current)return;if(response.status===401){setStep("auth");return;}const result=await response.json();if(!response.ok)throw new Error(result.error);if(!active.current)return;setData(result);setStep("checkout");}
    catch(error){if(active.current){setError(error instanceof Error ? error.message : "Сүлжээний алдаа.");setStep("cart");}}
  }
  return <div className="stack">{step!=="cart" && <p ref={heading} tabIndex={-1} className={styles.stepLabel}>{step==="auth" ? "02 / НЭВТРЭХ · БҮРТГҮҮЛЭХ" : step==="checkout" ? "03 / ХҮРГЭЛТ · ТӨЛБӨР" : "Ачаалж байна…"}</p>}
    {error && <p role="alert">{error}</p>}
    {step==="cart" && <CartView compact onContinue={proceed} />}
    {step==="loading" && <p role="status">Мэдээллийг шалгаж байна…</p>}
    {step==="auth" && <AccountForm checkout embedded onAuthenticated={proceed} />}
    {step==="checkout" && data && <CheckoutForm compact account={data.account} payments={data.payments} onAuthenticationRequired={()=>setStep("auth")} />}
    {(step==="auth" || step==="checkout") && <Button variant="quiet" onClick={()=>setStep("cart")}>Сагс руу буцах</Button>}
  </div>;
}
