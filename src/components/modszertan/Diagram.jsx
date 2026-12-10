import React, { useMemo } from "react";
import CSS from "../../css/Modszertan.module.css";

// A háromszintű ábra (építőelemek → módszertanok → szolgáltatásmodulok). Két helyről használjuk: a jogosultak
// Áttekintésében a teljes adatból (Attekintes.jsx), hozzáférés nélkül a nyilvános kivonatból
// (src/data/modszertanNyilvanos.json, MethodologyPublic.jsx). Ezért csak a buildGraph által összerakott,
// mindkét forrásban meglévő adatot használja: azonosító, név, rövid név, csoport, kapcsolatok.

const W = 1000;
// a kiemelt pontok ferde címkéinek hely kell: a modulok fölött, az építőelemek alatt
const ROW = { mod: 190, mt: 340, el: 450 };
const H = 640;
// jobb oldali tartalék a jobbra dőlő címkéknek (a szélső pontoké se lógjon ki)
const PAD_R = 130;
const cut = (s, n = 36) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export const kindOf = (id) => (id.startsWith("É") ? "el" : id.startsWith("MT") ? "mt" : id.startsWith("M-") ? "mod" : null);

function layout(items, groupOf, from, to, gap) {
  const groups = [];
  for (const it of items) {
    const g = groupOf(it);
    if (!groups.length || groups[groups.length - 1].g !== g) groups.push({ g, items: [] });
    groups[groups.length - 1].items.push(it);
  }
  const n = items.length;
  const step = (to - from - gap * (groups.length - 1)) / (n - 1);
  const pos = {};
  const labels = [];
  let x = from;
  groups.forEach((grp, gi) => {
    const start = x;
    grp.items.forEach((it, i) => {
      pos[it.id] = x;
      if (i < grp.items.length - 1) x += step;
    });
    labels.push({ g: grp.g, x: (start + x) / 2, x1: start, x2: x });
    if (gi < groups.length - 1) x += step + gap;
  });
  return { pos, labels };
}

// d: { groups, families, elements: [{ id, name, short, group }], methods: [{ id, name, short }],
//      modules: [{ id, name, family, methods: [MT…], elements: [É…] }], elementMethod, moduleMethod }
export function buildGraph(d) {
  const EL = Object.fromEntries(d.elements.map((e) => [e.id, e]));
  const MT = Object.fromEntries(d.methods.map((m) => [m.id, m]));
  const MOD = Object.fromEntries(d.modules.map((m) => [m.id, m]));
  const elOrder = d.groups.flatMap((g) => g.items.map((id) => EL[id]));
  const modOrder = d.families.flatMap((f) => f.items.map((id) => MOD[id]));
  const edgesEM = Object.entries(d.elementMethod).flatMap(([el, mts]) => mts.map((mt) => [el, mt]));
  const edgesMM = Object.entries(d.moduleMethod).flatMap(([mod, mts]) => mts.map((mt) => [mt, mod]));
  const connected = (id) => {
    const set = new Set([id]);
    const k = kindOf(id);
    if (k === "mt") {
      edgesEM.forEach(([e, m]) => m === id && set.add(e));
      edgesMM.forEach(([m, mod]) => m === id && set.add(mod));
    } else if (k === "el") {
      edgesEM.forEach(([e, m]) => e === id && set.add(m));
      d.modules.forEach((mod) => mod.elements.includes(id) && set.add(mod.id));
    } else if (k === "mod") {
      MOD[id].methods.forEach((m) => set.add(m));
      MOD[id].elements.forEach((e) => set.add(e));
    }
    return set;
  };
  return {
    d,
    EL,
    MT,
    MOD,
    elOrder,
    modOrder,
    edgesEM,
    edgesMM,
    connected,
    has: (id) => Boolean(EL[id] || MT[id] || MOD[id]),
    nameOf: (id) => EL[id]?.name || MT[id]?.name || MOD[id]?.name || id,
    L_EL: layout(elOrder, (e) => e.group, 24, W - 24, 10),
    L_MT: layout(d.methods, () => 0, 50, W - 50, 0),
    L_MOD: layout(modOrder, (m) => m.family, 30, W - 30, 16),
  };
}

// csoportfelirat sorokra tördelve (szóhatáron)
function wrap(text, max) {
  const lines = [];
  for (const w of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${w}`.length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines;
}
// a csoport neve a betűjelével, a pontok fölött vagy alatt, felváltva két magasságban, a csoportot jelző vonallal
function GroupLabel({ l, name, y, below, i }) {
  const lines = wrap(`${l.g} · ${name}`, Math.max(14, Math.floor((l.x2 - l.x1 + 70) / 5.6)));
  const lift = i % 2 ? 30 : 0;
  const lineY = below ? y + 16 : y - 16;
  const first = below ? lineY + 14 + lift : lineY - 6 - lift - (lines.length - 1) * 12;
  return (
    <g>
      <path d={`M${l.x1 - 8} ${lineY} H${l.x2 + 8}`} className={CSS.groupLine} />
      {(i % 2 === 1) && <path d={`M${l.x} ${lineY} V${below ? lineY + lift : lineY - lift}`} className={CSS.groupLine} />}
      <text x={l.x} y={first}>
        {lines.map((t, j) => (
          <tspan key={j} x={l.x} dy={j ? 12 : 0}>
            {t}
          </tspan>
        ))}
      </text>
    </g>
  );
}

function Node({ id, x, y, w, h, label, kind, state, title, muted, onPick, onHover }) {
  const cls = [CSS.node, CSS[`node_${kind}`], muted && CSS.nodeNoCourse, state === "on" && CSS.nodeOn, state === "dim" && CSS.nodeDim, state === "sel" && CSS.nodeSel]
    .filter(Boolean)
    .join(" ");
  return (
    <g
      className={cls}
      transform={`translate(${x} ${y})`}
      tabIndex={0}
      role="button"
      aria-pressed={state === "sel"}
      aria-label={title}
      onClick={() => onPick(id)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(id))}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
    >
      <title>{title}</title>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} />
      <text y="0.5" dominantBaseline="middle" textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

// az ábra maga; sel = a kattintással kiválasztott pont, hover = amelyikre most mutatnak.
// muted(id): halványabb módszertan (még nincs tanfolyama)
export function LevelsDiagram({ graph, sel, hover, setHover, onPick, muted = () => false }) {
  const { d, L_EL, L_MT, L_MOD, elOrder, modOrder, edgesEM, edgesMM, connected } = graph;
  const focus = hover || sel;
  const conn = useMemo(() => (focus ? connected(focus) : null), [focus, connected]);
  const stateOf = (id) => (!conn ? "" : id === sel ? "sel" : conn.has(id) ? "on" : "dim");
  const edgeOn = (a, b) => conn && conn.has(a) && conn.has(b) && (a === focus || b === focus || kindOf(focus) !== "mt");
  const label = {
    mod: { dx: 6, dy: -14, rot: -50, text: (id) => graph.MOD[id].name },
    mt: { dx: 12, dy: -16, rot: -32, text: (id) => graph.MT[id].short },
    el: { dx: 4, dy: 14, rot: 50, text: (id) => graph.EL[id].short },
  };
  const path = (x1, y1, x2, y2) => {
    const my = (y1 + y2) / 2;
    return `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
  };
  const title = (id) => `${id} ${graph.nameOf(id)}`;

  return (
    <div className={CSS.diagramScroll}>
      <svg className={CSS.diagram} viewBox={`0 0 ${W + PAD_R} ${H}`} role="group" aria-label="Építőelemek, módszertanok és szolgáltatásmodulok kapcsolata">
        <g className={CSS.rowLabels} aria-hidden="true" display={conn ? "none" : undefined}>
          <text x="0" y={ROW.mod - 110}>Szolgáltatásmodulok · {d.modules.length} (hét családban)</text>
          <text x="0" y={ROW.mt - 30}>Módszertanok · {d.methods.length}</text>
          <text x="0" y={ROW.el - 30}>Építőelemek · {d.elements.length} (kilenc csoportban)</text>
        </g>
        <g aria-hidden="true">
          {edgesMM.map(([mt, mod]) => (
            <path key={`${mt}${mod}`} d={path(L_MT.pos[mt], ROW.mt - 12, L_MOD.pos[mod], ROW.mod + 10)} className={edgeOn(mt, mod) ? CSS.edgeOn : CSS.edge} />
          ))}
          {edgesEM.map(([el, mt]) => (
            <path key={`${el}${mt}`} d={path(L_EL.pos[el], ROW.el - 10, L_MT.pos[mt], ROW.mt + 12)} className={edgeOn(el, mt) ? CSS.edgeOn : CSS.edge} />
          ))}
        </g>
        <g className={CSS.groupLabels} aria-hidden="true" display={conn ? "none" : undefined}>
          {L_MOD.labels.map((l, i) => (
            <GroupLabel key={l.g} l={l} i={i} name={d.families.find((f) => f.id === l.g).name} y={ROW.mod} />
          ))}
          {L_EL.labels.map((l, i) => (
            <GroupLabel key={l.g} l={l} i={i} name={d.groups.find((g) => g.id === l.g).name} y={ROW.el} below />
          ))}
        </g>
        {modOrder.map((m) => (
          <Node key={m.id} id={m.id} x={L_MOD.pos[m.id]} y={ROW.mod} w={27} h={20} label={m.id.slice(2)} kind="mod" state={stateOf(m.id)} title={title(m.id)} onPick={onPick} onHover={setHover} />
        ))}
        {d.methods.map((m) => (
          <Node key={m.id} id={m.id} x={L_MT.pos[m.id]} y={ROW.mt} w={56} h={24} label={m.id} kind="mt" state={stateOf(m.id)} title={title(m.id)} muted={muted(m.id)} onPick={onPick} onHover={setHover} />
        ))}
        {elOrder.map((e) => (
          <Node key={e.id} id={e.id} x={L_EL.pos[e.id]} y={ROW.el} w={19} h={19} label={e.id.slice(1)} kind="el" state={stateOf(e.id)} title={title(e.id)} onPick={onPick} onHover={setHover} />
        ))}
        {conn && (
          <g className={CSS.nodeLabels} aria-hidden="true">
            {[...conn].map((id) => {
              const k = kindOf(id);
              const L = label[k];
              const x = (k === "mod" ? L_MOD : k === "mt" ? L_MT : L_EL).pos[id] + L.dx;
              const y = ROW[k] + L.dy;
              return (
                <text key={id} transform={`translate(${x} ${y}) rotate(${L.rot})`} className={id === focus ? CSS.nodeLabelSel : undefined}>
                  {cut(label[k].text(id))}
                </text>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}

// a fejsáv saját ábrája: három szint, a középső narancs
export function LevelsArt() {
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
