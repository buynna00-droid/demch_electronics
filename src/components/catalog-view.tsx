import Link from "next/link";
import { filterProducts, type Category, type CatalogQuery } from "@/domain/catalog";
import { catalogCategories, catalogProducts, catalogImages } from "@/server/catalog";
import { ButtonLink } from "./ui";
import { CatalogCard } from "./catalog-card";
import { PriceSort } from "./price-sort";
import styles from "./storefront.module.css";
import catalog from "./catalog.module.css";

export type SearchParams = Record<string, string | string[] | undefined>;
export function readQuery(params: SearchParams): CatalogQuery {
  return Object.fromEntries(["q", "brand", "category", "sort"].map(key => [key, typeof params[key] === "string" ? params[key].slice(0, 200) : undefined]));
}
function CategoryNav({ active, categories }: { active?: string; categories: Category[] }) {
  return <nav className={styles.categoryNav} aria-label="Бүтээгдэхүүний ангилал"><Link href="/products" aria-current={!active ? "page" : undefined}>Бүх бүтээгдэхүүн</Link><details open><summary>Ангиллууд</summary><div>{categories.map(c => <Link key={c.id} href={`/categories/${c.slug}`} aria-current={active === c.id ? "page" : undefined}>{c.name}</Link>)}</div></details></nav>;
}
export async function CatalogView({ query, category }: { query: CatalogQuery; category?: Category }) {
  const [products, categories] = await Promise.all([catalogProducts(), catalogCategories()]);
  const activeCategory = category?.id ?? query.category;
  const sort = query.sort === "price-asc" || query.sort === "price-desc" ? query.sort : undefined;
  const result = filterProducts(products, { q: query.q, brand: query.brand, category: activeCategory, sort });
  const images = await Promise.all(result.map(product => catalogImages(product.id)));
  const basePath = category ? `/categories/${category.slug}` : "/products";
  return <div className={`container ${styles.productPage} ${catalog.catalog}`}>
    <div className={catalog.heading}><h1>{category?.name ?? "Бүтээгдэхүүн"}</h1></div>
    <details className={styles.mobileCategories}><summary>Ангилал сонгох</summary><CategoryNav active={activeCategory} categories={categories} /></details>
    <div className={styles.catalogLayout}><aside className={styles.sidebar}><span className="eyebrow">Ангилал</span><CategoryNav active={activeCategory} categories={categories} /></aside><div>
      <div className={catalog.toolbar}><p>{result.length} бүтээгдэхүүн{query.q ? ` · “${query.q}”` : ""}{query.brand ? ` · ${query.brand}` : ""}</p><PriceSort action={basePath} sort={sort} context={{ q: query.q, brand: query.brand, category: category ? undefined : query.category }} /></div>
      {(query.q || query.brand) && <p className={styles.resultLine}><Link className={catalog.clear} href={basePath}>Бүх бүтээгдэхүүнийг харуулах</Link></p>}
      {result.length > 0 && <h2 className="sr-only">Бүтээгдэхүүний жагсаалт</h2>}
      {result.length ? <div className={catalog.grid}>{result.map((product, index) => <CatalogCard key={product.id} product={product} image={images[index][0]} />)}</div> : <div className={styles.empty}><h2>{category?.id === "filters" ? "Шүүлтүүрийн жагсаалт бэлтгэгдэж байна." : "Тохирох бүтээгдэхүүн олдсонгүй."}</h2><p>{category?.id === "filters" ? "Төхөөрөмжийнхөө загварт тохирох шүүлтүүрийг лавлана уу." : "Хайлтын үг эсвэл ангиллаа өөрчилнө үү."}</p><div className="row"><ButtonLink href={category?.id === "filters" ? "/contact?topic=filter-replacement" : basePath}>{category?.id === "filters" ? "Шүүлтүүр лавлах" : "Сонголт цэвэрлэх"}</ButtonLink><ButtonLink href="/products" variant="secondary">Бүх бүтээгдэхүүн</ButtonLink></div></div>}
    </div></div>
  </div>;
}
