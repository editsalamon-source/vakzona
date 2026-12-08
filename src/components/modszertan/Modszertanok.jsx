import React, { useEffect, useRef } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import data, { BASE, EL, MT, SEG, SEGMENTS, SEG_LEVEL, methods, hrefFor, phaseOf } from "./adat";
import { ActiveFilters, ChoiceRow, IdChip, JourneyMini, KEYS_HINT, Pager, Rich, SegDots, Toolbar, useFilters, useStepKeys, useTitle } from "./Kozos";
import CSS from "../../css/Modszertan.module.css";

const KEEP = { keepScroll: true };

// ---------- lista ----------
export function MethodList() {
  const { values, set, clear } = useFilters(["szegmens"]);
  const seg = SEG[values.szegmens] ? values.szegmens : "";
  const shown = seg ? methods.filter((m) => m.segments[seg] > 0) : methods;
  const ordered = seg ? [...shown].sort((a, b) => b.segments[seg] - a.segments[seg]) : shown;

  return (
    <>
      <Toolbar
        crumbs={[{ label: "Módszertanok" }]}
        guide="Minden módszertan fázisokra bomlik, a fázisok építőelemeket használnak, és döntési ponttal zárulnak. Szűrjön szegmensre, majd nyisson meg egy módszertant a fázisléptetőhöz. A halványabb azonosítójú módszertanokhoz még nincs tanfolyam az Akadémián."
      />
      <div className={CSS.filters}>
        <ChoiceRow
          label="Szegmens"
          value={seg}
          onChange={(v) => set("szegmens", v)}
          options={SEGMENTS.map((s) => ({ id: s.id, label: s.name, count: methods.filter((m) => m.segments[s.id] > 0).length }))}
        />
      </div>
      <ActiveFilters
        total={methods.length}
        shown={shown.length}
        noun="módszertan"
        items={seg ? [{ key: "szegmens", label: `Szegmens: ${SEG[seg].name}`, remove: () => set("szegmens", "") }] : []}
        onClear={clear}
      />
      <ul className={CSS.cards}>
        {ordered.map((m) => (
          <li key={m.id} className={CSS.card}>
            <div className={CSS.cardTop}>
              <IdChip id={m.id} />
              {seg && <span className={CSS.level} data-level={m.segments[seg]}>{SEG_LEVEL[m.segments[seg]]}</span>}
            </div>
            <h3 className={CSS.cardTitle}>
              <Link to={hrefFor(m.id)} className={CSS.stretch}>
                {m.name}
              </Link>
            </h3>
            <p className={CSS.cardText}>{m.purpose}</p>
            <ol className={CSS.phaseStrip} aria-label="Fázisok">
              {m.phases.map((p) => (
                <li key={p.code} title={p.name}>
                  {p.code}
                </li>
              ))}
            </ol>
            <p className={CSS.cardMeta}>{m.time}</p>
            <p className={m.course ? CSS.courseTag : CSS.noCourseTag}>{m.course ? "Van tanfolyam az Akadémián" : "Még nincs tanfolyam"}</p>
            <div className={CSS.cardFoot}>
              <SegDots segments={m.segments} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

// ---------- részletlap ----------
export function MethodDetail() {
  const { id: rawId, fazis } = useParams();
  const id = (rawId || "").toUpperCase();
  const m = MT[id];
  const [params, setParams] = useSearchParams();
  const stepperRef = useRef(null);
  useTitle(m ? `${m.id} ${m.name}${fazis ? ` · ${fazis}` : ""}` : "");
  // keskeny képernyőn az aktív fázis gombja középre görög a léptetőben (az oldal nem mozdul)
  useEffect(() => {
    const box = stepperRef.current;
    const li = box?.querySelector("li[data-on]");
    if (box && li) box.scrollLeft = li.offsetLeft - (box.clientWidth - li.clientWidth) / 2;
  }, [id, fazis]);
  // fázisléptetés nyilakkal és szóközzel (a Vissza gomb fázisonként lép vissza)
  const navigate = useNavigate();
  const stepBy = (d) => {
    if (!m) return;
    const cur = phaseOf(id, fazis) || m.phases[0];
    const nx = m.phases[m.phases.indexOf(cur) + d];
    if (nx) navigate(`${hrefFor(id, nx.code)}${params.toString() ? `?${params}` : ""}`, { state: KEEP });
  };
  useStepKeys(() => stepBy(-1), () => stepBy(1));
  if (!m) return <Navigate to={`${BASE}/modszertanok`} replace />;
  const phase = phaseOf(id, fazis) || m.phases[0];
  if (fazis && !phaseOf(id, fazis)) return <Navigate to={hrefFor(id)} replace />;
  const pi = m.phases.indexOf(phase);
  // a név nélküli változat-sor (pl. az MT03-nál) közös megjegyzés, nem fül
  const variants = m.variants.filter((v) => v.name);
  const variantNotes = m.variants.filter((v) => !v.name);
  const vi = Math.min(Number(params.get("valtozat")) || 0, Math.max(variants.length - 1, 0));
  const setVariant = (i) => {
    const next = new URLSearchParams(params);
    if (i) next.set("valtozat", String(i));
    else next.delete("valtozat");
    setParams(next, { replace: true, preventScrollReset: true, state: KEEP });
  };
  const mi = methods.indexOf(m);
  const prevM = methods[mi - 1];
  const nextM = methods[mi + 1];
  const qs = params.toString() ? `?${params}` : "";
  const phaseTo = (code) => `${hrefFor(id, code)}${qs}`;

  return (
    <article>
      <Toolbar
        crumbs={[
          { label: "Módszertanok", to: `${BASE}/modszertanok` },
          { label: `${m.id} ${m.short}`, to: hrefFor(id) },
          { label: `${phase.code} ${phase.name}` },
        ]}
        guide="Lépkedjen a fázisok között: fázisonként látszik a cél, a felhasznált építőelemek, a lépések, az outputok és a döntési kapu. Az azonosítókra kattintva továbbléphet."
      />
      <header className={CSS.detailHead}>
        <div className={CSS.cardTop}>
          <IdChip id={m.id} noTip />
          <span className={CSS.meta}>Módszertan · {m.phases.length} fázis</span>
        </div>
        <h1 className={CSS.detailTitle}>{m.name}</h1>
        <p className={CSS.detailLead}>
          <Rich text={m.goal} />
        </p>
        <dl className={CSS.facts}>
          <div>
            <dt>Mikor alkalmazzuk</dt>
            <dd>
              <Rich text={m.when} />
            </dd>
          </div>
          <div>
            <dt>Jellemző időigény</dt>
            <dd>{m.time}</dd>
          </div>
          <div>
            <dt>Célszegmens</dt>
            <dd>
              <SegDots segments={m.segments} />
            </dd>
          </div>
          <div>
            <dt>Ügyfélút</dt>
            <dd>
              <JourneyMini ids={m.journey} />
            </dd>
          </div>
          <div>
            <dt>Tanfolyam</dt>
            <dd>
              {m.course ? (
                <Link to={`/akademia/${m.course.slug}`} className={CSS.courseLink}>
                  {m.course.title} az Akadémián →
                </Link>
              ) : (
                <span className={CSS.meta}>Ehhez a módszertanhoz még nincs tanfolyam.</span>
              )}
            </dd>
          </div>
        </dl>
      </header>

      <section aria-labelledby="fazisok" className={CSS.stepperSection}>
        <h2 id="fazisok" className={CSS.h2small}>Fázisok</h2>
        <p className={CSS.keysHint}>{KEYS_HINT}</p>
        <nav className={CSS.stepper} aria-label="Fázisléptető" ref={stepperRef}>
          <ol>
            {m.phases.map((p) => (
              <li key={p.code} data-on={p === phase || undefined} data-done={m.phases.indexOf(p) < pi || undefined}>
                <Link to={phaseTo(p.code)} state={KEEP} aria-current={p === phase ? "step" : undefined}>
                  <span className={CSS.stepCode}>{p.code}</span>
                  <span className={CSS.stepName}>{p.name}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div className={CSS.phasePanel} key={phase.code}>
          <div className={CSS.phasePanelHead}>
            <span className={CSS.eyebrow}>
              {m.id}/{phase.code} · {pi + 1}. / {m.phases.length} fázis
            </span>
            <h3>{phase.name}</h3>
            <p className={CSS.phaseGoal}>
              <strong>Cél:</strong> {phase.goal}
            </p>
          </div>
          <div className={CSS.phaseGrid}>
            <div>
              <h4>Építőelemek</h4>
              {phase.elements.length ? (
                <ul className={CSS.idList}>
                  {phase.elements.map((e) => (
                    <li key={e}>
                      <IdChip id={e} />
                      <span>{EL[e].name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={CSS.empty}>Ehhez a fázishoz nem tartozik építőelem.</p>
              )}
            </div>
            <div>
              <h4>Módszertan-specifikus lépések</h4>
              <ul className={CSS.bullets}>
                {phase.steps.map((s) => (
                  <li key={s}>
                    <Rich text={s} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Outputok</h4>
              <ul className={CSS.outputs}>
                {phase.outputs.map((s) => (
                  <li key={s}>
                    <Rich text={s} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className={CSS.gate}>
            <svg className={CSS.gateIcon} width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
              <path d="M14 2 26 14 14 26 2 14Z" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="m9.5 14 3 3 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <span className={CSS.gateLabel}>Döntési kapu</span>
              <p>
                <Rich text={phase.decision} />
              </p>
            </div>
          </div>
          <div className={CSS.phaseNav}>
            {pi > 0 ? (
              <Link to={phaseTo(m.phases[pi - 1].code)} state={KEEP} className={CSS.ghostBtn}>
                ← {m.phases[pi - 1].code} {m.phases[pi - 1].name}
              </Link>
            ) : (
              <span />
            )}
            {pi < m.phases.length - 1 && (
              <Link to={phaseTo(m.phases[pi + 1].code)} state={KEEP} className={CSS.ghostBtn}>
                {m.phases[pi + 1].code} {m.phases[pi + 1].name} →
              </Link>
            )}
          </div>
        </div>
      </section>

      {variants.length > 0 && (
        <section aria-labelledby="valtozatok">
          <h2 id="valtozatok" className={CSS.h2small}>Változatok</h2>
          <div className={CSS.tabs} role="tablist" aria-label="Változatok">
            {variants.map((v, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                id={`valtozat-${i}`}
                aria-selected={i === vi}
                aria-controls="valtozat-panel"
                tabIndex={i === vi ? 0 : -1}
                onClick={() => setVariant(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + variants.length) % variants.length;
                    setVariant(n);
                    document.getElementById(`valtozat-${n}`)?.focus();
                  }
                }}
              >
                {v.name}
              </button>
            ))}
          </div>
          <div className={CSS.tabPanel} role="tabpanel" id="valtozat-panel" aria-labelledby={`valtozat-${vi}`}>
            <p>
              <Rich text={variants[vi].text} />
            </p>
          </div>
          {variantNotes.map((v) => (
            <p key={v.text} className={CSS.note}>
              <Rich text={v.text} />
            </p>
          ))}
        </section>
      )}

      <section aria-labelledby="lanc">
        <h2 id="lanc" className={CSS.h2small}>Előzmény és folytatás</h2>
        <div className={CSS.chain}>
          <div className={CSS.chainCol}>
            <span className={CSS.choiceLabel}>Előzmény</span>
            {m.prev.length ? m.prev.map((x) => <IdChip key={x} id={x} label={MT[x].short} />) : <span className={CSS.meta}>nincs</span>}
          </div>
          <span className={CSS.chainArrow} aria-hidden="true">→</span>
          <div className={`${CSS.chainCol} ${CSS.chainSelf}`}>
            <IdChip id={m.id} label={m.short} noTip />
          </div>
          <span className={CSS.chainArrow} aria-hidden="true">→</span>
          <div className={CSS.chainCol}>
            <span className={CSS.choiceLabel}>Folytatás</span>
            {m.next.length ? m.next.map((x) => <IdChip key={x} id={x} label={MT[x].short} />) : <span className={CSS.meta}>nincs</span>}
          </div>
        </div>
      </section>

      <div className={CSS.twoCol}>
        <section aria-labelledby="atadandok">
          <h2 id="atadandok" className={CSS.h2small}>Fő átadandók</h2>
          <ul className={CSS.bullets}>
            {m.deliverables.map((d) => (
              <li key={d}>
                <Rich text={d} />
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="alkalmazo">
          <h2 id="alkalmazo" className={CSS.h2small}>Alkalmazó szolgáltatásmodulok</h2>
          <ul className={CSS.idList}>
            {m.modules.map((x) => (
              <li key={x}>
                <IdChip id={x} />
                <span>{data.modules.find((mm) => mm.id === x)?.name}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Pager
        prev={prevM && { to: hrefFor(prevM.id), label: `${prevM.id} ${prevM.name}` }}
        next={nextM && { to: hrefFor(nextM.id), label: `${nextM.id} ${nextM.name}` }}
      />
    </article>
  );
}
