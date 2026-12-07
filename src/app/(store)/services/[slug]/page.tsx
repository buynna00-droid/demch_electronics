import { InstallationPricing } from "@/components/installation-pricing";
import { notFound } from "next/navigation";
import { services } from "@/content/services";
import { PageIntro, Breadcrumbs } from "@/components/page-intro";
import { ButtonLink, Card } from "@/components/ui";
import styles from "@/components/storefront.module.css";
export const dynamicParams = false;
export function generateStaticParams() { return services.map(s => ({ slug: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const selected = services.find(s => s.slug === slug);
  return { title: selected?.title ?? "Үйлчилгээ олдсонгүй", description: selected?.intro };
}
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();
  return <div className="container"><Breadcrumbs items={[{ label: "Үйлчилгээ", href: "/services" }, { label: service.title }]} /><PageIntro label="DEMCH ҮЙЛЧИЛГЭЭ" title={service.title} description={service.intro} /><section className={`${styles.serviceGrid} section`}>{service.sections.map(([title, text], index) => <Card className="stack" key={title || index}>{title && <h2>{title}</h2>}<p className="muted">{text}</p></Card>)}</section>{slug === "installation" && <InstallationPricing />}<section className="section">{service.steps.length > 0 && <><span className="eyebrow">ҮЙЛЧИЛГЭЭ АВАХ ДАРААЛАЛ</span><h2>Гурван алхам.</h2><ol className={styles.steps}>{service.steps.map(step => <li key={step}>{step}</li>)}</ol></>}<div className="row"><ButtonLink href={`/contact?topic=${service.slug}`}>Үйлчилгээ лавлах</ButtonLink><ButtonLink href="tel:88373953" variant="secondary">88373953 руу залгах</ButtonLink></div></section><section className="section"><h2>Бусад үйлчилгээ</h2><div className="row" style={{ marginTop: "var(--space-6)" }}>{services.filter(s => s.slug !== slug).map(s => <ButtonLink key={s.slug} href={`/services/${s.slug}`} variant="secondary">{s.title}</ButtonLink>)}</div></section></div>;
}
