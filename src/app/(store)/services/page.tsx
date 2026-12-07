import { ServicesJourney } from "@/components/services-journey";
import { InstallationPricing } from "@/components/installation-pricing";
import { PageIntro, Breadcrumbs } from "@/components/page-intro";
import { ButtonLink } from "@/components/ui";
export const metadata = { title: "Үйлчилгээ", description: "Хүргэлт, мэргэжлийн суурилуулалт, шүүлтүүр солих үйлчилгээ болон баталгаат дэмжлэг." };
export default function ServicesPage() {
  return <div className="container"><Breadcrumbs items={[{ label: "Үйлчилгээ" }]} /><PageIntro label="DEMCH ҮЙЛЧИЛГЭЭ" title="Таны хэрэглээний турш хамт." description="Сонголтоо хийхээс эхлээд төхөөрөмжийн арчилгаа хүртэл мэргэжлийн зөвлөгөө аваарай." /><ServicesJourney /><InstallationPricing /><div style={{ textAlign: "center", paddingBottom: "var(--space-10)" }}><ButtonLink href="/contact" variant="secondary">Үйлчилгээний талаар холбогдох</ButtonLink></div></div>;
}
