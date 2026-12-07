import Image from "next/image";
import { ImageOff } from "lucide-react";
import type { CartLine } from "@/server/commerce";
import styles from "./commerce.module.css";
export function CartThumbnail({ line }: { line: CartLine }) {
  return <span className={styles.thumbnail}>{line.image ? <Image src={line.image.path} alt={line.image.alt} fill sizes="72px" unoptimized /> : <ImageOff size={24} aria-label="Зураг хүлээгдэж байна" />}</span>;
}
