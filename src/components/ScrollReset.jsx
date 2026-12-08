import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

// Minden oldalváltáskor – a Vissza/Előre gombbal is – az oldal tetején kezdünk.
if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

// Kivétel: ha a navigáció állapota keepScroll (pl. a Módszertan fázisléptetője), helyben maradunk.
function ScrollReset() {
  const { pathname, state } = useLocation();
  const keep = Boolean(state?.keepScroll);
  useLayoutEffect(() => {
    if (!keep) window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default ScrollReset;
