import { ArrowRight, ArrowUpRight, Droplets, Wind, SlidersHorizontal, Plug } from "lucide-react";
import { catalogCategories, catalogProducts } from "@/server/catalog";
import { faqs } from "@/content/services";
import { Accordion, ButtonLink } from "@/components/ui";
import styles from "../home.module.css";
import { ProductRail } from "@/components/product-rail";
import { ServiceTimeline } from "@/components/service-timeline";
import { OceanMotion } from "@/components/ocean-motion";
import { BrandMarquee } from "@/components/brand-marquee";
import { PaymentMethods } from "@/components/payment-methods";
import { FeaturedProducts } from "@/components/featured-products";

export const metadata = { title: "Цэвэр ус. Цэвэр агаар. Эрүүл амьдрал.", openGraph: { title: "DEMCH Electronics", description: "Таны гэр бүлд зориулсан орчин үеийн цэвэршүүлэлтийн шийдэл.", locale: "mn_MN", type: "website" } };
const icons = [Droplets, Wind, SlidersHorizontal, Plug];
export default async function HomePage() {
  const [categories,products] = await Promise.all([catalogCategories(),catalogProducts()]);
  return <div className={styles.home}>
    <section className={styles.hero} aria-labelledby="home-title"><OceanMotion /><div className={`container ${styles.heroContent}`}><div className={styles.heroHeadline}><p className={styles.heroCaption}>Цэвэр агаар.<br />Эрүүл амьдрал.</p><h1 id="home-title">Цэвэр ус.</h1></div><div className={styles.heroLower}><div className={styles.heroIntro}><p>Таны гэр бүлд зориулсан орчин үеийн цэвэршүүлэлтийн шийдэл.</p><div className={styles.heroActions}><ButtonLink href="/products">Бүтээгдэхүүн үзэх <ArrowUpRight size={18} aria-hidden="true" /></ButtonLink><ButtonLink href="/contact" variant="secondary">Зөвлөгөө авах</ButtonLink></div></div></div><div className={styles.heroFoot}><p className={styles.heroDelivery}>Улаанбаатарт бүтээгдэхүүний хүргэлт үнэгүй.</p></div></div></section>
    <section id="discover" className={styles.categorySection} aria-labelledby="category-title"><div className="container section"><div className={styles.categoryHeading}><h2 id="category-title">Бүтээгдэхүүний ангилал</h2></div><ProductRail categories>{categories.map((c, i) => { const Icon = icons[i]; const count = products.filter(p => p.categoryId === c.id).length; return <article className={styles.categoryCard} key={c.id}><div className={styles.categoryMedia} data-category={c.id} aria-hidden="true"><span>0{i + 1}</span><Icon size={76} strokeWidth={1} /></div><div className={styles.categoryBody}><h3>{c.name}</h3><p>{c.description}</p><span className={styles.categoryCount}>{count ? `${count} бүтээгдэхүүн` : "Жагсаалт бэлтгэгдэж байна"}</span><ButtonLink href={`/categories/${c.slug}`} aria-label={`${c.name} — бүтээгдэхүүн үзэх`}>Бүтээгдэхүүн үзэх <ArrowRight size={16} aria-hidden="true" /></ButtonLink></div></article>; })}</ProductRail></div></section>
    <FeaturedProducts products={products} />
    <section id="service-steps" className={`container section ${styles.stepsSection}`}><div className="section-heading"><div><h2>Зөв сонголтоос эхэлнэ.</h2></div><ButtonLink href="/services" className={styles.serviceButton} variant="secondary">Үйлчилгээ үзэх<span><ArrowUpRight size={20} aria-hidden="true" /></span></ButtonLink></div><ServiceTimeline /></section>
    <section className={`section ${styles.brandSection}`}><div className="container"><div className={`section-heading ${styles.brandHeading}`}><div><h2>Технологийг хэрэглээнд ойртуулна.</h2></div></div></div><BrandMarquee /></section>
    <section className="container section"><div className={`split ${styles.paymentFaq}`}><PaymentMethods /><div><span className="eyebrow">ТҮГЭЭМЭЛ АСУУЛТ</span><h2 style={{ marginBottom: "var(--space-6)" }}>Танд туслах мэдээлэл.</h2>{faqs.map(([question, answer]) => <Accordion key={question} title={question}>{answer}</Accordion>)}</div></div></section>
  </div>;
}
