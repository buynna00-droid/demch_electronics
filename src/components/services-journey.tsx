"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Truck, Wrench, Droplets, ShieldCheck } from "lucide-react";
import { services } from "@/content/services";
import styles from "./services-journey.module.css";

const icons = [Truck, Wrench, Droplets, ShieldCheck];

export function ServicesJourney() {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    const update = () => setEdges({ start: node.scrollLeft < 4, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 4 });
    update();
    node.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(node);
    return () => { node.removeEventListener("scroll", update); resize.disconnect(); };
  }, []);
  function move(direction: number) {
    const node = rail.current;
    const item = node?.querySelector("article");
    if (!node || !item) return;
    node.scrollBy({ left: direction * item.getBoundingClientRect().width, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <section className={styles.journey} aria-label="Үйлчилгээний мэдээлэл">
    <div className={styles.controls}><span>Үйлчилгээтэй танилцах</span><div><button type="button" aria-label="Өмнөх үйлчилгээ" aria-controls="services-rail" disabled={edges.start} onClick={() => move(-1)}><ArrowLeft size={18} /></button><button type="button" aria-label="Дараах үйлчилгээ" aria-controls="services-rail" disabled={edges.end} onClick={() => move(1)}><ArrowRight size={18} /></button></div></div>
    <div id="services-rail" ref={rail} className={styles.rail} tabIndex={0} role="region" aria-label="Хэвтээ гүйлгэж үйлчилгээ үзэх">
      <div className={styles.track}>
        <svg className={styles.wave} viewBox="0 0 1600 180" preserveAspectRatio="none" aria-hidden="true"><path className={styles.waveShadow} d="M0 110 C100 110 100 38 200 38 S300 142 400 142 S500 38 600 38 S700 142 800 142 S900 38 1000 38 S1100 142 1200 142 S1300 38 1400 38 S1500 110 1600 110" /><path className={styles.waveLine} d="M0 110 C100 110 100 38 200 38 S300 142 400 142 S500 38 600 38 S700 142 800 142 S900 38 1000 38 S1100 142 1200 142 S1300 38 1400 38 S1500 110 1600 110" /></svg>
        {services.map((service, index) => {
          const Icon = icons[index];
          return <article className={styles.service} key={service.slug} aria-labelledby={`service-${service.slug}`}>
            <div className={styles.marker}><Icon size={28} strokeWidth={1.6} aria-hidden="true" /></div>
            <div className={styles.copy}><span className={styles.number} aria-hidden="true">0{index + 1}</span><h2 id={`service-${service.slug}`}>{service.title}</h2>
              <div className={styles.details}>{service.sections.map(([title, text], i) => <section key={title || i}>{title && <h3>{title}</h3>}<p>{text}</p></section>)}
                {service.steps.length > 0 && <section><h3>Үйлчилгээ авах дараалал</h3><ol>{service.steps.map(step => <li key={step}>{step}</li>)}</ol></section>}
              </div>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
