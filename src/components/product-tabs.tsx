"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import styles from "./product-detail.module.css";

export function ProductTabs({ tabs }: { tabs: { label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  return <div className={styles.tabs}>
    <div role="tablist" aria-label="Бүтээгдэхүүний дэлгэрэнгүй мэдээлэл" className={styles.tabList}>{tabs.map((tab, index) => <button key={tab.label} type="button" ref={element => { buttons.current[index] = element; }} role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`} aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => {
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault(); setActive(next); buttons.current[next]?.focus();
    }}>{tab.label}</button>)}</div>
    {tabs.map((tab, index) => <section key={tab.label} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={active !== index} tabIndex={0} className={styles.tabPanel}>{tab.content}</section>)}
  </div>;
}
