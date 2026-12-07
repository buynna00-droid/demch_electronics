"use client";

import { useState } from "react";
import { Button, Field } from "./ui";

export function InteractionSample() {
  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState("");
  const [checked, setChecked] = useState(false);
  const valid = /^\d{8}$/.test(phone.trim());
  return <div className="stack">
    <p className="small muted">Компонентын туршилт. Мэдээлэл илгээхгүй, захиалга үүсгэхгүй.</p>
    <div className="row" role="group" aria-label="Тоо ширхэгийн жишээ">
      <Button variant="secondary" aria-label="Тоо ширхэг хасах" disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)}>−</Button>
      <output aria-live="polite" aria-label="Тоо ширхэг">{quantity}</output>
      <Button variant="secondary" aria-label="Тоо ширхэг нэмэх" disabled={quantity === 10} onClick={() => setQuantity(quantity + 1)}>+</Button>
    </div>
    <form className="stack" noValidate onSubmit={event => { event.preventDefault(); setChecked(true); }}>
      <Field id="sample-phone" label="Утасны дугаар" type="tel" inputMode="numeric" autoComplete="off" required maxLength={8} value={phone} onChange={event => { setPhone(event.target.value); setChecked(false); }} hint="Жишээ шалгалт: 8 оронтой дугаар оруулна уу." error={checked && !valid ? "8 оронтой дугаар оруулна уу." : undefined} />
      <div><Button type="submit" variant="secondary">Оролтыг шалгах</Button></div>
      <p role="status" className="small">{checked ? valid ? "Дугаарын формат зөв. Мэдээлэл илгээгээгүй." : "Дугаарын форматыг шалгана уу." : "Энэ талбар зөвхөн загварын туршилтад зориулагдсан."}</p>
    </form>
  </div>;
}
