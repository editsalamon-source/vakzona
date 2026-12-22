import React, { useEffect, useRef, useState } from "react";
import CSS from "../css/AudioPlayer.module.css";

// Az elemzés hallgatható változata (scripts/hang.py). A hangfájl csak a lejátszás gombra töltődik le.
// Az elhangzó szöveg kérésre lenyitható: src/content/hang/<url-azonosító>.txt, külön darabban töltődik.
const texts = import.meta.glob("../content/hang/*.txt", { query: "?raw", import: "default" });
const SPEEDS = [1, 1.25, 1.5];

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
// „7:42” → másodperc, amíg a fájl nincs betöltve, ez a hossz látszik
const seconds = (label) => label.split(":").reduce((sum, n) => sum * 60 + Number(n), 0) || 0;

// az első sor a hangok neve, utána `A:` / `B:` kezdetű bekezdések
const parse = (raw) =>
  raw
    .split(/\r?\n\s*\r?\n/)
    .slice(1)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => ({ voice: p[0], text: p.slice(2).trim() }));

// children: a PDF gombok, a lejátszás gomb eléjük, egy sorba kerül
function AudioPlayer({ slug, audio, children }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(seconds(audio.label));
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(null);

  useEffect(() => {
    if (ref.current) ref.current.playbackRate = speed;
  }, [speed]);

  const load = texts[`../content/hang/${slug}.txt`];

  const toggle = () => {
    const el = ref.current;
    if (!el.paused) {
      el.pause();
      return;
    }
    setFailed(false);
    el.playbackRate = speed;
    el.play().catch((e) => e.name !== "AbortError" && setFailed(true));
  };

  const seek = (value) => {
    const t = Math.min(Math.max(value, 0), length);
    ref.current.currentTime = t;
    setTime(t);
  };

  const toggleText = async () => {
    setOpen(!open);
    if (!text && load) setText(parse(await load()));
  };

  return (
    <section className={CSS.box} aria-label="Az elemzés hallgatható változata">
      <audio
        ref={ref}
        src={audio.href}
        preload="none"
        onPlay={() => { setPlaying(true); setStarted(true); }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setLength(e.currentTarget.duration)}
        onError={() => { setPlaying(false); setFailed(true); }}
      />
      <div className={CSS.row}>
        <button type="button" className={`btn ${CSS.play}`} onClick={toggle}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M6 3.5v17L20.5 12z" />}
          </svg>
          {playing ? "Szünet" : started ? "Folytatás" : "Meghallgatom"}
          {!started && <span className={CSS.length}>{clock(length)}</span>}
        </button>
        {started && (
          <div className={CSS.panel}>
            <span className={CSS.time}>{clock(time)} / {clock(length)}</span>
            <input
              type="range"
              className={CSS.range}
              min="0"
              max={Math.max(1, Math.floor(length))}
              step="1"
              value={Math.floor(time)}
              onChange={(e) => seek(Number(e.target.value))}
              style={{ "--played": `${length ? (time / length) * 100 : 0}%` }}
              aria-label="Hol tart a lejátszás"
              aria-valuetext={`${clock(time)}, összesen ${clock(length)}`}
            />
            <div className={CSS.controls}>
              <button type="button" onClick={() => seek(time - 15)} aria-label="Vissza 15 másodpercet">−15 mp</button>
              <button type="button" onClick={() => seek(time + 15)} aria-label="Előre 15 másodpercet">+15 mp</button>
              <button
                type="button"
                onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
                aria-label={`Sebesség: ${String(speed).replace(".", ",")}-szeres`}
              >
                {String(speed).replace(".", ",")}×
              </button>
            </div>
          </div>
        )}
        {children}
      </div>
      {failed && <p className={CSS.error} role="alert">A hangot most nem sikerült betölteni. Próbálja újra kicsit később.</p>}
      <p className={CSS.note}>
        A hangos változat az elemzésből MI-támogatással írt szöveg, gépi hangokkal.{" "}
        {load && (
          <button type="button" onClick={toggleText} aria-expanded={open}>
            {open ? "A szöveg elrejtése" : "A szöveg elolvasása"}
          </button>
        )}
      </p>
      {open && text && (
        <div className={CSS.text}>
          {text.map((p, i) => (
            <p key={i} className={p.voice === "B" ? CSS.second : undefined}>{p.text}</p>
          ))}
        </div>
      )}
    </section>
  );
}

export default AudioPlayer;
