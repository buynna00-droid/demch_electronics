import { PageIntro, Breadcrumbs } from "@/components/page-intro";
import { ContactDraft } from "@/components/contact-draft";
import { Card } from "@/components/ui";
import { productBySlug } from "@/domain/catalog";
import type { SearchParams } from "@/components/catalog-view";
import styles from "@/components/storefront.module.css";
export const metadata = { title: "Холбоо барих", description: "DEMCH Electronics: 90371313, 88373953. Бүтээгдэхүүн, суурилуулалт болон шүүлтүүр солих үйлчилгээний талаар холбогдоорой." };
const topics = new Set(["general", "product", "delivery", "installation", "filter-replacement", "warranty", "bundle", "payment", "feedback"]);
export default async function ContactPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const product = typeof params.product === "string" ? productBySlug(params.product) : undefined;
  const topic = typeof params.topic === "string" && topics.has(params.topic) ? params.topic : product ? "product" : "general";
  return <div className="container"><Breadcrumbs items={[{ label: "Холбоо барих" }]} /><PageIntro label="БИД ТАНД ТУСАЛЪЯ" title="Таны асуултаас эхэлнэ." description="Бүтээгдэхүүн сонгох, одоогийн үнэ, нөөц, хүргэлт болон үйлчилгээний талаар холбогдоорой." /><section className="section split"><div className="stack" style={{ alignContent: "start" }}><Card className="stack"><h2>Шууд холбогдох</h2><div><span className="eyebrow">УТАС</span><a className={styles.contactLink} href="tel:90371313">90371313</a><a className={styles.contactLink} href="tel:88373953">88373953</a></div><div><span className="eyebrow">ИМЭЙЛ</span><a className={styles.contactLink} href="mailto:demchelectronics@gmail.com">demchelectronics@gmail.com</a></div><div><span className="eyebrow">СОШИАЛ СУВАГ</span><a className={styles.contactLink} href="https://www.facebook.com/profile.php?id=100057286697122" target="_blank" rel="noopener noreferrer">Албан ёсны Facebook <span className="sr-only">(шинэ цонхонд)</span></a></div></Card><p className={styles.notice}>Үйлчилгээний цаг, хүргэлт болон суурилуулалтын нөхцөлийг ажилтан баталгаажуулна. Энэ хуудсаар баталгаатай цаг захиалахгүй.</p></div><Card><ContactDraft key={`${topic}-${product?.id ?? "none"}`} productName={product?.name} initialTopic={topic} /></Card></section></div>;
}
