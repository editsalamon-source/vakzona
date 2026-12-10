// A módszertani tanfolyamok építőelem-listája (É-kódok és leckéik), a Módszertan oldal kulcsával titkosítva.
//
//   node scripts/epitoelemek.mjs
//
// Bemenet: Akadémia/<url-azonosító>/epitoelemek.json = { modszertan, epitoelemek: [{ id, nev, leckek: [lecke-azonosító] }] }
// (gitignore-olt). Kimenet: public/akademia/<url-azonosító>/epitoelemek.enc ("VZP1" + só + IV + AES-GCM, mint a
// public/modszertan/tartalom.enc), a gitignore-olt Modszertan/kulcs.json kulcsával. A tanfolyamoldal csak annak fejti
// vissza és mutatja, akinek "oldal/modszertan" hozzáférése is van (a kulcsot a Supabase csak neki adja ki).
// A titkosított fájlba a Modszertan/modszertan.json-ból a módszertan fázisai, az elemek szerepe és munkatermékei és a
// módszertant alkalmazó szolgáltatásmodulok is bekerülnek (a tanfolyamoldal ábrájához).
// Jelszó nem kell, a tanfolyamok tartalmát nem érinti. Ha a leckék, az építőelemek vagy a módszertan változnak, újra kell futtatni.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { webcrypto as crypto } from "node:crypto";

const root = join(import.meta.dirname, "..");
const keyFile = join(root, "Modszertan", "kulcs.json");
if (!existsSync(keyFile)) {
  console.error("Nincs Modszertan/kulcs.json (előbb: node scripts/modszertan.mjs).");
  process.exit(1);
}
const stored = JSON.parse(readFileSync(keyFile, "utf8"));
const method = JSON.parse(readFileSync(join(root, "Modszertan", "modszertan.json"), "utf8"));
const key = await crypto.subtle.importKey("raw", Buffer.from(stored.kulcs, "base64"), "AES-GCM", false, ["encrypt"]);

let n = 0;
for (const slug of readdirSync(join(root, "Akadémia"))) {
  const file = join(root, "Akadémia", slug, "epitoelemek.json");
  if (!existsSync(file)) continue;
  const data = JSON.parse(readFileSync(file, "utf8"));
  const md = readFileSync(join(root, "src", "content", "akademia", `${slug}.md`), "utf8");
  const ids = new Set([...md.matchAll(/^lecke:\s*([^|\r\n]+)/gim)].map((m) => m[1].trim()));
  const bad = data.epitoelemek.flatMap((e) => e.leckek.filter((l) => !ids.has(l)).map((l) => `${e.id}→${l}`));
  if (bad.length) {
    console.error(`${slug}: nem létező lecke: ${bad.join(", ")}`);
    process.exit(1);
  }
  // a tanfolyamoldal ábrájához a módszertan fázisai, az elemek szerepe és munkatermékei, valamint a
  // szolgáltatásmodulok, amelyek ezt a módszertant alkalmazzák (a Modszertan/modszertan.json-ból)
  const mt = method.methods.find((m) => m.id === data.modszertan);
  if (!mt) {
    console.error(`${slug}: nincs ilyen módszertan: ${data.modszertan}`);
    process.exit(1);
  }
  const el = Object.fromEntries(method.elements.map((e) => [e.id, e]));
  const missing = data.epitoelemek.filter((e) => !el[e.id]).map((e) => e.id);
  if (missing.length) {
    console.error(`${slug}: nincs ilyen építőelem: ${missing.join(", ")}`);
    process.exit(1);
  }
  const payload = {
    modszertan: { id: mt.id, cel: mt.goal },
    fazisok: mt.phases.map((p) => ({ kod: p.code, nev: p.name, cel: p.goal, dontes: p.decision, elemek: p.elements })),
    epitoelemek: data.epitoelemek.map((e) => ({
      ...e,
      rovid: el[e.id].short,
      szerep: el[e.id].goal,
      kimenetek: el[e.id].outputs,
    })),
    modulok: method.modules
      .map((m) => ({ m, a: m.applies.find((a) => a.mt === mt.id) }))
      .filter(({ a }) => a)
      .map(({ m, a }) => ({ id: m.id, nev: m.name, fazisok: a.all ? mt.phases.map((p) => p.code) : a.phases, megjegyzes: a.note })),
  };
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify(payload));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  writeFileSync(
    join(root, "public", "akademia", slug, "epitoelemek.enc"),
    Buffer.concat([Buffer.from("VZP1"), Buffer.from(stored.so, "base64"), iv, sealed])
  );
  console.log(`${slug}: ${data.epitoelemek.length} építőelem`);
  n++;
}
console.log(`Kész: ${n} tanfolyam`);
