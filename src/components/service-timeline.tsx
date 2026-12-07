"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { MessagesSquare, Wrench, BellRing, ArrowUpRight } from "lucide-react";
import styles from "./service-timeline.module.css";

const steps = [
  { title: "Зөвлөгөө аваарай", label: "ТАНЫ ХЭРЭГЦЭЭНЭЭС ЭХЭЛНЭ", text: "Гэр бүлийнхээ хэрэглээ, усны холболтын нөхцөл болон сонгох төхөөрөмжийн талаар бидэнтэй ярилцаарай. Танд тохирох бүтээгдэхүүний боломж, ялгааг хамтдаа тодруулна.", note: "Хэрэгцээ → Бүтээгдэхүүний сонголт", href: "/contact?topic=product", link: "Сонголтын зөвлөгөө авах", icon: MessagesSquare },
  { title: "Нөхцөлөө тохиролцоорой", label: "ХҮРГЭЛТ БА СУУРИЛУУЛАЛТ", text: "Бүтээгдэхүүний үнэ, нөөц, хүргэлт болон суурилуулах хүсэлтээ ажилтантай баталгаажуулна. Улаанбаатарт хүргэлт үнэгүй. Суурилуулалтын төлбөр, нөхцөлийг тусад нь тохиролцоно.", note: "Суурилуулах цагийг ажилтан баталгаажуулна.", href: "/services/installation", link: "Суурилуулалттай танилцах", icon: Wrench },
  { title: "Үйлчилгээгээ үргэлжлүүлээрэй", label: "ХУДАЛДАН АВАЛТЫН ДАРАА Ч", text: "Шүүлтүүр солих хугацаанд холбогдож, үйлчилгээний айлчлалыг тохиролцоно. Төхөөрөмжийн арчилгаа, шүүлтүүр солих болон бүтээгдэхүүнээс хамаарсан баталгааны дэмжлэг аваарай.", note: "Арчилгаа → Сануулга → Үйлчилгээ", href: "/services/filter-replacement", link: "Шүүлтүүр солих үйлчилгээ", icon: BellRing },
];

export function ServiceTimeline() {
  const root = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = root.current;
    if (!list) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = list.getBoundingClientRect();
      const reached = Math.max(0, Math.min(rect.height, window.innerHeight * .7 - rect.top));
      list.style.setProperty("--progress", String(reached / Math.max(1, rect.height)));
      for (const item of list.children) {
        if (item instanceof HTMLLIElement) {
          item.dataset.active = String(reached >= item.offsetTop + 40);
        }
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(list);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return <ol ref={root} className={styles.timeline} aria-label="Үйлчилгээний алхмууд">
    {steps.map((step, index) => <li key={step.title} className={styles.step}>
      <span className={styles.drop} aria-hidden="true"><span /></span>
      <div className={styles.visual} aria-hidden="true"><span className={styles.orbit} /><step.icon size={64} strokeWidth={1.2} /><span className={styles.visualNumber}>0{index + 1}</span></div>
      <div className={styles.copy}>
        <span className={styles.number}>0{index + 1} / {step.label}</span>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <p className={styles.note}>{step.note}</p>
        <Link href={step.href}>{step.link}<ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </li>)}
  </ol>;
}
