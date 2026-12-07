import { ButtonLink } from "@/components/ui";
export default function StoreNotFound() {
  return <section className="container section stack"><span className="eyebrow">404 / ХУУДАС ОЛДСОНГҮЙ</span><h1>Энэ хуудас байхгүй байна.</h1><p className="muted">Бүтээгдэхүүн эсвэл үйлчилгээний холбоосоо шалгана уу.</p><div className="row"><ButtonLink href="/products">Бүтээгдэхүүн үзэх</ButtonLink><ButtonLink href="/" variant="secondary">Нүүр хуудас</ButtonLink></div></section>;
}
