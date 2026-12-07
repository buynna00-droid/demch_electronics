import { CatalogView, readQuery, type SearchParams } from "@/components/catalog-view";
export const metadata = { title: "Бүтээгдэхүүн", description: "DEMCH Electronics-ийн бүтээгдэхүүнийг ангилал, брэндээр хайж, тохирох шийдлээ сонгоорой." };
export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <CatalogView query={readQuery(await searchParams)} />;
}
