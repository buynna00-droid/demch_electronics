"use client";

import { useEffect, useState } from "react";
import { BrandLoading } from "./brand-loading";

export function EntranceLoading() {
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");
  useEffect(() => {
    let finishTimer: ReturnType<typeof setTimeout>;
    const finish = () => {
      setPhase("leaving");
      finishTimer = setTimeout(() => setPhase("done"), 350);
    };
    // Include the fade-out in the roughly two-second entrance.
    const displayTimer = setTimeout(finish, 1650);
    return () => { clearTimeout(displayTimer); clearTimeout(finishTimer); };
  }, []);
  return phase === "done" ? null : <div data-entrance-loader><BrandLoading entrance leaving={phase === "leaving"} /><noscript><style>{"[data-entrance-loader]{display:none!important}"}</style></noscript></div>;
}
