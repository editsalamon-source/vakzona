import { getContent } from "./tartalom";

// A módszertani keretrendszer adatai és a nézetek közös segédfüggvényei. Az adat a titkosított fájlból jön
// (public/modszertan/tartalom.enc): ezt a modult csak a visszafejtés után szabad betölteni (MethodologyApp).
const data = getContent();
export default data;

export const BASE = "/modszertan";
export const elements = data.elements;
export const methods = data.methods;
export const modules = data.modules;
export const EL = Object.fromEntries(elements.map((e) => [e.id, e]));
export const MT = Object.fromEntries(methods.map((m) => [m.id, m]));
export const MOD = Object.fromEntries(modules.map((m) => [m.id, m]));
export const GROUP = Object.fromEntries(data.groups.map((g) => [g.id, g]));
export const FAMILY = Object.fromEntries(data.families.map((f) => [f.id, f]));
export const PHASE = Object.fromEntries(data.journey.phases.map((p) => [p.id, p]));

export const SEGMENTS = [
  { id: "kkv", name: "KKV" },
  { id: "nagyvallalat", name: "Nagyvállalat" },
  { id: "kozszfera", name: "Közszféra" },
  { id: "fejlesztoceg", name: "Fejlesztőcég" },
];
export const SEG = Object.fromEntries(SEGMENTS.map((s) => [s.id, s]));
export const SEG_LEVEL = ["nem célszegmens", "másodlagos", "elsődleges"];

// azonosító → fajta és URL (az É az URL-ben E)
export const kindOf = (id) => (id.startsWith("É") ? "el" : id.startsWith("MT") ? "mt" : id.startsWith("M-") ? "mod" : null);
export const urlId = (id) => id.replace(/^É/, "E");
export const fromUrl = (s = "") => (/^E\d\d$/i.test(s) ? `É${s.slice(1)}` : s.toUpperCase());
export function hrefFor(id, phase) {
  const k = kindOf(id);
  if (k === "el") return `${BASE}/epitoelemek/${urlId(id)}`;
  if (k === "mt") return `${BASE}/modszertanok/${id}${phase ? `/${phase}` : ""}`;
  if (k === "mod") return `${BASE}/modulok/${id}`;
  return BASE;
}
export const nameOf = (id) => EL[id]?.name || MT[id]?.name || MOD[id]?.name || id;
export const shortOf = (id) => EL[id]?.short || MT[id]?.short || MOD[id]?.name || id;
export function tipOf(id) {
  const x = EL[id] || MT[id] || MOD[id];
  if (!x) return id;
  const lead = EL[id] ? x.goal : MT[id] ? x.purpose : x.promise;
  return { title: `${id} ${x.name}`, text: lead };
}

// egy módszertan egy fázisa
export const phaseOf = (mtId, code) => MT[mtId]?.phases.find((p) => p.code === code);

// egy modul receptje: módszertanonként a fázisok (alkalmazott-e), a fázisok építőelemei
export function recipe(mod) {
  return mod.applies.map((a) => {
    const m = MT[a.mt];
    const used = a.all ? m.phases.map((p) => p.code) : a.phases;
    return { ...a, method: m, used, phases: m.phases.map((p) => ({ ...p, on: used.includes(p.code) })) };
  });
}
export const moduleElements = (mod) => {
  const set = new Set();
  for (const r of recipe(mod)) for (const p of r.phases) if (p.on) p.elements.forEach((e) => set.add(e));
  return set;
};
// mely modulok használják az építőelemet (módszertani fázison át vagy kiegészítőként)
export const modulesUsing = (elId) =>
  modules.filter((m) => m.extra.includes(elId) || moduleElements(m).has(elId)).map((m) => m.id);

// egy útvonal-lépés legkésőbbi ügyfélút-fázisa a moduljai alapján (a H kimarad): a lépés addig időszerű
export const stepPhase = (modIds) => {
  const nums = modIds.flatMap((id) => MOD[id]?.journey || []).filter((p) => p !== "H").map(Number);
  return nums.length ? Math.max(...nums) : null;
};

// keresés: ékezet- és kisbetű-független
export const norm = (s = "") => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
