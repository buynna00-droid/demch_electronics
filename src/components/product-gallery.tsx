"use client";
import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import type { ProductImage } from "@/domain/models";
import styles from "./product-detail.module.css";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const current = images[selected] ?? images[0];
  return <div className={styles.gallery}>
    <div className={styles.mainImage} aria-live="polite">
      {current && !failed.includes(current.id) ? <Image key={current.id} src={current.path} alt={current.altMn} fill sizes="(max-width: 639px) 90vw, 46vw" loading="eager" unoptimized onError={() => setFailed(previous => [...previous, current.id])} /> : <div className={styles.emptyImage}><ImageOff size={48} strokeWidth={1} aria-hidden="true" /><p>{name}</p><span>{current ? "Зураг ачаалагдсангүй. Өөр зураг сонгоно уу." : "Бүтээгдэхүүний зураг хүлээгдэж байна."}</span></div>}
    </div>
    {images.length > 0 && <div className={styles.thumbnails} role="group" aria-label="Бүтээгдэхүүний зургууд">{images.map((photo, index) => <button key={photo.id} type="button" aria-label={`${index + 1}-р зураг: ${photo.altMn}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>{failed.includes(photo.id) ? <ImageOff size={24} aria-hidden="true" /> : <Image src={photo.path} alt="" fill sizes="80px" unoptimized onError={() => setFailed(previous => previous.includes(photo.id) ? previous : [...previous, photo.id])} />}</button>)}</div>}
  </div>;
}
