import KATEGORIAK from "./kategoriak.js";
import AKADEMIA, { AKADEMIA_KATEGORIAK } from "./akademiaNev.js";
import { NEZETEK } from "./modszertanNezetek.js";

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
  ...Object.fromEntries(
    NEZETEK.map((n) => [n.slug ? `/modszertan/${n.slug}` : "/modszertan", { title: n.title, description: n.description }]),
  ),
  "/advent": {
    title: "Adventi naptár – Vakzóna",
    description: "Adventi naptár munkahelyi humorral: december 1-jétől 24-éig naponta kinyílik egy ablak, mögötte egy abszurd bölcsesség a munkáról.",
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
