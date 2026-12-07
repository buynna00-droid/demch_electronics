import type { SVGProps } from "react";

export function StoreIcon({ name, size = 22, ...props }: SVGProps<SVGSVGElement> & { name: "search" | "profile" | "bag" | "heart"; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {name === "search" && <><circle cx="13" cy="13" r="8.5" /><path d="m22 22 6 6" /></>}
    {name === "profile" && <><circle cx="16" cy="10" r="5" /><path d="M6 28v-3a10 10 0 0 1 20 0v3" /></>}
    {name === "bag" && <><path d="M10 9c0-8 12-8 12 0" /><path d="M4 13h24l-2 10c-1 5-4 6-10 6S7 28 6 23Z" /></>}
    {name === "heart" && <path d="M12 5C3 3 0 13 7 21c3 3 6 5 9 7 6-4 13-9 13-16 0-6-5-9-10-7-4 1-7 5-6 9 1 4 5 3 5-1 0-2-1-3-2-3" />}
  </svg>;
}
