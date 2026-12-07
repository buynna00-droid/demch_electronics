export const categories = [
  { id: "water", slug: "water-purifiers", name: "Ус цэвэршүүлэгч", description: "Таны хэрэглээнд тохирох ус цэвэршүүлэх шийдлийг сонгоорой." },
  { id: "air", slug: "air-purifiers", name: "Агаар цэвэршүүлэгч", description: "Гэрийнхээ агаарт анхаарах орчин үеийн шийдэл." },
  { id: "filters", slug: "filters", name: "Шүүлтүүрүүд", description: "Төхөөрөмждөө тохирох шүүлтүүр, солих үйлчилгээг лавлана уу." },
  { id: "other", slug: "other-products", name: "Бусад бүтээгдэхүүнүүд", description: "Өдөр тутмын тав тухад зориулсан гэр ахуйн цахилгаан хэрэгсэл." },
] as const;
export type Category = typeof categories[number];
export type Product = {
  id: string; slug: string; name: string; brand: string | null; categoryId: Category["id"];
  summary: string; description: string; features: string[]; specs: [string, string][];
  filterInfo: string; installationInfo: string;
  model: string | null; price: number | null; salePrice: number | null;
  availability: "unknown" | "available" | "unavailable"; publishedAt: string | null;
  warrantyMonths: number | null;
  filterStages?: { name: string; description: string }[];
  sku?: string | null;
  gift?: string;
};
const pending = { model: null, price: null, salePrice: null, availability: "unknown" as const, publishedAt: null, warrantyMonths: null };
// Provisional client-supplied content, not live pricing/inventory or manufacturer certification.
export const products: Product[] = [
  { ...pending, id: "puriday", slug: "puriday-digital", name: "PURIDAY Digital ус цэвэршүүлэгч", brand: "PURIDAY", categoryId: "water",
    summary: "Дижитал дэлгэцтэй, усны цоргонд холбогдох авсаархан шийдэл.",
    description: "PURIDAY Digital Handheld Water Purifier Full Set. Цоргонд холбогдох, UF Nano Fiber шүүлтүүр бүхий ус цэвэршүүлэгч. Авсаархан загвар болон байгальд ээлтэй хэрэглээг онцолсон бүтээгдэхүүн.",
    features: ["Дижитал дэлгэц", "Цоргонд шууд холбогдох загвар", "Авсаархан хийц"],
    specs: [["Шүүлтүүр", "UF Nano Fiber"], ["Сурталчилсан шүүх хэмжээ", "0.08 μm"]],
    filterInfo: "Шүүлтүүр солих бодит хугацаа болон тохирох шүүлтүүрийн загварыг лавлана уу.", installationInfo: "Цоргоны холболтын тохирох эсэхийг суурилуулахаас өмнө лавлана уу." },
  { ...pending, id: "stevoor", slug: "stevoor-purifier-heater", name: "STEVOOR ус цэвэршүүлэгч, агшин зуур халаагч", brand: "STEVOOR", categoryId: "water",
    summary: "Ус цэвэршүүлэх, агшин зуур халаах хосолсон нэг төхөөрөмж.",
    description: "Төвийн усан хангамжид холбогдох, хананд суурилуулах нимгэн загвар. Ус цэвэршүүлэх болон халуун ус бэлтгэх функцийг нэг төхөөрөмжид нэгтгэсэн.",
    features: ["Усны температур, хэмжээг сонгох боломж", "WINTER тохиргоо", "Child Lock хүүхдийн түгжээ", "Шүүлтүүрийн систем", "Кварцын гэрлийн халдваргүйжүүлэлт гэж сурталчилсан"],
    specs: [["Халаах хугацаа", "Ойролцоогоор 3 секунд гэж сурталчилсан"], ["Температур, усны хэмжээ", "Загвараас хамаарна — баталгаажуулах шаардлагатай"], ["Холболт", "Төвийн усан хангамж"]],
    filterInfo: "Шүүлтүүрийн төрөл, солих хугацааг тухайн загвараар баталгаажуулна.", installationInfo: "Хананд суурилуулах байршил болон усны холболтыг мэргэжлийн багтай тохиролцоно." },
  { ...pending, id: "ro", slug: "ro-water-purifier", name: "RO нөөц савтай ус цэвэршүүлэгч", brand: null, categoryId: "water",
    summary: "Урвуу осмосын технологи, ус хадгалах нөөц савтай шийдэл.",
    description: "Хатуулаг болон ууссан хольц ихтэй усанд зориулсан гэж танилцуулсан урвуу осмосын төхөөрөмж. Тухайн усанд тохирох эсэхийг зөвлөгөө авч тодруулна уу.",
    features: ["Reverse Osmosis технологи", "Нөөц сав", "Шүүлтүүр солих сануулах индикатор"],
    specs: [["Сурталчилсан мембраны нарийвчлал", "0.0001 μm"], ["CF солих сурталчилсан хугацаа", "9–12 сар"], ["RO солих сурталчилсан хугацаа", "12–24 сар"]],
    filterInfo: "9–12 болон 12–24 сарын интервал нь сурталчилгааны мэдээлэл. Бодит хэрэглээ, усны нөхцөлөөс хамаарах солих хугацааг ажилтантай баталгаажуулна.", installationInfo: "Нөөц сав байрлуулах зай, усны холболтыг суурилуулалтын багтай урьдчилан тохиролцоно." },
  { ...pending, id: "aqua", slug: "aqua-five-stage", name: "AQUA 5 шатлалт ус цэвэршүүлэгч", brand: "AQUA", categoryId: "water",
    summary: "Цахилгаан шаардахгүй, цоргонд шууд холбогдох таван шатлалт шүүлтүүр.",
    description: "Өмнөд Солонгос гаралтай гэж сурталчилсан, цахилгаангүй ажиллах цоргоны ус цэвэршүүлэгч. Холболтын тохирох эсэх болон одоогийн иж бүрдлийг лавлана уу.",
    features: ["Таван шатлалт шүүлтүүр", "Цахилгаан шаардахгүй", "Шүүлтүүр солих сануулга, үйлчилгээ"],
    specs: [["Шүүлтийн шат", "5"], ["Холболт", "Усны цорго"], ["Сурталчилсан суурилуулах хугацаа", "5–10 минут"]],
    filterInfo: "Солих шүүлтүүрийн нэр, үнэ, үйлчилгээний хугацааг лавлана уу.", installationInfo: "Цоргоны төрөл, холболтыг урьдчилан шалгуулна уу. 5–10 минут нь баталгаатай цагийн амлалт биш." },
  { ...pending, id: "samsung", slug: "samsung-air-purifier", name: "SAMSUNG агаар цэвэршүүлэгч", brand: "SAMSUNG", categoryId: "air",
    summary: "Агаарын чанарын индикатор, автомат ажиллагаатай гэж танилцуулсан төхөөрөмж.",
    description: "Яг загварын дугаар баталгаажаагүй. Доорх мэдээллийг компаниас өгсөн сурталчилгаанд үндэслэв; үйлдвэрлэгчийн баталгаажсан үзүүлэлт гэж үзэхгүй.",
    features: ["Гурван шатлалт шүүлтүүр", "Автомат ажиллагаа", "Дөрвөн өнгийн агаарын чанарын индикатор", "Унтлагын горим", "Гар утасны удирдлага гэж сурталчилсан", "Шүүлтүүр солих индикатор"],
    specs: [["Сурталчилсан хамрах талбай", "40 м² хүртэл"], ["Сурталчилсан шүүх үр ашиг", "99.7% — туршилтын нөхцөл, загварыг баталгаажуулах шаардлагатай"]],
    filterInfo: "Шүүлтүүрийн нийцлийг яг загварын дугаараар шалгана. Солих тогтсон хугацаа баталгаажаагүй.", installationInfo: "Өрөөний хэмжээ болон байрлуулах нөхцөлийн талаар зөвлөгөө авна уу." },
  { ...pending, id: "macro", slug: "macro-electric-boiler", name: "MACRO цахилгаан бойлер", brand: "MACRO", categoryId: "other",
    summary: "Өдөр тутмын халуун усны хэрэглээнд зориулсан цахилгаан бойлер.",
    description: "50 л багтаамж, 2200 Вт чадалтай гэж сурталчилсан төхөөрөмж. Яг загвар болон үйлдвэрлэгчийн техникийн баримтыг баталгаажуулж байна.",
    features: ["Хэт халалтаас хамгаалалт", "Усгүй халаалтаас хамгаалалт", "Зэврэлтэд тэсвэртэй дотор хийц гэж сурталчилсан", "Долоон давхар хамгаалалт гэж сурталчилсан"],
    specs: [["Сурталчилсан багтаамж", "50 л"], ["Сурталчилсан чадал", "2200 Вт"]],
    filterInfo: "Энэ нь ус цэвэршүүлэгч биш, цахилгаан бойлер юм.", installationInfo: "Байршил, ус болон цахилгааны холболтын шаардлагыг мэргэжлийн багтай баталгаажуулна." },
];

export type CatalogQuery = { q?: string; brand?: string; category?: string; sort?: string; availability?: string; sale?: string; min?: string; max?: string };
export function filterProducts(source: Product[], query: CatalogQuery): Product[] {
  const search = (query.q ?? "").trim().toLocaleLowerCase("mn").slice(0, 200);
  const bound = (value?: string) => value?.trim() && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
  const min = bound(query.min), max = bound(query.max);
  const price = (p: Product) => p.salePrice ?? p.price;
  const result = source.filter(p => {
    const amount = price(p);
    return (!query.category || p.categoryId === query.category)
      && (!query.brand || p.brand === query.brand)
      && (!search || `${p.name} ${p.brand ?? ""} ${p.summary} ${p.description}`.toLocaleLowerCase("mn").includes(search))
      && (!query.availability || p.availability === query.availability)
      && (query.sale !== "1" || (p.price !== null && p.salePrice !== null && p.salePrice < p.price))
      && (min === null || (amount !== null && amount >= min))
      && (max === null || (amount !== null && amount <= max));
  });
  return result.sort((a, b) => {
    if (query.sort === "price-asc" || query.sort === "price-desc") {
      const x = price(a), y = price(b);
      if (x === null) return y === null ? 0 : 1;
      if (y === null) return -1;
      return query.sort === "price-asc" ? x - y : y - x;
    }
    if (query.sort === "newest") return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
    return query.sort === "name" ? a.name.localeCompare(b.name, "mn") : 0;
  });
}
export const categoryBySlug = (slug: string) => categories.find(c => c.slug === slug);
export const productBySlug = (slug: string) => products.find(p => p.slug === slug);
