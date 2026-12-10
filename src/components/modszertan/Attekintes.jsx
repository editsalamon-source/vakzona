import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import data, { BASE, EL, MT, MOD, PHASE, elements, methods, modules, kindOf, hrefFor, tipOf, nameOf, hasCourse, moduleElements, stepPhase } from "./adat";
import { IdChip, Rich, Toolbar, useFilters } from "./Kozos";
import Arrow from "../Arrow";
import { LevelsDiagram, buildGraph } from "./Diagram";
import CSS from "../../css/Modszertan.module.css";

// ---------- háromszintű ábra (közös komponens: Diagram.jsx) ----------
const GRAPH = buildGraph({
  groups: data.groups,
  families: data.families,
  elements,
  methods,
  modules: modules.map((m) => ({ ...m, methods: m.applies.map((a) => a.mt), elements: [...new Set([...moduleElements(m), ...m.extra])] })),
  elementMethod: data.matrices.elementMethod,
  moduleMethod: data.matrices.moduleMethod,
});
const muted = (id) => kindOf(id) === "mt" && !hasCourse(id);

function ThreeLevels() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("kiemelt") || "";
  const sel = EL[selected] || MT[selected] || MOD[selected] ? selected : "";
  const [hover, setHover] = useState(null);
  const selConn = useMemo(() => (sel ? GRAPH.connected(sel) : null), [sel]);

  const pick = (id) => {
    const next = new URLSearchParams(params);
    if (sel === id) next.delete("kiemelt");
    else next.set("kiemelt", id);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <section className={CSS.levels} aria-labelledby="harom-szint">
      <div className={CSS.sectionHead}>
        <h2 id="harom-szint">A három szint egy ábrán</h2>
        <p>Az építőelemekből módszertan, a módszertanok fázisaiból szolgáltatásmodul épül. Mutasson rá vagy kattintson egy pontra: kiemelődik, mi mire épül.<span className={CSS.scrollHint}> Az ábra oldalra görgethető.</span></p>
      </div>
      <LevelsDiagram graph={GRAPH} sel={sel} hover={hover} setHover={setHover} onPick={pick} muted={muted} />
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
