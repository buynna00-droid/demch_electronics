import { ChevronRight } from "lucide-react";
import type { Product } from "@/domain/catalog";
import { catalogImages } from "@/server/catalog";
import { ButtonLink } from "./ui";
import { FeaturedCarousel } from "./featured-carousel";
import { FeaturedBanner } from "./featured-banner";
import styles from "@/app/home.module.css";

export async function FeaturedProducts({ products }: { products: Product[] }) {
  const selected = ["aqua", "puriday", "stevoor", "samsung"].flatMap(id => products.filter(product => product.id === id));
  const images = await Promise.all(selected.map(product => catalogImages(product.id)));
  return <section className={styles.featuredSection} aria-labelledby="featured-title"><div className="container section">
    <div className={styles.featuredHeading}><div><h2 id="featured-title">Онцлох бүтээгдэхүүн</h2></div><ButtonLink href="/products" className={styles.featuredAll} variant="secondary">Бүгдийг үзэх <ChevronRight size={18} aria-hidden="true" /></ButtonLink></div>
    <FeaturedCarousel items={selected.map((product, index) => ({ product, image: images[index][0] }))} />
    <FeaturedBanner images={[{ src: "/images/featured-puriday.png", alt: "PURIDAY цоргоны ус цэвэршүүлэгч" }, { src: "/images/featured-showroom.png", alt: "Ус цэвэршүүлэгчдийн үзүүлэнгийн танхим" }]} />
  </div></section>;
}
