import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import data, { BASE, EL, FAMILY, MOD, PHASE, SEG, SEGMENTS, SEG_LEVEL, modules, hrefFor, recipe } from "./adat";
import { ActiveFilters, ChoiceRow, IdChip, JourneyMini, Pager, Rich, SegDots, Toolbar, useFilters, useTitle } from "./Kozos";
import CSS from "../../css/Modszertan.module.css";

// ---------- lista ----------
export function ModuleList() {
  const { values, set, clear } = useFilters(["csalad", "szegmens", "fazis"]);
  const fam = FAMILY[values.csalad] ? values.csalad : "";
  const seg = SEG[values.szegmens] ? values.szegmens : "";
  const ph = PHASE[values.fazis] ? values.fazis : "";
  const shown = modules.filter(
    (m) => (!fam || m.family === fam) && (!seg || m.segments[seg] > 0) && (!ph || m.journey.includes(ph)),
  );
  const active = [
    fam && { key: "csalad", label: `Család: ${fam} – ${FAMILY[fam].name}`, remove: () => set("csalad", "") },
    seg && { key: "szegmens", label: `Szegmens: ${SEG[seg].name}`, remove: () => set("szegmens", "") },
    ph && { key: "fazis", label: `Ügyfélút: ${ph} ${PHASE[ph].name}`, remove: () => set("fazis", "") },
  ].filter(Boolean);

  return (
    <>
      <Toolbar
        crumbs={[{ label: "Szolgáltatásmodulok" }]}
        guide="A modul egy ügyfélhelyzetre szabott ajánlat: egy vagy több módszertan meghatározott fázisai, kiegészítő építőelemekkel. Szűrjön családra, szegmensre vagy ügyfélút-fázisra."
      />
      <div className={CSS.filters}>
        <ChoiceRow
          label="Család"
          value={fam}
          onChange={(v) => set("csalad", v)}
          options={data.families.map((f) => ({ id: f.id, label: `${f.id} · ${f.name}`, count: f.items.length }))}
        />
        <ChoiceRow
          label="Szegmens"
          value={seg}
          onChange={(v) => set("szegmens", v)}
          options={SEGMENTS.map((s) => ({ id: s.id, label: s.name }))}
        />
        <ChoiceRow
          label="Ügyfélút"
          value={ph}
          onChange={(v) => set("fazis", v)}
          options={data.journey.phases.map((p) => ({ id: p.id, label: `${p.id} ${p.name}` }))}
        />
      </div>
      <ActiveFilters total={modules.length} shown={shown.length} noun="modul" items={active} onClear={clear} />
      {data.families
        .filter((f) => shown.some((m) => m.family === f.id))
        .map((f) => (
          <section key={f.id} className={CSS.groupBlock} aria-labelledby={`csalad-${f.id}`}>
            <div className={CSS.groupHead}>
              <span className={`${CSS.groupLetter} ${CSS.groupLetterDark}`}>{f.id}</span>
              <div>
                <h2 id={`csalad-${f.id}`}>{f.name}</h2>
                <p>Szerep az ügyfélúton: {f.role}</p>
              </div>
            </div>
            <ul className={CSS.cards}>
              {shown
                .filter((m) => m.family === f.id)
                .map((m) => (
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
                    <p className={CSS.cardText}>{m.promise}</p>
                    <Formula mod={m} small />
                    <div className={CSS.cardFoot}>
                      <JourneyMini ids={m.journey} />
                      <span className={CSS.meta}>{m.duration}</span>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      {!shown.length && <p className={CSS.empty}>Nincs a szűrőknek megfelelő modul.</p>}
    </>
  );
}

// „M-A3 = MT02 S1 + S2 + É19” jellegű képlet
function Formula({ mod, small = false }) {
  return (
    <p className={`${CSS.formula} ${small ? CSS.formulaSmall : ""}`}>
      {mod.applies.map((a, i) => (
        <React.Fragment key={a.mt}>
          {i > 0 && <span className={CSS.plus}>+</span>}
          <IdChip id={a.mt} small />
          <span className={CSS.formulaPhases}>{a.all ? "minden fázis" : a.phases.join(", ")}</span>
        </React.Fragment>
      ))}
      {mod.extra.map((e) => (
        <React.Fragment key={e}>
          <span className={CSS.plus}>+</span>
          <IdChip id={e} small />
        </React.Fragment>
      ))}
    </p>
  );
}

// ---------- részletlap ----------
export function ModuleDetail() {
  const { id: raw } = useParams();
  const id = (raw || "").toUpperCase();
  const m = MOD[id];
  useTitle(m ? `${m.id} ${m.name}` : "");
  if (!m) return <Navigate to={`${BASE}/modulok`} replace />;
  const f = FAMILY[m.family];
  const i = modules.indexOf(m);
  const prev = modules[i - 1];
  const next = modules[i + 1];
  const rec = recipe(m);

  return (
    <article>
      <Toolbar
        crumbs={[
          { label: "Modulok", to: `${BASE}/modulok` },
          { label: `${f.id} család`, to: `${BASE}/modulok?csalad=${f.id}` },
          { label: `${m.id}` },
        ]}
        guide="A recept-ábra megmutatja, melyik módszertan mely fázisait alkalmazza a modul (narancs), és milyen építőelemek kerülnek bele. A szürke fázisok ebben a modulban nem futnak."
      />
      <header className={CSS.detailHead}>
        <div className={CSS.cardTop}>
          <IdChip id={m.id} noTip />
          <Link to={`${BASE}/modulok?csalad=${f.id}`} className={CSS.meta}>
            {f.id} család · {f.name}
          </Link>
        </div>
        <h1 className={CSS.detailTitle}>{m.name}</h1>
        <p className={CSS.detailLead}>
          <Rich text={m.promise} />
        </p>
        <div className={CSS.problem}>
          <span className={CSS.choiceLabel}>Ügyfélprobléma</span>
          <p>
            <Rich text={m.problem} />
          </p>
        </div>
      </header>

      <section aria-labelledby="recept" className={CSS.recipe}>
        <h2 id="recept" className={CSS.h2small}>Recept</h2>
        <Formula mod={m} />
        {rec.map((r) => (
          <div key={r.mt} className={CSS.recipeRow}>
            <div className={CSS.recipeHead}>
              <IdChip id={r.mt} />
              <strong>{r.method.name}</strong>
              {r.note && <span className={CSS.meta}>({r.note})</span>}
            </div>
            <ol className={CSS.recipePhases}>
              {r.phases.map((p) => (
                <li key={p.code} data-on={p.on || undefined}>
                  <Link to={hrefFor(r.mt, p.code)} className={CSS.recipePhase}>
                    <span className={CSS.stepCode}>{p.code}</span>
                    <span className={CSS.stepName}>{p.name}</span>
                    {!p.on && <span className={CSS.srOnly}> (ebben a modulban nem fut)</span>}
                  </Link>
                  {p.on && p.elements.length > 0 && (
                    <div className={CSS.recipeEls}>
                      {p.elements.map((e) => (
                        <IdChip key={e} id={e} small />
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
        <div className={`${CSS.recipeRow} ${CSS.recipeExtra}`}>
          <div className={CSS.recipeHead}>
            <span className={CSS.plusBig} aria-hidden="true">+</span>
            <strong>Kiegészítő építőelemek</strong>
          </div>
          {m.extra.length ? (
            <ul className={CSS.idList}>
              {m.extra.map((e) => (
                <li key={e}>
                  <IdChip id={e} />
                  <span>{EL[e].name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={CSS.meta}>{m.extraNote || "nincs"}</p>
          )}
        </div>
      </section>

      <dl className={`${CSS.facts} ${CSS.factsWide}`}>
        <div>
          <dt>Belépési forma</dt>
          <dd>{m.form}</dd>
        </div>
        <div>
          <dt>Jellemző időtartam</dt>
          <dd>{m.duration}</dd>
        </div>
        <div>
          <dt>Ügyfélút-fázis</dt>
          <dd>
            <JourneyMini ids={m.journey} />
            <span className={CSS.meta}>{m.journeyText}</span>
          </dd>
        </div>
        <div>
          <dt>Célszegmens</dt>
          <dd>
            <SegDots segments={m.segments} />
          </dd>
        </div>
      </dl>

      <Pager
        prev={prev && { to: hrefFor(prev.id), label: `${prev.id} ${prev.name}` }}
        next={next && { to: hrefFor(next.id), label: `${next.id} ${next.name}` }}
      />
    </article>
  );
}
