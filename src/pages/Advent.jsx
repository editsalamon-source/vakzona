import React, { useEffect, useRef, useState } from "react";
import BOLCSESSEGEK from "../data/advent";
import { DAYS, readOpened, saveOpened, syncClock, useAdvent } from "../utils/advent";
import CSS from "../css/Advent.module.css";

const days = Array.from({ length: DAYS }, (_, i) => i + 1);

// hópelyhek: rögzített, szórt elrendezés, egyikük narancs
const flakes = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37.7) % 100}%`,
  size: 2 + ((i * 7) % 4),
  duration: `${11 + ((i * 5) % 12)}s`,
  delay: `-${(i * 3.3) % 20}s`,
  orange: i === 17,
}));

// Karácsonyi jelképek az ajtókon, vonalasan, mindegyiken egy narancs „vakfolt” elemmel (.spot).
// Naponta a következő, hét naponként körbe.
const SYMBOLS = [
  // fenyő, a csúcsán narancs csillagpont
  <><path d="M16 7 9.5 16h3.5L8 24h16l-5-8h3.5Z" /><path d="M16 24v4" /><circle className="spot" cx="16" cy="5" r="1.9" /></>,
  // csillag
  <><path d="m16 4 3.4 7.6 8.1.8-6.1 5.4 1.8 8L16 21.7 8.8 25.8l1.8-8-6.1-5.4 8.1-.8Z" /><circle className="spot" cx="16" cy="16" r="1.7" /></>,
  // karácsonyfa-gömb
  <><circle cx="16" cy="19" r="8" /><path d="M13.5 11h5v-2.5h-5Z" /><path d="M16 8.5c0-2 1.5-3.5 3-3.5" /><path d="M8.5 17.5c4.5 2 10.5 2 15 0" /><circle className="spot" cx="16" cy="23.3" r="1.6" /></>,
  // hópehely
  <><path d="M16 4v24M5.6 10l20.8 12M26.4 10 5.6 22" /><path d="m13 6.5 3 2.5 3-2.5M13 25.5l3-2.5 3 2.5" /><circle className="spot" cx="16" cy="16" r="2" /></>,
  // gyertya, narancs lánggal
  <><path d="M12 13h8v15h-8Z" /><path d="M16 13v-2" /><path className="spot" d="M16 4c2.4 2.6 2.4 4.6 0 6-2.4-1.4-2.4-3.4 0-6Z" /></>,
  // ajándékdoboz
  <><path d="M7 14h18v13H7ZM6 10h20v4H6ZM16 10v17" /><path d="M16 10c-1-3.5-5.5-4.5-5.5-1.5 0 1 1 1.5 5.5 1.5ZM16 10c1-3.5 5.5-4.5 5.5-1.5 0 1-1 1.5-5.5 1.5Z" /><circle className="spot" cx="16" cy="10" r="1.6" /></>,
  // csengő
  <><path d="M9 22c1.5-1.5 2-3 2-6a5 5 0 0 1 10 0c0 3 .5 4.5 2 6Z" /><path d="M16 11V7.5M14.5 6h3" /><circle className="spot" cx="16" cy="25.3" r="2" /></>,
];

function Symbol({ day }) {
  return (
    <svg className={CSS.symbol} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {SYMBOLS[(day - 1) % SYMBOLS.length]}
    </svg>
  );
}

const waitText =(n) => (n === 1 ? "Holnap nyílik" : `Még ${n} nap`);

// Egy ablak: a zsalu (az ajtó) a bal szélén fordul ki. A zárt nap szövege nem kerül a lapra.
function CalendarWindow({ day, unlocked, opened, isToday, wait, hinted, onClick }) {
  const [closing, setClosing] = useState(false);
  const label = !unlocked
    ? `${day}. ablak, még zárva. ${waitText(wait)}.`
    : opened
      ? `${day}. ablak: ${BOLCSESSEGEK[day - 1]}`
      : `${day}. ablak kinyitása`;

  const cls = [
    CSS.window,
    unlocked ? CSS.unlocked : CSS.locked,
    opened && CSS.opened,
    closing && CSS.closing,
    isToday && CSS.today,
    hinted && CSS.hinted,
  ].filter(Boolean).join(" ");

  return (
    <li id={`ablak-${day}`}>
      <button
        type="button"
        className={cls}
        aria-label={label}
        aria-expanded={unlocked ? opened : undefined}
        aria-disabled={!unlocked || undefined}
        onClick={() => {
          setClosing(opened);
          onClick(day);
        }}
      >
        <span className={CSS.room} aria-hidden="true">
          <span className={CSS.roomDay}>{day}.</span>
          {unlocked && <span className={CSS.saying}>{BOLCSESSEGEK[day - 1]}</span>}
        </span>
        <span className={CSS.door} aria-hidden="true">
          <Symbol day={day} />
          <span className={CSS.number}>{day}</span>
          {(hinted || (isToday && !opened)) && (
            <span className={CSS.note}>{hinted ? waitText(wait) : "Ma nyílik"}</span>
          )}
        </span>
      </button>
    </li>
  );
}

// Adventi naptár: egy irodaház éjszakai homlokzata 24 ablakkal, naponta egy világosodik ki.
function Advent() {
  const { year, unlocked, today, daysUntil } = useAdvent();
  const [opened, setOpened] = useState(() => readOpened(year));
  const [hint, setHint] = useState(0);
  const [message, setMessage] = useState("");
  const timer = useRef(0);

  useEffect(() => { syncClock(); }, []);
  useEffect(() => { setOpened(readOpened(year)); }, [year]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const isOpen = (day) => day <= unlocked && opened.includes(day);
  const openCount = days.filter(isOpen).length;
  const wait = daysUntil(1);

  const set = (list) => {
    setOpened(list);
    saveOpened(year, list);
  };

  const click = (day) => {
    clearTimeout(timer.current);
    if (day > unlocked) {
      setHint(day);
      setMessage(`Ez az ablak még zárva. ${waitText(daysUntil(day))}.`);
      timer.current = setTimeout(() => setHint(0), 2600);
      return;
    }
    setHint(0);
    setMessage("");
    set(isOpen(day) ? opened.filter((d) => d !== day) : [...opened, day]);
  };

  const openToday = () => {
    if (!isOpen(today)) set([...opened, today]);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = document.getElementById(`ablak-${today}`);
    el?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    el?.querySelector("button")?.focus({ preventScroll: true });
  };

  return (
    <div className={`wrap ${CSS.page}`}>
      <header className={CSS.head}>
        <span className="eyebrow">Adventi naptár {year}</span>
        <h1 className={CSS.title}>24 ablak, 24 munkahelyi bölcsesség.</h1>
        <p className={`lead ${CSS.lead}`}>
          December 1-jétől 24-éig naponta kinyílik egy ablak, mögötte egy abszurd bölcsesség a munkáról.
          Komolyan venni nem kötelező, értekezleten felolvasni csak saját felelősségre.
        </p>
        <div className={CSS.actions}>
          {today > 0 && (
            <button type="button" className={`btn ${CSS.todayBtn}`} onClick={openToday}>
              {isOpen(today) ? "Ugrás a mai ablakhoz" : "Kinyitom a mai ablakot"}
            </button>
          )}
          <span className={CSS.progress}>
            {unlocked > 0
              ? <><strong>{openCount}</strong> / {DAYS} ablak kinyitva</>
              : <>Az első ablak december 1-jén nyílik, <strong>{wait}</strong> nap múlva.</>}
          </span>
        </div>
        <p className={CSS.srOnly} role="status">{message}</p>
      </header>

      <section className={CSS.house} aria-label="Az adventi naptár ablakai">
        <div className={CSS.snow} aria-hidden="true">
          {flakes.map((f, i) => (
            <span key={i} style={{ left: f.left, animationDuration: f.duration, animationDelay: f.delay }}>
              <i className={f.orange ? CSS.orange : undefined} style={{ width: f.size, height: f.size }} />
            </span>
          ))}
        </div>
        <ol className={CSS.grid}>
          {days.map((day) => (
            <CalendarWindow
              key={`${year}-${day}`}
              day={day}
              unlocked={day <= unlocked}
              opened={isOpen(day)}
              isToday={day === today}
              wait={daysUntil(day)}
              hinted={hint === day}
              onClick={click}
            />
          ))}
        </ol>
      </section>

      {openCount === DAYS && (
        <p className={CSS.finale}>Minden ablakban ég a villany. Ideje hazamenni. Békés ünnepeket!</p>
      )}
    </div>
  );
}

export default Advent;
