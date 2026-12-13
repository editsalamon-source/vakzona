import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import KATEGORIAK from "../data/kategoriak";
import { AKADEMIA, getAcademyCategories } from "../data/akademia";
import { useAdvent } from "../utils/advent";
import { FIOK, useAccess } from "../utils/fiok";
import { MODSZERTAN, MODSZERTAN_ID, NEZETEK } from "../data/modszertanNezetek";
import FooterCSS from "../css/Footer.module.css";

function Footer() {
  const { season } = useAdvent();
  const methodAccess = useAccess(MODSZERTAN_ID);
  return (
    <footer className={FooterCSS.footer}>
      <div className="wrap">
        <div className={`${FooterCSS.grid} ${FooterCSS.grid5}`}>
          <div>
            <Link to="/" className={FooterCSS.brand}>
              <Logo size={26} />
              Vakzóna.
            </Link>
            <p className={FooterCSS.tagline}>
              Elemzések arról, ami kimarad a látómezőből.
            </p>
          </div>
          <div className={FooterCSS.col}>
            <span className={FooterCSS.label}>Elemzések</span>
            <Link to="/elemzesek">Összes elemzés</Link>
            {KATEGORIAK.map((k) => (
              <Link key={k.slug} to={`/${k.slug}`}>
                {k.name}
              </Link>
            ))}
          </div>
          <div className={FooterCSS.col}>
            <span className={FooterCSS.label}>{AKADEMIA.menu}</span>
            <Link to="/akademia">Minden tanfolyam</Link>
            {getAcademyCategories().map((k) => (
              <Link key={k.slug} to={`/akademia/${k.slug}`}>
                {k.name}
              </Link>
            ))}
          </div>
          {/* mindenkinek látszik, a nézetek linkjei csak hozzáféréssel */}
          <div className={FooterCSS.col}>
            <span className={FooterCSS.label}>{MODSZERTAN.menu}</span>
            {(methodAccess ? NEZETEK : NEZETEK.filter((n) => n.slug === "" || n.slug === "modszertanok")).map((n) => (
              <Link key={n.slug} to={n.slug ? `/modszertan/${n.slug}` : "/modszertan"}>
                {n.name}
              </Link>
            ))}
          </div>
          <div className={FooterCSS.col}>
            <span className={FooterCSS.label}>Vakzóna</span>
            <Link to="/">Főoldal</Link>
            {season && <Link to="/advent">Adventi naptár</Link>}
            <Link to="/rolunk">Rólam</Link>
            {FIOK && <Link to="/fiok">Fiók</Link>}
            {FIOK && <Link to="/adatkezeles">Adatkezelés</Link>}
          </div>
        </div>
        <div className={FooterCSS.bottom}>
          <span>© {new Date().getFullYear()} Vakzóna</span>
          <span>vakzona.com</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
