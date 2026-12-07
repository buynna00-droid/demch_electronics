import type { Metadata } from "next";
import { EntranceLoading } from "@/components/entrance-loading";
import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/cormorant-garamond/400.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "DEMCH Electronics — Цэвэр ус. Цэвэр агаар.", template: "%s | DEMCH Electronics" },
  description: "Дэмч Электрониксийн ус, агаар цэвэршүүлэгч, гэр ахуйн цахилгаан хэрэгсэл болон мэргэжлийн үйлчилгээ.",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body><EntranceLoading /><a href="#main" className="skip-link">Үндсэн агуулга руу шилжих</a>{children}</body></html>;
}
