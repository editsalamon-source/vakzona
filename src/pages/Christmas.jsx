import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Arrow from "../components/Arrow";
import Logo from "../components/Logo";
import { enterSite } from "../utils/nyito";
import JOKIVANSAGOK from "../data/karacsony";
import CSS from "../css/Christmas.module.css";

// csak a fejlesztői szerveren: /karacsony?jelenet=kezdes|fa|ajandek|uzenet
const TEST = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("jelenet") : null;
const TEST_STEP = { fa: "fenyek", ajandek: "ajandek", uzenet: "uzenet" };

// A mondat betűnként, hogy a fény végigfuthasson rajta (a szavak egyben maradnak a sortöréshez).
function Letters({ text }) {
  let n = 0;
  return text.split(" ").map((word, w) => (
    <React.Fragment key={w}>
      {w > 0 && " "}
      <span className={CSS.word}>
        {[...word].map((c) => <i key={n} style={{ "--n": n++ }}>{c}</i>)}
      </span>
    </React.Fragment>
  ));
}

// a váltást kísérő szikrák, rögzített, szórt elrendezésben, balról jobbra gyúlnak ki
const SPARKS = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i / 21) * 100}%`,
  top: `${10 + ((i * 37) % 80)}%`,
  "--s": `${3 + ((i * 5) % 4)}px`,
  "--x": `${((i * 29) % 44) - 16}px`,
  "--y": `${-26 - ((i * 17) % 46)}px`,
  "--d": `${(0.25 + (i / 21) * 1.5 + ((i * 7) % 5) * 0.09).toFixed(2)}s`,
}));

// Váltakozó jókívánságok: a régi mondat fénnyé oldódik, az új fényből rajzolódik ki. Maguktól lépnek,
// rámutatásra megállnak, kattintásra a következő jön. Mind a tíz egymáson van a lapon, így a leghosszabb
// szabja meg a magasságot, és váltáskor semmi sem ugrik.
function Wishes() {
  const [{ index, last }, setShown] = useState({ index: 0, last: -1 });
  const [paused, setPaused] = useState(false);
  const next = () => setShown((s) => ({ index: (s.index + 1) % JOKIVANSAGOK.length, last: s.index }));
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(next, 8000);
    return () => clearTimeout(timer);
  }, [index, paused]);
  return (
    <button type="button" className={CSS.wish} title="Következő jókívánság" aria-label={JOKIVANSAGOK[index]} onClick={next}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)} onPointerLeave={() => setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)} onBlur={() => setPaused(false)}>
      {JOKIVANSAGOK.map((text, i) => (
        <span key={text} aria-hidden="true"
          className={[CSS.line, i === index && CSS.current, i === last && CSS.leaving].filter(Boolean).join(" ")}>
          <Letters text={text} />
        </span>
      ))}
      <span key={index} className={CSS.sparks} aria-hidden="true">
        {SPARKS.map((style, i) => <b key={i} style={style} />)}
      </span>
    </button>
  );
}

// „a Vakzóna szerkesztője”, a név előtt a logóval
const Role = () => <span className={CSS.role}>a <Logo size="1.05em" /> Vakzóna szerkesztője</span>;

// Karácsonyi üdvözlet: a hóban világító fénypont felrepül a fa csúcsára (a logó közepe), kigyulladnak
// a fények, majd az ajándékból előkerül a jókívánság. Lépések: tolt, kezdes, fenyek, ajandek, nyilik, uzenet.
function Christmas() {
  const canvas = useRef(null);
  const target = useRef(null);
  const scene = useRef(null);
  const step = useRef("tolt");
  const heading = useRef(null);
  const [state, setState] = useState("tolt");

  const go = (s) => { step.current = s; setState(s); };

  useEffect(() => {
    let live = true;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add(CSS.locked);
    Promise.all([import("../karacsony/jelenet"), document.fonts?.load("700 40px Inter").catch(() => {})])
      .then(([m]) => {
        if (!live) return;
        scene.current = m.default(canvas.current, {
          calm,
          onFrame: ({ orb, gift }) => {
            const p = step.current === "ajandek" ? gift : orb;
            if (target.current) target.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
          },
        });
        if (TEST) scene.current.jump(TEST);
        go(TEST_STEP[TEST] || "kezdes");
      })
      // WebGL nélkül is olvasható az üdvözlet
      .catch(() => live && go("uzenet"));
    return () => {
      live = false;
      root.classList.remove(CSS.locked);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => { if (state === "uzenet") heading.current?.focus({ preventScroll: true }); }, [state]);

  const act = async () => {
    const s = scene.current;
    if (state === "kezdes") {
      go("fenyek");
      await s.light();
      if (scene.current === s) go("ajandek");
    } else if (state === "ajandek") {
      go("nyilik");
      await s.open();
      if (scene.current === s) go("uzenet");
    }
  };

  const active = state === "kezdes" || state === "ajandek";
  return (
    <section className={CSS.stage} data-step={state} aria-label="Karácsonyi üdvözlet">
      <canvas ref={canvas} className={CSS.canvas} aria-hidden="true" />
      <div className={CSS.shade} aria-hidden="true" />

      <Link to="/" className={CSS.brand} onClick={enterSite} aria-label="Vakzóna, tovább az oldalra">
        <Logo size={24} /> Vakzóna <span className={CSS.enter}>Tovább az oldalra <Arrow /></span>
      </Link>

      {state === "tolt" && <div className={CSS.loading} role="status"><Logo size={44} /><span>Esik a hó…</span></div>}

      {state === "kezdes" && (
        <div className={CSS.intro}>
          <h1>Salamon Edit</h1>
          <p><strong><Role /></strong> karácsonyi meglepetést készített Önnek</p>
        </div>
      )}

      {active && (
        <div ref={target} className={CSS.target}>
          <button type="button" onClick={act}>
            <span className={CSS.pulse} aria-hidden="true" />
            <span className={CSS.hint}>{state === "kezdes" ? "Érintse meg a fényt" : "Nyissa ki az ajándékot"}</span>
          </button>
        </div>
      )}

      {state === "uzenet" && (
        <div className={CSS.message}>
          <h1 ref={heading} tabIndex={-1}>Békés karácsonyt!</h1>
          <Wishes />
          <p className={CSS.from}>
            <span>Szeretettel</span>
            <strong>Salamon Edit</strong>
            <Link to="/" className={CSS.sign} onClick={enterSite}><Role /></Link>
          </p>
          {scene.current && (
            <div className={CSS.actions}>
              <button type="button" onClick={() => { scene.current.reset(); go("kezdes"); }}>Újranézem</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default Christmas;
