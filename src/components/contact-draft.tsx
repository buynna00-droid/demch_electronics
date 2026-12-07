"use client";
import { useState } from "react";
import { Button, ButtonLink } from "./ui";
import styles from "./storefront.module.css";

export const inquiryTopics = [
  ["general", "Ерөнхий зөвлөгөө"], ["product", "Бүтээгдэхүүн, үнэ, нөөц"], ["delivery", "Хүргэлт"],
  ["installation", "Суурилуулалт"], ["filter-replacement", "Шүүлтүүр солих"], ["warranty", "Баталгаат дэмжлэг"],
  ["bundle", "Багцын санал"], ["payment", "Төлбөр, Carepay"], ["feedback", "Санал хүсэлт"],
];
export function ContactDraft({ productName, initialTopic }: { productName?: string; initialTopic: string }) {
  const [draft, setDraft] = useState<{ href: string; text: string } | null>(null);
  return <form className={styles.contactForm} onChange={() => setDraft(null)} onSubmit={event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const topic = inquiryTopics.find(t => t[0] === form.get("topic"))?.[1] ?? "Ерөнхий зөвлөгөө";
    const text = [`Сэдэв: ${topic}`, productName ? `Бүтээгдэхүүн: ${productName}` : "", `Нэр: ${String(form.get("name")).trim()}`, `Холбогдох утас: ${String(form.get("phone")).trim()}`, "", String(form.get("message")).trim()].filter(Boolean).join("\n");
    setDraft({ text, href: `mailto:demchelectronics@gmail.com?subject=${encodeURIComponent(`DEMCH — ${topic}`)}&body=${encodeURIComponent(text)}` });
  }}>
    <h2>Лавлах зүйлээ бэлтгэх</h2><p className="small muted">Энэ маягт имэйлийн бичвэр бэлтгэнэ. Вэбсайтад хадгалахгүй, автоматаар илгээхгүй. Өөрийн имэйл апп-аас илгээнэ үү.</p>
    {productName && <p className={styles.notice}>Бүтээгдэхүүн: {productName}</p>}
    <label htmlFor="contact-topic">Сэдэв<select id="contact-topic" name="topic" defaultValue={initialTopic}>{inquiryTopics.map(([value, name]) => <option value={value} key={value}>{name}</option>)}</select></label>
    <label htmlFor="contact-name">Таны нэр<input id="contact-name" name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*" /></label>
    <label htmlFor="contact-phone">Холбогдох утас<input id="contact-phone" name="phone" type="tel" autoComplete="tel" required maxLength={24} pattern={"\\+?[0-9]{1}[0-9 ]{6,21}[0-9]{1}"} aria-describedby="phone-hint" /></label><p className="small muted" id="phone-hint">Улсын кодтой эсвэл дотоодын дугаараа оруулна уу. Тоо, зай, эхэнд нь + тэмдэг ашиглаж болно.</p>
    <label htmlFor="contact-message">Таны асуулт<textarea id="contact-message" name="message" required minLength={5} maxLength={1200} aria-describedby="message-hint" /></label><p className="small muted" id="message-hint">Суурилуулалт, үйлчилгээний хүссэн хугацааг бичиж болно. Нууц үг, картын мэдээлэл бүү оруулна уу.</p>
    <div><Button type="submit">Имэйлийн бичвэр бэлтгэх</Button></div>
    <div role="status" className="small">{draft ? "Бичвэр бэлэн. Хүсэлт хараахан илгээгдээгүй." : "Имэйл апп байхгүй бол 90371313 дугаарт залгана уу."}</div>
    {draft && <div className="stack"><pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit", fontSize: "var(--text-sm)", background: "var(--gray)", padding: "var(--space-5)" }}>{draft.text}</pre><ButtonLink href={draft.href}>Имэйл апп-д нээх</ButtonLink><p className="small muted">Имэйл илгээсэн ч суурилуулах цаг автоматаар баталгаажихгүй. Ажилтантай тохиролцоно.</p></div>}
  </form>;
}
