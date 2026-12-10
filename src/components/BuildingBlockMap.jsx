import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CSS from "../css/BuildingBlockMap.module.css";

// A módszertani tanfolyamok építőelem-ábrája (2026-12-10): felül a módszertan fázisai folyamatként, bennük az
// építőelemek, alul a tanfolyam moduljai és leckéi sávként, mellette a kiválasztott elem szerepe, munkatermékei és
// leckéi. Az adat a Módszertan kulcsával titkosított epitoelemek.enc-ből jön (scripts/epitoelemek.mjs), csak a
// Módszertan-hozzáféréssel rendelkezők látják.
const lessonNo = (id) => id.replace(/-plusz/g, "+");
const urlId = (id) => id.replace(/^É/, "E");
// „3. modul · Célok…” → 3, különben a sorszám
const moduleNo = (title, i) => title.match(/^(\d+)\./)?.[1] ?? String(i + 1);
const moduleName = (title) => title.replace(/^\d+\.\s*modul\s*·\s*/i, "");

export default function BuildingBlockMap({ data, course, current, onPick }) {
  const blocks = data.epitoelemek;
  const EL = useMemo(() => Object.fromEntries(blocks.map((e) => [e.id, e])), [blocks]);
  // alapból a folyamat első építőeleme van kiválasztva
  const [sel, setSel] = useState(() => data.fazisok.flatMap((p) => p.elemek).find((id) => blocks.some((e) => e.id === id)) || blocks[0]?.id);
  const [hover, setHover] = useState(null);
  const [hoverMod, setHoverMod] = useState(null);
  const active = EL[hover] ? hover : sel;
  const el = EL[active];

  // lecke → modul (index), és mely leckékben van építőelem
  const { lessonModule, blockLessons } = useMemo(() => {
    const lessonModule = {};
    course.modules.forEach((m, i) => m.lessons.forEach((l) => (lessonModule[l.id] = i)));
    const blockLessons = new Set(blocks.flatMap((e) => e.leckek));
    return { lessonModule, blockLessons };
  }, [course, blocks]);
  const lessonById = useMemo(() => Object.fromEntries(course.lessons.map((l) => [l.id, l])), [course]);

  const activeLessons = new Set(el ? el.leckek : []);
  const activePhases = new Set(data.fazisok.filter((p) => p.elemek.includes(active)).map((p) => p.kod));
  const modPhases = new Set(data.modulok.find((m) => m.id === hoverMod)?.fazisok || []);
  const lessonCount = course.lessons.length;

  const chipState = (id) => (!hoverMod && id === active ? CSS.on : "");

  return (
    <section className={CSS.map} aria-labelledby="epitoelem-abra">
      <header className={CSS.head}>
        <span className={CSS.eyebrow}>{data.modszertan.id} · a módszertan a tanfolyamban</span>
        <h2 id="epitoelem-abra">A módszertan építőelemei a tanfolyamban</h2>
        <p>
          {data.modszertan.cel} Felül a módszertan fázisai a bennük készülő építőelemekkel, alul a tanfolyam moduljai.
          Válasszon egy építőelemet: kiemelődik, melyik fázisban készül, mire szolgál, és melyik leckében tanulja.
        </p>
      </header>

      <div className={CSS.trackScroll}>
        <ol className={CSS.track} style={{ "--n": data.fazisok.length }}>
          {data.fazisok.map((p) => {
            const on = activePhases.has(p.kod) && !hoverMod;
            const modOn = modPhases.has(p.kod);
            return (
              <li key={p.kod} className={`${CSS.phase} ${on || modOn ? CSS.phaseOn : ""} ${hoverMod && !modOn ? CSS.phaseDim : ""}`}>
                <span className={CSS.phaseCode}>{p.kod}</span>
                <strong className={CSS.phaseName}>{p.nev}</strong>
                <span className={CSS.phaseGoal}>{p.cel}</span>
                <ul className={CSS.chips}>
                  {p.elemek.filter((id) => EL[id]).map((id) => (
                    <li key={id}>
                      <button
                        type="button"
                        className={`${CSS.chip} ${chipState(id)}`}
                        aria-pressed={id === sel}
                        onClick={() => setSel(id)}
                        onMouseEnter={() => setHover(id)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(id)}
                        onBlur={() => setHover(null)}
                      >
                        <span className={CSS.chipId}>{id}</span>
                        <span className={CSS.chipName}>{EL[id].rovid}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {p.dontes ? (
                  <p className={CSS.gate}>
                    <span className={CSS.gateMark} aria-hidden="true" />
                    <span><span className={CSS.gateLabel}>Döntés:</span> {p.dontes}</span>
                  </p>
                ) : <span />}
              </li>
            );
          })}
        </ol>
      </div>
      {data.fazisok.length > 6 && <p className={CSS.scrollHint}>Az ábra oldalra görgethető.</p>}

      <div className={CSS.course}>
        <div className={CSS.courseHead}>
          <span className={CSS.rowLabel}>A tanfolyam · {course.modules.length} modul, {lessonCount} lecke</span>
          <span className={CSS.legend}>
            <span className={`${CSS.tick} ${CSS.tickBlock}`} aria-hidden="true" /> építőelemet tanító lecke
            <span className={`${CSS.tick} ${CSS.tickOn}`} aria-hidden="true" /> a kiválasztott elem leckéi
          </span>
        </div>
        <div className={CSS.strip}>
          {course.modules.map((m, i) => {
            const on = m.lessons.some((l) => activeLessons.has(l.id));
            const has = m.lessons.some((l) => blockLessons.has(l.id));
            return (
              <div
                key={i}
                className={`${CSS.mod} ${on ? CSS.modOn : has ? CSS.modHas : ""}`}
                style={{ flexGrow: m.lessons.length }}
                title={m.title}
              >
                <span className={CSS.modNo}>{moduleNo(m.title, i)}</span>
                <span className={CSS.ticks}>
                  {m.lessons.map((l) => {
                    const cls = [CSS.tick, activeLessons.has(l.id) ? CSS.tickOn : blockLessons.has(l.id) ? CSS.tickBlock : "", l.id === current ? CSS.tickHere : ""].join(" ");
                    return blockLessons.has(l.id) ? (
                      <button key={l.id} type="button" className={cls} title={`${lessonNo(l.id)} ${l.title}`} aria-label={`${lessonNo(l.id)} ${l.title}`} onClick={() => onPick(l.id)} />
                    ) : (
                      <span key={l.id} className={cls} title={`${lessonNo(l.id)} ${l.title}`} />
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {el && (
        <div className={CSS.detail} aria-live="polite">
          <div className={CSS.detailHead}>
            <span className={CSS.detailId}>{el.id}</span>
            <h3>{el.nev}</h3>
          </div>
          <div className={CSS.detailGrid}>
            <div>
              <h4>Szerepe</h4>
              <p>{el.szerep}</p>
              <h4>A módszertanban</h4>
              <ul className={CSS.phaseRefs}>
                {data.fazisok.filter((p) => p.elemek.includes(el.id)).map((p) => (
                  <li key={p.kod}><span className={CSS.phaseRefCode}>{p.kod}</span> {p.nev}</li>
                ))}
              </ul>
              {el.kimenetek?.length > 0 && (
                <>
                  <h4>Munkatermékek</h4>
                  <p>{el.kimenetek.join(", ")}</p>
                </>
              )}
            </div>
            <div>
              <h4>A tanfolyamban</h4>
              <ul className={CSS.lessons}>
                {el.leckek.filter((id) => lessonById[id]).map((id) => (
                  <li key={id}>
                    <button type="button" className={CSS.lesson} onClick={() => onPick(id)}>
                      <span className={CSS.lessonNo}>{lessonNo(id)}</span>
                      <span>
                        <span className={CSS.lessonTitle}>{lessonById[id].title}</span>
                        <span className={CSS.lessonMod}>{moduleName(course.modules[lessonModule[id]].title)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <Link className={CSS.more} to={`/modszertan/epitoelemek/${urlId(el.id)}`}>Az építőelem a Módszertan oldalon →</Link>
            </div>
          </div>
        </div>
      )}

      {data.modulok?.length > 0 && (
        <div className={CSS.services}>
          <h4>A gyakorlatban: ezek a szolgáltatásmodulok alkalmazzák</h4>
          <ul>
            {data.modulok.map((m) => (
              <li key={m.id}>
                <Link
                  to={`/modszertan/modulok/${m.id}`}
                  className={CSS.service}
                  onMouseEnter={() => setHoverMod(m.id)}
                  onMouseLeave={() => setHoverMod(null)}
                  onFocus={() => setHoverMod(m.id)}
                  onBlur={() => setHoverMod(null)}
                >
                  <span className={CSS.serviceId}>{m.id}</span>
                  <span className={CSS.serviceText}>
                    <strong>{m.nev}</strong>
                    <span>{m.fazisok.join(", ")}{m.megjegyzes ? ` · ${m.megjegyzes}` : ""}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
