"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink, Card } from "./ui";
import styles from "./commerce.module.css";

export function AccountForm({ checkout = false, embedded = false, onAuthenticated }: { checkout?: boolean; embedded?: boolean; onAuthenticated?: () => void }) {
  const router = useRouter();
  const [mode, setMode] = useState<"register" | "login">(checkout ? "register" : "login");
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  return <Card className="stack" style={embedded ? { border: 0, padding: 0, background: "transparent", boxShadow: "none" } : { maxWidth: 520, margin: "24px auto 64px" }}>
    <div className={styles.authModes}><Button disabled={busy} variant={mode==="login" ? "primary" : "secondary"} aria-pressed={mode==="login"} onClick={()=>{setMode("login");setError("");}}>Нэвтрэх</Button><Button disabled={busy} variant={mode==="register" ? "primary" : "secondary"} aria-pressed={mode==="register"} onClick={()=>{setMode("register");setError("");}}>Бүртгүүлэх</Button></div>
    <h2>{mode === "register" ? "Бүртгэл үүсгэх" : "Нэвтрэх"}</h2>
    <p className="muted">{checkout ? "Захиалгаа үргэлжлүүлэхийн тулд бүртгэл үүсгэнэ үү. Өмнө бүртгүүлсэн бол нэвтэрнэ үү." : "Бүртгэлээрээ нэвтэрч захиалгуудаа хараарай."}</p>
    <form className={`${styles.form} stack`} onSubmit={async event => {
      event.preventDefault(); if (busy) return;
      const form = new FormData(event.currentTarget);
      const password = String(form.get("password") ?? "");
      if (mode === "register" && password !== form.get("confirm")) { setError("Нууц үгийн давталт таарахгүй байна."); return; }
      setBusy(true); setError("");
      try {
        const response = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({mode,email:form.get("email"),password,...(mode==="register" ? {name:form.get("name"),phone:form.get("phone")} : {})}) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Дахин оролдоно уу.");
        onAuthenticated?.(); router.refresh();
      } catch (error) { setError(error instanceof Error ? error.message : "Сүлжээний алдаа гарлаа."); }
      finally { setBusy(false); }
    }}>
      {mode==="register" && <><label>Овог, нэр<input name="name" autoComplete="name" required minLength={2} maxLength={100} disabled={busy} /></label><label>Утасны дугаар<input name="phone" type="tel" autoComplete="tel" required maxLength={24} pattern={"\\+?\\d[\\d ]{6,21}\\d"} disabled={busy} /></label></>}
      <label>Имэйл<input name="email" type="email" autoComplete="email" required maxLength={254} disabled={busy} /></label>
      <label>Нууц үг<input name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={12} maxLength={128} disabled={busy} /></label>
      {mode === "register" && <><p className="small muted">12–128 тэмдэгттэй нууц үг сонгоно уу.</p><label>Нууц үг давтах<input name="confirm" type="password" autoComplete="new-password" required minLength={12} maxLength={128} disabled={busy} /></label><p className="small muted">Бүртгэл таны захиалгыг хадгалахад ашиглагдана. <a href="/privacy">Нууцлалын бодлого</a></p></>}
      {error && <p role="alert">{error}</p>}
      <Button type="submit" loading={busy}>{mode === "register" ? "Бүртгэл үүсгээд үргэлжлүүлэх" : "Нэвтрэх"}</Button>
    </form>
    <ButtonLink href="/contact" variant="quiet">Зөвлөгөө, тусламж авах</ButtonLink>
  </Card>;
}

export function LogoutButton({ onLoggedOut }: { onLoggedOut?: () => void } = {}) {
  const router = useRouter();
  const [busy,setBusy] = useState(false), [error,setError] = useState("");
  return <div><Button variant="secondary" loading={busy} onClick={async () => {
    setBusy(true);setError("");
    try {const response=await fetch("/api/account",{method:"DELETE"});if(!response.ok) throw new Error("Гарч чадсангүй. Дахин оролдоно уу.");onLoggedOut?.();router.refresh();}
    catch(error){setError(error instanceof Error ? error.message : "Дахин оролдоно уу.");}
    finally{setBusy(false);}
  }}>Гарах</Button>{error && <p role="alert">{error}</p>}</div>;
}
