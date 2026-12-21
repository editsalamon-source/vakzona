// Kosár és fizetés (supabase/schema.sql „Fizetés” és „Vásárlási szándék” szakasza, supabase/README.md 12. lépés).
// Ezt a fájlt a böngésző és a szerverfüggvények (functions/) is betöltik, ezért nem importálhat semmit.

// FIZETES: a kosár és az árak látszanak (kosár ikon a menüben és a csempéken, „Kosárba” doboz, /kosar oldal).
// Ha false, egyik sem látszik.
export const FIZETES = true;

// ONLINE_FIZETES: a kosárból Stripe-fizetés indul (functions/api/fizetes-inditas.js), a hozzáférést a webhook adja meg.
// Ha false (2026-11-27-től így élesítve), a kosár csak vásárlási szándékot küld: az adminok levelet kapnak a kosár
// tartalmáról, a vásárló visszaigazolást, a hozzáférést az admin adja meg kézzel az adminoldalon.
export const ONLINE_FIZETES = false;

// Pénznem (Stripe-kód). A Stripe a forintot is fillérben várja (100-zal osztható összeggel), ezt az
// functions/api/fizetes-inditas.js intézi, itt az ár egész forintban áll.
export const PENZNEM = "huf";

// Minden zárt (nem szabad hozzáférésű) tanfolyam ára egységesen, forintban (a felhasználó döntése, 2026-11-27).
export const EGYSEGAR = 6950;

// eltérő ár tanfolyamonként: url-azonosító → forint
export const ARAK = {
  "ai-jartassag": 1950, // AI-jártasság (a felhasználó döntése, 2026-11-27)
  "tesztautomatizalas-mi-vel": 5950, // Tesztautomatizálás MI-vel (a felhasználó döntése, 2026-11-30)
  "uzleti-elemzes-ai-projektekhez": 6990, // MT04 – Üzleti elemzés AI-projektekhez (a felhasználó döntése, 2026-12-09)
  "megvalosithatosagi-tanulmany": 5990, // MT05 – Megvalósíthatósági tanulmány és business case (a felhasználó döntése, 2026-12-11)
  "szallitoi-lehetosegfeltaras": 5990, // MT03 – AI-lehetőségfeltárás szoftverszállítóknak (a felhasználó döntése, 2026-12-15)
  "adatstrategia": 4990, // Adatstratégia lépésről lépésre (a felhasználó döntése, 2026-12-21)
  "ai-iranyitas": 3990, // MT07 – AI-irányítás és kockázatkezelés (a felhasználó döntése, 2026-12-11)
  "iso-iec-42001": 6990, // MT09 – ISO/IEC 42001 AI-irányítási rendszer (a felhasználó döntése, 2026-12-13)
  "ai-minosegbiztositas": 6990, // MT14 – AI-minőségbiztosítás (a felhasználó döntése, 2026-12-10)
  "meteorologia-pilotaknak": 9950, // Meteorológia érthetően – repülésmeteorológiával (a felhasználó döntése, 2026-12-02)
  modszertan: 14950, // a Módszertan teljes hozzáférése (MODSZERTAN_TETEL, a felhasználó döntése, 2026-12-11)
};

// A Módszertan oldal (/modszertan) teljes hozzáférése is kosárba tehető (2026-12-11), ez a kosártétel azonosítója.
// Csak akkor vehető meg, ha az ára az ARAK-ban szerepel (árat kitalálni nem szabad). Az online (Stripe) fizetés
// egyelőre csak tanfolyamot ismer (functions/api/fizetes-inditas.js), a vásárlási szándék a Módszertant is.
export const MODSZERTAN_TETEL = "modszertan";

export const ar = (slug) => (Object.prototype.hasOwnProperty.call(ARAK, slug) ? ARAK[slug] : EGYSEGAR);

// a tétel neve a fizetésnél és a számlán
export const tetelNev = (cim) => `${cim} – online videótanfolyam`;

// Visszatérítéskor (Stripe: charge.refunded) a vásárlással kapott hozzáférés megszűnjön-e.
export const VISSZATERITESKOR_VISSZAVON = true;

// a tartalomazonosító a hozzaferes táblában (ugyanaz, mint az adminoldal pipáinál)
export const tartalomId = (slug) => (slug === MODSZERTAN_TETEL ? "oldal/modszertan" : `akademia/${slug}`);

export const forint = (n) => `${new Intl.NumberFormat("hu-HU").format(n)} Ft`;
