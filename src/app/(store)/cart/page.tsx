import { PageIntro, Breadcrumbs } from "@/components/page-intro";
import { CartView } from "@/components/cart-view";
export const metadata = { title: "Таны сагс", robots: { index: false, follow: false } };
export default function CartPage() { return <div className="container"><Breadcrumbs items={[{ label: "Сагс" }]} /><PageIntro label="ТАНЫ СОНГОЛТ" title="Таны сагс" description="Тоо ширхэгээ тохируулж, үнэ болон нөөцийг шалгаарай." /><CartView /></div>; }
