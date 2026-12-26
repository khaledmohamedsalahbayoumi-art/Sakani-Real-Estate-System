// Collects every literal t("...") text in the store, grouped by page in the
// order a visitor meets them, for the admin "نصوص الموقع" page.
// Run after adding or changing store texts:  npm run texts
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");
const out = path.resolve(root, "..", "admin", "src", "data", "siteTexts.json");

/** Page groups, in display order. Files not listed fall into "عام". */
const GROUPS = [
  { id: "navbar", title: "القائمة العلوية", files: ["components/Navbar.jsx", "components/LanguageToggle.jsx"] },
  { id: "home", title: "الصفحة الرئيسية", files: ["pages/Home.jsx", "components/PropertySectionByLocation.jsx", "components/CountUp.jsx", "components/SectionHeader.jsx"] },
  { id: "listings", title: "صفحات الإيجار والبيع والبحث", files: ["pages/Rent.jsx", "pages/Buy.jsx", "pages/Sell.jsx", "pages/ListingPage.jsx", "pages/PropertySearchPage.jsx", "components/search/PropertyFilters.jsx", "components/search/ResultsStates.jsx", "components/PropertyGrid.jsx"] },
  { id: "card", title: "كارت العقار والمفضلة", files: ["components/PropertyCard.jsx", "components/FavoritesDrawer.jsx"] },
  { id: "details", title: "صفحة تفاصيل العقار", files: ["pages/PropertyDetails.jsx", "components/property/PropertyGallery.jsx", "components/property/PropertyMap.jsx", "components/PropertyModal.jsx"] },
  { id: "reservation", title: "نافذة الحجز", files: ["components/ReservationModal.jsx"] },
  { id: "need", title: "اطلب عقار", files: ["pages/Need.jsx", "components/RequestModal.jsx", "components/RentRequestForm.jsx", "components/BuyRequestForm.jsx"] },
  { id: "contact", title: "تواصل معنا", files: ["pages/Contact.jsx"] },
  { id: "footer", title: "الفوتر", files: ["components/Footer.jsx"] },
  { id: "general", title: "عام (اختيارات العقار ورسائل متفرقة)", files: [] },
];

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : /\.jsx?$/.test(e.name) ? [path.join(d, e.name)] : []);

const enSrc = fs.readFileSync(path.join(src, "i18n", "en.js"), "utf8");
const en = Object.fromEntries([...enSrc.matchAll(/^\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")/gm)]
  .map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));

const fileGroup = new Map(GROUPS.flatMap((g) => g.files.map((f) => [f, g.id])));
const files = walk(src)
  .map((f) => path.relative(src, f).split(path.sep).join("/"))
  .filter((f) => !f.startsWith("i18n/"));
// Listed files first, in group order, so a shared text sits with its first page.
const order = GROUPS.flatMap((g) => g.files).filter((f) => files.includes(f));
const rest = files.filter((f) => !fileGroup.has(f)).sort();

const items = new Map(); // key -> { key, en, group, alsoIn:Set }
for (const rel of [...order, ...rest]) {
  const group = fileGroup.get(rel) ?? "general";
  const code = fs.readFileSync(path.join(src, rel), "utf8");
  for (const m of code.matchAll(/\bt\(\s*("(?:[^"\\]|\\.)*")/g)) {
    // Developer log messages never reach the page.
    if (/console\.\w+\(\s*$/.test(code.slice(Math.max(0, m.index - 40), m.index))) continue;
    const key = JSON.parse(m[1]);
    const item = items.get(key);
    if (item) {
      if (item.group !== group) item.alsoIn.add(group);
      continue;
    }
    items.set(key, { key, en: en[key] ?? "", group, alsoIn: new Set() });
  }
}

const result = GROUPS.map((g) => ({
  id: g.id,
  title: g.title,
  items: [...items.values()].filter((i) => i.group === g.id).map((i) => ({
    key: i.key,
    en: i.en,
    ...(i.alsoIn.size ? { alsoIn: [...i.alsoIn] } : {}),
  })),
})).filter((g) => g.items.length);

fs.writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
console.log(`site texts: ${items.size} in ${result.length} groups -> ${path.relative(root, out)}`);
