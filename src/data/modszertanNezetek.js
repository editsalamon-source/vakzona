// A Módszertan menüpont (AI tanácsadói módszertani keretrendszer) nézetei. Ebből épül a menü panelje, a lábléc,
// a SEO, maga a tartalom titkosítva a public/modszertan/tartalom.enc-ben (scripts/modszertan.mjs).
// Az oldal védett: csak az látja (menü, lábléc, maga az oldal), akinek az adminoldalon megadták ezt a hozzáférést.
// Ezért keresőbe sem kerül (noindex, a sitemapben nincs).
export const MODSZERTAN_ID = "oldal/modszertan";

export const MODSZERTAN = {
  menu: "Módszertan",
  name: "AI tanácsadói módszertan",
  description:
    "Moduláris AI tanácsadói keretrendszer interaktívan: 44 építőelem, 15 módszertan és 30 szolgáltatásmodul, az ügyfélúttal, mátrixokkal, szegmensenkénti útvonalakkal és fogalomtárral.",
};

export const NEZETEK = [
  {
    slug: "",
    name: "Áttekintés",
    short: "A három szint egy ábrán, az alapelvek és a „Hol kezdjem?” választó.",
    title: "AI tanácsadói módszertan – Vakzóna",
    description: MODSZERTAN.description,
  },
  {
    slug: "ugyfelut",
    name: "Ügyfélút",
    short: "A belépőtől a működtetésig: melyik fázisban mely módszertanok és modulok futnak.",
    title: "Ügyfélút – AI tanácsadói módszertan – Vakzóna",
    description: "Az ügyfélút hat fázisa és a képességfejlesztés: fázisonként a futó módszertanok és szolgáltatásmodulok.",
  },
  {
    slug: "modszertanok",
    name: "Módszertanok",
    short: "15 végigvihető eljárás fázisokkal, építőelemekkel és döntési kapukkal.",
    title: "Módszertanok – AI tanácsadói módszertan – Vakzóna",
    description: "Tizenöt AI-módszertan a felméréstől a minőségbiztosításig: fázisok, építőelemek, lépések, outputok és döntési kapuk.",
  },
  {
    slug: "epitoelemek",
    name: "Építőelemek",
    short: "44 újrahasznosítható módszertani egység kilenc csoportban.",
    title: "Építőelem-könyvtár – AI tanácsadói módszertan – Vakzóna",
    description: "Negyvennégy újrahasznosítható módszertani építőelem kilenc csoportban: cél, fő lépések, outputok, időigény és felhasználás.",
  },
  {
    slug: "modulok",
    name: "Modulok",
    short: "30 szolgáltatásmodul hét családban, mindegyik receptje egy ábrán.",
    title: "Szolgáltatásmodulok – AI tanácsadói módszertan – Vakzóna",
    description: "Harminc szolgáltatásmodul hét családban: melyik módszertan mely fázisait alkalmazza, kiegészítő építőelemekkel.",
  },
  {
    slug: "kapcsolatok",
    name: "Kapcsolatok",
    short: "Hőtérkép, munkatermék-lánc és szegmensenkénti útvonalak.",
    title: "Kapcsolatok – AI tanácsadói módszertan – Vakzóna",
    description: "Építőelem × módszertan hőtérkép, a munkatermékek lánca és a tipikus útvonalak KKV-nak, nagyvállalatnak, közszférának és fejlesztőcégnek.",
  },
];
