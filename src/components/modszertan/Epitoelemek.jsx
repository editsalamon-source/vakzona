import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import data, { BASE, EL, GROUP, MT, MOD, elements, methods, fromUrl, hrefFor, modulesUsing, norm, phaseOf } from "./adat";
import { ActiveFilters, ChoiceRow, IdChip, Pager, Rich, SearchIcon, Toolbar, useFilters, useTitle } from "./Kozos";
import CSS from "../../css/Modszertan.module.css";

// ---------- könyvtár ----------
export function ElementList() {
  const { values, set, clear } = useFilters(["csoport", "mt", "q"]);
  const group = GROUP[values.csoport] ? values.csoport : "";
  const mt = MT[values.mt] ? values.mt : "";
  const q = values.q;
  const nq = norm(q.trim());
  const shown = elements.filter(
    (e) =>
      (!group || e.group === group) &&
      (!mt || e.usedBy.some((u) => u.mt === mt)) &&
      (!nq || norm(`${e.id} ${e.name} ${e.short} ${e.goal} ${e.steps.join(" ")} ${e.outputs.join(" ")}`).includes(nq)),
  );
  const active = [
    group && { key: "csoport", label: `Csoport: ${group} – ${GROUP[group].name}`, remove: () => set("csoport", "") },
    mt && { key: "mt", label: `Módszertan: ${mt} ${MT[mt].short}`, remove: () => set("mt", "") },
    q && { key: "q", label: `Keresés: „${q}”`, remove: () => set("q", "") },
  ].filter(Boolean);

  return (
    <>
      <Toolbar
        crumbs={[{ label: "Építőelemek" }]}
        guide="Az építőelem újrahasznosítható módszertani egység: mindenütt ugyanabban a formában készül. Szűrjön csoportra, módszertanra vagy keressen szövegre."
      />
      <div className={CSS.filters}>
        <ChoiceRow
          label="Csoport"
          value={group}
          onChange={(v) => set("csoport", v)}
          options={data.groups.map((g) => ({ id: g.id, label: `${g.id} · ${g.name}`, count: g.items.length }))}
        />
        <div className={CSS.filterLine}>
          <label className={CSS.select}>
            <span className={CSS.choiceLabel}>Módszertan</span>
            <select value={mt} onChange={(e) => set("mt", e.target.value)}>
              <option value="">Bármelyik módszertan</option>
              {methods.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} {m.short}
                </option>
              ))}
            </select>
          </label>
          <label className={CSS.search}>
            <span className={CSS.srOnly}>Keresés az építőelemek között</span>
            <SearchIcon />
            <input type="search" value={q} placeholder="Keresés, pl. TCO vagy interjú" onChange={(e) => set("q", e.target.value)} />
          </label>
        </div>
      </div>
      <ActiveFilters total={elements.length} shown={shown.length} noun="építőelem" items={active} onClear={clear} />
      {data.groups
        .filter((g) => shown.some((e) => e.group === g.id))
        .map((g) => (
          <section key={g.id} className={CSS.groupBlock} aria-labelledby={`csoport-${g.id}`}>
            <div className={CSS.groupHead}>
              <span className={CSS.groupLetter}>{g.id}</span>
              <div>
                <h2 id={`csoport-${g.id}`}>{g.name}</h2>
                <p>{g.focus}</p>
              </div>
            </div>
            <ul className={CSS.cards}>
              {shown
                .filter((e) => e.group === g.id)
                .map((e) => (
                  <li key={e.id} className={CSS.card}>
                    <div className={CSS.cardTop}>
                      <IdChip id={e.id} />
                      <span className={CSS.meta}>{e.time}</span>
                    </div>
                    <h3 className={CSS.cardTitle}>
                      <Link to={hrefFor(e.id)} className={CSS.stretch}>
                        {e.name}
                      </Link>
                    </h3>
                    <p className={CSS.cardText}>{e.goal}</p>
                    <div className={CSS.cardFoot}>
                      <span className={CSS.choiceLabel}>Használja</span>
                      <div className={CSS.chipList}>
                        {e.usedBy.map((u) => (
                          <IdChip key={u.mt} id={u.mt} small label={u.phases.join(", ")} />
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      {!shown.length && <p className={CSS.empty}>Nincs a szűrőknek megfelelő építőelem.</p>}
    </>
  );
}

// ---------- részletlap ----------
export function ElementDetail() {
  const { id: raw } = useParams();
  const id = fromUrl(raw);
  const e = EL[id];
  useTitle(e ? `${e.id} ${e.name}` : "");
  if (!e) return <Navigate to={`${BASE}/epitoelemek`} replace />;
  const g = GROUP[e.group];
  const i = elements.indexOf(e);
  const prev = elements[i - 1];
  const next = elements[i + 1];
  const mods = modulesUsing(id);

  return (
    <article>
      <Toolbar
        crumbs={[
          { label: "Építőelemek", to: `${BASE}/epitoelemek` },
          { label: `${g.id} – ${g.name}`, to: `${BASE}/epitoelemek?csoport=${g.id}` },
          { label: `${e.id} ${e.short}` },
        ]}
        guide="Ez az építőelem több módszertanban is szerepel, mindenütt ugyanabban a formában. Lent látszik, mely módszertan mely fázisa és mely modulok használják."
      />
      <header className={CSS.detailHead}>
        <div className={CSS.cardTop}>
          <IdChip id={e.id} noTip />
          <Link to={`${BASE}/epitoelemek?csoport=${g.id}`} className={CSS.meta}>
            {g.id} csoport · {g.name}
          </Link>
        </div>
        <h1 className={CSS.detailTitle}>{e.name}</h1>
        <p className={CSS.detailLead}>
          <Rich text={e.goal} />
        </p>
        <dl className={CSS.facts}>
          <div>
            <dt>Jellemző időigény</dt>
            <dd>{e.time}</dd>
          </div>
          <div>
            <dt>Felhasználás</dt>
            <dd>
              {e.usedBy.length} módszertan · {mods.length} szolgáltatásmodul
            </dd>
          </div>
        </dl>
      </header>
      <div className={CSS.twoCol}>
        <section aria-labelledby="lepesek">
          <h2 id="lepesek" className={CSS.h2small}>Fő lépések</h2>
          <ol className={CSS.numbered}>
            {e.steps.map((s) => (
              <li key={s}>
                <Rich text={s} />
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="outputok">
          <h2 id="outputok" className={CSS.h2small}>Outputok és eszközök</h2>
          <ul className={CSS.outputs}>
            {e.outputs.map((s) => (
              <li key={s}>
                <Rich text={s} />
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section aria-labelledby="hasznalja">
        <h2 id="hasznalja" className={CSS.h2small}>Mely módszertan mely fázisa használja</h2>
        <ul className={CSS.useList}>
          {e.usedBy.map((u) => (
            <li key={u.mt}>
              <div className={CSS.useHead}>
                <IdChip id={u.mt} />
                <span>{MT[u.mt].name}</span>
              </div>
              <div className={CSS.chipList}>
                {u.phases.map((p) => (
                  <IdChip key={p} id={u.mt} phase={p} label={phaseOf(u.mt, p)?.name} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="modulok">
        <h2 id="modulok" className={CSS.h2small}>Szolgáltatásmodulok, amelyekben megjelenik</h2>
        {mods.length ? (
          <ul className={CSS.idList}>
            {mods.map((x) => (
              <li key={x}>
                <IdChip id={x} />
                <span>
                  {MOD[x].name}
                  {MOD[x].extra.includes(id) && <em className={CSS.extraTag}> · kiegészítő építőelemként</em>}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={CSS.empty}>Egyik modul sem alkalmazza azt a fázist, amelyben ez az elem szerepel.</p>
        )}
      </section>
      <Pager
        prev={prev && { to: hrefFor(prev.id), label: `${prev.id} ${prev.name}` }}
        next={next && { to: hrefFor(next.id), label: `${next.id} ${next.name}` }}
      />
    </article>
  );
}
