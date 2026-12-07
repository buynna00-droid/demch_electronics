"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "./featured-carousel.module.css";

export function FeaturedBanner({ images }: { images: { src: string; alt: string }[] }) {
  const [index, setIndex] = useState(0);
  if (!images.length) return null;
  const move = (step: number) => setIndex(current => (current + step + images.length) % images.length);
  return <div className={styles.bannerSection}>
    <div className={styles.banner} role="region" aria-label="Бүтээгдэхүүний танилцуулгын зургууд" aria-roledescription="carousel">
      <Image src={images[index].src} alt={images[index].alt} fill sizes="(max-width: 1280px) 100vw, 1280px" className={styles.bannerImage} />
      <button type="button" className={styles.previous} onClick={() => move(-1)} disabled={images.length < 2} aria-label="Өмнөх зураг"><ArrowLeft size={20} /></button>
      <button type="button" className={styles.next} onClick={() => move(1)} disabled={images.length < 2} aria-label="Дараагийн зураг"><ArrowRight size={20} /></button>
      <span className="sr-only" aria-live="polite">{index + 1} / {images.length}</span>
    </div>
  </div>;
}
