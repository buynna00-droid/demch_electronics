"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, LogIn, LogOut, Mail, Phone, User, UserPlus } from "lucide-react";
import glass from "./liquid-glass.module.css";

export function AccountForm({ checkout = false, embedded = false, onAuthenticated }: { checkout?: boolean; embedded?: boolean; onAuthenticated?: () => void }) {
  const router = useRouter();
  const [mode, setMode] = useState<"register" | "login">(checkout ? "register" : "login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const card = (
    <div className={`${glass.glassCard} ${embedded ? glass.glassCardEmbedded : ""}`}>
      <div className={glass.orb} aria-hidden="true">
        {mode === "register" ? <UserPlus size={30} strokeWidth={2.1} /> : <User size={30} strokeWidth={2.1} />}
      </div>

      <h2 className={glass.cardTitle}>{mode === "register" ? "Бүртгэл үүсгэх" : "Нэвтрэх"}</h2>
      <p className={glass.cardSubtitle}>
        {checkout
          ? "Захиалгаа үргэлжлүүлэхийн тулд бүртгэл үүсгэнэ үү. Өмнө бүртгүүлсэн бол нэвтэрнэ үү."
          : mode === "register"
            ? "Шинэ бүртгэл үүсгээд захиалгуудаа хялбар удирдаарай."
            : "Тавтай морил! Үргэлжлүүлэхийн тулд нэвтэрнэ үү."}
      </p>

      <div className={glass.segmented} role="tablist" aria-label="Бүртгэлийн төрөл">
        <button
          type="button"
          className={`${glass.segmentBtn} ${mode === "login" ? glass.segmentActive : ""}`}
          disabled={busy}
          aria-pressed={mode === "login"}
          onClick={() => { setMode("login"); setError(""); }}
        >
          Нэвтрэх
        </button>
        <button
          type="button"
          className={`${glass.segmentBtn} ${mode === "register" ? glass.segmentActive : ""}`}
          disabled={busy}
          aria-pressed={mode === "register"}
          onClick={() => { setMode("register"); setError(""); }}
        >
          Бүртгүүлэх
        </button>
      </div>

      <form
        className={glass.formStack}
        onSubmit={async event => {
          event.preventDefault();
          if (busy) return;
          const form = new FormData(event.currentTarget);
          const password = String(form.get("password") ?? "");
          if (mode === "register" && password !== form.get("confirm")) {
            setError("Нууц үгийн давталт таарахгүй байна.");
            return;
          }
          setBusy(true);
          setError("");
          try {
            const response = await fetch("/api/account", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mode,
                email: form.get("email"),
                password,
                ...(mode === "register" ? { name: form.get("name"), phone: form.get("phone") } : {}),
              }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Дахин оролдоно уу.");
            onAuthenticated?.();
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Сүлжээний алдаа гарлаа.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {mode === "register" && (
          <>
            <label className={glass.fieldGroup}>
              <span className={glass.fieldLabel}>Овог, нэр</span>
              <span className={glass.inputShell}>
                <span className={glass.inputIcon} aria-hidden="true"><User size={18} /></span>
                <input
                  className={glass.inputControl}
                  name="name"
                  placeholder="Овог, нэрээ оруулна уу"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  disabled={busy}
                />
              </span>
            </label>

            <label className={glass.fieldGroup}>
              <span className={glass.fieldLabel}>Утасны дугаар</span>
              <span className={glass.inputShell}>
                <span className={glass.inputIcon} aria-hidden="true"><Phone size={18} /></span>
                <input
                  className={glass.inputControl}
                  name="phone"
                  type="tel"
                  placeholder="+976 9900 0000"
                  autoComplete="tel"
                  required
                  maxLength={24}
                  pattern={"\\+?\\d[\\d ]{6,21}\\d"}
                  disabled={busy}
                />
              </span>
            </label>
          </>
        )}

        <label className={glass.fieldGroup}>
          <span className={glass.fieldLabel}>Имэйл</span>
          <span className={glass.inputShell}>
            <span className={glass.inputIcon} aria-hidden="true"><Mail size={18} /></span>
            <input
              className={glass.inputControl}
              name="email"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              required
              maxLength={254}
              disabled={busy}
            />
          </span>
        </label>

        <label className={glass.fieldGroup}>
          <span className={glass.fieldLabel}>Нууц үг</span>
          <span className={glass.inputShell}>
            <span className={glass.inputIcon} aria-hidden="true"><Lock size={18} /></span>
            <input
              className={glass.inputControl}
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••••••"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              required
              minLength={12}
              maxLength={128}
              disabled={busy}
            />
            <button
              type="button"
              className={glass.eyeToggle}
              aria-label={showPassword ? "Нууц үг нуух" : "Нууц үг харах"}
              onClick={() => setShowPassword(value => !value)}
              disabled={busy}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>

        {mode === "register" && (
          <>
            <p className={glass.hintText}>12–128 тэмдэгттэй нууц үг сонгоно уу.</p>
            <label className={glass.fieldGroup}>
              <span className={glass.fieldLabel}>Нууц үг давтах</span>
              <span className={glass.inputShell}>
                <span className={glass.inputIcon} aria-hidden="true"><Lock size={18} /></span>
                <input
                  className={glass.inputControl}
                  name="confirm"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Нууц үгээ давтан оруулна уу"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={128}
                  disabled={busy}
                />
                <button
                  type="button"
                  className={glass.eyeToggle}
                  aria-label={showConfirm ? "Нууц үг нуух" : "Нууц үг харах"}
                  onClick={() => setShowConfirm(value => !value)}
                  disabled={busy}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            <p className={glass.hintText}>
              Бүртгэл таны захиалгыг хадгалахад ашиглагдана. <a href="/privacy">Нууцлалын бодлого</a>
            </p>
          </>
        )}

        {error && <p role="alert" className={glass.alertBox}>{error}</p>}

        <button type="submit" className={glass.glossyButton} disabled={busy}>
          {mode === "register" ? <UserPlus size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
          <span>{busy ? "Түр хүлээнэ үү…" : mode === "register" ? "Бүртгэл үүсгээд үргэлжлүүлэх" : "Нэвтрэх"}</span>
        </button>
      </form>

      <div className={glass.divider}>Эсвэл</div>
      <Link href="/contact" className={glass.glassButton}>
        Зөвлөгөө, тусламж авах
      </Link>
    </div>
  );

  if (embedded) {
    return <div className={glass.stageEmbedded}>{card}</div>;
  }

  return (
    <div className={glass.stage}>
      <span className={glass.splashLeft} aria-hidden="true" />
      <span className={glass.splashRight} aria-hidden="true" />
      <span className={`${glass.droplet} ${glass.drop1}`} aria-hidden="true" />
      <span className={`${glass.droplet} ${glass.drop2}`} aria-hidden="true" />
      <span className={`${glass.droplet} ${glass.drop3}`} aria-hidden="true" />
      <span className={`${glass.droplet} ${glass.drop4}`} aria-hidden="true" />
      <span className={`${glass.droplet} ${glass.drop5}`} aria-hidden="true" />
      {card}
    </div>
  );
}

export function LogoutButton({ onLoggedOut }: { onLoggedOut?: () => void } = {}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <button
        type="button"
        className={glass.glassButton}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const response = await fetch("/api/account", { method: "DELETE" });
            if (!response.ok) throw new Error("Гарч чадсангүй. Дахин оролдоно уу.");
            onLoggedOut?.();
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Дахин оролдоно уу.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <LogOut size={16} aria-hidden="true" />
        <span>{busy ? "Гарч байна…" : "Гарах"}</span>
      </button>
      {error && <p role="alert" className={glass.alertBox} style={{ marginTop: 8 }}>{error}</p>}
    </div>
  );
}
