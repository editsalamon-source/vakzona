// Az AI tanácsadói módszertani keretrendszer (modszertan.md) átalakítása JSON-ná a /modszertan oldalhoz.
// Futtatás: node scripts/modszertan.mjs ["…\AI portfólió\Munka\modszertan.md"]
// Az oldal csak a jogosultaknak látszik (hozzáférés: "oldal/modszertan", adminoldal), ezért a tartalom titkosítva
// kerül ki: public/modszertan/tartalom.enc (a ProtectedPdf formátuma: "VZP1" + só + IV + AES-GCM). A kulcs véletlen,
// a gitignore-olt Modszertan/kulcs.json-ban marad (újrafuttatáskor ugyanazt használja). Új kulcsnál a
// Modszertan/kulcs.sql-t egyszer le kell futtatni a Supabase SQL Editorában. A nyílt JSON csak helyben van:
// Modszertan/modszertan.json. A build nem futtatja, forrásváltozás után kézzel kell.
//
// A látható szövegben nem lehet pontosvessző (CLAUDE.md): a felsorolás jellegű mezőket a pontosvesszőknél
// listává bontjuk, a többi helyen vesszőre cseréljük. Cégnév (a felhasználó cége) nem kerülhet bele: ha a
// forrásban mégis megjelenik, a script hibával leáll.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";
import { join } from "node:path";
import { homedir } from "node:os";

const SRC = process.argv[2] || join(homedir(), "Documents", "AI portfólió", "Munka", "modszertan.md");
const ROOT = join(import.meta.dirname, "..");
const WORK = join(ROOT, "Modszertan");
const OUT_PLAIN = join(WORK, "modszertan.json");
const OUT_KEY = join(WORK, "kulcs.json");
const OUT_SQL = join(WORK, "kulcs.sql");
const OUT_ENC = join(ROOT, "public", "modszertan", "tartalom.enc");
const CONTENT_ID = "oldal/modszertan";

const raw = readFileSync(SRC, "utf8").replace(/\r\n/g, "\n");
if (/tigra/i.test(raw)) throw new Error("A forrásban cégnév szerepel (Tigra): előbb ki kell venni.");

const lines = raw.split("\n");
const warn = (...m) => console.warn("Figyelem:", ...m);

// ---------- segédek ----------
const SEG_KEYS = [
  ["KKV", "kkv"],
  ["Nagyvállalat", "nagyvallalat"],
  ["Közszféra", "kozszfera"],
  ["Fejlesztőcég", "fejlesztoceg"],
];
const MARK = { "●": 2, "○": 1, "–": 0, "-": 0 };

// pontosvessző nélküli, egyszerű szöveg (a **félkövér** megmarad, a felület kezeli)
const clean = (s) =>
  String(s ?? "")
    .replace(/\s*;\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
// felsorolássá bontás a pontosvesszőknél (zárójelen belül nem bontunk)
function splitList(s) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of String(s ?? "")) {
    if (ch === "(") depth++;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === ";" && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => clean(x).replace(/\.$/, "")).filter((x) => x && x !== "–");
}
const ids = (s, re) => [...String(s ?? "").matchAll(re)].map((m) => m[0]);
const EL_RE = /É\d\d/g;
const MT_RE = /MT\d\d/g;
const MOD_RE = /M-[A-G]\d/g;
const uniq = (a) => [...new Set(a)];

// szakasz kivágása: a fejléc sorától a következő, legfeljebb ugyanolyan szintű fejlécig
function section(heading) {
  const start = lines.findIndex((l) => l.trim() === heading || l.startsWith(heading));
  if (start < 0) throw new Error(`Nincs ilyen szakasz: ${heading}`);
  const level = heading.match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end);
}
function sectionsByPrefix(from, re) {
  // a megadott sorokban a re-re illeszkedő fejlécek szerint darabol
  const out = [];
  let cur = null;
  for (const l of from) {
    const m = l.match(re);
    if (m) {
      cur = { m, body: [] };
      out.push(cur);
    } else if (cur) cur.body.push(l);
  }
  return out;
}
function tables(block) {
  // Markdown-táblázatok: [{ head: [...], rows: [[...]] }]
  const out = [];
  let cur = null;
  for (const l of block) {
    if (/^\|/.test(l.trim())) {
      const cells = l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      if (!cur) {
        cur = { head: cells, rows: [] };
        out.push(cur);
      } else if (cells.every((c) => /^:?-+:?$/.test(c))) {
        // elválasztó sor
      } else cur.rows.push(cells);
    } else cur = null;
  }
  return out;
}
const unbold = (s) => String(s ?? "").replace(/\*\*/g, "").trim();
// "**Címke:** érték" sorok egy blokkban
function labelled(block) {
  const out = {};
  for (const l of block) {
    const m = l.match(/^(?:- )?\*\*([^*]+?):\*\*\s*(.*)$/);
    if (m) out[m[1].trim()] = m[2].trim();
  }
  return out;
}
function segments(text) {
  const out = {};
  for (const [name, key] of SEG_KEYS) {
    const m = String(text).match(new RegExp(`${name}\\s*([●○–-])`));
    out[key] = m ? MARK[m[1]] : 0;
  }
  return out;
}
function paragraphs(block) {
  const out = [];
  let cur = [];
  for (const l of block) {
    if (!l.trim()) {
      if (cur.length) out.push(cur.join(" "));
      cur = [];
    } else cur.push(l.trim());
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
}

// ---------- fej és bevezetés ----------
const meta = {
  title: unbold(lines[0].replace(/^#\s*/, "")),
  subtitle: clean(lines[2].replace(/^\*|\*$/g, "")),
  version: clean(lines[4]),
};
const intro = paragraphs(section("### 1.1 Miért kell keretrendszer?")).map(clean);
const principles = section("### 1.2 Alapelvek")
  .filter((l) => /^\d+\.\s/.test(l))
  .map((l) => {
    const m = l.match(/^(\d+)\.\s+\*\*(.+?)\*\*\s*(.*)$/);
    return { n: Number(m[1]), title: clean(m[2]), text: clean(m[3]) };
  });

const levelsTable = tables(section("### 2.1 A három szint"))[0];
const levels = levelsTable.rows.map((r) => ({
  name: clean(r[0].replace(/^\d+\.\s*/, "")),
  what: clean(r[1]),
  count: clean(r[2]),
  example: clean(r[3]),
}));
const levelsNote = paragraphs(section("### 2.1 A három szint").filter((l) => !l.startsWith("|"))).map(clean);
const idLogic = section("### 2.2 Az azonosítók logikája")
  .filter((l) => l.startsWith("- "))
  .map((l) => clean(l.slice(2)));

// ---------- ügyfélút ----------
const journeyBlock = section("### 2.3 Az ügyfélút");
const journeyTable = tables(journeyBlock)[0];
const journey = journeyTable.rows.map((r) => {
  const m = r[0].match(/^(\S+)\s+(.+)$/);
  return { id: m[1], name: clean(m[2]), goal: clean(r[1]), form: clean(r[2]), duration: clean(r[3]) };
});
const journeyIntro = clean(journeyBlock.find((l) => l.trim() && !l.startsWith("|")));
const journeyRules = journeyBlock.filter((l) => l.startsWith("- ")).map((l) => clean(l.slice(2)));
const jm = tables(section("### 2.4 A módszertanok helye az ügyfélúton"))[0];
const journeyCols = jm.head.slice(1).map((h) => h.split(" ")[0]);
const methodJourney = Object.fromEntries(
  jm.rows.map((r) => [r[0].match(/MT\d\d/)[0], journeyCols.filter((_, i) => r[i + 1].includes("●"))]),
);

// ---------- építőelemek ----------
const libBlock = section("## 3. Építőelem-könyvtár");
const groupTable = tables(libBlock)[0];
const groups = groupTable.rows.map((r) => {
  const m = r[0].match(/^([A-I])\s*–\s*(.+)$/);
  return { id: m[1], name: clean(m[2]), focus: clean(r[1]), items: ids(r[2], EL_RE) };
});
const shortNames = {};
for (const r of groupTable.rows)
  for (const part of r[2].split(";")) {
    const m = part.trim().match(/^(É\d\d)\s+(.+)$/);
    if (m) shortNames[m[1]] = clean(m[2]);
  }

const mtShort = {};
const elements = [];
let currentGroup = null;
for (const l of libBlock) {
  const g = l.match(/^### ([A-I]) – /);
  if (g) currentGroup = g[1];
}
for (const s of sectionsByPrefix(libBlock, /^(### ([A-I]) – .+|#### (É\d\d) – (.+))$/)) {
  if (s.m[2]) {
    currentGroup = s.m[2];
    continue;
  }
  const id = s.m[3];
  const f = labelled(s.body);
  const usedBy = [];
  for (const part of (f["Használja"] || "").split("·")) {
    const m = part.trim().match(/^(MT\d\d)\s+(.+?)\s*\(([^)]+)\)$/);
    if (!m) continue;
    mtShort[m[1]] = mtShort[m[1]] || clean(m[2]);
    usedBy.push({ mt: m[1], phases: m[3].split(/,\s*/).map((x) => x.trim()) });
  }
  elements.push({
    id,
    name: clean(s.m[4]),
    short: shortNames[id] || clean(s.m[4]),
    group: currentGroup,
    goal: clean(f["Cél"]),
    steps: splitList(f["Fő lépések"]),
    outputs: splitList(f["Outputok és eszközök"]),
    time: clean(f["Jellemző időigény"]),
    usedBy,
  });
}

// ---------- módszertanok ----------
const mtBlock = section("## 4. Módszertanok");
const overview = tables(section("### 4.1 Áttekintés"))[0];
const purposes = Object.fromEntries(overview.rows.map((r) => [r[0], clean(r[2])]));

const methods = [];
for (const s of sectionsByPrefix(mtBlock, /^### (MT\d\d) – (.+)$/)) {
  const id = s.m[1];
  const f = labelled(s.body);
  // változatok: a "Változatok:" és a következő **címke** közti felsorolás
  const vStart = s.body.findIndex((l) => l.startsWith("**Változatok:**"));
  const variants = [];
  for (let i = vStart + 1; i < s.body.length && !/^\*\*/.test(s.body[i]); i++) {
    const l = s.body[i];
    if (!l.startsWith("- ")) continue;
    const m = l.slice(2).match(/^\*\*(.+?)\*\*\s*(.*)$/);
    // "**Gyorsított** (KKV-nak …): szöveg" → a zárójeles kiegészítés a szöveg elejére kerül, zárójel nélkül
    if (m) variants.push({ name: clean(m[1].replace(/:$/, "")), text: clean(m[2].replace(/^:\s*/, "").replace(/^\(([^)]+)\):\s*/, "$1: ")) });
    else variants.push({ name: "", text: clean(l.slice(2)) });
  }
  const t = tables(s.body)[0];
  const phases = t.rows.map((r) => {
    const m = r[0].match(/^\*\*(\S+)\*\*\s*(.*)$/);
    return {
      code: m[1],
      name: clean(m[2]),
      goal: clean(r[1]),
      elements: ids(r[2], EL_RE),
      steps: splitList(r[3]),
      outputs: splitList(r[4]),
      decision: clean(r[5]),
    };
  });
  const rel = f["Kapcsolódó módszertanok"] || "";
  const prev = ids(rel.match(/előzmény:([^;]*)/)?.[1], MT_RE);
  const next = ids(rel.match(/folytatás:(.*)$/)?.[1], MT_RE);
  methods.push({
    id,
    name: clean(s.m[2]),
    short: mtShort[id] || clean(s.m[2]),
    purpose: purposes[id] || "",
    goal: clean(f["Cél"]),
    when: clean(f["Mikor alkalmazzuk"]),
    segments: segments(f["Célszegmens"]),
    variants,
    time: clean(f["Jellemző időigény"]),
    phases,
    deliverables: splitList(f["Fő átadandók"]),
    prev,
    next,
    modules: ids(f["Alkalmazó szolgáltatásmodulok"], MOD_RE),
    journey: methodJourney[id] || [],
  });
}
// a 4.2 fejlécében szereplő rövid nevek (ha a Használja-sorokból nem jött)
for (const m of methods) if (!mtShort[m.id]) warn("nincs rövid név:", m.id);

// ---------- közös gerinc és munkatermék-lánc ----------
const spineBlock = section("### 4.2 A módszertanok közös gerince");
const [spineT, productT] = tables(spineBlock);
const spineCols = spineT.head.slice(1, -1).map((h) => h.match(/MT\d\d/)[0]);
const spine = {
  intro: clean(spineBlock.find((l) => l.trim() && !l.startsWith("|"))),
  methods: spineCols,
  rows: spineT.rows.map((r) => ({
    el: r[0].match(EL_RE)[0],
    cells: Object.fromEntries(
      spineCols.map((mt, i) => [mt, r[i + 1].split(/,\s*/).map((x) => x.trim()).filter(Boolean)]).filter(([, v]) => v.length),
    ),
  })),
  chain: ["MT01", "MT02", "MT05", "MT04", "MT06", "MT14"],
  chainText: clean(
    unbold(spineBlock.find((l) => l.startsWith("**Hogyan illeszkednek")))
      .replace(/^Hogyan illeszkednek egymásba\?\s*/, ""),
  ),
  productsIntro: clean(spineBlock.find((l) => l.startsWith("A lánc lényege"))),
  products: productT.rows.map((r) => {
    const m = r[0].match(/^(.+?)\s*\((É\d\d)\)$/);
    const refs = (s) =>
      s.split(/;|,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean).map((x) => {
        const mm = x.match(/^(MT\d\d)\/(\S+?)(?:\s*\((.+)\))?$/);
        return mm ? { mt: mm[1], phase: mm[2], note: mm[3] ? clean(mm[3]) : "" } : { text: clean(x) };
      });
    return { name: clean(m[1]), el: m[2], born: refs(r[1]), reused: refs(r[2]) };
  }),
  rules: (() => {
    const l = unbold(spineBlock.find((x) => x.startsWith("**Három közös szabály")));
    return [...l.matchAll(/\(\d\)\s*([^()]+?)(?=\s*\(\d\)|$)/g)].map((m) => clean(m[1].replace(/[;.]\s*$/, "")));
  })(),
};
// "és"-sel kötött második hivatkozás (pl. "MT02/S5 és MT07/F6 (…)") szétbontása
for (const p of spine.products)
  p.reused = p.reused.flatMap((r) => {
    if (r.text) {
      const mm = r.text.match(/^(MT\d\d)\/(\S+) és (MT\d\d)\/(\S+?)(?:\s*\((.+)\))?$/);
      if (mm) return [{ mt: mm[1], phase: mm[2], note: "" }, { mt: mm[3], phase: mm[4], note: mm[5] || "" }];
      warn("nem értelmezett hivatkozás:", r.text);
    }
    return [r];
  });

// ---------- modulok ----------
const modBlock = section("## 5. Szolgáltatásmodulok");
const familyT = tables(modBlock)[0];
const families = familyT.rows.map((r) => {
  const m = unbold(r[0]).match(/^([A-G])\s*–\s*(.+)$/);
  return { id: m[1], name: clean(m[2]), role: clean(r[2]), items: [] };
});
const modulesIntro = clean(modBlock.find((l) => l.trim() && !l.startsWith("|")));
const modules = [];
let fam = null;
for (const s of sectionsByPrefix(modBlock, /^(### ([A-G]) család – .+|#### (M-[A-G]\d) – (.+))$/)) {
  if (s.m[2]) {
    fam = s.m[2];
    continue;
  }
  const id = s.m[3];
  const f = labelled(s.body);
  const applies = (f["Alkalmazott módszertan"] || "").split(/;\s*(?=MT\d\d)/).map((part) => {
    const m = part.trim().match(/^(MT\d\d)\s+.+?\s+–\s+(minden fázis|[A-Z]\d(?:,\s*[A-Z]\d)*)\s*(?:\((.*)\))?$/);
    if (!m) {
      warn("nem értelmezett alkalmazott módszertan:", id, part);
      return null;
    }
    const all = m[2] === "minden fázis";
    return {
      mt: m[1],
      all,
      phases: all ? [] : m[2].split(/,\s*/),
      note: clean(m[3] || ""),
    };
  }).filter(Boolean);
  const extraRaw = f["Kiegészítő építőelemek"] || "";
  const jt = f["Ügyfélút-fázis"] || "";
  const journeyIds = uniq([...jt.matchAll(/(?:^|→\s*)([0-5H])\b/g)].map((m) => m[1]));
  modules.push({
    id,
    name: clean(s.m[4]),
    family: fam,
    promise: clean(f["Ígéret"]),
    problem: clean(f["Ügyfélprobléma"]),
    applies,
    extra: ids(extraRaw, EL_RE),
    extraNote: ids(extraRaw, EL_RE).length ? "" : clean(extraRaw),
    form: clean(f["Belépési forma"]),
    duration: clean(f["Jellemző időtartam"]),
    journeyText: clean(jt),
    journey: journeyIds,
    segments: segments(f["Célszegmens"]),
  });
  families.find((x) => x.id === fam).items.push(id);
}

// ---------- mátrixok ----------
const matT = tables(section("### 6.1 Építőelem × módszertan"))[0];
const matCols = matT.head.slice(1, -1);
const elementMatrix = {};
for (const r of matT.rows) {
  const el = r[0].match(/^(É\d\d)/)?.[1];
  if (!el) continue;
  elementMatrix[el] = matCols.filter((_, i) => r[i + 1].includes("✓"));
}
const reuseNote = clean(unbold(section("### 6.1 Építőelem × módszertan").find((l) => l.startsWith("**Leggyakrabban")) || ""));
const modT = tables(section("### 6.2 Szolgáltatásmodul × módszertan"))[0];
const moduleMatrix = {};
for (const r of modT.rows) {
  const id = r[0].match(/^(M-[A-G]\d)/)?.[1];
  if (id) moduleMatrix[id] = matCols.filter((_, i) => r[i + 1].includes("✓"));
}
const matricesNote = clean(section("## 6. Mátrixok").find((l) => l.trim() && !l.startsWith("#")));

// ellenőrzés: a mátrix egyezik-e a részletes adatokkal
for (const e of elements) {
  const fromUse = uniq(e.usedBy.map((u) => u.mt)).sort().join(",");
  const fromMat = (elementMatrix[e.id] || []).slice().sort().join(",");
  if (fromUse !== fromMat) warn(`${e.id}: a Használja-sor (${fromUse}) és a 6.1 mátrix (${fromMat}) eltér`);
}
for (const m of methods) {
  const fromPhases = uniq(m.phases.flatMap((p) => p.elements));
  for (const el of fromPhases) if (!(elementMatrix[el] || []).includes(m.id)) warn(`${m.id} fázistáblája ${el}-t használja, a mátrix nem`);
}
for (const mod of modules) {
  const a = uniq(mod.applies.map((x) => x.mt)).sort().join(",");
  const b = (moduleMatrix[mod.id] || []).slice().sort().join(",");
  if (a !== b) warn(`${mod.id}: alkalmazott módszertan (${a}) és a 6.2 mátrix (${b}) eltér`);
}

// ---------- útvonalak ----------
const routeBlock = section("## 7. Tipikus útvonalak szegmensenként");
const routesIntro = clean(routeBlock.find((l) => l.trim() && !l.startsWith("#")));
const ROUTE_SEG = { KKV: "kkv", Nagyvállalat: "nagyvallalat", Közszféra: "kozszfera" };
const routes = sectionsByPrefix(routeBlock, /^### (.+)$/).map((s, i) => {
  const name = s.m[1].trim();
  const t = tables(s.body)[0];
  const rest = s.body.filter((l) => l.trim() && !l.startsWith("|"));
  const desc = rest.find((l) => /^\*.+\*$/.test(l.trim()));
  const notes = rest.filter((l) => l !== desc).map(clean);
  const segment = ROUTE_SEG[name] || (name.startsWith("Fejlesztőcég") ? "fejlesztoceg" : null);
  const slug = ROUTE_SEG[name] || (name.includes("A irány") ? "fejlesztoceg-a" : "fejlesztoceg-b");
  return {
    id: slug,
    name,
    segment,
    desc: desc ? clean(desc.trim().replace(/^\*|\*$/g, "")) : "",
    steps: t.rows.map((r) => ({
      n: Number(r[0]),
      method: clean(r[1]),
      modules: ids(r[2], MOD_RE),
      moduleText: clean(r[2]),
      gives: clean(r[3]),
    })),
    notes,
  };
});

// ---------- fogalomtár ----------
const glossary = tables(section("## 8. Fogalomtár"))[0].rows.map((r) => ({ term: unbold(r[0]), text: clean(r[1]) }));

const data = {
  meta,
  intro,
  principles,
  levels,
  levelsNote,
  idLogic,
  journey: { intro: journeyIntro, phases: journey, rules: journeyRules },
  groups,
  elements,
  methods,
  spine,
  families,
  modulesIntro,
  modules,
  matrices: { note: matricesNote, reuseNote, elementMethod: elementMatrix, moduleMethod: moduleMatrix },
  routes: { intro: routesIntro, list: routes },
  glossary,
};

const json = JSON.stringify(data, null, 1);
if (/tigra/i.test(json)) throw new Error("Cégnév a kimenetben.");
// pontosvessző ellenőrzés (a látható szövegekben)
const semi = json.match(/[^"]*;[^"]*/g);
if (semi) warn("pontosvessző maradt:", semi.slice(0, 3));
mkdirSync(WORK, { recursive: true });
mkdirSync(join(ROOT, "public", "modszertan"), { recursive: true });
writeFileSync(OUT_PLAIN, json + "\n");

// kulcs: a meglévő, vagy új (új kulcsnál a kulcs.sql-t be kell tölteni a Supabase-be)
const b64 = (b) => Buffer.from(b).toString("base64");
let stored = existsSync(OUT_KEY) ? JSON.parse(readFileSync(OUT_KEY, "utf8")) : null;
const fresh = !stored;
if (fresh) {
  stored = { so: b64(crypto.getRandomValues(new Uint8Array(16))), kulcs: b64(crypto.getRandomValues(new Uint8Array(32))) };
  writeFileSync(OUT_KEY, JSON.stringify(stored, null, 1) + "\n");
}
writeFileSync(
  OUT_SQL,
  `insert into public.kulcsok (tartalom, so, kulcs) values ('${CONTENT_ID}', '${stored.so}', '${stored.kulcs}')\n` +
    `on conflict (tartalom) do update set so = excluded.so, kulcs = excluded.kulcs;\n`,
);
const key = await crypto.subtle.importKey("raw", Buffer.from(stored.kulcs, "base64"), "AES-GCM", false, ["encrypt"]);
const iv = crypto.getRandomValues(new Uint8Array(12));
const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(json)));
writeFileSync(OUT_ENC, Buffer.concat([Buffer.from("VZP1"), Buffer.from(stored.so, "base64"), iv, sealed]));
// Nyilvános kivonat (2026-12-11, a felhasználó döntése): a /modszertan hozzáférés nélkül is mutatja a háromszintű
// ábrát (azonosítók, rövid nevek, csoportok, kapcsolatok), a három szint kártyáit, a bevezetőt és az alapelvek címeit,
// 2026-12-13-tól a Módszertanok listáját is (kártyánként cél, időigény, szegmensek, fázisszám).
// Leírás, lépés, munkatermék, útvonal, fogalomtár nem kerül bele. Verziózott: src/data/modszertanNyilvanos.json.
const phaseEls = (mtId, codes) =>
  methods.find((m) => m.id === mtId).phases.filter((p) => !codes || codes.includes(p.code)).flatMap((p) => p.elements);
const pub = {
  subtitle: meta.subtitle,
  intro,
  principles: principles.map((p) => ({ n: p.n, title: p.title.replace(/\.$/, "") })),
  levels,
  groups: groups.map((g) => ({ id: g.id, name: g.name, items: g.items })),
  families: families.map((f) => ({ id: f.id, name: f.name, items: f.items })),
  elements: elements.map((e) => ({ id: e.id, name: e.name, short: e.short, group: e.group })),
  // a nyilvános Módszertanok listához (2026-12-11): cél, időigény, szegmensek, a fázisok száma (a fázisok neve és
  // tartalma nem)
  methods: methods.map((m) => ({
    id: m.id,
    name: m.name,
    short: m.short,
    purpose: m.purpose,
    time: m.time,
    segments: m.segments,
    phaseCount: m.phases.length,
  })),
  modules: modules.map((m) => ({
    id: m.id,
    name: m.name,
    family: m.family,
    methods: [...new Set(m.applies.map((a) => a.mt))],
    elements: [...new Set([...m.applies.flatMap((a) => phaseEls(a.mt, a.all ? null : a.phases)), ...m.extra])],
  })),
  elementMethod: elementMatrix,
  moduleMethod: moduleMatrix,
};
const pubJson = JSON.stringify(pub, null, 1);
if (/tigra/i.test(pubJson)) throw new Error("Cégnév a nyilvános kivonatban.");
writeFileSync(join(ROOT, "src", "data", "modszertanNyilvanos.json"), pubJson + "\n");

if (fresh) console.log("Új kulcs készült: a Modszertan/kulcs.sql-t le kell futtatni a Supabase SQL Editorában.");
console.log(
  `modszertan.json: ${elements.length} építőelem, ${methods.length} módszertan, ${modules.length} modul, ${routes.length} útvonal, ${glossary.length} fogalom`,
);
