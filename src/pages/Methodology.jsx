import React, { Suspense, useEffect, useState } from "react";
import lazyPage from "../utils/lazyPage";
import { FIOK, contentKey, useAccount } from "../utils/fiok";
import { fetchSealed, importKey, open, toB64 } from "../utils/titkositas";
import { setContent } from "../components/modszertan/tartalom";
import NotFound from "./NotFound";

// A Módszertan oldal kapuja: csak az látja, akinek az adminoldalon megadták az "oldal/modszertan" hozzáférést.
// A tartalom titkosítva van a public/modszertan/tartalom.enc-ben (scripts/modszertan.mjs), a kulcsot a Supabase
// csak hozzáféréssel adja ki (kulcsok tábla, RLS). Mindenki más a 404-es oldalt látja, mintha az oldal nem létezne.
// A nézetek kódja csak a visszafejtés után töltődik be.
const ID = "oldal/modszertan";
const App = lazyPage(() => import("../components/modszertan/MethodologyApp"));
let openedFor = null; // melyik felhasználónak fejtettük már vissza (aloldalak között nem kérjük újra)

async function unlock() {
  const granted = await contentKey(ID);
  if (!granted) return false;
  const sealed = await fetchSealed("/modszertan/tartalom.enc");
  if (granted.so !== toB64(sealed.salt)) return false;
  const buf = await open(await importKey(granted.kulcs), sealed);
  if (!buf) return false;
  setContent(JSON.parse(new TextDecoder().decode(buf)));
  return true;
}

function Methodology() {
  const { ready, user } = useAccount();
  const [state, setState] = useState(user && openedFor === user.id ? "ok" : "wait");

  useEffect(() => {
    if (!FIOK) return setState("none");
    if (!ready) return setState("wait");
    if (!user) return setState("none");
    if (openedFor === user.id) return setState("ok");
    let live = true;
    setState("wait");
    unlock()
      .then((ok) => {
        if (ok) openedFor = user.id;
        if (live) setState(ok ? "ok" : "none");
      })
      .catch(() => live && setState("none"));
    return () => {
      live = false;
    };
  }, [ready, user?.id]);

  if (state === "none") return <NotFound />;
  if (state === "wait") return <div style={{ minHeight: "100vh" }} />;
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
      <App />
    </Suspense>
  );
}

export default Methodology;
