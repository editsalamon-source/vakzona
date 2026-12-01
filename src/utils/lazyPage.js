import { lazy } from "react";

// Oldalak lusta betöltése új élesítés utáni önjavítással. Élesítéskor megváltozik az oldalak fájlneve, a Cloudflare
// Pages pedig a már nem létező /assets/… fájlra is 200-as HTML-t ad (SPA-visszaesés), amelyet a böngésző órákig
// gyorsítótáraz. Ilyenkor az import elszáll: a hibás fájlokat a gyorsítótár megkerülésével újrakérjük, és egyszer
// újratöltjük az oldalt. Ha ez sem segít, a hiba az ErrorBoundary-hoz jut.
const KEY = "vz_ujratoltes";
const WAIT = 30000;

async function recover(error) {
  try {
    const last = Number(sessionStorage.getItem(KEY)) || 0;
    if (Date.now() - last < WAIT) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch (e) {
    return false;
  }
  const urls = new Set(performance.getEntriesByType("resource").map((r) => r.name));
  const named = /https?:\/\/\S+?\.(?:js|css)/.exec(error?.message || "");
  if (named) urls.add(named[0]);
  const own = [...urls].filter((u) => u.startsWith(`${window.location.origin}/assets/`));
  const refetch = Promise.allSettled(own.map((u) => fetch(u, { cache: "reload" })));
  await Promise.race([refetch, new Promise((r) => setTimeout(r, 5000))]);
  window.location.reload();
  return true;
}

export default function lazyPage(load) {
  return lazy(() =>
    load().catch(async (error) => {
      if (import.meta.env.PROD && (await recover(error))) return new Promise(() => {}); // az újratöltésig vár
      throw error;
    }));
}
