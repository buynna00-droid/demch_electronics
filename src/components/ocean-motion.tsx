"use client";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/home.module.css";

export function OceanMotion() {
  const back = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = back.current;
    if (!video) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (preference.matches || document.hidden) { video.pause(); return; }
      if (!video.getAttribute("src")) video.src = "/video/ocean-motion.mp4";
      void video.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
    };
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => { video.pause(); preference.removeEventListener("change", update); document.removeEventListener("visibilitychange", update); };
  }, []);
  return <div className={styles.baseMedia} aria-hidden="true"><video ref={back} muted loop playsInline preload="none" poster="/images/ocean-atmosphere.jpg" width={1280} height={854} tabIndex={-1} disablePictureInPicture hidden={failed} onError={() => { setFailed(true); back.current?.pause(); }} /></div>;
}
