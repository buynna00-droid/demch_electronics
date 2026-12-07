import { Droplets, Wrench, Settings, SearchCheck, PlugZap } from "lucide-react";
import styles from "./service-information.module.css";

const prices = [
  { icon: Droplets, title: "Шүүлтүүр солих үйлчилгээ", description: "Бүх төрлийн шүүлтүүр солих ажлын хөлс", price: "ҮНЭГҮЙ", free: true },
  { icon: Wrench, title: "Суурилуулалтын үйлчилгээ", description: "Шинэ төхөөрөмжийн стандарт суурилуулалт", price: "Тарифын дагуу" },
  { icon: Settings, title: "Засвар үйлчилгээ", description: "Төхөөрөмжийн гэмтэл, эвдрэл засварлах", price: "Үнэлгээний дагуу" },
  { icon: SearchCheck, title: "Оношилгоо", description: "Төхөөрөмжийн ажиллагаа, гэмтэл шалгах", price: "Нөхцөлөөс хамаарна" },
  { icon: PlugZap, title: "Усны шугам, холболтын ажил", description: "Нэмэлт холболт болон угсралт", price: "Ажлын хэмжээгээр" },
];

export function InstallationPricing() {
  return <section id="installation-pricing" className={`section ${styles.pricing}`} aria-labelledby="installation-pricing-title">
    <header className={styles.heading}>
      <h2 id="installation-pricing-title">Үйлчилгээний үнийн мэдээлэл</h2>
      <p className="muted">Манай үйлчилгээний төрөл, үнэ болон үйлчилгээ авах нөхцөлтэй танилцана уу.</p>
    </header>
    <dl className={styles.priceList}>
      {prices.map(({ icon: Icon, title, description, price, free }) => <div className={styles.priceRow} key={title}>
        <dt><span className={styles.icon}><Icon size={24} strokeWidth={1.7} aria-hidden="true" /></span><span><strong>{title}</strong><span className={styles.description}>{description}</span></span></dt>
        <dd><span className={free ? styles.free : styles.price}>{price}</span></dd>
      </div>)}
    </dl>
    <div className={styles.terms}><h3>Үнийн нөхцөл</h3><p>Үйлчилгээний эцсийн үнэ нь ажлын хэмжээ, байршил, төхөөрөмжийн нөхцөл болон шаардлагатай материал зэргээс хамаарч өөрчлөгдөнө.</p></div>
  </section>;
}
