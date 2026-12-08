import React from "react";
import { Link, useParams } from "react-router-dom";
import data, { BASE, PHASE, methods, modules } from "./adat";
import { IdChip, Rich, Toolbar, useTitle } from "./Kozos";
import CSS from "../../css/Modszertan.module.css";

const KEEP = { keepScroll: true };

function Ugyfelut() {
  const { fazis } = useParams();
  const current = PHASE[fazis] ? fazis : "";
  const phase = PHASE[current];
  useTitle(phase ? `${phase.id} ${phase.name} – Ügyfélút` : "");
  const main = data.journey.phases.filter((p) => p.id !== "H");
  const h = PHASE.H;
  const runMethods = current ? methods.filter((m) => m.journey.includes(current)) : [];
  const runModules = current ? modules.filter((m) => m.journey.includes(current)) : [];
  const to = (id) => (id === current ? `${BASE}/ugyfelut` : `${BASE}/ugyfelut/${id}`);

  return (
    <>
      <Toolbar
        crumbs={[{ label: "Ügyfélút", to: `${BASE}/ugyfelut` }, ...(phase ? [{ label: `${phase.id} ${phase.name}` }] : [])]}
        guide="Kattintson egy fázisra: kiemelődnek az ott jellemzően futó módszertanok és szolgáltatásmodulok. A képességfejlesztés (H) minden fázist kísér."
      />
      <p className={CSS.lead}>{data.journey.intro}</p>

      <nav className={CSS.timeline} aria-label="Az ügyfélút fázisai">
        <ol className={CSS.timelineMain}>
          {main.map((p) => (
            <li key={p.id} data-on={current === p.id || undefined}>
              <Link to={to(p.id)} state={KEEP} aria-current={current === p.id ? "step" : undefined}>
                <span className={CSS.tlDot}>{p.id}</span>
                <strong>{p.name}</strong>
                <span className={CSS.tlGoal}>{p.goal}</span>
                <span className={CSS.tlTime}>{p.duration}</span>
              </Link>
            </li>
          ))}
        </ol>
        <Link to={to("H")} state={KEEP} className={CSS.timelineH} data-on={current === "H" || undefined} aria-current={current === "H" ? "step" : undefined}>
          <span className={CSS.tlDot}>H</span>
          <strong>{h.name}</strong>
          <span className={CSS.tlGoal}>{h.goal} · {h.duration}</span>
        </Link>
      </nav>

      {phase ? (
        <section className={CSS.phaseDetail} aria-live="polite">
          <div className={CSS.phaseDetailHead}>
            <span className={CSS.eyebrow}>{phase.id === "H" ? "Kísérő fázis" : `${phase.id}. fázis`}</span>
            <h2>{phase.name}</h2>
            <dl className={CSS.facts}>
              <div>
                <dt>Cél</dt>
                <dd>{phase.goal}</dd>
              </div>
              <div>
                <dt>Jellemző forma</dt>
                <dd>{phase.form}</dd>
              </div>
              <div>
                <dt>Jellemző időtartam</dt>
                <dd>{phase.duration}</dd>
              </div>
            </dl>
          </div>
          <div className={CSS.twoCol}>
            <div>
              <h3>Itt futó módszertanok · {runMethods.length}</h3>
              <ul className={CSS.idList}>
                {runMethods.map((m) => (
                  <li key={m.id}>
                    <IdChip id={m.id} />
                    <span>{m.name}</span>
                  </li>
                ))}
              </ul>
              {!runMethods.length && <p className={CSS.empty}>Ebben a fázisban nincs jellemzően futó módszertan.</p>}
            </div>
            <div>
              <h3>Szolgáltatásmodulok · {runModules.length}</h3>
              <ul className={CSS.idList}>
                {runModules.map((m) => (
                  <li key={m.id}>
                    <IdChip id={m.id} />
                    <span>{m.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : (
        <p className={CSS.pickHint}>Válasszon egy fázist az idővonalon.</p>
      )}

      <section aria-labelledby="hely">
        <div className={CSS.sectionHead}>
          <h2 id="hely">A módszertanok helye az ügyfélúton</h2>
          <p>A pont azt jelzi, hogy a módszertan (vagy valamelyik változata) jellemzően ebben a fázisban fut. Az oszlopfejre kattintva a fázis kiemelődik.</p>
        </div>
        <div className={CSS.tableScroll}>
          <table className={CSS.placeTable}>
            <thead>
              <tr>
                <th scope="col">Módszertan</th>
                {data.journey.phases.map((p) => (
                  <th key={p.id} scope="col" data-on={current === p.id || undefined}>
                    <Link to={to(p.id)} state={KEEP} title={p.name}>
                      {p.id}
                      <span>{p.name}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {methods.map((m) => (
                <tr key={m.id} data-on={(current && m.journey.includes(current)) || undefined}>
                  <th scope="row">
                    <IdChip id={m.id} small />
                    <span>{m.short}</span>
                  </th>
                  {data.journey.phases.map((p) => (
                    <td key={p.id} data-on={current === p.id || undefined}>
                      {m.journey.includes(p.id) ? <span className={CSS.placeDot} aria-label="jellemzően fut" /> : <span className={CSS.srOnly}>nem</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="atjaras">
        <div className={CSS.sectionHead}>
          <h2 id="atjaras">Átjárási szabályok</h2>
        </div>
        <ul className={CSS.ruleList}>
          {data.journey.rules.map((r) => (
            <li key={r}>
              <Rich text={r} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default Ugyfelut;
