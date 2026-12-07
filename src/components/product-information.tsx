import type { Product } from "@/domain/catalog";
import { aquaBenefits } from "@/content/aqua";
import { FilterStages } from "./filter-stages";
import styles from "./storefront.module.css";
import detail from "./product-detail.module.css";

export function ProductInformation({ product }: { product: Product }) {
  return <div className={detail.informationLayout}><h2>Бүтээгдэхүүний тухай</h2><div className={detail.information}>
    <div className={detail.infoGroup}>
      {product.description && <section className={detail.infoSection}><h3>Танилцуулга</h3><p>{product.description}</p></section>}
      {product.filterStages?.length ? <section className={detail.infoSection}><FilterStages stages={product.filterStages} /></section> : null}
      {product.id !== "aqua" && <section className={detail.infoSection}><h3>Онцлог</h3><ul className={styles.featureList}>{product.features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>}
      <section className={detail.infoSection}><h3>Шүүлтүүр ба арчилгаа</h3><p>{product.filterInfo}</p></section>
    </div>
    <div className={detail.infoGroup}>
      {product.id === "aqua" && <section className={`${detail.infoSection} ${detail.benefits}`}><h3>Давуу талууд</h3><ul>{aquaBenefits.map(benefit => <li key={benefit}>{benefit}</li>)}</ul></section>}
      <section className={detail.infoSection}><h3>Хүргэлт</h3><p>Улаанбаатарт хүргэлт үнэгүй. Орон нутгийн тээврийн нөхцөлийг лавлана уу.</p></section>
      <section className={detail.infoSection}><h3>Суурилуулалт</h3><p>{product.id === "aqua" ? "Улаанбаатарт суурилуулалт үнэгүй." : "Суурилуулалтын төлбөр, нөхцөлийг ажилтантай тохиролцоно."}</p><p>{product.id === "aqua" ? "Цоргоны төрөл, холболтыг урьдчилан шалгуулна уу." : `${product.installationInfo} Хүссэн цагийг ажилтан баталгаажуулна.`}</p></section>
      <section className={detail.infoSection}><h3>Баталгаа</h3><p>{product.warrantyMonths !== null ? `Үйлдвэрийн баталгаа: ${product.warrantyMonths} сар.` : "Тухайн бүтээгдэхүүний баталгааны хугацааг баталгаажуулж байна. Бүтээгдэхүүнээс хамаарч үйлдвэрийн баталгаа хоёр жил хүртэл байна."}</p></section>
    </div>
  </div></div>;
}
