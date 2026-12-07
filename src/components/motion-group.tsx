"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Content stays visible without JavaScript; optionally replay on viewport re-entry. */
export function MotionGroup({ children, className, repeat = false }: { children: ReactNode; className: string; repeat?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= .12) {
          element.dataset.entered = "true";
          if (!repeat) observer.disconnect();
        } else if (repeat && !entry.isIntersecting) {
          delete element.dataset.entered;
        }
      }
    }, { threshold: .12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [repeat]);
  return <div ref={ref} className={className}>{children}</div>;
}
