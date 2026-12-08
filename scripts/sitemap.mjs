// public/sitemap.xml generálása a fix oldalakból és a nem piszkozat elemzésekből.
// A `npm run build` automatikusan futtatja.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import KATEGORIAK from "../src/data/kategoriak.js";
import AKADEMIA from "../src/data/akademiaNev.js";
import { NEZETEK } from "../src/data/modszertanNezetek.js";

const SITE_URL = "https://vakzona.com";
const dir = join(import.meta.dirname, "..", "src", "content", "elemzesek");

const pages = [
  { path: "/", freq: "weekly", priority: "1.0" },
  { path: "/elemzesek", freq: "weekly", priority: "0.9" },
  ...KATEGORIAK.map((k) => ({ path: `/${k.slug}`, freq: "weekly", priority: "0.8" })),
  { path: "/akademia", freq: "weekly", priority: "0.8" },
  ...AKADEMIA.kategoriak.map((slug) => ({ path: `/akademia/${slug}`, freq: "weekly", priority: "0.7" })),
  ...NEZETEK.map((n) => ({ path: n.slug ? `/modszertan/${n.slug}` : "/modszertan", freq: "monthly", priority: n.slug ? "0.6" : "0.7" })),
  { path: "/advent", freq: "yearly", priority: "0.4" },
  { path: "/rolunk", freq: "yearly", priority: "0.5" },
];

// az Akadémia tanfolyamainak nyilvános oldala (az oklevél oldala nem)
const courseDir = join(import.meta.dirname, "..", "src", "content", "akademia");
for (const file of existsSync(courseDir) ? readdirSync(courseDir).filter((f) => f.endsWith(".md")) : []) {
  const raw = readFileSync(join(courseDir, file), "utf8");
  if (/^piszkozat:\s*(igen|true)\s*$/im.test(raw)) continue;
  pages.push({
    path: `/akademia/${file.replace(/\.md$/, "")}`,
    freq: "monthly",
    priority: "0.7",
    lastmod: raw.match(/^dátum:\s*(\S+)/im)?.[1],
  });
}

// a Módszertan részletlapjai (építőelemek, módszertanok, modulok) a generált JSON-ból
const modszertanJson = join(import.meta.dirname, "..", "src", "content", "modszertan.json");
if (existsSync(modszertanJson)) {
  const m = JSON.parse(readFileSync(modszertanJson, "utf8"));
  for (const e of m.elements) pages.push({ path: `/modszertan/epitoelemek/${e.id.replace(/^É/, "E")}`, freq: "monthly", priority: "0.4" });
  for (const x of m.methods) pages.push({ path: `/modszertan/modszertanok/${x.id}`, freq: "monthly", priority: "0.5" });
  for (const x of m.modules) pages.push({ path: `/modszertan/modulok/${x.id}`, freq: "monthly", priority: "0.5" });
}

for (const file of readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const raw = readFileSync(join(dir, file), "utf8");
  if (/^piszkozat:\s*(igen|true)\s*$/im.test(raw)) continue;
  const date = raw.match(/^dátum:\s*(\S+)/im)?.[1];
  pages.push({
    path: `/elemzesek/${file.replace(/\.md$/, "")}`,
    freq: "yearly",
    priority: "0.8",
    lastmod: date,
  });
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${SITE_URL}${p.path}</loc>${p.lastmod ? `\n    <lastmod>${p.lastmod}</lastmod>` : ""}
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync(join(import.meta.dirname, "..", "public", "sitemap.xml"), xml);
console.log(`sitemap.xml: ${pages.length} oldal`);
