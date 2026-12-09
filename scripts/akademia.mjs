// Egy Akadémia-tanfolyam védett tartalmának titkosítása a public/ mappába (src/utils/tanfolyam.js fejti vissza).
//
//   node scripts/akademia.mjs <url-azonosító>   (a jelszót a VZ_JELSZO környezeti változó adja)
//
// Bemenet (gitignore-olt munkamappa):
//   Akadémia/<url-azonosító>/tartalom.json   leckénként:
//     { "leckek": { "<azonosító>": { "video", "felirat", "leiras", "anyagok": [{ "fajl", "felirat" }] } } }
//   Akadémia/<url-azonosító>/anyagok/<fájl>    a letölthető anyagok (a "fajl" mező erre mutat; http-vel kezdődő = külső link)
//   Akadémia/<url-azonosító>/feliratok/<fájl>  a videók WebVTT-feliratai (a lecke "felirat" mezője; csak videófájlnál)
// Kimenet:
//   public/akademia/<url-azonosító>/tartalom.enc, …/anyagok/<fájl>.enc, …/feliratok/<fájl>.enc
//
// A formátum a scripts/vedett-pdf.mjs-é ("VZP1" + só + IV + AES-256-GCM); egy tanfolyam minden fájlja ugyanazt
// a sót és kulcsot kapja, így a böngésző egyetlen jelszóval mindet megnyitja. A jelszó sehol nem szerepel a repóban.
//
// Szabad hozzáférésű tanfolyam (a .md fejlécében `szabad hozzáférés: igen`): jelszó nem kell, nincs titkosítás.
// Kimenet: src/content/akademia/<url-azonosító>.json (a tartalom), public/akademia/<url-azonosító>/anyagok/<fájl>,
// …/feliratok/<fájl> (változatlanul).
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { webcrypto as crypto } from "node:crypto";
import { anyaglista } from "./anyaglista.mjs";

const slug = process.argv[2];
const password = process.env.VZ_JELSZO;
const root = join(import.meta.dirname, "..");
const md = slug && join(root, "src", "content", "akademia", `${slug}.md`);
const free = !!md && existsSync(md) && /^szabad hozzáférés:\s*(igen|true)\s*$/im.test(readFileSync(md, "utf8"));
if (!slug || (!password && !free)) {
  console.error("Használat: VZ_JELSZO=… node scripts/akademia.mjs <url-azonosító>");
  process.exit(1);
}

const src = join(root, "Akadémia", slug);
const out = join(root, "public", "akademia", slug);

const content = JSON.parse(readFileSync(join(src, "tartalom.json"), "utf8"));
const lessons = content.leckek || {};
// módszertani tanfolyamnál az építőelemek (É-kódok) és leckéik, csak belépés után látszik (2026-12-09):
// Akadémia/<url-azonosító>/epitoelemek.json = { modszertan, epitoelemek: [{ id, nev, leckek: [lecke-azonosító] }] }
const elemFile = join(src, "epitoelemek.json");
if (existsSync(elemFile)) {
  const elems = JSON.parse(readFileSync(elemFile, "utf8"));
  const bad = elems.epitoelemek.flatMap((e) => e.leckek.filter((l) => !lessons[l]).map((l) => `${e.id}→${l}`));
  if (bad.length) {
    console.error(`epitoelemek.json: nem létező lecke: ${bad.join(", ")}`);
    process.exit(1);
  }
  content.epitoelemek = elems.epitoelemek;
}

// a nyilvános leírás (src/content/akademia/<url-azonosító>.md) leckéi és a védett tartalom egyezzen
const ids = [...readFileSync(md, "utf8").matchAll(/^lecke:\s*([^|\r\n]+)/gim)].map((m) => m[1].trim());
const missing = ids.filter((id) => !lessons[id]);
const extra = Object.keys(lessons).filter((id) => !ids.includes(id));
if (missing.length) console.warn(`Figyelem: nincs védett tartalom ezekhez a leckékhez: ${missing.join(", ")}`);
if (extra.length) console.warn(`Figyelem: a .md-ben nem szereplő leckék: ${extra.join(", ")}`);

if (free) {
  for (const dir of ["anyagok", "feliratok"]) {
    rmSync(join(out, dir), { recursive: true, force: true });
    mkdirSync(join(out, dir), { recursive: true });
  }
  rmSync(join(out, "tartalom.enc"), { force: true });
  const copy = (dir, file, id) => {
    const path = join(src, dir, file);
    if (!existsSync(path)) {
      console.error(`Hiányzó fájl (${id}): Akadémia/${slug}/${dir}/${file}`);
      process.exit(1);
    }
    copyFileSync(path, join(out, dir, file));
  };
  for (const [id, lesson] of Object.entries(lessons)) {
    for (const item of lesson.anyagok || []) if (!/^https?:\/\//.test(item.fajl)) copy("anyagok", item.fajl, id);
    if (lesson.felirat) copy("feliratok", lesson.felirat, id);
  }
  writeFileSync(join(root, "src", "content", "akademia", `${slug}.json`), JSON.stringify(content, null, 2) + "\n");
  anyaglista(slug); // a letölthető anyagok nyilvános listája (név és típus)
  console.log(`Kész (szabad hozzáférés, titkosítás nélkül): src/content/akademia/${slug}.json, public/akademia/${slug}/`);
  process.exit(0);
}

// Ha már van titkosított tartalom, a sóját használjuk újra (2026-12-09): így a jelszóból ugyanaz a kulcs lesz,
// a Supabase `kulcsok` táblájában lévő kulcs érvényes marad, nem kell új SQL. Előbb ellenőrizzük, hogy a jelszó
// megnyitja-e a régi fájlt. Új jelszóhoz (és így új sóhoz, új kulcs-SQL-lel): --uj-jelszo.
const oldFile = join(out, "tartalom.enc");
const newPassword = process.argv.includes("--uj-jelszo");
const reuse = !newPassword && existsSync(oldFile);
const old = reuse ? readFileSync(oldFile) : null;
const salt = reuse ? new Uint8Array(old.subarray(4, 20)) : crypto.getRandomValues(new Uint8Array(16));
const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.trim()), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey(
  { name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
  base,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt", "decrypt"]
);
if (reuse) {
  try {
    await crypto.subtle.decrypt({ name: "AES-GCM", iv: old.subarray(20, 32) }, key, old.subarray(32));
  } catch {
    console.error(`A jelszó nem nyitja meg a meglévő public/akademia/${slug}/tartalom.enc fájlt. Ha új jelszót akarsz, futtasd --uj-jelszo kapcsolóval (utána a kulcs SQL-je is kell).`);
    process.exit(1);
  }
}

async function seal(data, file) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data));
  writeFileSync(file, Buffer.concat([Buffer.from("VZP1"), salt, iv, sealed]));
  return sealed.length;
}

// minden futás tisztán újraírja a titkosított kimenetet (a régi sóval készült fájlok már nem nyílnának);
// a mappa nyilvános fájljai (pl. logo.svg) maradnak
for (const dir of ["anyagok", "feliratok"]) {
  rmSync(join(out, dir), { recursive: true, force: true });
  mkdirSync(join(out, dir), { recursive: true });
}

async function sealFile(dir, file, id) {
  const path = join(src, dir, file);
  if (!existsSync(path)) {
    console.error(`Hiányzó fájl (${id}): Akadémia/${slug}/${dir}/${file}`);
    process.exit(1);
  }
  await seal(readFileSync(path), join(out, dir, `${file}.enc`));
}

let files = 0;
let subtitles = 0;
for (const [id, lesson] of Object.entries(lessons)) {
  for (const item of lesson.anyagok || []) {
    if (/^https?:\/\//.test(item.fajl)) continue;
    await sealFile("anyagok", item.fajl, id);
    files++;
  }
  if (lesson.felirat) {
    await sealFile("feliratok", lesson.felirat, id);
    subtitles++;
  }
}
await seal(new TextEncoder().encode(JSON.stringify(content)), join(out, "tartalom.enc"));
anyaglista(slug); // a letölthető anyagok nyilvános listája (név és típus)
console.log(`Kész: public/akademia/${slug}/ (${Object.keys(lessons).length} lecke, ${files} anyag, ${subtitles} felirat)`);
