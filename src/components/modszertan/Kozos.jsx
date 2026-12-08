import React, { Fragment, useEffect, useMemo, useRef } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import data, { BASE, PHASE, hasCourse, hrefFor, kindOf, phaseOf, tipOf, MT } from "./adat";
import CSS from "../../css/Modszertan.module.css";

// ---------- buborék ----------
// Rámutatásra és fókuszra megjelenő buborék (csak transform és visibility, áttűnés nincs).
export function Tip({ tip, children, className = "" }) {
  if (!tip) return children;
  const t = typeof tip === "string" ? { text: tip } : tip;
  return (
    <span className={`${CSS.tipWrap} ${className}`}>
      {children}
      <span className={CSS.tip} role="tooltip">
        {t.title && <strong>{t.title}</strong>}
        {t.text && <span>{plain(t.text)}</span>}
      </span>
    </span>
  );
}
const plain = (s) => String(s).replace(/\*\*/g, "");

// ---------- azonosító-címke ----------
const KIND_CLASS = { el: CSS.chipEl, mt: CSS.chipMt, mod: CSS.chipMod };
export function IdChip({ id, phase, label, noTip = false, small = false, state }) {
  const kind = kindOf(id);
  const cls = [CSS.chip, phase ? CSS.chipPhase : KIND_CLASS[kind], kind === "mt" && !phase && !hasCourse(id) && CSS.chipNoCourse, small && CSS.chipSmall]
    .filter(Boolean)
    .join(" ");
  const ph = phase && phaseOf(id, phase);
  const tip = noTip ? null : ph ? { title: `${id}/${phase} ${ph.name}`, text: `${MT[id].short}: ${ph.goal}` } : tipOf(id);
  const text = phase ? `${id}/${phase}` : id;
  return (
    <Tip tip={tip}>
      <Link to={hrefFor(id, phase)} className={cls} state={state}>
        <span className={CSS.chipId}>{text}</span>
        {label && <span className={CSS.chipLabel}>{label}</span>}
      </Link>
    </Tip>
  );
}

// ---------- fogalmak felismerése ----------
const SKIP = new Set(["AI Act", "Ágens", "AI-ágens", "pilot", "LLM"]);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TERMS = (() => {
  const list = [];
  for (const g of data.glossary) {
    const parts = [];
    const base = g.term.replace(/\s*\(([^)]+)\)/, (_, inner) => {
      if (!/^(A0|for )/.test(inner)) parts.push(inner);
      return "";
    });
    for (const p of base.split(/,\s*|\s+\/\s+/)) parts.push(p);
    for (const p of parts.map((x) => x.trim()).filter((x) => x.length >= 3 && !SKIP.has(x))) list.push({ alias: p, entry: g });
  }
  return list.sort((a, b) => b.alias.length - a.alias.length);
})();
const isAcronym = (s) => /^[A-Z][A-Za-z]*[A-Z][A-Za-z]*$/.test(s) && !/\s/.test(s);
// betűszó pontosan, más fogalom kis vagy nagy kezdőbetűvel (és ragozva) is
const termPattern = TERMS.map((t) => {
  if (isAcronym(t.alias)) return `${esc(t.alias)}(?![A-Za-z0-9])`;
  const a = esc(t.alias);
  const first = a[0];
  return `[${first.toLowerCase()}${first.toUpperCase()}]${a.slice(1)}`;
}).join("|");
const TOKEN = new RegExp(
  `\\*\\*(.+?)\\*\\*|(MT\\d\\d)\\/([A-Z]\\d)(?:[–-]([A-Z]\\d))?|(MT\\d\\d|É\\d\\d|M-[A-G]\\d)(?![\\d])|(?<![\\p{L}\\d-])(${termPattern})`,
  "gu",
);
export const findTerm = (text) => TERMS.find((t) => t.alias.toLowerCase() === text.toLowerCase())?.entry;

// Szöveg kattintható azonosítókkal (É.., MT.., M-.., MT02/S2), fogalom-buborékkal és **félkövérrel**.
// A fogalmak blokkonként csak az első előfordulásukkor kapnak buborékot.
export function Rich({ text, terms = true, as: Tag = Fragment }) {
  const parts = useMemo(() => {
    const out = [];
    const seen = new Set();
    let last = 0;
    const s = String(text ?? "");
    for (const m of s.matchAll(TOKEN)) {
      if (m.index > last) out.push(s.slice(last, m.index));
      last = m.index + m[0].length;
      if (m[1] != null) out.push(<strong key={m.index}>{m[1]}</strong>);
      else if (m[2]) {
        if (!MT[m[2]]) out.push(m[0]);
        else if (m[4]) {
          out.push(<IdChip key={m.index} id={m[2]} phase={m[3]} small />, "–", <IdChip key={`${m.index}b`} id={m[2]} phase={m[4]} small />);
        } else out.push(<IdChip key={m.index} id={m[2]} phase={m[3]} small />);
      } else if (m[5]) {
        out.push(tipOf(m[5]) !== m[5] ? <IdChip key={m.index} id={m[5]} small /> : m[5]);
      } else if (m[6]) {
        const entry = findTerm(m[6]);
        if (!terms || !entry || seen.has(entry.term)) out.push(m[6]);
        else {
          seen.add(entry.term);
          out.push(<Term key={m.index} entry={entry}>{m[6]}</Term>);
        }
      }
    }
    if (last < s.length) out.push(s.slice(last));
    return out;
  }, [text, terms]);
  return <Tag>{parts}</Tag>;
}

// fogalom: buborék, kattintásra a fogalomtár nyílik a fogalommal
function Term({ entry, children }) {
  const open = useOpenGlossary();
  return (
    <Tip tip={{ title: entry.term, text: entry.text }}>
      <button type="button" className={CSS.term} onClick={() => open(entry.term)}>
        {children}
      </button>
    </Tip>
  );
}

// ---------- léptetés billentyűvel ----------
// ← → nyíl, szóköz (előre) és Shift + szóköz (vissza). Nem lép, ha szövegmezőben, választóban vagy
// fülsoron állunk, ha nyitva a fogalomtár, illetve szóköznél, ha gomb vagy link van fókuszban (azt nyomja meg).
export function useStepKeys(onPrev, onNext) {
  const ref = useRef({ onPrev, onNext });
  ref.current = { onPrev, onNext };
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const t = e.target;
      if (t.closest?.("input, textarea, select, [contenteditable], [role=tab], [role=dialog]")) return;
      if (new URLSearchParams(window.location.search).has("fogalomtar")) return;
      const space = e.key === " ";
      if (space && t.closest?.("button, a, [role=button]")) return;
      const back = e.key === "ArrowLeft" || (space && e.shiftKey);
      const fwd = e.key === "ArrowRight" || (space && !e.shiftKey);
      const fn = back ? ref.current.onPrev : fwd ? ref.current.onNext : null;
      if (!fn) return;
      e.preventDefault();
      fn();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
export const KEYS_HINT = "Léptetés billentyűvel is: ← → vagy szóköz (vissza: Shift + szóköz).";

// ---------- fogalomtár ----------
export function useOpenGlossary() {
  const [params, setParams] = useSearchParams();
  return (q = "") => {
    const next = new URLSearchParams(params);
    next.set("fogalomtar", q);
    setParams(next, { state: { keepScroll: true, glossary: true }, preventScrollReset: true });
  };
}

export function Glossary() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const open = params.has("fogalomtar");
  const q = params.get("fogalomtar") || "";
  const inputRef = React.useRef(null);

  const close = () => {
    if (location.state?.glossary) navigate(-1);
    else {
      const next = new URLSearchParams(params);
      next.delete("fogalomtar");
      setParams(next, { replace: true, preventScrollReset: true });
    }
  };
  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const setQ = (v) => {
    const next = new URLSearchParams(params);
    next.set("fogalomtar", v);
    setParams(next, { replace: true, preventScrollReset: true, state: location.state });
  };
  const nq = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const list = data.glossary.filter((g) =>
    `${g.term} ${g.text}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(nq),
  );

  return (
    // a levágó réteg miatt a képernyőn kívül várakozó fiók mobilon sem szélesíti ki az oldalt
    <div className={`${CSS.drawerLayer} ${open ? CSS.drawerLayerOpen : ""}`}>
      <div className={`${CSS.scrim} ${open ? CSS.scrimOpen : ""}`} onClick={close} aria-hidden="true" />
      <aside
        className={`${CSS.drawer} ${open ? CSS.drawerOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Fogalomtár"
        aria-hidden={!open}
        inert={open ? undefined : ""}
      >
        <div className={CSS.drawerHead}>
          <span className={CSS.eyebrow}>Fogalomtár</span>
          <button type="button" className={CSS.close} onClick={close} aria-label="Fogalomtár bezárása">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <label className={CSS.search}>
          <span className={CSS.srOnly}>Keresés a fogalmak között</span>
          <SearchIcon />
          <input ref={inputRef} type="search" value={q} placeholder="Keresés, pl. RACI vagy modellkapu" onChange={(e) => setQ(e.target.value)} />
        </label>
        <p className={CSS.drawerCount}>{list.length} / {data.glossary.length} fogalom</p>
        <dl className={CSS.glossList}>
          {list.map((g) => (
            <div key={g.term} className={CSS.glossItem}>
              <dt>{g.term}</dt>
              <dd>
                <Rich text={g.text} terms={false} />
              </dd>
            </div>
          ))}
        </dl>
        {!list.length && <p className={CSS.empty}>Nincs találat.</p>}
      </aside>
    </div>
  );
}

export function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

// ---------- morzsamenü + fogalomtár gomb + útmutató ----------
export function Toolbar({ crumbs = [], guide }) {
  const open = useOpenGlossary();
  return (
    <div className={CSS.toolbar}>
      <div className={CSS.toolbarRow}>
        <nav aria-label="Morzsamenü" className={CSS.crumbs}>
          <ol>
            <li>
              <Link to={BASE}>Módszertan</Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={i}>
                {c.to && i < crumbs.length - 1 ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <button type="button" className={CSS.glossBtn} onClick={() => open("")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v11.5H8.5A3.5 3.5 0 0 1 5 16V4.5Z" />
            <path d="M5 16a3.5 3.5 0 0 1 3.5-3.5H19M9 8h6" />
          </svg>
          Fogalomtár
        </button>
      </div>
      {guide && (
        <p className={CSS.guide}>
          <span className={CSS.guideIcon} aria-hidden="true">i</span>
          <span>{guide}</span>
        </p>
      )}
    </div>
  );
}

// ---------- szűrők ----------
// A szűrők az URL-ben vannak (cserével, hogy a Vissza gomb oldalak között lépjen, ne szűrők között).
export function useFilters(keys) {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(keys.map((k) => [k, params.get(k) || ""]));
  const set = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const clear = () => {
    const next = new URLSearchParams(params);
    keys.forEach((k) => next.delete(k));
    setParams(next, { replace: true, preventScrollReset: true });
  };
  return { values, set, clear };
}

// a választható gombsor (egy érték, újrakattintásra törlődik)
export function ChoiceRow({ label, options, value, onChange, all = "Mind" }) {
  return (
    <div className={CSS.choiceRow} role="group" aria-label={label}>
      <span className={CSS.choiceLabel}>{label}</span>
      <div className={CSS.choices}>
        <button type="button" aria-pressed={!value} onClick={() => onChange("")}>
          {all}
        </button>
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} title={o.title} onClick={() => onChange(value === o.id ? "" : o.id)}>
            {o.label}
            {o.count != null && <span className={CSS.count}>{o.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

// aktív szűrők törölhető címkékként
export function ActiveFilters({ items, onClear, total, shown, noun }) {
  return (
    <div className={CSS.active} aria-live="polite">
      <span className={CSS.resultCount}>
        {shown} / {total} {noun}
      </span>
      {items.map((it) => (
        <button key={it.key} type="button" className={CSS.activeChip} onClick={it.remove} aria-label={`Szűrő törlése: ${it.label}`}>
          {it.label}
          <span aria-hidden="true">×</span>
        </button>
      ))}
      {items.length > 1 && (
        <button type="button" className={CSS.clearAll} onClick={onClear}>
          Minden szűrő törlése
        </button>
      )}
    </div>
  );
}

// ---------- lapozó (előző / következő) ----------
export function Pager({ prev, next }) {
  return (
    <nav className={CSS.pager} aria-label="Lapozás">
      {prev ? (
        <Link to={prev.to} className={CSS.pagerPrev} state={prev.state}>
          <span className={CSS.pagerDir}>← Előző</span>
          <span className={CSS.pagerTitle}>{prev.label}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={next.to} className={CSS.pagerNext} state={next.state}>
          <span className={CSS.pagerDir}>Következő →</span>
          <span className={CSS.pagerTitle}>{next.label}</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

// szegmens-pöttyök (● elsődleges, ○ másodlagos)
export function SegDots({ segments }) {
  const LABEL = { kkv: "KKV", nagyvallalat: "Nagyvállalat", kozszfera: "Közszféra", fejlesztoceg: "Fejlesztőcég" };
  return (
    <ul className={CSS.segDots}>
      {Object.entries(segments).map(([k, v]) => (
        <li key={k} data-level={v} title={`${LABEL[k]}: ${["nem célszegmens", "másodlagos", "elsődleges"][v]}`}>
          <span className={CSS.dot} aria-hidden="true" />
          {LABEL[k]}
          <span className={CSS.srOnly}> ({["nem célszegmens", "másodlagos", "elsődleges"][v]})</span>
        </li>
      ))}
    </ul>
  );
}

// ügyfélút-fázisok apró sávja
export function JourneyMini({ ids }) {
  return (
    <ol className={CSS.journeyMini} aria-label="Ügyfélút-fázisok">
      {data.journey.phases.map((p) => (
        <li key={p.id} data-on={ids.includes(p.id) || undefined} title={`${p.id} ${p.name}${ids.includes(p.id) ? "" : " (nem jellemző)"}`}>
          <Link to={`${BASE}/ugyfelut/${p.id}`} tabIndex={ids.includes(p.id) ? 0 : -1} aria-label={`${p.id} ${p.name}`}>
            {p.id}
          </Link>
        </li>
      ))}
    </ol>
  );
}
export const phaseLabel = (id) => (PHASE[id] ? `${id} ${PHASE[id].name}` : id);

// oldal címe a részletlapokon (a közös SEO után állítjuk)
export function useTitle(title) {
  useEffect(() => {
    if (title) document.title = `${title} – Módszertan – Vakzóna`;
  }, [title]);
}
