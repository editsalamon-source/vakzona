// public/sitemap.xml generálása a fix oldalakból és a nem piszkozat elemzésekből.
// A `npm run build` automatikusan futtatja.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import KATEGORIAK from "../src/data/kategoriak.js";
import AKADEMIA from "../src/data/akademiaNev.js";

const SITE_URL = "https://vakzona.com";
const dir = join(import.meta.dirname, "..", "src", "content", "elemzesek");

const pages = [
  { path: "/", freq: "weekly", priority: "1.0" },
  { path: "/elemzesek", freq: "weekly", priority: "0.9" },
  ...KATEGORIAK.map((k) => ({ path: `/${k.slug}`, freq: "weekly", priority: "0.8" })),
  { path: "/akademia", freq: "weekly", priority: "0.8" },
  ...AKADEMIA.kategoriak.map((slug) => ({ path: `/akademia/${slug}`, freq: "weekly", priority: "0.7" })),
  { path: "/modszertan", freq: "monthly", priority: "0.6" },
  { path: "/modszertan/modszertanok", freq: "monthly", priority: "0.6" },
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
