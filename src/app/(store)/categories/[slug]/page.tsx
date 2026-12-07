import { notFound } from "next/navigation";
import { catalogCategories } from "@/server/catalog";
import { CatalogView, readQuery, type SearchParams } from "@/components/catalog-view";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const category = (await catalogCategories()).find(c => c.slug === slug);
  return { title: category?.name ?? "Ангилал олдсонгүй", description: category?.description };
}
export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> }) {
  const slug = (await params).slug;
  const category = (await catalogCategories()).find(c => c.slug === slug);
  if (!category) notFound();
  return <CatalogView category={category} query={readQuery(await searchParams)} />;
}
