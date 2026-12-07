import { notFound } from "next/navigation";
import { catalogCategories, catalogProducts } from "@/server/catalog";
import { ProductDetailContent } from "@/components/product-detail-content";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const product = (await catalogProducts()).find(p => p.slug === slug);
  return { title: product?.name ?? "Бүтээгдэхүүн олдсонгүй", description: product?.summary, openGraph: product ? { title: product.name, description: product.summary, locale: "mn_MN", type: "website" } : undefined };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const [products,categories] = await Promise.all([catalogProducts(),catalogCategories()]);
  const product = products.find(p => p.slug === slug);
  if (!product) notFound();
  const category = categories.find(c => c.id === product.categoryId)!;
  return <ProductDetailContent product={product} category={category} products={products} />;
}
