import { catalogCategories } from "@/server/catalog";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";
export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const categories = await catalogCategories();
  return <CartProvider><SiteHeader categoryLinks={categories.map(c => ({ label: c.name, href: `/categories/${c.slug}` }))} /><main id="main">{children}</main><SiteFooter /></CartProvider>;
}
