import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import Cursor from "./components/Cursor";
import ScrollReset from "./components/ScrollReset";
import ErrorBoundary from "./components/ErrorBoundary";
import lazyPage from "./utils/lazyPage";
import useSeo from "./utils/useSeo";
import { useGreeting } from "./utils/nyito";
import KATEGORIAK from "./data/kategoriak";
import { AKADEMIA_KATEGORIAK } from "./data/akademiaNev";

const Landing = lazyPage(() => import("./pages/Landing"));
const Analyses = lazyPage(() => import("./pages/Analyses"));
const Analysis = lazyPage(() => import("./pages/Analysis"));
const Academy = lazyPage(() => import("./pages/Academy"));
const Course = lazyPage(() => import("./pages/Course"));
const Certificate = lazyPage(() => import("./pages/Certificate"));
const Methodology = lazyPage(() => import("./pages/Methodology"));
const Advent = lazyPage(() => import("./pages/Advent"));
const Christmas = lazyPage(() => import("./pages/Christmas"));
const About = lazyPage(() => import("./pages/About"));
const Account = lazyPage(() => import("./pages/Account"));
const Privacy = lazyPage(() => import("./pages/Privacy"));
const Admin = lazyPage(() => import("./pages/Admin"));
const Cart = lazyPage(() => import("./pages/Cart"));
const Unsubscribe = lazyPage(() => import("./pages/Unsubscribe"));
const NotFound = lazyPage(() => import("./pages/NotFound"));

function SeoManager() {
  useSeo();
  return null;
}

// hiba után másik oldalra lépve újraindul
function PageBoundary({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary path={pathname}>{children}</ErrorBoundary>;
}

// a karácsonyi üdvözlet teljes képernyős, fejléc és lábléc nélkül
function Chrome({ children }) {
  const { pathname } = useLocation();
  const greeting = useGreeting();
  return pathname.replace(/\/+$/, "") === "/karacsony" || (greeting && pathname === "/") ? null : children;
}

// az ünnepi időszakban a vakzona.com megnyitásakor az üdvözlet fogad, a logóval lehet továbblépni
const Home = () => (useGreeting() ? <Christmas /> : <Landing />);

const App = () => (
  <Router>
    <SeoManager />
    <ScrollReset />
    <Chrome><Loader /></Chrome>
    <Cursor />
    <a className="skip" href="#tartalom">Ugrás a tartalomra</a>
    <Chrome><Header /></Chrome>
    <main id="tartalom">
      <PageBoundary>
        <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/elemzesek" element={<Analyses />} />
            <Route path="/elemzesek/:slug" element={<Analysis />} />
            {KATEGORIAK.map((k) => (
              <Route key={k.slug} path={`/${k.slug}`} element={<Analyses category={k} />} />
            ))}
            <Route path="/akademia" element={<Academy />} />
            {AKADEMIA_KATEGORIAK.map((k) => (
              <Route key={k.slug} path={`/akademia/${k.slug}`} element={<Academy category={k} />} />
            ))}
            <Route path="/akademia/:slug" element={<Course />} />
            <Route path="/akademia/:slug/oklevel" element={<Certificate />} />
            <Route path="/modszertan/*" element={<Methodology />} />
            <Route path="/advent" element={<Advent />} />
            <Route path="/karacsony" element={<Christmas />} />
            <Route path="/rolunk" element={<About />} />
            <Route path="/fiok" element={<Account />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/kosar" element={<Cart />} />
            <Route path="/leiratkozas" element={<Unsubscribe />} />
            <Route path="/adatkezeles" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PageBoundary>
    </main>
    <Chrome><Footer /></Chrome>
  </Router>
);

export default App;
