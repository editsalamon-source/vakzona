import React, { useState } from "react";
import { Link, NavLink, Navigate, useParams, useSearchParams } from "react-router-dom";
import data, { BASE, EL, MT, MOD, elements, methods, modules, hasCourse, hrefFor, phaseOf } from "./adat";
import { IdChip, KEYS_HINT, Rich, Toolbar, useStepKeys, useTitle } from "./Kozos";
import CSS from "../../css/Modszertan.module.css";

const TABS = [
  { slug: "", name: "Hőtérkép" },
  { slug: "lanc", name: "Munkatermék-lánc" },
  { slug: "utvonalak", name: "Útvonalak" },
];

// ---------- hőtérkép ----------
function Heatmap() {
  const [params, setParams] = useSearchParams();
  const modMode = params.get("matrix") === "modul";
  const [hover, setHover] = useState({ row: null, col: null });
  const setMode = (v) => {
    const next = new URLSearchParams(params);
    if (v) next.set("matrix", "modul");
    else next.delete("matrix");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const rows = modMode
    ? data.families.flatMap((f) => [{ head: `${f.id} – ${f.name}` }, ...f.items.map((id) => ({ id }))])
    : data.groups.flatMap((g) => [{ head: `${g.id} – ${g.name}` }, ...g.items.map((id) => ({ id }))]);

  const cell = (rowId, mt) => {
    if (modMode) {
      const a = MOD[rowId].applies.find((x) => x.mt === mt);
      return a ? (a.all ? ["mind"] : a.phases) : null;
    }
    const u = EL[rowId].usedBy.find((x) => x.mt === mt);
    return u ? u.phases : null;
  };
  const sumCol = (mt) =>
    (modMode ? modules : elements).filter((r) => cell(r.id, mt)).length;
  const info = hover.row && hover.col ? cell(hover.row, hover.col) : null;

  return (
    <section aria-labelledby="hoterkep">
      <div className={CSS.sectionHead}>
        <h2 id="hoterkep">{modMode ? "Szolgáltatásmodul × módszertan" : "Építőelem × módszertan"}</h2>
        <p>
          {modMode
            ? "Melyik modul melyik módszertan mely fázisait alkalmazza."
            : "Melyik építőelemet melyik módszertan mely fázisa használja."}{" "}
          {data.matrices.note}
          <span className={CSS.scrollHint}> A táblázat oldalra görgethető.</span>
        </p>
      </div>
      <div className={CSS.heatTools}>
        <div className={CSS.segmented} role="group" aria-label="Mátrix">
          <button type="button" aria-pressed={!modMode} onClick={() => setMode(false)}>
            Építőelem × módszertan
          </button>
          <button type="button" aria-pressed={modMode} onClick={() => setMode(true)}>
            Modul × módszertan
          </button>
        </div>
        <p className={CSS.heatInfo} aria-live="polite">
          {hover.row ? (
            <>
              <strong>{hover.row}</strong> {modMode ? MOD[hover.row].name : EL[hover.row].short}
              {hover.col && (
                <>
                  {" × "}
                  <strong>{hover.col}</strong> {MT[hover.col].short}
                  {": "}
                  {info ? info.map((p) => (p === "mind" ? "minden fázis" : `${p} ${phaseOf(hover.col, p)?.name || ""}`)).join(", ") : "nem használja"}
                </>
              )}
            </>
          ) : (
            "Mutasson egy cellára: a sor és az oszlop kiemelődik. Kattintásra a fázisra ugrik."
          )}
        </p>
      </div>
      <div className={CSS.tableScroll} onMouseLeave={() => setHover({ row: null, col: null })}>
        <table className={CSS.heat} data-mode={modMode ? "mod" : "el"}>
          <thead>
            <tr>
              <th scope="col" className={CSS.heatCorner}>
                {modMode ? "Modul" : "Építőelem"}
              </th>
              {methods.map((m) => (
                <th key={m.id} scope="col" data-hl={hover.col === m.id || undefined} data-nocourse={!hasCourse(m.id) || undefined}>
                  <Link to={hrefFor(m.id)} title={m.name} onMouseEnter={() => setHover({ row: null, col: m.id })} onFocus={() => setHover({ row: null, col: m.id })}>
                    <small aria-hidden="true">MT</small>
                    {m.id.slice(2)}
                    <span className={CSS.srOnly}> {m.name}</span>
                  </Link>
                </th>
              ))}
              <th scope="col">Σ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) =>
              r.head ? (
                <tr key={`h${ri}`} className={CSS.heatGroup}>
                  <th colSpan={methods.length + 2} scope="colgroup">
                    {r.head}
                  </th>
                </tr>
              ) : (
                <tr key={r.id} data-hl={hover.row === r.id || undefined}>
                  <th scope="row">
                    <Link to={hrefFor(r.id)} onMouseEnter={() => setHover({ row: r.id, col: null })} onFocus={() => setHover({ row: r.id, col: null })}>
                      <span className={CSS.heatId}>{r.id}</span>
                      <span className={CSS.heatName}>{modMode ? MOD[r.id].name : EL[r.id].short}</span>
                    </Link>
                  </th>
                  {methods.map((m) => {
                    const v = cell(r.id, m.id);
                    const hl = hover.col === m.id || undefined;
                    return (
                      <td key={m.id} data-hl={hl} data-on={v ? true : undefined}>
                        {v ? (
                          <Link
                            to={hrefFor(m.id, v[0] === "mind" ? undefined : v[0])}
                            aria-label={`${r.id} × ${m.id}: ${v.join(", ")}`}
                            onMouseEnter={() => setHover({ row: r.id, col: m.id })}
                            onFocus={() => setHover({ row: r.id, col: m.id })}
                          >
                            {v[0] === "mind" ? "●" : v.join(" ")}
                          </Link>
                        ) : (
                          <span onMouseEnter={() => setHover({ row: r.id, col: m.id })} />
                        )}
                      </td>
                    );
                  })}
                  <td className={CSS.heatSum}>{methods.filter((m) => cell(r.id, m.id)).length}</td>
                </tr>
              ),
            )}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Σ</th>
              {methods.map((m) => (
                <td key={m.id} data-hl={hover.col === m.id || undefined} className={CSS.heatSum}>
                  {sumCol(m.id)}
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      {!modMode && data.matrices.reuseNote && (
        <p className={CSS.note}>
          <Rich text={data.matrices.reuseNote} />
        </p>
      )}
    </section>
  );
}

// ---------- munkatermék-lánc ----------
function Chain() {
  const s = data.spine;
  const Ref = ({ r }) =>
    r.mt ? (
      <span className={CSS.refItem}>
        <IdChip id={r.mt} phase={r.phase} small />
        {r.note && <span className={CSS.refNote}>{r.note}</span>}
      </span>
    ) : (
      <span className={CSS.refNote}>{r.text}</span>
    );
  return (
    <>
      <section aria-labelledby="tipikus-lanc">
        <div className={CSS.sectionHead}>
          <h2 id="tipikus-lanc">A tipikus lánc</h2>
          <p>{s.intro}</p>
        </div>
        <ol className={CSS.flow}>
          {s.chain.map((id) => (
            <li key={id}>
              <IdChip id={id} />
              <span>{MT[id].short}</span>
            </li>
          ))}
        </ol>
        <p className={CSS.note}>
          <Rich text={s.chainText} />
        </p>
      </section>

      <section aria-labelledby="munkatermekek">
        <div className={CSS.sectionHead}>
          <h2 id="munkatermekek">A munkatermékek útja</h2>
          <p>{s.productsIntro}</p>
        </div>
        <div className={CSS.productHead} aria-hidden="true">
          <span>Ahol születik</span>
          <span>Munkatermék</span>
          <span>Ahol továbbhasznosul</span>
        </div>
        <ul className={CSS.products}>
          {s.products.map((p) => (
            <li key={p.el} className={CSS.product}>
              <div className={CSS.productBorn}>
                <span className={CSS.productLabel}>Születik</span>
                {p.born.map((r, i) => (
                  <Ref key={i} r={r} />
                ))}
              </div>
              <div className={CSS.productCore}>
                <IdChip id={p.el} />
                <strong>{p.name}</strong>
              </div>
              <div className={CSS.productReused}>
                <span className={CSS.productLabel}>Továbbhasznosul</span>
                {p.reused.map((r, i) => (
                  <Ref key={i} r={r} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="kozos-szabalyok">
        <div className={CSS.sectionHead}>
          <h2 id="kozos-szabalyok">Három közös szabály</h2>
        </div>
        <ol className={CSS.ruleCards}>
          {s.rules.map((r, i) => (
            <li key={i}>
              <span className={CSS.principleNo}>{i + 1}</span>
              <p>
                <Rich text={r} />
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="gerinc">
        <div className={CSS.sectionHead}>
          <h2 id="gerinc">A közös gerinc</h2>
          <p>Azok az építőelemek, amelyek a hat gerinc-módszertan közül legalább kettőben szerepelnek. A cellában az a fázis áll, ahol az elem megjelenik.</p>
        </div>
        <div className={CSS.tableScroll}>
          <table className={CSS.spineTable}>
            <thead>
              <tr>
                <th scope="col">Építőelem</th>
                {s.methods.map((mt) => (
                  <th key={mt} scope="col">
                    <IdChip id={mt} small />
                    <span>{MT[mt].short}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.rows.map((r) => (
                <tr key={r.el}>
                  <th scope="row">
                    <IdChip id={r.el} small />
                    <span>{EL[r.el].short}</span>
                  </th>
                  {s.methods.map((mt) => (
                    <td key={mt}>
                      {(r.cells[mt] || []).map((p) => (
                        <IdChip key={p} id={mt} phase={p} small />
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// ---------- útvonalak ----------
function Routes() {
  const [params, setParams] = useSearchParams();
  const list = data.routes.list;
  const route = list.find((r) => r.id === params.get("ut")) || list[0];
  const n = Math.min(Math.max(Number(params.get("lepes")) || 1, 1), route.steps.length);
  const step = route.steps[n - 1];
  // a léptetés új előzmény-bejegyzés, így a Vissza gomb lépésenként visszalép
  const go = (ut, lepes) => setParams({ ut, lepes: String(lepes) }, { preventScrollReset: true, state: { keepScroll: true } });
  useStepKeys(
    () => n > 1 && go(route.id, n - 1),
    () => n < route.steps.length && go(route.id, n + 1),
  );

  return (
    <section aria-labelledby="utvonalak">
      <div className={CSS.sectionHead}>
        <h2 id="utvonalak">Tipikus útvonalak szegmensenként</h2>
        <p>
          <Rich text={data.routes.intro} />
        </p>
      </div>
      <div className={CSS.segmented} role="group" aria-label="Útvonal">
        {list.map((r) => (
          <button key={r.id} type="button" aria-pressed={r.id === route.id} onClick={() => go(r.id, 1)}>
            {r.name}
          </button>
        ))}
      </div>
      <p className={CSS.routeDesc}>{route.desc}</p>
      <p className={CSS.keysHint}>{KEYS_HINT}</p>
      <ol className={CSS.routeSteps} aria-label="Lépések">
        {route.steps.map((s) => (
          <li key={s.n} data-on={s.n === n || undefined} data-done={s.n < n || undefined}>
            <button type="button" onClick={() => go(route.id, s.n)} aria-current={s.n === n ? "step" : undefined} aria-label={`${s.n}. lépés: ${s.gives}`}>
              {s.n}
            </button>
          </li>
        ))}
      </ol>
      <div className={CSS.routeCard} aria-live="polite">
        <span className={CSS.eyebrow}>
          {n}. lépés / {route.steps.length}
        </span>
        <p className={CSS.routeMethod}>
          <Rich text={step.method} />
        </p>
        <div className={CSS.focusRow}>
          <span className={CSS.choiceLabel}>Modul</span>
          <ul className={CSS.idList}>
            {step.modules.map((m) => (
              <li key={m}>
                <IdChip id={m} />
                <span>{MOD[m].name}</span>
              </li>
            ))}
          </ul>
          {step.moduleText.replace(/M-[A-G]\d/g, "").replace(/vagy|,/g, "").trim() && <p className={CSS.meta}>{step.moduleText}</p>}
        </div>
        <div className={CSS.gives}>
          <span className={CSS.choiceLabel}>Mit ad</span>
          <p>{step.gives}</p>
        </div>
        <div className={CSS.phaseNav}>
          {n > 1 ? (
            <button type="button" className={CSS.ghostBtn} onClick={() => go(route.id, n - 1)}>
              ← {n - 1}. lépés
            </button>
          ) : (
            <span />
          )}
          {n < route.steps.length && (
            <button type="button" className={CSS.ghostBtn} onClick={() => go(route.id, n + 1)}>
              {n + 1}. lépés →
            </button>
          )}
        </div>
      </div>
      {route.notes.map((t) => (
        <p key={t} className={CSS.note}>
          <Rich text={t} />
        </p>
      ))}
    </section>
  );
}

function Kapcsolatok() {
  const { nezet = "" } = useParams();
  const tab = TABS.find((t) => t.slug === nezet);
  useTitle(tab && tab.slug ? `${tab.name} – Kapcsolatok` : "");
  if (!tab) return <Navigate to={`${BASE}/kapcsolatok`} replace />;
  return (
    <>
      <Toolbar
        crumbs={[{ label: "Kapcsolatok", to: `${BASE}/kapcsolatok` }, { label: tab.name }]}
        guide={
          tab.slug === "utvonalak"
            ? "Válasszon szegmenst, majd lépkedjen az útvonalon: minden lépésnél látszik a módszertan, a modul és az, hogy mit ad."
            : tab.slug === "lanc"
            ? "Egy munkatermék egyszer készül el, és a következő módszertan átveszi. Itt látszik, hol születik és hol hasznosul tovább."
            : "A hőtérkép a teljes keretrendszert egy képen mutatja. Mutasson egy cellára a sor és az oszlop kiemeléséhez, kattintson a fázisra ugráshoz."
        }
      />
      <nav className={CSS.subTabs} aria-label="Kapcsolatok nézetei">
        {TABS.map((t) => (
          <NavLink key={t.slug} to={`${BASE}/kapcsolatok${t.slug ? `/${t.slug}` : ""}`} end state={{ keepScroll: true }}>
            {t.name}
          </NavLink>
        ))}
      </nav>
      {tab.slug === "" && <Heatmap />}
      {tab.slug === "lanc" && <Chain />}
      {tab.slug === "utvonalak" && <Routes />}
    </>
  );
}

export default Kapcsolatok;
