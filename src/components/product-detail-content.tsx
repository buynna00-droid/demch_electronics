import type { Category, Product } from "@/domain/catalog";
import { catalogImages } from "@/server/catalog";
import { paymentOptions } from "@/server/payments";
import { money } from "@/domain/checkout";
import { AddToCart } from "./add-to-cart";
import { Breadcrumbs } from "./page-intro";
import { ButtonLink } from "./ui";
import { CatalogCard } from "./catalog-card";
import catalog from "./catalog.module.css";
import { ProductGallery } from "./product-gallery";
import { ProductTabs } from "./product-tabs";
import { ProductInformation } from "./product-information";
import { aquaOrigin } from "@/content/aqua";
import { ProductTools } from "./product-tools";
import { Gift } from "lucide-react";
import styles from "./storefront.module.css";
import detail from "./product-detail.module.css";

export async function ProductDetailContent({ product, category, products }: { product: Product; category: Category; products: Product[] }) {
  const related = products.filter(p => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 3);
  const [images, ...relatedImages] = await Promise.all([catalogImages(product.id), ...related.map(item => catalogImages(item.id))]);
  return <div className={`container ${styles.productPage}`}>
    <Breadcrumbs items={[{ label: "Бүтээгдэхүүн", href: "/products" }, { label: category.name, href: `/categories/${category.slug}` }, { label: product.name }]} />
    <div className={styles.detail}>
      <ProductGallery key={product.id} name={product.name} images={images} />
      <div className={`${styles.purchase} ${detail.purchasePanel}`}><div className={detail.productTop}><span className="eyebrow">{product.brand ?? category.name}</span><ProductTools key={product.id} product={product} products={products} /></div><h1>{product.name}</h1><p className="muted">{product.summary}</p>
        <div className={detail.overview}><div><span className={detail.metaLabel}>Үнэ</span><p className={detail.price}>{product.price === null ? "Үнэ баталгаажуулж байна" : money(product.salePrice ?? product.price)}</p></div><div className={detail.sku}><span className={detail.metaLabel}>SKU</span><span>{product.sku ?? "—"}</span></div></div>
        {product.gift && <div className={detail.gift}><Gift size={22} aria-hidden="true" /><div><strong>Бэлгэнд</strong><p>{product.gift}</p></div></div>}<div className={detail.purchaseActions}><AddToCart productId={product.id} quantityControl /></div>
      </div>
    </div>
    <ProductTabs tabs={[
      { label: "Бүтээгдэхүүний мэдээлэл", content: <ProductInformation product={product} /> },
      { label: "Бүтээгдэхүүний үзүүлэлт", content: <div className="stack"><h2>Техникийн үзүүлэлт</h2><p className="small muted">Компаниас өгсөн мэдээлэл. Яг загвар, үйлдвэрлэгчийн баталгаажсан үзүүлэлтийг худалдан авахаас өмнө тодруулна уу.</p>{product.id === "aqua" && <p>{aquaOrigin}</p>}<dl className={styles.specs}>{product.specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div> },
      { label: "Төлбөрийн нөхцөл", content: <div><h2>Төлбөрийн сонголтууд</h2><p>Төлбөрийн боломж нь тухайн аргын идэвхжсэн төлөвөөс хамаарна. Carepay нь тусдаа санхүүжилтийн сонголт.</p><ul className={detail.paymentList}>{paymentOptions().map(method => <li key={method.id}><strong>{method.name}</strong><span>{method.enabled ? "Захиалгын үед сонгох боломжтой" : "Холболт хүлээгдэж байна"}</span><span>{method.reason}</span></li>)}</ul></div> },
      { label: "Сэтгэгдлүүд", content: <div className="stack"><h2>Хэрэглэгчийн сэтгэгдлүүд</h2><p>Энэ бүтээгдэхүүнд нийтлэх зөвшөөрөлтэй сэтгэгдэл хараахан ирээгүй байна.</p><div><ButtonLink href={`/contact?topic=feedback&product=${product.slug}`} variant="secondary">Санал хүсэлт илгээх</ButtonLink></div></div> },
    ]} />
    <section className="section" aria-labelledby="related-title"><div className="section-heading"><h2 id="related-title">{related.length ? "Ижил ангиллын бүтээгдэхүүн" : "Бусад шийдэлтэй танилцах"}</h2><ButtonLink href="/products" variant="quiet">Бүх бүтээгдэхүүн</ButtonLink></div>{related.length > 0 && <div className={catalog.relatedGrid}>{related.map((item, index) => <CatalogCard key={item.id} product={item} image={relatedImages[index][0]} />)}</div>}</section>
  </div>;
}
