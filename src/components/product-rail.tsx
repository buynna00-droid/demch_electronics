"use client";
import { useId, useRef, useState, useEffect, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "./product-rail.module.css";

export function ProductRail({ children, categories = false }: { children: ReactNode; categories?: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const id = useId();
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const update = () => setEdges({ start: element.scrollLeft < 2, end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2 });
    const observer = new ResizeObserver(update);
    observer.observe(element); element.addEventListener("scroll", update, { passive: true }); update();
    return () => { observer.disconnect(); element.removeEventListener("scroll", update); };
  }, []);
  function move(direction: number) {
    const element = rail.current;
    if (!element) return;
    const card = element.firstElementChild?.getBoundingClientRect().width ?? 300;
    element.scrollBy({ left: direction * (card + 20), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <div><div ref={rail} id={id} className={`${styles.rail} ${categories ? styles.categoryRail : ""}`} role="region" aria-label={categories ? "Бүтээгдэхүүний ангиллууд" : "Бүтээгдэхүүний сонголт"} tabIndex={0}>{children}</div><div className={`${styles.controls} ${categories ? styles.centered : ""}`}>{!categories && <span>Өөрт тохирох шийдлээ олоорой</span>}<div><button aria-controls={id} disabled={edges.start} onClick={() => move(-1)}><ArrowLeft size={18} aria-hidden="true" />Өмнөх</button><button aria-controls={id} disabled={edges.end} onClick={() => move(1)}>Дараа<ArrowRight size={18} aria-hidden="true" /></button></div></div></div>;
}
