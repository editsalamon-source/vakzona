import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Marked } from "marked";
import { getCourse, AKADEMIA, formatLength } from "../data/akademia";
import { useCourseContent } from "../utils/tanfolyam";
import { useProgress } from "../utils/haladas";
import { FIOK, contentKey, useAccess, useAccount, useIsAdmin } from "../utils/fiok";
import { fetchSealed, importKey, open as openSealed, toB64 } from "../utils/titkositas";
import { MODSZERTAN_ID } from "../data/modszertanNezetek";
import Arrow from "../components/Arrow";
import { KAPCSOLAT_EMAIL } from "../data/kapcsolat";
import VideoPlayer from "../components/VideoPlayer";
import FreeBadge from "../components/FreeBadge";
import GrowingBadge from "../components/GrowingBadge";
import CourseNotice from "../components/CourseNotice";
import { ONLINE_FIZETES, ar, forint } from "../data/fizetes";
import { useCart, addToCart, megveheto } from "../utils/kosar";
import CartCSS from "../css/Cart.module.css";
import NotFound from "./NotFound";
import CSS from "../css/Course.module.css";
import FormCSS from "../css/ProtectedPdf.module.css";
import ArticleCSS from "../css/Analysis.module.css";

function LockIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function CheckIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function PlaySmall({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" />
    </svg>
  );
}

function DownloadIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M12 11v6M9 14l3 3 3-3" />
    </svg>
  );
}

const lessonCount = (course) =>
  `${course.lessons.length} lecke${course.seconds > 0 ? ` · ${formatLength(course.seconds)}` : ""}`;

function Meta({ course, count = true }) {
  return (
    <div className={CSS.meta}>
      <Link to="/akademia" className="tag">{AKADEMIA.menu}</Link>
      {course.category && <span className="tag tagAccent">{course.category.name}</span>}
      {course.free && <FreeBadge />}
      {course.growing && <GrowingBadge />}
      {course.level && <span className="meta">{course.level}</span>}
      {count && <span className="meta">{lessonCount(course)}</span>}
    </div>
  );
}

// ---------- Belépés előtt: cím, rövid bevezető, bemutató és jelszó (a részletes leírás és a tananyag belépés után) ----------

// fiókos belépés: kijelentkezve link a fiókoldalra, bejelentkezve a hozzáférés állapota
function AccountBox({ course, access, user }) {
  const back = `/fiok?vissza=${encodeURIComponent(`/akademia/${course.slug}`)}`;
  const buyable = megveheto(course.slug);
  return (
    <div className={CSS.login}>
      <span className={CSS.loginHead}>
        <span className={CSS.loginIcon}><LockIcon size={18} /></span>
        {user ? "Bejelentkezve" : "Belépés fiókkal"}
      </span>
      {!user && (
        <>
          <p className={CSS.loginText}>
            {buyable ? (
              "Ha már megvásárolta, vagy a fiókjához hozzáférést kapott, belépés után a tanfolyam azonnal megnyílik."
            ) : (
              <>
                Ha a fiókjához hozzáférést kapott, belépés után a tanfolyam azonnal megnyílik. Hozzáférést regisztráció után az{" "}
                <a href={`mailto:${KAPCSOLAT_EMAIL}`}>{KAPCSOLAT_EMAIL}</a> címen kérhet.
              </>
            )}
          </p>
          <Link to={back} className={`btn ${CSS.loginBtn}`}>
            Belépés vagy regisztráció <Arrow size={12} />
          </Link>
        </>
      )}
      {user && (
        <p className={CSS.loginText}>
          {user.email}
          <br />
          {access.status === "stale"
            ? "A tanfolyam frissítése miatt a hozzáférés átmenetileg nem érhető el. Kérjük, nézzen vissza később."
            : buyable ? "Ehhez a tanfolyamhoz még nincs hozzáférése. A fenti gombbal kosárba teheti."
            : <>
                Ehhez a tanfolyamhoz még nincs hozzáférése. Hozzáférést az{" "}
                <a href={`mailto:${KAPCSOLAT_EMAIL}`}>{KAPCSOLAT_EMAIL}</a> címen kérhet. Kérjük, írja meg a
                levélben, melyik címmel regisztrált.
              </>}
          <br />
          <Link to="/fiok">Fiókom</Link>
        </p>
      )}
    </div>
  );
}

// ár és „Kosárba” gomb (csak bekapcsolt fizetésnél és megvásárolható tanfolyamnál, src/data/fizetes.js)
function BuyBox({ course }) {
  const items = useCart();
  if (!megveheto(course.slug)) return null;
  const inCart = items.includes(course.slug);
  return (
    <div className={`${CSS.login} ${CartCSS.buy}`}>
      <span className={CartCSS.buyPrice}>{forint(ar(course.slug))}</span>
      <p className={CartCSS.buyNote}>
        {ONLINE_FIZETES
          ? "Egyszeri díj, a tanfolyam a fizetés után azonnal megnyílik a fiókjában."
          : "Egyszeri díj. Az online fizetés még kidolgozás alatt van: a kosárból elküldheti vásárlási szándékát, és e-mailben jelentkezünk a részletekkel."}
      </p>
      <div className={CartCSS.buyRow}>
        {inCart ? (
          <Link to="/kosar" className="btn">A kosárban van: tovább <Arrow size={12} /></Link>
        ) : (
          <>
            <button type="button" className="btn" onClick={() => addToCart(course.slug)}>Kosárba</button>
            {items.length > 0 && <Link to="/kosar" className="btn btnGhost">Kosár ({items.length})</Link>}
          </>
        )}
      </div>
    </div>
  );
}

function PasswordForm({ access, alt = false }) {
  const [password, setPassword] = useState("");
  const [shake, setShake] = useState(0);
  const busy = access.status === "busy";
  useEffect(() => {
    if (access.status === "wrong") setShake((n) => n + 1);
  }, [access.status]);

  return (
    <form
      key={shake}
      className={`${CSS.login} ${alt ? CSS.loginAlt : ""} ${shake ? FormCSS.shake : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        access.unlock(password);
      }}
    >
      <span className={CSS.loginHead}>
        <span className={CSS.loginIcon}><LockIcon size={18} /></span>
        {alt ? "Vagy közös jelszóval" : "A tanfolyam jelszóval nyílik"}
      </span>
      <label className={FormCSS.label} htmlFor="tanfolyamJelszo">Jelszó</label>
      <div className={CSS.loginRow}>
        <input
          id="tanfolyamJelszo"
          type="password"
          autoComplete="current-password"
          className={`${FormCSS.input} ${CSS.loginInput}`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={busy}
        />
        <button type="submit" className="btn" disabled={busy || !password.trim()}>
          {busy ? "Belépés…" : "Belépés"} <Arrow size={12} />
        </button>
      </div>
      {access.status === "wrong" && <p className={FormCSS.error}>Hibás jelszó.</p>}
      {access.status === "error" && (
        <p className={FormCSS.error}>{access.message || "Hiba történt, kérjük, próbálja újra."}</p>
      )}
    </form>
  );
}

function Curriculum({ course, progress = null, current = null, onPick = null }) {
  return (
    <div className={CSS.modules}>
      {course.modules.map((m, mi) => (
        <section key={mi} className={CSS.module}>
          {m.title && (
            <h3 className={CSS.moduleTitle}>
              <span>{m.title}</span>
              {progress && (
                <span className={CSS.moduleCount}>
                  {m.lessons.filter((l) => progress.isDone(l.id)).length}/{m.lessons.length}
                </span>
              )}
            </h3>
          )}
          <ol className={CSS.lessons}>
            {m.lessons.map((l) => {
              const done = progress?.isDone(l.id);
              return (
                <li key={l.id} className={`${CSS.lesson} ${current === l.id ? CSS.current : ""} ${done ? CSS.done : ""}`}>
                  {progress ? (
                    <button
                      type="button"
                      className={CSS.check}
                      aria-pressed={done}
                      aria-label={done ? `${l.title}: megnézve (visszavonás)` : `${l.title}: megjelölés megnézettként`}
                      onClick={() => progress.setDone(l.id, !done)}
                    >
                      {done && <CheckIcon />}
                    </button>
                  ) : (
                    <span className={CSS.lockMark}><LockIcon size={13} /></span>
                  )}
                  {onPick ? (
                    <button type="button" className={CSS.lessonBtn} onClick={() => onPick(l.id)}
                      aria-current={current === l.id ? "true" : undefined}>
                      <span>{l.title}</span>
                      {l.length && <span className={CSS.length}>{l.length}</span>}
                    </button>
                  ) : (
                    <span className={CSS.lessonBtn}>
                      <span>{l.title}</span>
                      {l.length && <span className={CSS.length}>{l.length}</span>}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

// Tematika vásárlás előtt: a részletes leírás, a leckék listája, és leckénként a letölthető anyagok neve és típusa
// (src/content/akademia/anyagok/<url-azonosító>.json, scripts/anyaglista.mjs). Maguk az anyagok csak hozzáféréssel nyílnak.
function Syllabus({ course, onPreview }) {
  const count = course.materialCount;
  return (
    <section className={CSS.syllabus} aria-labelledby="tematika">
      <h2 id="tematika" className={CSS.syllabusTitle}>Tematika</h2>
      {course.html && <div className={`${ArticleCSS.body} ${CSS.syllabusText}`} dangerouslySetInnerHTML={{ __html: course.html }} />}
      <div className={CSS.syllabusHead}>
        <h3 className={CSS.syllabusSub}>Tananyag</h3>
        <span className="meta">
          {lessonCount(course)}
          {count > 0 && ` · ${count} letölthető anyag`}
        </span>
      </div>
      <div className={CSS.modules}>
        {course.modules.map((m, mi) => (
          <section key={mi} className={CSS.module}>
            {m.title && (
              <h4 className={CSS.moduleTitle}>
                <span>{m.title}</span>
                <span className={CSS.moduleCount}>{m.lessons.length} lecke</span>
              </h4>
            )}
            <ol className={CSS.lessons}>
              {m.lessons.map((l) => (
                <li key={l.id} className={CSS.syllabusLesson}>
                  <div className={CSS.lesson}>
                    {l.preview && onPreview ? (
                      <>
                        <span className={`${CSS.lockMark} ${CSS.previewMark}`}><PlaySmall /></span>
                        <button type="button" className={CSS.lessonBtn} onClick={() => onPreview(l.id)}>
                          <span>{l.title} <span className={CSS.previewTag}>Ízelítő</span></span>
                          {l.length && <span className={CSS.length}>{l.length}</span>}
                        </button>
                      </>
                    ) : (
                      <>
                        <span className={CSS.lockMark}><LockIcon size={13} /></span>
                        <span className={CSS.lessonBtn}>
                          <span>{l.title}</span>
                          {l.length && <span className={CSS.length}>{l.length}</span>}
                        </span>
                      </>
                    )}
                  </div>
                  {l.materials.length > 0 && (
                    <ul className={CSS.materials} aria-label={`${l.title}: letölthető anyagok`}>
                      {l.materials.map((a, i) => (
                        <li key={i}>
                          <span className={CSS.materialIcon}><DownloadIcon size={14} /></span>
                          <span className={CSS.materialName}>{a.felirat}</span>
                          {a.tipus && <span className={CSS.materialType}>{a.tipus}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {count > 0 && !course.free && (
        <p className={CSS.syllabusNote}>Az anyagok a tanfolyam megnyitása után, leckénként tölthetők le.</p>
      )}
    </section>
  );
}

// A bemutató és az ízelítő leckék (`ízelítő:` sorok a .md-ben) léptethető sora, hogy vásárlás előtt bele lehessen nézni
// a tanfolyamba. Egy videónál csak a lejátszó látszik.
function previewItems(course) {
  return [
    { id: "", url: course.intro, subtitles: course.introSubtitles, kicker: "Bemutató", title: "A tanfolyam bemutatója" },
    ...course.previews.map((p) => ({ ...p, kicker: p.length ? `Ízelítő · ${p.length}` : "Ízelítő" })),
  ];
}

function PreviewReel({ course, items, index, setIndex }) {
  const item = items[index];
  const player = (
    <VideoPlayer url={item.url} subtitles={item.subtitles} title={index ? item.title : "Bemutató"} poster
      category={course.category} cover={course.cover} badge={{ src: course.logo, text: course.logoText }} />
  );
  if (items.length < 2) return player;
  const step = (d) => setIndex((index + d + items.length) % items.length);
  return (
    <section className={CSS.reel} aria-label="Belenézhet a tanfolyamba">
      {player}
      <div className={CSS.reelHead}>
        <div>
          <span className={CSS.reelKicker}>Nézzen bele a tanfolyamba</span>
          <p className={CSS.reelNote}>A bemutató mellett {items.length - 1} teljes lecke is megnézhető vásárlás előtt.</p>
        </div>
        <div className={CSS.reelNav}>
          <span className={CSS.reelCount} aria-live="polite">{index + 1} / {items.length}</span>
          <button type="button" className={`${CSS.reelArrow} ${CSS.reelPrev}`} onClick={() => step(-1)} aria-label="Előző videó">
            <Arrow size={14} />
          </button>
          <button type="button" className={CSS.reelArrow} onClick={() => step(1)} aria-label="Következő videó">
            <Arrow size={14} />
          </button>
        </div>
      </div>
      <ol className={CSS.reelList}>
        {items.map((it, i) => (
          <li key={it.id || "bemutato"}>
            <button type="button" className={`${CSS.reelItem} ${i === index ? CSS.reelOn : ""}`}
              onClick={() => setIndex(i)} aria-current={i === index ? "true" : undefined}>
              <span className={CSS.reelNum}>{i + 1}</span>
              <span className={CSS.reelText}>
                <span className={CSS.reelItemKicker}>{it.kicker}</span>
                <span className={CSS.reelTitle}>{it.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Felül a cím teljes szélességben; alatta bal oldalt a bemutató és a bevezető, jobb oldalt
// (széles képernyőn ragadósan) a tanfolyam adatai és a belépés.
function CourseLanding({ course, access, account = {} }) {
  const items = useMemo(() => previewItems(course), [course]);
  const [reelIndex, setReelIndex] = useState(0);
  const reelRef = useRef(null);
  // a tematikában az ízelítő leckéből a lejátszóhoz ugrik
  const showPreview = (id) => {
    const i = items.findIndex((it) => it.id === id);
    if (i < 0) return;
    setReelIndex(i);
    reelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  // a közös jelszó mezője csak adminnak látszik, mindenki más fiókkal lép be
  const admin = useIsAdmin();
  const facts = [
    { value: course.lessons.length, label: "videólecke" },
    course.seconds > 0 && { value: formatLength(course.seconds), label: "videó összesen" },
    course.modules.length > 1 && { value: course.modules.length, label: "rész" },
    course.materialCount > 0 && { value: course.materialCount, label: "letölthető anyag" },
  ].filter(Boolean);

  return (
    <div className={`wrap ${CSS.page}`}>
      <header className={CSS.heroHead}>
        <Meta course={course} count={false} />
        <h1 className={CSS.title}>{course.title}</h1>
        {course.subtitle && <p className="lead">{course.subtitle}</p>}
      </header>
      <div className={CSS.hero}>
        <div className={CSS.heroMain}>
          <div ref={reelRef} className={CSS.reelAnchor}>
            <PreviewReel course={course} items={items} index={reelIndex} setIndex={setReelIndex} />
          </div>
          {course.introHtml && <div className={CSS.intro} dangerouslySetInnerHTML={{ __html: course.introHtml }} />}
          <Syllabus course={course} onPreview={showPreview} />
          <CourseNotice compact title="Mielőtt elkezdi" />
        </div>
        <aside className={CSS.heroSide}>
          <dl className={CSS.facts}>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          {access.status === "checking" || (FIOK && !account.ready) ? (
            <div className={CSS.loginPlaceholder} />
          ) : (
            <>
              {FIOK && <BuyBox course={course} />}
              {FIOK && <AccountBox course={course} access={access} user={account.user} />}
              {admin && <PasswordForm access={access} alt={FIOK} />}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

// ---------- Belépés után: videónéző, leckelista, anyagok, oklevél ----------

const marked = new Marked();

// A módszertan építőelemei (É-kódok) és hogy melyik leckében vannak. Csak a módszertani („MTnn – …”) tanfolyamoknál,
// és csak annak, akinek a Módszertan oldalhoz is van hozzáférése: a lista a Módszertan kulcsával van titkosítva
// (public/akademia/<url-azonosító>/epitoelemek.enc, scripts/epitoelemek.mjs), a kulcsot a Supabase csak neki adja ki.
function useBuildingBlocks(course) {
  const methodical = /^MT\d\d\s/.test(course.title);
  const allowed = useAccess(MODSZERTAN_ID);
  const [items, setItems] = useState(null);
  useEffect(() => {
    setItems(null);
    if (!methodical || !allowed) return;
    let live = true;
    (async () => {
      const granted = await contentKey(MODSZERTAN_ID);
      if (!granted) return;
      const sealed = await fetchSealed(`/akademia/${course.slug}/epitoelemek.enc`);
      if (granted.so !== toB64(sealed.salt)) return;
      const buf = await openSealed(await importKey(granted.kulcs), sealed);
      if (buf && live) setItems(JSON.parse(new TextDecoder().decode(buf)));
    })().catch(() => {});
    return () => {
      live = false;
    };
  }, [methodical, allowed, course.slug]);
  return items;
}

function BuildingBlocks({ course, onPick }) {
  const items = useBuildingBlocks(course);
  if (!items?.length) return null;
  const byId = Object.fromEntries(course.lessons.map((l) => [l.id, l]));
  return (
    <div className={CSS.blocks}>
      <h3>A módszertan építőelemei a tanfolyamban</h3>
      <ul className={CSS.blockList}>
        {items.map((e) => (
          <li key={e.id} className={CSS.block}>
            <span className={CSS.blockChip}>{e.id}</span>
            <div>
              <strong className={CSS.blockName}>{e.nev}</strong>
              <ul className={CSS.blockLessons}>
                {e.leckek.filter((id) => byId[id]).map((id) => (
                  <li key={id}>
                    <button type="button" className={CSS.blockLesson} onClick={() => onPick(id)}>
                      <span className={CSS.blockNo}>{id.replace(/-plusz/g, "+")}</span> {byId[id].title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Downloads({ items, access }) {
  const [state, setState] = useState({});
  if (!items?.length) return null;

  async function get(file) {
    setState((s) => ({ ...s, [file]: "busy" }));
    try {
      await access.download(file);
      setState((s) => ({ ...s, [file]: "" }));
    } catch (e) {
      setState((s) => ({ ...s, [file]: "error" }));
    }
  }

  return (
    <div className={CSS.downloads}>
      <h3 className={CSS.blockTitle}>Letölthető anyagok</h3>
      <ul>
        {items.map((item) => {
          const external = /^https?:\/\//.test(item.fajl);
          const inner = (
            <>
              <span className={CSS.dlIcon}><DownloadIcon /></span>
              <span className={CSS.dlText}>
                <strong>{item.felirat || item.fajl}</strong>
                <span className="meta">
                  {state[item.fajl] === "busy" ? "Letöltés…" : state[item.fajl] === "error" ? "Nem sikerült, próbálja újra." : external ? "Külső hivatkozás" : item.fajl}
                </span>
              </span>
            </>
          );
          return (
            <li key={item.fajl}>
              {external ? (
                <a className={CSS.dl} href={item.fajl} target="_blank" rel="noopener">{inner}</a>
              ) : (
                <button type="button" className={CSS.dl} onClick={() => get(item.fajl)} disabled={state[item.fajl] === "busy"}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Classroom({ course, access }) {
  const progress = useProgress(course);
  const [params, setParams] = useSearchParams();
  const picked = useRef(false);
  const ids = course.lessons.map((l) => l.id);
  const firstOpen = course.lessons.find((l) => !progress.isDone(l.id))?.id;
  const requested = params.get("lecke");
  const currentId = ids.includes(requested) ? requested : ids.includes(progress.last) ? progress.last : firstOpen || ids[0];
  const index = ids.indexOf(currentId);
  const lesson = course.lessons[index];
  const data = access.content.leckek?.[currentId] || {};
  const html = useMemo(() => (data.leiras ? marked.parse(data.leiras) : ""), [data.leiras]);
  const done = progress.isDone(currentId);
  const [subtitles, setSubtitles] = useState(null);

  // a lecke titkosított feliratának visszafejtése (ha van)
  useEffect(() => {
    let url = null;
    let live = true;
    setSubtitles(null);
    if (data.felirat) {
      access
        .subtitle(data.felirat)
        .then((u) => (live ? setSubtitles((url = u)) : URL.revokeObjectURL(u)))
        .catch(() => {});
    }
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.felirat]);

  useEffect(() => {
    if (currentId && progress.last !== currentId) progress.setLast(currentId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId]);

  function pick(id) {
    picked.current = true;
    setParams({ lecke: id }, { replace: true });
    if (window.matchMedia("(max-width: 960px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!lesson) return <CourseLanding course={course} access={access} />;
  const prev = course.lessons[index - 1];
  const next = course.lessons[index + 1];
  const module = course.modules.find((m) => m.lessons.includes(lesson));

  return (
    <div className={`wrap ${CSS.page} ${CSS.classroom}`}>
      <div className={CSS.bar}>
        <div>
          <Meta course={course} />
          <h1 className={CSS.classTitle}>{course.title}</h1>
        </div>
        {/* fiókkal megnyitva a menü fiók ikonja visz a fiókhoz, szabad tanfolyamnál nincs miből kilépni */}
        {access.via === "password" && (
          <button type="button" className="btn btnGhost" onClick={access.lock}>Kilépés</button>
        )}
      </div>

      <div className={CSS.room}>
        <div className={CSS.stage}>
          <VideoPlayer
            key={currentId}
            url={data.video}
            title={lesson.title}
            autoplay={picked.current}
            subtitles={subtitles}
            onEnded={() => {
              progress.setDone(currentId);
              // a videó végén automatikusan indul a következő lecke (görgetés nélkül)
              if (!next) return;
              const go = () => {
                picked.current = true;
                setParams({ lecke: next.id }, { replace: true });
              };
              // A lejátszó lecserélése előtt ki kell lépni a teljes képernyőből: ha a teljes képernyős
              // iframe tűnik el, a böngésző teljes képernyőn ragad, és az új lejátszó kilépés gombja nem működik.
              const fullscreen = document.fullscreenElement || document.webkitFullscreenElement;
              const exit = document.exitFullscreen || document.webkitExitFullscreen;
              if (fullscreen && exit) Promise.resolve(exit.call(document)).then(go, go);
              else go();
            }}
          />
          <p className={CSS.speedHint}>
            <strong>Tipp:</strong> a lejátszó sebességmérő ikonjával
            <svg className={CSS.speedIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 18a9 9 0 1 1 15 0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M12 13.5l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            a lejátszás sebessége is állítható.
            Válassza azt a tempót, amelyen kényelmesen tudja követni: lassabbat, ha új a téma, gyorsabbat, ha ismerős.
          </p>
          <div className={CSS.lessonHead}>
            <div>
              {module?.title && <span className="eyebrow">{module.title}</span>}
              <h2 className={CSS.lessonTitle}>{lesson.title}</h2>
              <span className="meta">
                {index + 1}. lecke / {ids.length}{lesson.length && ` · ${lesson.length}`}
              </span>
            </div>
            <button
              type="button"
              className={`${CSS.doneBtn} ${done ? CSS.doneOn : ""}`}
              aria-pressed={done}
              onClick={() => progress.setDone(currentId, !done)}
            >
              <span className={CSS.doneBox}>{done && <CheckIcon />}</span>
              {done ? "Megnézve" : "Megnéztem"}
            </button>
          </div>
          {html && <div className={`${ArticleCSS.body} ${CSS.lessonBody}`} dangerouslySetInnerHTML={{ __html: html }} />}
          <Downloads items={data.anyagok} access={access} />
          <nav className={CSS.stepper} aria-label="Leckék közötti lépés">
            {prev ? (
              <button type="button" className="btn btnGhost" onClick={() => pick(prev.id)}>Előző lecke</button>
            ) : <span />}
            {next && (
              <button type="button" className="btn" onClick={() => pick(next.id)}>
                Következő: {next.title} <Arrow size={12} />
              </button>
            )}
          </nav>
          <section className={`${ArticleCSS.body} ${CSS.about}`}>
            <h2 className={CSS.sectionTitle}>A tanfolyamról</h2>
            <div dangerouslySetInnerHTML={{ __html: course.introHtml + course.html }} />
            <BuildingBlocks course={course} onPick={pick} />
          </section>
          <CourseNotice compact />
        </div>

        <aside className={`${CSS.card} ${CSS.side}`}>
          <div className={CSS.sideHead}>
            <h2 className={CSS.cardTitle}>Tananyag</h2>
            <span className="meta">{progress.doneCount} / {ids.length} kész</span>
          </div>
          <span className={CSS.progressBar}>
            <span style={{ transform: `scaleX(${progress.doneCount / ids.length})` }} />
          </span>
          <Curriculum course={course} progress={progress} current={currentId} onPick={pick} />
          <div className={`${CSS.cert} ${progress.complete ? CSS.certOn : ""}`}>
            <span className="eyebrow">Oklevél</span>
            {progress.complete ? (
              <>
                <p>Minden leckét megnézett. Az oklevél a nevével kiállítható.</p>
                <Link to={`/akademia/${course.slug}/oklevel`} className="btn">
                  Oklevél <Arrow size={12} />
                </Link>
              </>
            ) : (
              <p>Az összes lecke megtekintése után kiállítható. Még {ids.length - progress.doneCount} lecke van hátra.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Course() {
  const { slug } = useParams();
  const course = useMemo(() => getCourse(slug), [slug]);
  if (!course) return <NotFound />;
  return <CourseAccess key={course.slug} course={course} />;
}

function CourseAccess({ course }) {
  const access = useCourseContent(course);
  const account = useAccount();

  // bejelentkezett felhasználónál a fiókhoz rendelt kulccsal nyitunk (ha a megjegyzett jelszó nem nyitotta meg)
  useEffect(() => {
    if (course.free) return;
    if (account.user && access.status === "locked") access.unlockAccount();
    if (!account.user && access.via === "account") access.lock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account.user, access.status]);

  return access.status === "open" ? (
    <Classroom course={course} access={access} />
  ) : (
    <CourseLanding course={course} access={access} account={account} />
  );
}

export default Course;
