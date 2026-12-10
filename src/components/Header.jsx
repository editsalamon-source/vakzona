import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo";
import Arrow from "./Arrow";
import CoverArt from "./CoverArt";
import analyses, { getCategories } from "../data/analyses";
import courses, { AKADEMIA, formatLength, getAcademyCategories } from "../data/akademia";
import { readProgress } from "../utils/haladas";
import { FIOK, useAccount, isAdmin, useAccess } from "../utils/fiok";
import { useAdvent } from "../utils/advent";
import { FIZETES } from "../data/fizetes";
import { useCart } from "../utils/kosar";
import { MODSZERTAN, MODSZERTAN_ID, NEZETEK } from "../data/modszertanNezetek";
import HeaderCSS from "../css/Header.module.css";
import CartCSS from "../css/Cart.module.css";

const active = (base) => ({ isActive }) => [base, isActive && HeaderCSS.active].filter(Boolean).join(" ");

// Elemzések: a kategóriák (leírással és darabszámmal), az összes elemzés és a legfrissebb.
function AnalysesPanel() {
  const latest = analyses[0];
  return (
    <div className={`${HeaderCSS.panel} ${HeaderCSS.panelWide}`}>
      <div className={HeaderCSS.panelGrid}>
        {getCategories().map((k) => (
          <Link key={k.slug} to={`/${k.slug}`} className={HeaderCSS.item}>
            <span className={HeaderCSS.itemTitle}>{k.name}</span>
            <span className={HeaderCSS.itemText}>{k.description}</span>
            <span className={HeaderCSS.itemMeta}>{k.count ? `${k.count} elemzés` : "hamarosan"}</span>
          </Link>
        ))}
        <Link to="/elemzesek" className={`${HeaderCSS.item} ${HeaderCSS.itemAll}`}>
          <span className={HeaderCSS.itemTitle}>Összes elemzés <Arrow size={11} /></span>
          <span className={HeaderCSS.itemMeta}>{analyses.length} elemzés</span>
        </Link>
      </div>
      {latest && (
        <Link to={`/elemzesek/${latest.slug}`} className={HeaderCSS.feature}>
          <CoverArt motif={latest.cover} category={latest.category.slug} className={HeaderCSS.featureArt} />
          <span className={HeaderCSS.itemMeta}>Legfrissebb</span>
          <span className={HeaderCSS.itemTitle}>{latest.title}</span>
          <span className={HeaderCSS.itemText}>{latest.category.name}{latest.topic && ` · ${latest.topic}`}</span>
        </Link>
      )}
    </div>
  );
}

// Akadémia: felül a témakörök (MI, Tudomány), alatta a tanfolyamok; ha a látogató már elkezdte, a haladása is.
function AcademyPanel() {
  useLocation(); // navigáláskor újraolvassa a haladást
  return (
    <div className={HeaderCSS.panel}>
      <div className={HeaderCSS.panelCats}>
        {getAcademyCategories().map((k) => (
          <Link key={k.slug} to={`/akademia/${k.slug}`} className={HeaderCSS.item}>
            <span className={HeaderCSS.itemTitle}>{k.name}</span>
            <span className={HeaderCSS.itemMeta}>{k.count ? `${k.count} tanfolyam` : "hamarosan"}</span>
          </Link>
        ))}
      </div>
      {courses.map((c) => {
        const done = readProgress(c);
        const total = c.lessons.length;
        return (
          <Link key={c.slug} to={`/akademia/${c.slug}`} className={HeaderCSS.item}>
            <span className={HeaderCSS.itemTitle}>{c.title}</span>
            {c.subtitle && <span className={HeaderCSS.itemText}>{c.subtitle}</span>}
            <span className={HeaderCSS.itemMeta}>
              {total} lecke{c.seconds > 0 && ` · ${formatLength(c.seconds)}`}
              {c.free && " · szabadon hozzáférhető"}
              {c.growing && " · folyamatosan bővül"}
            </span>
            {done > 0 && (
              <span className={HeaderCSS.resume}>
                {done === total ? "Kész – oklevél" : `Folytatom: ${done} / ${total} lecke kész`} <Arrow size={11} />
              </span>
            )}
          </Link>
        );
      })}
      <Link to="/akademia" className={`${HeaderCSS.item} ${HeaderCSS.itemAll}`}>
        <span className={HeaderCSS.itemTitle}>{AKADEMIA.name} <Arrow size={11} /></span>
        <span className={HeaderCSS.itemMeta}>{courses.length} tanfolyam</span>
      </Link>
    </div>
  );
}

// Módszertan: a hat nézet rövid leírással
function MethodPanel() {
  return (
    <div className={HeaderCSS.panel}>
      {NEZETEK.map((n) => (
        <Link key={n.slug} to={n.slug ? `/modszertan/${n.slug}` : "/modszertan"} className={HeaderCSS.item}>
          <span className={HeaderCSS.itemTitle}>{n.name}</span>
          <span className={HeaderCSS.itemText}>{n.short}</span>
        </Link>
      ))}
    </div>
  );
}

// Fiók ikon (csak bekapcsolt fióknál); bejelentkezve narancs pötty jelzi
function AccountLink() {
  const { user } = useAccount();
  const label = user ? `Fiók: ${user.email}` : "Fiók: belépés vagy regisztráció";
  return (
    <NavLink to="/fiok" className={active(HeaderCSS.account)} aria-label={label} title={label}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8.5" r="3.75" />
        <path d="M4.75 20c.9-3.6 3.8-5.75 7.25-5.75s6.35 2.15 7.25 5.75" />
      </svg>
      {user && <span className={HeaderCSS.accountDot} />}
    </NavLink>
  );
}

// Kosár ikon (csak bekapcsolt fizetésnél, src/data/fizetes.js), a tételek számával
function CartLink() {
  const items = useCart();
  const label = items.length ? `Kosár: ${items.length} tétel` : "Kosár";
  return (
    <NavLink to="/kosar" className={active(HeaderCSS.account)} aria-label={label} title={label}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3.5 4.5h2.2l2.1 10.25a1.5 1.5 0 0 0 1.47 1.2h7.6a1.5 1.5 0 0 0 1.46-1.15L19.9 8H6.6" />
        <circle cx="9.75" cy="19.5" r="1.25" />
        <circle cx="16.75" cy="19.5" r="1.25" />
      </svg>
      {items.length > 0 && <span className={CartCSS.count}>{items.length}</span>}
    </NavLink>
  );
}

// Admin ikon a fiók mellett, csak adminnak (a jogot az adatbázis minden hívásnál ellenőrzi)
function AdminLink() {
  const { user } = useAccount();
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    if (!user) return setAdmin(false);
    isAdmin().then(setAdmin).catch(() => setAdmin(false));
  }, [user?.id]);
  if (!admin) return null;
  return (
    <NavLink to="/admin" className={active(HeaderCSS.account)} aria-label="Admin: hozzáférések kezelése" title="Admin: hozzáférések kezelése">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3.25 5 6v5.5c0 4.35 2.95 7.9 7 9.25 4.05-1.35 7-4.9 7-9.25V6l-7-2.75Z" />
        <path d="m9 12 2.1 2.1L15.25 10" />
      </svg>
    </NavLink>
  );
}

// Lebegő, üveghatású pirula-menü a lap tetején. Széles képernyőn (egérrel) az Elemzések és az
// Akadémia fölé víve legördülő panel nyílik; keskenyen és érintőképernyőn sima link marad.
function Header() {
  const latest = analyses[0];
  const { season } = useAdvent();
  // a Módszertan menüpontja mindenkinek látszik (2026-12-11-től van nyilvános része), a nézetek panelje
  // csak annak, akinek az adminoldalon megadták a hozzáférést
  const methodAccess = useAccess(MODSZERTAN_ID);

  return (
    <header className={HeaderCSS.header}>
      <div className={HeaderCSS.pill}>
        <Link to="/" className={HeaderCSS.brand} aria-label="Vakzóna – főoldal">
          <Logo size={22} />
          <span>Vakzóna</span>
        </Link>
        <nav className={HeaderCSS.nav} aria-label="Fő navigáció">
          <div className={`${HeaderCSS.drop} ${HeaderCSS.dropWide}`}>
            <NavLink to="/elemzesek" className={active(HeaderCSS.analyses)}>
              Elemzések
            </NavLink>
            <AnalysesPanel />
          </div>
          <div className={HeaderCSS.drop}>
            <NavLink to="/akademia" className={active(HeaderCSS.academy)}>
              {AKADEMIA.menu}
            </NavLink>
            <AcademyPanel />
          </div>
          <div className={HeaderCSS.drop}>
            <NavLink to="/modszertan" className={active(HeaderCSS.method)}>
              {MODSZERTAN.menu}
            </NavLink>
            {methodAccess && <MethodPanel />}
          </div>
          {season && (
            <NavLink to="/advent" className={active(HeaderCSS.advent)} aria-label="Advent: adventi naptár" title="Adventi naptár">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
                <path d="m9.5 4.5 2.5 2 2.5-2M9.5 19.5l2.5-2 2.5 2" />
              </svg>
              <span>Advent</span>
            </NavLink>
          )}
          <NavLink to="/rolunk" className={active(HeaderCSS.about)}>
            Rólam
          </NavLink>
          {FIOK && FIZETES && <CartLink />}
          {FIOK && <AccountLink />}
          {FIOK && <AdminLink />}
        </nav>
        {latest && (
          <Link to={`/elemzesek/${latest.slug}`} className={HeaderCSS.cta}>
            <span>Legújabb</span>
            <Arrow size={12} />
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
