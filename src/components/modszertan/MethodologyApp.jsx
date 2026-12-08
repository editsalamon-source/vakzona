import React, { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import ListHead from "../ListHead";
import data, { BASE } from "./adat";
import { Glossary } from "./Kozos";
import Attekintes from "./Attekintes";
import Ugyfelut from "./Ugyfelut";
import { MethodDetail, MethodList } from "./Modszertanok";
import { ElementDetail, ElementList } from "./Epitoelemek";
import { ModuleDetail, ModuleList } from "./Modulok";
import Kapcsolatok from "./Kapcsolatok";
import { NEZETEK } from "../../data/modszertanNezetek";
import PageCSS from "../../css/Page.module.css";
import CSS from "../../css/Modszertan.module.css";

const COUNTS = {
  modszertanok: data.methods.length,
  epitoelemek: data.elements.length,
  modulok: data.modules.length,
};

// nézetenként a fejsáv szövege és száma (részletlapon nincs fejsáv, csak a szűrősor)
const HEAD = {
  "": {
    eyebrow: "AI tanácsadói keretrendszer",
    title: "Módszertan",
    lead: `${data.meta.subtitle}: a tanácsadói munka három szintje, hogy minden szolgáltatásról látsszon, mire épül.`,
    stat: { value: 3, label: "szint", note: `${data.elements.length} · ${data.methods.length} · ${data.modules.length}` },
  },
  ugyfelut: {
    eyebrow: "Módszertan · ügyfélút",
    title: "Ügyfélút",
    lead: "A belépőtől a működtetésig lépcsőzetes út: minden lépcső végén rangsorolt következő lépés áll, és a következő lépcső ugyanazokat az építőelemeket használja tovább.",
    stat: { value: data.journey.phases.length - 1, label: "fázis", note: "+ képességfejlesztés" },
  },
  modszertanok: {
    eyebrow: "Módszertan · 2. szint",
    title: "Módszertanok",
    lead: "Végigvihető eljárások fázisokkal és döntési pontokkal. Fázisonként megadják, mely építőelemeket használják.",
    stat: { value: data.methods.length, label: "módszertan", note: `${data.methods.reduce((n, m) => n + m.phases.length, 0)} fázis` },
  },
  epitoelemek: {
    eyebrow: "Módszertan · 1. szint",
    title: "Építőelemek",
    lead: "Újrahasznosítható módszertani egységek: cél, fő lépések, sablon jellegű munkatermékek, időigény. Önmagukban nem szolgáltatások.",
    stat: { value: data.elements.length, label: "építőelem", note: `${data.groups.length} csoportban` },
  },
  modulok: {
    eyebrow: "Módszertan · 3. szint",
    title: "Szolgáltatás­modulok", // feltételes elválasztás keskeny képernyőre
    lead: data.modulesIntro,
    stat: { value: data.modules.length, label: "modul", note: `${data.families.length} családban` },
  },
  kapcsolatok: {
    eyebrow: "Módszertan · kapcsolatok",
    title: "Kapcsolatok",
    lead: "A keretrendszer egy képen: mely építőelemet mely módszertan használja, hogyan megy tovább egy munkatermék, és milyen úton halad egy-egy szegmens.",
    stat: { value: data.routes.list.length, label: "útvonal", note: `${data.spine.products.length} munkatermék` },
  },
};

// a fejsáv saját ábrája: három szint, a középső narancs
function LevelsArt() {
  const row = (y, n, r, cls) =>
    Array.from({ length: n }, (_, i) => <circle key={`${y}${i}`} cx={30 + (i * 300) / (n - 1)} cy={y} r={r} className={cls} />);
  return (
    <svg className={CSS.headArt} viewBox="0 0 360 240" aria-hidden="true">
      <g className={CSS.headLines}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${30 + i * 60} 190 C${30 + i * 60} 150 ${60 + i * 50} 150 ${60 + i * 50} 120`} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={`b${i}`} d={`M${60 + i * 50} 120 C${60 + i * 50} 90 ${30 + i * 55} 90 ${30 + i * 55} 50`} />
        ))}
      </g>
      {row(50, 7, 9, CSS.headMod)}
      {row(120, 6, 12, CSS.headMt)}
      {row(190, 11, 6, CSS.headEl)}
    </svg>
  );
}

// A módszertan nézetei; csak a visszafejtés után töltődik be (src/pages/Methodology.jsx a kapu).
function MethodologyApp() {
  const { pathname } = useLocation();
  const rest = pathname.replace(/\/+$/, "").slice(BASE.length).split("/").filter(Boolean);
  const view = NEZETEK.some((n) => n.slug === rest[0]) ? rest[0] || "" : "";
  // fejsáv csak a nézetek főlapján (és az ügyfélút, a kapcsolatok alnézetein)
  const isDetail = rest.length > 1 && ["modszertanok", "epitoelemek", "modulok"].includes(rest[0]);
  const head = HEAD[view];
  // a nézet címe a böngészőfülön (a részletlapok és az alnézetek a saját useTitle-jükkel állítják)
  useEffect(() => {
    if (rest.length <= 1) document.title = NEZETEK.find((n) => n.slug === view)?.title || document.title;
  }, [view, rest.length]);

  return (
    <div className={`wrap ${PageCSS.page} ${PageCSS.listPage} ${CSS.page}`}>
      <ListHead
        label="A módszertan nézetei"
        links={NEZETEK.map((n) => ({
          to: n.slug ? `${BASE}/${n.slug}` : BASE,
          label: n.name,
          count: COUNTS[n.slug],
          current: n.slug === view,
        }))}
        {...(isDetail ? {} : { eyebrow: head.eyebrow, title: head.title, lead: head.lead, stat: head.stat, visual: <LevelsArt /> })}
      />
      <Routes>
        <Route index element={<Attekintes />} />
        <Route path="ugyfelut" element={<Ugyfelut />} />
        <Route path="ugyfelut/:fazis" element={<Ugyfelut />} />
        <Route path="modszertanok" element={<MethodList />} />
        <Route path="modszertanok/:id" element={<MethodDetail />} />
        <Route path="modszertanok/:id/:fazis" element={<MethodDetail />} />
        <Route path="epitoelemek" element={<ElementList />} />
        <Route path="epitoelemek/:id" element={<ElementDetail />} />
        <Route path="modulok" element={<ModuleList />} />
        <Route path="modulok/:id" element={<ModuleDetail />} />
        <Route path="kapcsolatok" element={<Kapcsolatok />} />
        <Route path="kapcsolatok/:nezet" element={<Kapcsolatok />} />
        <Route path="*" element={<Navigate to={BASE} replace />} />
      </Routes>
      <Glossary />
    </div>
  );
}

export default MethodologyApp;
