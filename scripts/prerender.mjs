// A `vite build` után minden ismert útvonalhoz saját dist/<út>.html készül a helyes
// címmel, leírással és canonical címmel, hogy a keresők már a nyers HTML-ben is ezt lássák
// (a közös index.html canonicalja különben minden aloldalon a főoldalra mutatna).
// A `npm run build` automatikusan futtatja.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import seo, { SITE_URL, SITE_NAME } from "../src/data/seo.js";
import AKADEMIA from "../src/data/akademiaNev.js";

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
const dir = join(root, "src", "content", "elemzesek");
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const pages = Object.entries(seo)
  .filter(([path, entry]) => path.startsWith("/") && !entry.noindex)
  .map(([path, entry]) => ({ path, ...entry }));

for (const file of readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const raw = readFileSync(join(dir, file), "utf8");
  if (/^piszkozat:\s*(igen|true)\s*$/im.test(raw)) continue;
  const title = raw.match(/^cím:\s*(.+)$/im)?.[1].trim();
  const subtitle = raw.match(/^alcím:\s*(.+)$/im)?.[1].trim();
  pages.push({
    path: `/elemzesek/${file.replace(/\.md$/, "")}`,
    title: `${title} – ${SITE_NAME}`,
    description: subtitle || seo["/elemzesek"].description,
  });
}

const courseDir = join(root, "src", "content", "akademia");
for (const file of existsSync(courseDir) ? readdirSync(courseDir).filter((f) => f.endsWith(".md")) : []) {
  const raw = readFileSync(join(courseDir, file), "utf8");
  if (/^piszkozat:\s*(igen|true)\s*$/im.test(raw)) continue;
  const title = raw.match(/^cím:\s*(.+)$/im)?.[1].trim();
  const subtitle = raw.match(/^alcím:\s*(.+)$/im)?.[1].trim();
  pages.push({
    path: `/akademia/${file.replace(/\.md$/, "")}`,
    title: `${title} – ${AKADEMIA.name}`,
    description: subtitle || AKADEMIA.description,
  });
}

function render({ path, title, description }) {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const t = esc(title);
  const d = esc(description);
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, `$1${d}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${t}"`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*"/, `$1${d}"`)
    .replace(/(<meta name="twitter:title" content=")[^"]*"/, `$1${t}"`)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*"/, `$1${d}"`);
}

// Útvonalanként <út>.html (nem <út>/index.html): a Cloudflare Pages a mappás változatot perjeles címre
// irányítaná át, a .html fájlt viszont perjel nélkül szolgálja ki, ahogy a canonical cím is áll.
for (const page of pages) {
  const parts = page.path.split("/").filter(Boolean);
  const file = parts.length ? join(dist, ...parts.slice(0, -1), `${parts.at(-1)}.html`) : join(dist, "index.html");
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, render(page));
}
// Visszavont útvonalak: egy korábbi deployban volt saját <út>.html-jük. Ha a mostaniban nincs, a Cloudflare Pages
// még napokig a régit adja (s-maxage egy hét), az pedig már nem létező /assets/index-….js-re hivatkozik, így
// a közvetlen betöltés üres lapot ad. Ezért a sima index.html másolata kerül a helyükre, SEO-adat nélkül.
// A /modszertan 2026-12-08-án nyilvános volt, azóta védett (noindex, nincs a seo.js-ben).
const retired = ["/modszertan"];
for (const path of retired) {
  const parts = path.split("/").filter(Boolean);
  const file = join(dist, ...parts.slice(0, -1), `${parts.at(-1)}.html`);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, template);
}
console.log(`prerender: ${pages.length} oldal, ${retired.length} visszavont útvonal`);
