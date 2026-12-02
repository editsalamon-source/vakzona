import { useEffect, useState } from "react";

// Az adventi naptár dátuma mindig budapesti idő szerint számít, bárhol is van a látogató.
// Az oldal a kiszolgáló óráját is lekéri (syncClock), így az elállított gépóra nem nyit ki ablakot.

export const DAYS = 24;
const DAY_MS = 86400000;
const budapest = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit",
});

let offset = 0; // a kiszolgáló és a látogató órájának különbsége
const listeners = new Set();

export async function syncClock() {
  try {
    const sent = Date.now();
    const res = await fetch("/", { method: "HEAD", cache: "no-store" });
    const server = Date.parse(res.headers.get("date"));
    const local = (sent + Date.now()) / 2;
    // egy percnél kisebb eltérés nem számít
    offset = server && Math.abs(server - local) > 60000 ? server - local : 0;
    listeners.forEach((f) => f());
  } catch {
    // hálózat nélkül marad a látogató órája
  }
}

// csak a fejlesztői szerveren: /advent?datum=2026-12-24
function today() {
  const test = import.meta.env.DEV && new URLSearchParams(window.location.search).get("datum");
  return test || budapest.format(new Date(Date.now() + offset));
}

// A naptár állapota az adott napon (ÉÉÉÉ-HH-NN).
// December 1. és január 6. között van szezon (ekkor látszik a menüben is), 24-étől minden ablak nyitható.
export function adventOn(date) {
  const [y, m, d] = date.split("-").map(Number);
  const december = m === 12;
  const epilogue = m === 1 && d <= 6;
  const year = epilogue ? y - 1 : y;
  return {
    year,
    unlocked: epilogue ? DAYS : december ? Math.min(d, DAYS) : 0,
    season: december || epilogue,
    today: december && d <= DAYS ? d : 0,
    daysUntil: (day) => Math.round((Date.UTC(year, 11, day) - Date.UTC(y, m - 1, d)) / DAY_MS),
  };
}

// Éjfélkor magától vált a következő napra.
export function useAdvent() {
  const [date, setDate] = useState(today);
  useEffect(() => {
    const update = () => setDate(today());
    update();
    const timer = setInterval(update, 20000);
    listeners.add(update);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      listeners.delete(update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return adventOn(date);
}

// A kinyitott ablakok a látogató böngészőjében maradnak, évente külön.
const key = (year) => `vakzona-advent-${year}`;

export function readOpened(year) {
  try {
    const list = JSON.parse(localStorage.getItem(key(year)));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveOpened(year, list) {
  try {
    localStorage.setItem(key(year), JSON.stringify(list));
  } catch {
    // tiltott tárhelynél csak a látogatás idejére marad nyitva
  }
}
