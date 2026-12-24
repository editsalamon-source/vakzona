import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getAnalysis, formatDate } from "../data/analyses";
import Arrow from "../components/Arrow";
import AudioPlayer from "../components/AudioPlayer";
import ProtectedPdf from "../components/ProtectedPdf";
import NotFound from "./NotFound";
import ArticleCSS from "../css/Analysis.module.css";

const rise = (delay = 0) => ({
  initial: { y: 40 },
  animate: { y: 0 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] },
});

// dokumentum ikon a PDF-letöltéshez
function DocIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M12 11v6M9 14l3 3 3-3" />
    </svg>
  );
}

// a HTML elején álló (külső) idézetblokk a hozzá tartozó záró címkéig, utána a szóközökkel
function leadingBlockquote(html) {
  const start = html.match(/^\s*<blockquote>/);
  if (!start) return "";
  const re = /<(\/?)blockquote>/g;
  re.lastIndex = start[0].length;
  let depth = 1;
  let m;
  while ((m = re.exec(html))) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) {
      const end = html.slice(re.lastIndex).match(/^\s*/)[0].length;
      return html.slice(0, re.lastIndex + end);
    }
  }
  return "";
}

function Analysis() {
  const { slug } = useParams();
  const analysis = useMemo(() => getAnalysis(slug), [slug]);

  if (!analysis) return <NotFound />;

  // a kezdő idézetblokk (összefoglaló) külön dobozba kerül a tartalomjegyzék elé
  // (a beágyazott idézetblokk – kiemelt idézet – miatt a nyitó és záró címkéket párosítjuk)
  const summaryHtml = leadingBlockquote(analysis.html);
  const bodyHtml = analysis.html.slice(summaryHtml.length);
  // a PDF-doboz a publikáció végére, a Forrásanyagok elé kerül: ez a következő mélység
  const sourcesAt = bodyHtml.indexOf('<h2 id="forrasanyagok"');
  const articleHtml = sourcesAt < 0 ? bodyHtml : bodyHtml.slice(0, sourcesAt);
  const sourcesHtml = sourcesAt < 0 ? "" : bodyHtml.slice(sourcesAt);
  const hasToc = analysis.toc.length > 2;
  const pdfButtons = (analysis.pdf || analysis.pdfProtected) && (
    <>
      {analysis.pdf && (
        <a href={analysis.pdf.href} target="_blank" rel="noopener" className={analysis.audio ? "btn btnGhost" : "btn"}>
          <DocIcon /> A teljes tanulmány letöltése (PDF)
        </a>
      )}
      {analysis.pdfProtected && <ProtectedPdf pdf={analysis.pdfProtected} variant="button" />}
    </>
  );

  return (
    <article>
      <header className={ArticleCSS.head}>
        <div className={ArticleCSS.headGrid} />
        <div className={`wrap ${ArticleCSS.headInner}`}>
          <motion.div {...rise()}>
            <div className={ArticleCSS.meta}>
              {analysis.category.slug ? (
                <Link to={`/${analysis.category.slug}`} className="tag tagAccent">
                  {analysis.category.name}
                </Link>
              ) : (
                <span className="tag tagAccent">{analysis.category.name}</span>
              )}
              <span className="meta">{analysis.topic}</span>
              <span className="meta">{formatDate(analysis.date)}</span>
              <span className="meta">{analysis.readingMinutes} perc olvasás{analysis.audio?.label ? ` · ${analysis.audio.label} hallgatva` : ""}</span>
            </div>
            <h1 className={ArticleCSS.title}>{analysis.title}</h1>
            {analysis.subtitle && <p className={`lead ${ArticleCSS.lead}`}>{analysis.subtitle}</p>}
            {analysis.audio ? (
              <AudioPlayer key={slug} slug={slug} audio={analysis.audio}>{pdfButtons}</AudioPlayer>
            ) : (
              pdfButtons && <div className={ArticleCSS.headPdfs}>{pdfButtons}</div>
            )}
          </motion.div>
          {analysis.stats.length > 0 && (
            <motion.div className={ArticleCSS.stats} {...rise(0.15)}>
              {analysis.stats.map((s) => (
                <div key={s.label}>
                  <div className={ArticleCSS.statValue}>{s.value}</div>
                  <p className={ArticleCSS.statLabel}>{s.label}</p>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </header>

      <div className={`wrap ${ArticleCSS.layout} ${hasToc ? "" : ArticleCSS.noToc}`}>
        {hasToc && (
          <aside className={ArticleCSS.aside}>
            <nav className={ArticleCSS.toc} aria-label="Tartalomjegyzék">
              <span className={ArticleCSS.tocLabel}>Tartalom</span>
              <ol>
                {analysis.toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        )}

        <div className={ArticleCSS.main}>
          {summaryHtml && (
            <div
              className={`${ArticleCSS.body} ${ArticleCSS.summary}`}
              dangerouslySetInnerHTML={{ __html: summaryHtml }}
            />
          )}
          {/* a tartalom a saját, repóban lévő Markdown fájlokból jön */}
          {articleHtml.trim() && (
            <div className={ArticleCSS.body} dangerouslySetInnerHTML={{ __html: articleHtml }} />
          )}
          {(analysis.pdf || analysis.pdfProtected) && (
          <div className={ArticleCSS.pdfs}>
          {analysis.pdf && (
            <a href={analysis.pdf.href} target="_blank" rel="noopener" className={ArticleCSS.pdfBox}>
              <span className={ArticleCSS.pdfIcon}>
                <DocIcon size={26} />
              </span>
              <span className={ArticleCSS.pdfText}>
                <span className={ArticleCSS.pdfEyebrow}>Teljes tanulmány</span>
                <strong>A teljes tanulmány letöltése</strong>
                <span className={ArticleCSS.pdfMeta}>
                  Bővebb, forrásokkal hivatkozott változat · PDF{analysis.pdf.label ? ` · ${analysis.pdf.label}` : ""}
                </span>
              </span>
              <span className={ArticleCSS.pdfGo}>
                Megnyitás <Arrow size={12} />
              </span>
            </a>
          )}
          {analysis.pdfProtected && <ProtectedPdf pdf={analysis.pdfProtected} />}
          </div>
          )}
          {sourcesHtml && <div className={ArticleCSS.body} dangerouslySetInnerHTML={{ __html: sourcesHtml }} />}
        </div>
      </div>

      <section className={ArticleCSS.next}>
        <div className={`wrap ${ArticleCSS.nextInner}`}>
          <h2>További elemzések</h2>
          <div className={ArticleCSS.nextActions}>
            {analysis.category.slug && (
              <Link to={`/${analysis.category.slug}`} className="btn btnGhost">
                {analysis.category.name}
              </Link>
            )}
            <Link to="/elemzesek" className="btn">
              Összes elemzés <Arrow size={12} />
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}

export default Analysis;
