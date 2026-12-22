import { useSyncExternalStore } from "react";

// Ünnepi nyitóoldal: a vakzona.com megnyitásakor (minden friss betöltéskor) a karácsonyi üdvözlet
// fogad, a logóra kattintva jön a rendes főoldal. Az oldalon belül a főoldalra mutató linkek már
// nem hozzák vissza. Az utolsó nap után magától kikapcsol.
const FIRST = "2026-12-22";
const LAST = "2027-01-06";

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

// aki más oldalra érkezett, azt a főoldalon sem állítja meg
let greeting = window.location.pathname === "/" && today >= FIRST && today <= LAST;
const listeners = new Set();

export function enterSite() {
  greeting = false;
  listeners.forEach((f) => f());
}

export function useGreeting() {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => greeting);
}
