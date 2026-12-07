import { ButtonLink } from "@/components/ui";
export default function NotFound() {
  return <main className="container section stack" id="main"><span className="eyebrow">404 / ХУУДАС ОЛДСОНГҮЙ</span><h1>Энэ хуудас байхгүй байна.</h1><p className="muted">Холбоосоо шалгах эсвэл бүтээгдэхүүний каталогоос үргэлжлүүлнэ үү.</p><div className="row"><ButtonLink href="/products">Бүтээгдэхүүн үзэх</ButtonLink><ButtonLink href="/" variant="secondary">Нүүр хуудас</ButtonLink></div></main>;
}
