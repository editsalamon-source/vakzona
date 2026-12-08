import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import data, { BASE, EL, MT, MOD, PHASE, elements, methods, modules, kindOf, hrefFor, tipOf, nameOf, hasCourse, moduleElements, stepPhase } from "./adat";
import { IdChip, Rich, Toolbar, useFilters } from "./Kozos";
import Arrow from "../Arrow";
import CSS from "../../css/Modszertan.module.css";

// ---------- háromszintű ábra ----------
const W = 1000;
// a kiemelt pontok ferde címkéinek hely kell: a modulok fölött, az építőelemek alatt
const ROW = { mod: 190, mt: 340, el: 450 };
const H = 640;
// jobb oldali tartalék a jobbra dőlő címkéknek (a szélső pontoké se lógjon ki)
const PAD_R = 130;
const cut = (s, n = 36) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
// ferde címke a ponthoz: modul és módszertan fölé (jobbra fel), építőelem alá (jobbra le)
const LABEL = {
  mod: { dx: 6, dy: -14, rot: -50, text: (id) => MOD[id].name },
  mt: { dx: 12, dy: -16, rot: -32, text: (id) => MT[id].short },
  el: { dx: 4, dy: 14, rot: 50, text: (id) => EL[id].short },
};

function layout(items, groupOf, from, to, gap) {
  const groups = [];
  for (const it of items) {
    const g = groupOf(it);
    if (!groups.length || groups[groups.length - 1].g !== g) groups.push({ g, items: [] });
    groups[groups.length - 1].items.push(it);
  }
  const n = items.length;
  const step = (to - from - gap * (groups.length - 1)) / (n - 1);
  const pos = {};
  const labels = [];
  let x = from;
  groups.forEach((grp, gi) => {
    const start = x;
    grp.items.forEach((it, i) => {
      pos[it.id] = x;
      if (i < grp.items.length - 1) x += step;
    });
    labels.push({ g: grp.g, x: (start + x) / 2, x1: start, x2: x });
    if (gi < groups.length - 1) x += step + gap;
  });
  return { pos, labels };
}

const elOrder = data.groups.flatMap((g) => g.items.map((id) => EL[id]));
const modOrder = data.families.flatMap((f) => f.items.map((id) => MOD[id]));
const L_EL = layout(elOrder, (e) => e.group, 24, W - 24, 10);
const L_MT = layout(methods, () => 0, 50, W - 50, 0);
const L_MOD = layout(modOrder, (m) => m.family, 30, W - 30, 16);

// csoportfelirat sorokra tördelve (szóhatáron)
function wrap(text, max) {
  const lines = [];
  for (const w of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${w}`.length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines;
}
// a csoport neve a betűjelével, a pontok fölött vagy alatt, felváltva két magasságban, a csoportot jelző vonallal
function GroupLabel({ l, name, y, below, i }) {
  const lines = wrap(`${l.g} · ${name}`, Math.max(14, Math.floor((l.x2 - l.x1 + 70) / 5.6)));
  const lift = i % 2 ? 30 : 0;
  const lineY = below ? y + 16 : y - 16;
  const first = below ? lineY + 14 + lift : lineY - 6 - lift - (lines.length - 1) * 12;
  return (
    <g>
      <path d={`M${l.x1 - 8} ${lineY} H${l.x2 + 8}`} className={CSS.groupLine} />
      {(i % 2 === 1) && <path d={`M${l.x} ${lineY} V${below ? lineY + lift : lineY - lift}`} className={CSS.groupLine} />}
      <text x={l.x} y={first}>
        {lines.map((t, j) => (
          <tspan key={j} x={l.x} dy={j ? 12 : 0}>
            {t}
          </tspan>
        ))}
      </text>
    </g>
  );
}

const EDGES_EM = Object.entries(data.matrices.elementMethod).flatMap(([el, mts]) => mts.map((mt) => [el, mt]));
const EDGES_MM = Object.entries(data.matrices.moduleMethod).flatMap(([mod, mts]) => mts.map((mt) => [mt, mod]));

function connected(id) {
  const set = new Set([id]);
  const k = kindOf(id);
  if (k === "mt") {
    EDGES_EM.forEach(([e, m]) => m === id && set.add(e));
    EDGES_MM.forEach(([m, mod]) => m === id && set.add(mod));
  } else if (k === "el") {
    EDGES_EM.forEach(([e, m]) => e === id && set.add(m));
    modules.forEach((mod) => (mod.extra.includes(id) || moduleElements(mod).has(id)) && set.add(mod.id));
  } else if (k === "mod") {
    MOD[id].applies.forEach((a) => set.add(a.mt));
    moduleElements(MOD[id]).forEach((e) => set.add(e));
    MOD[id].extra.forEach((e) => set.add(e));
  }
  return set;
}

function Node({ id, x, y, w, h, label, kind, state, onPick, onHover }) {
  const cls = [CSS.node, CSS[`node_${kind}`], kind === "mt" && !hasCourse(id) && CSS.nodeNoCourse, state === "on" && CSS.nodeOn, state === "dim" && CSS.nodeDim, state === "sel" && CSS.nodeSel]
    .filter(Boolean)
    .join(" ");
  const t = tipOf(id);
  return (
    <g
      className={cls}
      transform={`translate(${x} ${y})`}
      tabIndex={0}
      role="button"
      aria-pressed={state === "sel"}
      aria-label={`${t.title}`}
      onClick={() => onPick(id)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(id))}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
    >
      <title>{t.title}</title>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} />
      <text y="0.5" dominantBaseline="middle" textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function ThreeLevels() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("kiemelt") || "";
  const sel = EL[selected] || MT[selected] || MOD[selected] ? selected : "";
  const [hover, setHover] = useState(null);
  const focus = hover || sel;
  const conn = useMemo(() => (focus ? connected(focus) : null), [focus]);
  const selConn = useMemo(() => (sel ? connected(sel) : null), [sel]);

  const pick = (id) => {
    const next = new URLSearchParams(params);
    if (sel === id) next.delete("kiemelt");
    else next.set("kiemelt", id);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const stateOf = (id) => (!conn ? "" : id === sel ? "sel" : conn.has(id) ? "on" : "dim");
  const edgeOn = (a, b) => conn && conn.has(a) && conn.has(b) && (a === focus || b === focus || kindOf(focus) !== "mt");

  const path = (x1, y1, x2, y2) => {
    const my = (y1 + y2) / 2;
    return `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
  };

  return (
    <section className={CSS.levels} aria-labelledby="harom-szint">
      <div className={CSS.sectionHead}>
        <h2 id="harom-szint">A három szint egy ábrán</h2>
        <p>Az építőelemekből módszertan, a módszertanok fázisaiból szolgáltatásmodul épül. Mutasson rá vagy kattintson egy pontra: kiemelődik, mi mire épül.<span className={CSS.scrollHint}> Az ábra oldalra görgethető.</span></p>
      </div>
      <div className={CSS.diagramScroll}>
        <svg className={CSS.diagram} viewBox={`0 0 ${W + PAD_R} ${H}`} role="group" aria-label="Építőelemek, módszertanok és szolgáltatásmodulok kapcsolata">
          <g className={CSS.rowLabels} aria-hidden="true" display={conn ? "none" : undefined}>
            <text x="0" y={ROW.mod - 110}>Szolgáltatásmodulok · {modules.length} (hét családban)</text>
            <text x="0" y={ROW.mt - 30}>Módszertanok · {methods.length}</text>
            <text x="0" y={ROW.el - 30}>Építőelemek · {elements.length} (kilenc csoportban)</text>
          </g>
          <g aria-hidden="true">
            {EDGES_MM.map(([mt, mod]) => (
              <path key={`${mt}${mod}`} d={path(L_MT.pos[mt], ROW.mt - 12, L_MOD.pos[mod], ROW.mod + 10)} className={edgeOn(mt, mod) ? CSS.edgeOn : CSS.edge} />
            ))}
            {EDGES_EM.map(([el, mt]) => (
              <path key={`${el}${mt}`} d={path(L_EL.pos[el], ROW.el - 10, L_MT.pos[mt], ROW.mt + 12)} className={edgeOn(el, mt) ? CSS.edgeOn : CSS.edge} />
            ))}
          </g>
          <g className={CSS.groupLabels} aria-hidden="true" display={conn ? "none" : undefined}>
            {L_MOD.labels.map((l, i) => (
              <GroupLabel key={l.g} l={l} i={i} name={data.families.find((f) => f.id === l.g).name} y={ROW.mod} />
            ))}
            {L_EL.labels.map((l, i) => (
              <GroupLabel key={l.g} l={l} i={i} name={data.groups.find((g) => g.id === l.g).name} y={ROW.el} below />
            ))}
          </g>
          {modOrder.map((m) => (
            <Node key={m.id} id={m.id} x={L_MOD.pos[m.id]} y={ROW.mod} w={27} h={20} label={m.id.slice(2)} kind="mod" state={stateOf(m.id)} onPick={pick} onHover={setHover} />
          ))}
          {methods.map((m) => (
            <Node key={m.id} id={m.id} x={L_MT.pos[m.id]} y={ROW.mt} w={56} h={24} label={m.id} kind="mt" state={stateOf(m.id)} onPick={pick} onHover={setHover} />
          ))}
          {elOrder.map((e) => (
            <Node key={e.id} id={e.id} x={L_EL.pos[e.id]} y={ROW.el} w={19} h={19} label={e.id.slice(1)} kind="el" state={stateOf(e.id)} onPick={pick} onHover={setHover} />
          ))}
          {conn && (
            <g className={CSS.nodeLabels} aria-hidden="true">
              {[...conn].map((id) => {
                const k = kindOf(id);
                const L = LABEL[k];
                const x = (k === "mod" ? L_MOD : k === "mt" ? L_MT : L_EL).pos[id] + L.dx;
                const y = ROW[k] + L.dy;
                return (
                  <text key={id} transform={`translate(${x} ${y}) rotate(${L.rot})`} className={id === focus ? CSS.nodeLabelSel : undefined}>
                    {cut(L.text(id))}
                  </text>
                );
              })}
            </g>
          )}
        </svg>
      </div>
      {/* a kártya csak a kattintással kiválasztott pontot mutatja: rámutatásra nem villan fel, és nem tűnik el, mire odaér az egér */}
      <FocusCard id={sel} conn={selConn} onClear={() => pick(sel)} pinned={Boolean(sel)} />
    </section>
  );
}

function FocusCard({ id, conn, pinned, onClear }) {
  if (!id)
    return (
      <>
      <p className={CSS.pickHint}>Kattintson egy pontra az ábrán: itt megjelenik a neve, a leírása és a kapcsolódó elemek listája, innen a részletekre is továbbléphet.</p>
      <div className={CSS.levelCards}>
        {data.levels.map((l, i) => {
          const to = [`${BASE}/epitoelemek`, `${BASE}/modszertanok`, `${BASE}/modulok`][i];
          return (
            <Link key={l.name} to={to} className={`${CSS.levelCard} ${CSS[`level${i}`]}`}>
              <span className={CSS.levelNo}>{i + 1}. szint · {l.count}</span>
              <strong>{l.name}</strong>
              <span>{l.what}</span>
              <span className={CSS.levelEx}>Példa: {l.example}</span>
            </Link>
          );
        })}
      </div>
      </>
    );
  const t = tipOf(id);
  const k = kindOf(id);
  const ofKind = (kk) => [...conn].filter((x) => x !== id && kindOf(x) === kk);
  const groups = [
    ["mod", "Szolgáltatásmodulok"],
    ["mt", "Módszertanok"],
    ["el", "Építőelemek"],
  ].filter(([kk]) => kk !== k && ofKind(kk).length);
  return (
    <div className={CSS.focusCard} aria-live="polite">
      <div className={CSS.focusHead}>
        <IdChip id={id} noTip />
        <strong>{t.title.replace(`${id} `, "")}</strong>
        {pinned && (
          <button type="button" className={CSS.clearAll} onClick={onClear}>
            Kiemelés törlése
          </button>
        )}
      </div>
      <p className={CSS.focusText}>{t.text}</p>
      {groups.map(([kk, label]) => (
        <div key={kk} className={CSS.focusRow}>
          <span className={CSS.choiceLabel}>
            {label} · {ofKind(kk).length}
          </span>
          <ul className={CSS.focusList}>
            {ofKind(kk).map((x) => (
              <li key={x}>
                <IdChip id={x} small noTip />
                <Link to={hrefFor(x)}>{nameOf(x)}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link to={hrefFor(id)} className={CSS.more}>
        {t.title.split(" ")[0]} részletei <Arrow size={12} />
      </Link>
    </div>
  );
}

// ---------- Hol kezdjem? ----------
function Starter() {
  const { values, set } = useFilters(["ut", "helyzet"]);
  const route = data.routes.list.find((r) => r.id === values.ut);
  const phase = PHASE[values.helyzet] ? values.helyzet : "";
  const routeSteps = route ? route.steps.map((s) => ({ ...s, ph: stepPhase(s.modules) })) : [];
  // az első lépés, amely a választott helyzetben vagy utána időszerű (a korábbiak „mögötte” vannak)
  const found = phase ? routeSteps.findIndex((s) => s.ph == null || s.ph >= Number(phase)) : 0;
  const startIdx = found < 0 ? 0 : found;
  const startN = routeSteps[startIdx]?.n || 1;
  // a fázisban jellemző módszertanok és modulok (szervezet választásakor csak az elsődlegesek)
  const phaseMethods = phase ? methods.filter((m) => m.journey.includes(phase) && (!route?.segment || m.segments[route.segment] > 0)) : [];
  const phaseModules = phase ? modules.filter((m) => m.journey.includes(phase) && (!route?.segment || m.segments[route.segment] === 2)) : [];

  return (
    <section className={CSS.starter} aria-labelledby="hol-kezdjem">
      <div className={CSS.sectionHead}>
        <h2 id="hol-kezdjem">Hol kezdjem?</h2>
        <p>Válassza ki, milyen szervezetről van szó, és hol tart most az ügyfélúton. A szervezet típusa adja a tipikus útvonalat, a mostani helyzet pedig azt, melyik lépésnél érdemes bekapcsolódni, és mely módszertanok, modulok jellemzők ebben a fázisban. A döntési pontok bármikor módosíthatják.</p>
      </div>
      <div className={CSS.starterGrid}>
        <div className={CSS.starterControls}>
          <span className={CSS.choiceLabel}>1. Milyen szervezet?</span>
          <div className={CSS.choiceStack} role="group" aria-label="Szervezet típusa">
            {data.routes.list.map((r) => (
              <button key={r.id} type="button" aria-pressed={values.ut === r.id} onClick={() => set("ut", values.ut === r.id ? "" : r.id)}>
                <strong>{r.name}</strong>
                <span>{r.desc}</span>
              </button>
            ))}
          </div>
          <span className={CSS.choiceLabel}>2. Hol tart most az ügyfélúton?</span>
          <div className={CSS.choiceStack} role="group" aria-label="Helyzet az ügyfélúton">
            {data.journey.phases
              .filter((p) => p.id !== "H")
              .map((p) => (
                <button key={p.id} type="button" aria-pressed={phase === p.id} onClick={() => set("helyzet", phase === p.id ? "" : p.id)}>
                  <strong>
                    {p.id} {p.name}
                  </strong>
                  <span>{p.goal}</span>
                </button>
              ))}
          </div>
        </div>
        <div className={CSS.starterResult} aria-live="polite">
          <p className={CSS.starterSummary}>
            <span className={CSS.choiceLabel}>Az Ön választása</span>
            <span>Szervezet: <strong>{route ? route.name : "még nincs kiválasztva"}</strong></span>
            <span>Most: <strong>{phase ? `${phase} ${PHASE[phase].name}` : "még nincs kiválasztva"}</strong></span>
          </p>
          {!route && !phase && <p className={CSS.empty}>Válasszon a bal oldalon: a javaslat itt jelenik meg.</p>}

          {route && (
            <>
              <span className={CSS.eyebrow}>Javasolt útvonal · {route.name}</span>
              <ol className={CSS.suggest}>
                {routeSteps.map((s, i) => (
                  <li key={s.n} data-past={i < startIdx || undefined} data-start={(phase && i === startIdx) || undefined}>
                    <Link
                      className={CSS.suggestNo}
                      to={`${BASE}/kapcsolatok/utvonalak?ut=${route.id}&lepes=${s.n}`}
                      aria-label={`${s.n}. lépés megnyitása a léptetőben`}
                    >
                      {s.n}
                    </Link>
                    <div>
                      {phase && i === startIdx && <span className={CSS.startTag}>Innen érdemes kezdeni</span>}
                      {i < startIdx && <span className={CSS.pastTag}>A választott helyzet előtti lépés</span>}
                      <p className={CSS.suggestMethod}>
                        <Rich text={s.method} terms={false} />
                      </p>
                      {i >= startIdx && (
                        <>
                          <div className={CSS.chipList}>
                            {s.modules.map((m) => (
                              <IdChip key={m} id={m} label={MOD[m].name} small />
                            ))}
                          </div>
                          <p className={CSS.suggestGives}>{s.gives}</p>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              {route.notes.map((n) => (
                <p key={n} className={CSS.note}>
                  <Rich text={n} terms={false} />
                </p>
              ))}
              <Link to={`${BASE}/kapcsolatok/utvonalak?ut=${route.id}&lepes=${startN}`} className={CSS.more}>
                Az útvonal léptetővel <Arrow size={12} />
              </Link>
            </>
          )}

          {phase && (
            <div className={CSS.phaseFit}>
              <span className={CSS.eyebrow}>
                Jellemző ebben a fázisban: {phase} {PHASE[phase].name}{route?.segment ? ` · ${route.name}` : ""}
              </span>
              <p className={CSS.suggestGives}>
                Cél: {PHASE[phase].goal}. Forma: {PHASE[phase].form}. Időtartam: {PHASE[phase].duration}.
              </p>
              <div className={CSS.focusRow}>
                <span className={CSS.choiceLabel}>Módszertanok · {phaseMethods.length}</span>
                <ul className={CSS.focusList}>
                  {phaseMethods.map((m) => (
                    <li key={m.id}>
                      <IdChip id={m.id} small noTip />
                      <Link to={hrefFor(m.id)}>{m.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={CSS.focusRow}>
                <span className={CSS.choiceLabel}>
                  {route?.segment ? "Elsődleges szolgáltatásmodulok" : "Szolgáltatásmodulok"} · {phaseModules.length}
                </span>
                <ul className={CSS.focusList}>
                  {phaseModules.map((m) => (
                    <li key={m.id}>
                      <IdChip id={m.id} small noTip />
                      <Link to={hrefFor(m.id)}>{m.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              {!route && <p className={CSS.note}>Válassza ki a szervezet típusát is: akkor megjelenik a tipikus útvonal, kiemelve, melyik lépéssel érdemes kezdeni.</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Principles() {
  return (
    <section className={CSS.principles} aria-labelledby="alapelvek">
      <div className={CSS.sectionHead}>
        <h2 id="alapelvek">Tizenkét alapelv</h2>
        <p>Ezek érvényesek minden építőelemre, módszertanra és modulra.</p>
      </div>
      <ol className={CSS.principleGrid}>
        {data.principles.map((p) => (
          <li key={p.n}>
            <span className={CSS.principleNo}>{String(p.n).padStart(2, "0")}</span>
            <strong>{p.title}</strong>
            <p>
              <Rich text={p.text} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Attekintes() {
  return (
    <>
      <Toolbar guide="Kezdje az ábrával: egy pontra kattintva látszik, mi mire épül. Lejjebb az alapelvek és a „Hol kezdjem?” választó, amely a szervezet típusa és a mostani helyzet alapján javasol útvonalat." />
      <ThreeLevels />
      <div className={CSS.legend} aria-label="Jelmagyarázat">
        <IdChip id="É09" label="építőelem" noTip />
        <IdChip id="MT02" label="módszertan, van tanfolyama" noTip />
        <IdChip id="MT03" label="módszertan, még nincs tanfolyama" noTip />
        <IdChip id="M-A3" label="szolgáltatásmodul" noTip />
        <IdChip id="MT02" phase="S2" noTip label="fázis" />
      </div>
      <section className={CSS.introText}>
        {data.intro.map((p, i) => (
          <p key={i}>
            <Rich text={p} />
          </p>
        ))}
      </section>
      <Starter />
      <Principles />
      <section className={CSS.idLogic} aria-labelledby="azonositok">
        <div className={CSS.sectionHead}>
          <h2 id="azonositok">Az azonosítók logikája</h2>
        </div>
        <ul>
          {data.idLogic.map((t) => (
            <li key={t}>
              <Rich text={t} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default Attekintes;
