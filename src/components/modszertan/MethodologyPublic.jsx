import React, { Fragment, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import pub from "../../data/modszertanNyilvanos.json";
import courses from "../../data/akademia";
import { MODSZERTAN } from "../../data/modszertanNezetek";
import { MODSZERTAN_TETEL, ONLINE_FIZETES, ar, forint } from "../../data/fizetes";
import { useCart, addToCart, megveheto } from "../../utils/kosar";
import { FIOK, useAccount } from "../../utils/fiok";
import ListHead from "../ListHead";
import Arrow from "../Arrow";
import { LevelsArt, LevelsDiagram, buildGraph } from "./Diagram";
import PageCSS from "../../css/Page.module.css";
import CartCSS from "../../css/Cart.module.css";
import CSS from "../../css/Modszertan.module.css";

// A Módszertan nyilvános része (2026-12-11, a felhasználó döntése): hozzáférés nélkül csak a fejsáv, a háromszintű
// ábra (rámutatásra kiemeli a kapcsolatokat, kattintásra nem nyit részleteket), a három szint kártyái, a bevezető,
// az alapelvek címei és a hozzáférés panel látszik. A nézetek szűrősora, a „Hol kezdjem?”, az építőelemek,
// módszertanok és modulok részletei zárva maradnak. Adat: src/data/modszertanNyilvanos.json (scripts/modszertan.mjs).

// a módszertanok neve az Akadémia tanfolyamcíméből, ahogy a teljes nézetben (adat.js)
const methods = pub.methods.map((m) => {
  const c = courses.find((x) => x.title.startsWith(`${m.id} `));
  const hit = c?.title.match(/^MT\d\d\s+[–-]\s+(.+)$/);
  return hit ? { ...m, name: hit[1], short: hit[1], course: true } : m;
});
const GRAPH = buildGraph({ ...pub, methods });
const muted = (id) => id.startsWith("MT") && !methods.find((m) => m.id === id)?.course;

// **félkövér** a bevezetőben
const bold = (t) => t.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>));

const KIND = { el: "építőelemnek", mt: "módszertannak", mod: "szolgáltatásmodulnak" };
const kindName = (id) => KIND[id.startsWith("É") ? "el" : id.startsWith("MT") ? "mt" : "mod"];

function AccessPanel() {
  const items = useCart();
  const { user } = useAccount();
  const can = megveheto(MODSZERTAN_TETEL);
  const inCart = items.includes(MODSZERTAN_TETEL);
  return (
    <section id="hozzaferes" className={CSS.access} aria-labelledby="hozzaferes-cim">
      <div className={CSS.accessText}>
        <span className={CSS.eyebrow}>Teljes hozzáférés</span>
        <h2 id="hozzaferes-cim">A teljes módszertan, minden részlettel</h2>
        <p>Az ábra csak a vázat mutatja. A teljes hozzáféréssel minden pont megnyílik:</p>
        <ul className={CSS.accessList}>
          <li><strong>{pub.elements.length} építőelem</strong> céllal, fő lépésekkel, munkatermékekkel és időigénnyel</li>
          <li><strong>{pub.methods.length} módszertan</strong> fázisokkal, döntési pontokkal és változatokkal</li>
          <li><strong>{pub.modules.length} szolgáltatásmodul</strong>, mindegyik receptje egy ábrán</li>
          <li>az ügyfélút, a „Hol kezdjem?” választó és a szegmensenkénti útvonalak</li>
          <li>hőtérkép, munkatermék-lánc és fogalomtár</li>
        </ul>
      </div>
      <div className={`${CSS.accessBox} ${CartCSS.buy}`}>
        {can ? (
          <>
            <span className={CartCSS.buyPrice}>{forint(ar(MODSZERTAN_TETEL))}</span>
            <p className={CartCSS.buyNote}>
              {ONLINE_FIZETES
                ? "Egyszeri díj, a Módszertan a fizetés után azonnal megnyílik a fiókjában."
                : "Egyszeri díj. Az online fizetés még kidolgozás alatt van: a kosárból elküldheti vásárlási szándékát, és e-mailben jelentkezünk a részletekkel."}
            </p>
            <div className={CartCSS.buyRow}>
              {inCart ? (
                <Link to="/kosar" className="btn">A kosárban van: tovább <Arrow size={12} /></Link>
              ) : (
                <button type="button" className="btn" onClick={() => addToCart(MODSZERTAN_TETEL)}>Kosárba</button>
              )}
            </div>
          </>
        ) : (
          <p className={CartCSS.buyNote}>A teljes hozzáférés hamarosan megvásárolható lesz.</p>
        )}
        {FIOK && (
          <p className={CartCSS.buyNote}>
            {user ? (
              <>Bejelentkezve: {user.email}. A hozzáférés ehhez a fiókhoz kerül.</>
            ) : (
              <>Már van hozzáférése? <Link to="/fiok">Jelentkezzen be</Link>.</>
            )}
          </p>
        )}
      </div>
    </section>
  );
}

function MethodologyPublic() {
  const { pathname } = useLocation();
  const sub = pathname.replace(/\/+$/, "") !== "/modszertan";
  const [hover, setHover] = useState(null);
  const [sel, setSel] = useState("");
  useEffect(() => {
    document.title = `${MODSZERTAN.name} – Vakzóna`;
  }, [pathname]);

  return (
    <div className={`wrap ${PageCSS.page} ${PageCSS.listPage} ${CSS.page}`}>
      <ListHead
        label="A módszertan nézetei"
        links={[]}
        eyebrow="AI tanácsadói keretrendszer"
        title="Módszertan"
        lead={`${pub.subtitle}: a tanácsadói munka három szintje, hogy minden szolgáltatásról látsszon, mire épül.`}
        stat={{ value: 3, label: "szint", note: `${pub.elements.length} · ${pub.methods.length} · ${pub.modules.length}` }}
        visual={<LevelsArt />}
      />
      {sub && (
        <p className={CSS.pubNotice}>
          Ez a nézet a teljes hozzáféréssel nyílik meg. <a href="#hozzaferes">A hozzáférésről</a>
        </p>
      )}

      <section className={CSS.levels} aria-labelledby="harom-szint">
        <div className={CSS.sectionHead}>
          <h2 id="harom-szint">A három szint egy ábrán</h2>
          <p>Az építőelemekből módszertan, a módszertanok fázisaiból szolgáltatásmodul épül. Mutasson rá egy pontra: kiemelődik, mi mire épül.<span className={CSS.scrollHint}> Az ábra oldalra görgethető.</span></p>
        </div>
        <LevelsDiagram graph={GRAPH} sel={sel} hover={hover} setHover={setHover} onPick={(id) => setSel(sel === id ? "" : id)} muted={muted} />
        {sel ? (
          <div className={CSS.focusCard} aria-live="polite">
            <div className={CSS.focusHead}>
              <strong>{sel} {GRAPH.nameOf(sel)}</strong>
              <button type="button" className={CSS.clearAll} onClick={() => setSel("")}>
                Kiemelés törlése
              </button>
            </div>
            <p className={CSS.focusText}>
              Ennek a {kindName(sel)} a leírása, kapcsolatai és részletei a teljes hozzáféréssel látszanak.
            </p>
            <a href="#hozzaferes" className={CSS.more}>
              A teljes hozzáférés <Arrow size={12} />
            </a>
          </div>
        ) : (
          <div className={CSS.levelCards}>
            {pub.levels.map((l, i) => (
              <div key={l.name} className={`${CSS.levelCard} ${CSS.levelCardStatic} ${CSS[`level${i}`]}`}>
                <span className={CSS.levelNo}>{i + 1}. szint · {l.count}</span>
                <strong>{l.name}</strong>
                <span>{l.what}</span>
                <span className={CSS.levelEx}>Példa: {l.example}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={CSS.introText}>
        {pub.intro.map((p, i) => (
          <p key={i}>{bold(p)}</p>
        ))}
      </section>

      <section className={CSS.principles} aria-labelledby="alapelvek">
        <div className={CSS.sectionHead}>
          <h2 id="alapelvek">Tizenkét alapelv</h2>
          <p>Ezek érvényesek minden építőelemre, módszertanra és modulra. A kifejtésük a teljes hozzáféréssel olvasható.</p>
        </div>
        <ol className={`${CSS.principleGrid} ${CSS.principleTitles}`}>
          {pub.principles.map((p) => (
            <li key={p.n}>
              <span className={CSS.principleNo}>{String(p.n).padStart(2, "0")}</span>
              <strong>{p.title}</strong>
            </li>
          ))}
        </ol>
      </section>

      <AccessPanel />
    </div>
  );
}

export default MethodologyPublic;
