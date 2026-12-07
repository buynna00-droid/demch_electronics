"use client";
import { usePathname } from "next/navigation";
import { Navigation, type NavLink } from "./navigation";
import { useCart } from "./cart-provider";

export function SiteHeader({ categoryLinks }: { categoryLinks: NavLink[] }) {
  const pathname = usePathname();
  const { cart } = useCart();
  return <Navigation homeHref="/" cartHref="/cart" lastOrderHref={cart?.lastOrder ? `/orders/${cart.lastOrder.id}` : undefined} cartCount={cart?.lines.reduce((sum,line) => sum + line.quantity,0)} currentHref={pathname} links={[
    { href: "/", label: "Нүүр" }, { href: "/services", label: "Үйлчилгээ" },
    { href: "/about", label: "Бидний тухай" }, { href: "/contact", label: "Холбоо барих" },
  ]} categories={[{ href: "/products", label: "Бүх бүтээгдэхүүн" }, ...categoryLinks]} />;
}
