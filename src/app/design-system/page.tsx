import { ArrowDown, ArrowUpRight, BellRing, ShieldCheck, Truck, Wrench } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { Accordion, Badge, Button, ButtonLink, Card, ProductCard } from "@/components/ui";
import { InteractionSample } from "@/components/interaction-sample";
import styles from "../page.module.css";
export const metadata = { title: "Дизайн систем", robots: { index: false, follow: false } };

// Design specimens only. Real catalog categories will come from the approved data source.
const categories = [
  { label: "Ус цэвэршүүлэгч", href: "#water" },
  { label: "Агаар цэвэршүүлэгч", href: "#air" },
  { label: "Шүүлтүүрүүд", href: "#filters" },
  { label: "Бусад бүтээгдэхүүнүүд", href: "#other" },
];
const swatches = [
  ["Deep Navy", "#071B35"], ["Dark Blue", "#0D3157"], ["Aqua", "#13B8C5"], ["Ice White", "#F5F9FC"],
  ["White", "#FFFFFF"], ["Light Gray", "#EEF2F5"], ["Text / Muted", "#526477"], ["Aqua / Text", "#007580"],
];
function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{number} / DEMCH DESIGN</span><h2>{title}</h2></div><p>{description}</p></div>;
}
export default function DesignSystemPage() {
  return <>
    <div className={styles.notice} role="region" aria-label="Дизайн системийн мэдээлэл">Дизайн систем · Phase 2 · Компонентын жишээ хуудас</div>
    <Navigation homeHref="#main" currentHref="#main" links={[{ label: "Нүүр", href: "#main" }, { label: "Үйлчилгээ", href: "#services" }, { label: "Бидний тухай", href: "#about" }, { label: "Холбоо барих", href: "#contact" }]} categories={categories} />
    <main id="main">
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.ripple} aria-hidden="true" />
        <div className={`container ${styles.heroContent}`}>
          <span className="eyebrow">DEMCH ELECTRONICS</span>
          <h1 id="hero-title">Цэвэр ус.<br />Цэвэр агаар.<br /><em>Эрүүл амьдрал.</em></h1>
          <p>Таны гэр бүлд зориулсан орчин үеийн цэвэршүүлэлтийн шийдэл.</p>
          <div className="row"><ButtonLink href="#cards">Бүтээгдэхүүний карт үзэх <ArrowDown size={17} aria-hidden="true" /></ButtonLink><ButtonLink href="tel:90371313" variant="secondary">Зөвлөгөө авах</ButtonLink></div>
        </div>
        <div className={`container ${styles.heroFoot}`}><span>Өнгө. Хэмнэл. Хэрэглэхэд хялбар байдал.</span><span>Загварын сан / 01</span></div>
      </section>
      <nav className={styles.index} aria-label="Дизайн системийн хэсгүүд"><div className={`container ${styles.indexLinks}`}>{[["colors", "Өнгө"], ["typography", "Бичвэр"], ["components", "Компонент"], ["cards", "Карт"], ["rules", "Дэлгэцийн дүрэм"]].map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div></nav>

      <section className="container section" id="colors">
        <SectionHeading number="01" title="Тайван, тод өнгө." description="Санал болгож буй палитр. Navy — суурь, цагаан — орон зай, aqua — чухал үйлдэл." />
        <div className="grid">{swatches.map(([name, color]) => <Card className={styles.swatch} key={name}><div className={styles.swatchColor} style={{ backgroundColor: color }} /><div className={styles.swatchLabel}><strong>{name}</strong><code>{color}</code></div></Card>)}</div>
        <p className="small muted" style={{ marginTop: "var(--space-6)" }}>Захиалагчийн өгсөн DEMCH логог эх өнгө, харьцаагаар нь ашиглав.</p>
      </section>

      <section className="container section" id="typography">
        <SectionHeading number="02" title="Уншихад хялбар хэмнэл." description="Noto Sans · Монгол кирилл · 400 / 600. Дэлгэцийн хэмжээнд уян хатан гарчиг, тайван мөр хоорондын зай." />
        <div className="split"><div>
          <div className={styles.typeSample}><small>DISPLAY / 40–80 px</small><p className={styles.displaySample}>Цэвэр ус.</p></div>
          <div className={styles.typeSample}><small>HEADING / 28–44 px</small><h2>Өдөр бүрийн тав тух</h2></div>
          <div className={styles.typeSample}><small>BODY / 16 px · 1.65</small><p>Таны гэр бүлд зориулсан орчин үеийн цэвэршүүлэлтийн шийдэл. Өө, Үү, Ёё — Монгол кирилл үсгийн жишээ.</p></div>
        </div><Card><span className="eyebrow">SPACING / 4 PX BASE</span><h3>Орон зай бүр учиртай.</h3><div className={styles.spacing}>{[4, 8, 12, 16, 24, 32, 48, 64, 96].map(space => <div className={styles.spaceRow} key={space}><span>{space} px</span><span className={styles.spaceBar} style={{ width: `${space}px` }} /></div>)}</div><p className="small muted" style={{ marginTop: "var(--space-6)" }}>Контентын өргөн 1280 px хүртэл. Хэсгүүдийн босоо зай 48–96 px.</p></Card></div>
      </section>

      <section className="container section" id="components">
        <SectionHeading number="03" title="Үйлдэл нь ойлгомжтой." description="Нэг үндсэн үйлдэл, тод туслах сонголт. Focus, алдаа, хүлээгдэж буй төлөвийг өнгө болон бичвэрээр ялгана." />
        <div className="split"><div className="stack"><Card><div className="stack"><h3>Товч ба төлөв</h3><div className="row"><ButtonLink href="#cards">Үндсэн үйлдэл <ArrowUpRight size={16} aria-hidden="true" /></ButtonLink><ButtonLink href="#rules" variant="secondary">Дэлгэрэнгүй</ButtonLink><ButtonLink href="#colors" variant="quiet">Өнгө үзэх</ButtonLink></div><div className="row"><Button disabled aria-describedby="pending-description">Төлбөр хүлээгдэж байна</Button><Badge tone="warning">Баталгаажуулах шаардлагатай</Badge></div><p id="pending-description" className="small muted">Төлбөрийн холболт тохируулагдаагүй тул энэ үйлдэл идэвхгүй.</p><div className="row"><Badge>Мэдээлэл хүлээгдэж байна</Badge><Badge tone="success">Зөв формат</Badge><Badge tone="error">Оролтын алдаа</Badge></div></div></Card>
        <div><Accordion title="Улаанбаатарт хүргэлт ямар нөхцөлтэй вэ?">Улаанбаатарт бүтээгдэхүүний хүргэлт үнэгүй. Суурилуулалтын төлбөр, нөхцөлийг ажилтантай тохиролцоно.</Accordion><Accordion title="Суурилуулах цаг шууд баталгаажих уу?">Суурилуулалтын хүсэлтийг ажилтан баталгаажуулна. Хүсэлт гаргах нь цаг баталгаажсан гэсэн үг биш.</Accordion></div></div>
        <Card><h3 style={{ marginBottom: "var(--space-6)" }}>Оролт ба сонголт</h3><InteractionSample /></Card></div>
      </section>

      <section className="container section" id="cards">
        <SectionHeading number="04" title="Бүтээгдэхүүнд төвлөрсөн." description="Нэгдсэн зургийн харьцаа, тод нэр, баталгаатай мэдээлэл. Үнийн оронд лавлах үйлдэл ашигласан картын жишээ." />
        <div className="grid" style={{ marginBottom: "var(--space-8)" }}>{categories.map((category, i) => <a className={styles.category} href={category.href} key={category.href}><span>0{i + 1} / АНГИЛАЛ</span><strong>{category.label}<ArrowUpRight size={20} aria-hidden="true" /></strong></a>)}</div>
        <div className="grid">
          <div id="water"><ProductCard brand="PURIDAY" name="Digital ус цэвэршүүлэгч" description="Дижитал дэлгэцтэй, усны цоргонд холбогдох авсаархан шийдэл." inquiryHref="tel:90371313" /></div>
          <div id="air"><ProductCard brand="SAMSUNG" name="Агаар цэвэршүүлэгч" description="Загварын дугаар болон техникийн үзүүлэлтийг баталгаажуулж байна." inquiryHref="tel:90371313" /></div>
          <Card id="filters" className="stack"><span className="eyebrow">ШҮҮЛТҮҮРҮҮД</span><h3>Зөв шүүлтүүрээ сонгоорой.</h3><p className="small muted">Борлуулж буй шүүлтүүрийн жагсаалт баталгаажуулж байна. Төхөөрөмждөө тохирох шүүлтүүрийг лавлана уу.</p><div><ButtonLink href="tel:88373953" variant="secondary">Шүүлтүүр лавлах</ButtonLink></div></Card>
          <div id="other"><ProductCard brand="MACRO" name="Цахилгаан бойлер" description="Бусад бүтээгдэхүүнүүд · Загвар, баталгааны нөхцөлийг лавлана уу." inquiryHref="tel:90371313" /></div>
        </div>
      </section>

      <section className="container section" id="services">
        <SectionHeading number="05" title="Худалдан авалтын дараа ч." description="Нэг хэв маягийн шугаман icon, богино гарчиг, баталгаатай үйлчилгээний мэдээлэл." />
        <div className="grid">{[
          { icon: Truck, title: "Үнэгүй хүргэлт", text: "Улаанбаатар хотод бүтээгдэхүүний хүргэлт үнэгүй." },
          { icon: Wrench, title: "Мэргэжлийн суурилуулалт", text: "Суурилуулалтын төлбөр, нөхцөлийг ажилтантай тохиролцоно." },
          { icon: BellRing, title: "Шүүлтүүрийн сануулга", text: "Шүүлтүүр солих хугацаанд холбогдож, үйлчилгээний айлчлалыг тохиролцоно." },
          { icon: ShieldCheck, title: "Баталгаат дэмжлэг", text: "Бүтээгдэхүүнээс хамаарсан үйлдвэрийн баталгаа, хоёр жил хүртэл." },
        ].map(service => <Card className={styles.service} key={service.title}><service.icon className={styles.serviceIcon} size={27} strokeWidth={1.5} aria-hidden="true" /><h3>{service.title}</h3><p className="small muted">{service.text}</p></Card>)}</div>
      </section>

      <section className="container section" id="rules">
        <SectionHeading number="06" title="Дэлгэц бүрт тохирно." description="Mobile-first дүрэм. 48 px үйлдлийн талбар, keyboard focus, хөдөлгөөн багасгах тохиргоо." />
        <div className="grid">{[["Гар утас", "640 px-ээс бага", "Нэг баганатай карт, эвхэгддэг ангилал, modal navigation drawer."], ["Таблет", "640–1023 px", "Хоёр баганатай карт. Цэс drawer хэлбэрээр харагдана."], ["Desktop", "1024 px ба түүнээс дээш", "Дөрвөн баганатай карт, dropdown бүхий үндсэн navigation."], ["Хүртээмж", "Хэмжээнээс үл хамаарна", "Escape-аар хаах цэс, харагдах focus, утгатай label, хөдөлгөөн багасгах дэмжлэг."]].map(([title, range, body]) => <Card key={title}><span className="eyebrow">{range}</span><h3>{title}</h3><p className="small muted" style={{ marginTop: "var(--space-4)" }}>{body}</p></Card>)}</div>
      </section>
    </main>
    <footer className={styles.footer}><div className="container split"><div className="stack" id="about"><BrandLogo size="footer" /><p>Дэмч Электроникс ХХК</p><p className="small">Ус, агаар цэвэршүүлэх бүтээгдэхүүн, гэр ахуйн цахилгаан хэрэгсэл, мэргэжлийн суурилуулалтын үйлчилгээ.</p><p className="small">Энэ бол дизайн системийн жишээ хуудас. Онлайн худалдааны урсгалыг дараагийн үе шатанд хэрэгжүүлнэ.</p></div><div className="stack" id="contact"><h2 style={{ fontSize: "var(--text-xl)" }}>Холбоо барих</h2><a href="tel:90371313">90371313</a><a href="tel:88373953">88373953</a><a href="mailto:demchelectronics@gmail.com">demchelectronics@gmail.com</a><a href="https://www.facebook.com/profile.php?id=100057286697122" target="_blank" rel="noopener noreferrer">Facebook <span className="sr-only">(шинэ цонхонд нээгдэнэ)</span></a></div></div></footer>
  </>;
}
