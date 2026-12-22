import KATEGORIAK from "./kategoriak.js";
import AKADEMIA, { AKADEMIA_KATEGORIAK } from "./akademiaNev.js";

export const SITE_URL = "https://vakzona.com";
export const SITE_NAME = "Vakzóna";

// Oldalankénti cím és leírás (keresőknek és megosztáshoz).
// Az egyes elemzések címe és leírása a Markdown fájl fejlécéből jön.
const seo = {
  "/": {
    title: "Vakzóna – független elemzések",
    description:
      "Független elemzések gazdasági, társadalmi, kulturális, tudományos és MI-témákban, hivatalos forrásokra, adatokra és átlátható módszertanra építve.",
  },
  "/elemzesek": {
    title: "Elemzések – Vakzóna",
    description: "A Vakzóna összes elemzése kategóriák szerint: gazdaság, társadalom, kultúra, tudomány és mesterséges intelligencia.",
  },
  ...Object.fromEntries(
    KATEGORIAK.map((k) => [`/${k.slug}`, { title: `${k.name} – ${SITE_NAME}`, description: k.description }]),
  ),
  "/akademia": {
    title: `${AKADEMIA.name} – videós tanfolyamok`,
    description: AKADEMIA.description,
  },
  ...Object.fromEntries(
    AKADEMIA_KATEGORIAK.map((k) => [
      `/akademia/${k.slug}`,
      { title: `${k.name} tanfolyamok – ${AKADEMIA.name}`, description: AKADEMIA.leirasok[k.slug] },
    ]),
  ),
  // a Módszertan nyilvános része (2026-12-11); az aloldalak csak hozzáféréssel nyílnak, azok noindex-ek
  "/modszertan": {
    title: "AI tanácsadói módszertan – Vakzóna",
    description:
      "Moduláris AI tanácsadói keretrendszer: 44 építőelem, 15 módszertan és 30 szolgáltatásmodul egy ábrán, alapelvekkel. A részletek teljes hozzáféréssel nyílnak meg.",
  },
  "/modszertan/modszertanok": {
    title: "Módszertanok – AI tanácsadói módszertan – Vakzóna",
    description:
      "Tizenöt AI-módszertan a felméréstől a minőségbiztosításig: cél, fázisok száma, időigény és célszegmensek, tanfolyammal az Akadémián.",
  },
  "/advent": {
    title: "Adventi naptár – Vakzóna",
    description: "Adventi naptár munkahelyi humorral: december 1-jétől 24-éig naponta kinyílik egy ablak, mögötte egy abszurd bölcsesség a munkáról.",
  },
  "/karacsony": {
    title: "Karácsonyi üdvözlet – Vakzóna",
    description: "Salamon Edit, a Vakzóna szerkesztője karácsonyi meglepetést készített Önnek. Érintse meg a fényt, és nyissa ki az ajándékot.",
    image: "/karacsony/megosztas.jpg", // 1200 × 630, a linket megosztva ez látszik
  },
  "/rolunk": {
    title: "Rólam – Vakzóna",
    description: "Salamon Edit, a Vakzóna szerzője: miről és hogyan írok, és mit kínál az Akadémia. Kérdések, adatok és összehasonlítások a hírek helyett, gyakorlati videós tanfolyamok.",
  },
  "/fiok": {
    title: "Fiók – Vakzóna",
    description: "Belépés, regisztráció és elfelejtett jelszó a Vakzóna-fiókhoz, amellyel a tanfolyamok és a zárolt dokumentumok felhasználónként nyílnak meg.",
  },
  "/admin": {
    title: "Hozzáférések – Vakzóna",
    description: "A Vakzóna-fiókok hozzáféréseinek kezelése.",
    noindex: true,
  },
  "/kosar": {
    title: "Kosár – Vakzóna",
    description: "A kiválasztott Vakzóna-tanfolyamok egy fizetésben.",
    noindex: true,
  },
  "/leiratkozas": {
    title: "Leiratkozás – Vakzóna",
    description: "Leiratkozás a Vakzóna értesítő leveleiről.",
    noindex: true,
  },
  "/adatkezeles": {
    title: "Adatkezelési tájékoztató – Vakzóna",
    description: "Milyen adatot kezel a Vakzóna a fiókokhoz, miért, meddig, és milyen jogai vannak.",
  },
  notFound: {
    title: "Az oldal nem található – Vakzóna",
    description: "A keresett oldal nem létezik, vagy elköltözött.",
  },
};

export default seo;
