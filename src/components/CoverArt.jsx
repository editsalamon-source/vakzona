import React from "react";
import CategoryArt from "./CategoryArt";

// Elemzésenként és tanfolyamonként saját borítóábra, hogy a kártyák ne csak a kategória
// ábráját mutassák (egy kategórián belül is megkülönböztethetők legyenek). A stílus a
// CategoryArt-é: vékony currentColor-vonalak, egyetlen narancs „vakfolt” elem.
// A motívumot a .md fejléc `borító:` sora választja ki; ha nincs (vagy ismeretlen),
// a kategória ábrája látszik.

const A = "var(--accent)";
const BG = "var(--art-bg, #fff)";

// Heti naptár: hét nap, négy munkanap kitöltve, az ötödik (péntek) narancs, „felszabaduló” nap.
function Naptar() {
  const days = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];
  return (
    <>
      <rect x="40" y="46" width="320" height="214" rx="14" fill="currentColor" fillOpacity="0.03" strokeWidth="1.5" />
      <line x1="40" y1="88" x2="360" y2="88" strokeWidth="1.5" />
      {[110, 290].map((x) => (
        <rect key={x} x={x - 5} y="32" width="10" height="28" rx="5" fill={BG} strokeWidth="1.5" />
      ))}
      {days.map((d, i) => {
        const x = 52 + i * 44;
        const work = i < 4;
        const fri = i === 4;
        return (
          <g key={d}>
            <text x={x + 18} y="74" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor" stroke="none"
              fontFamily="Inter, sans-serif">{d}</text>
            <rect x={x} y="104" width="36" height="140" rx="6"
              fill={fri ? A : "currentColor"} fillOpacity={fri ? 0.14 : work ? 0.1 : 0.02}
              stroke={fri ? A : "currentColor"} strokeWidth="1.5" strokeDasharray={work || fri ? undefined : "3 4"} />
            {work && [0, 1, 2, 3].map((r) => (
              <line key={r} x1={x + 8} y1={122 + r * 26} x2={x + 28} y2={122 + r * 26} strokeWidth="1.5" opacity="0.55" />
            ))}
            {fri && <circle cx={x + 18} cy="174" r="9" fill={A} stroke="none" />}
          </g>
        );
      })}
    </>
  );
}

// Szakszervezet: összekapaszkodó emberek sora, fölöttük a tagsági arányt mutató kördiagram
// kis narancs szelettel.
function Osszefogas() {
  const cx = 200;
  const cy = 92;
  const r = 52;
  const share = 0.074;
  const a = share * 2 * Math.PI;
  const x2 = cx + r * Math.sin(a);
  const y2 = cy - r * Math.cos(a);
  const people = [0, 1, 2, 3, 4, 5];
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" />
      <path d={`M${cx} ${cy} L${cx} ${cy - r} A${r} ${r} 0 0 1 ${x2} ${y2} Z`} fill={A} stroke={A} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r + 12} strokeWidth="1" strokeDasharray="3 5" opacity="0.5" />
      {people.map((i) => {
        const x = 70 + i * 52;
        const on = i === 2;
        const c = on ? A : "currentColor";
        return (
          <g key={i} stroke={c}>
            <circle cx={x} cy="196" r="9" fill={on ? A : BG} strokeWidth="1.5" />
            <path d={`M${x - 15} 252 v-22 a15 15 0 0 1 30 0 v22`} fill={on ? A : "none"} fillOpacity={on ? 0.15 : 0} strokeWidth="1.5" />
            {i < people.length - 1 && (
              <path d={`M${x + 15} 226 q 11 -8 22 0`} stroke="currentColor" fill="none" strokeWidth="1.5" />
            )}
          </g>
        );
      })}
      <line x1="40" y1="262" x2="360" y2="262" strokeWidth="1.5" />
    </>
  );
}

// Vörös óriás: a mai Nap kis köre, körülötte a táguló csillag egyre nagyobb, szaggatott körei,
// a legkülső narancs ív. A bolygópályák elnyelődnek.
function Csillag() {
  const cx = 200;
  const cy = 150;
  return (
    <>
      {[34, 62, 92].map((r, i) => (
        <circle key={r} cx={cx} cy={cy} r={r} strokeWidth="1.5" strokeDasharray={i ? "4 6" : undefined}
          fill="currentColor" fillOpacity={0.05 - i * 0.012} opacity={1 - i * 0.2} />
      ))}
      <path d={`M${cx - 124} ${cy} A124 124 0 0 1 ${cx + 124} ${cy}`} stroke={A} strokeWidth="2" />
      <path d={`M${cx + 124} ${cy} A124 124 0 0 1 ${cx - 124} ${cy}`} stroke={A} strokeWidth="1.5" strokeDasharray="4 7" opacity="0.6" />
      <circle cx={cx} cy={cy} r="10" fill={A} stroke="none" />
      {/* bolygók: a belsők a táguló csillagon belülre kerülnek */}
      {[[48, 0.5], [78, 0.7], [108, 0.85], [150, 1]].map(([d, o], i) => (
        <circle key={d} cx={cx + d * Math.cos(-0.5 - i * 0.35)} cy={cy + d * Math.sin(-0.5 - i * 0.35)} r={3 + i}
          fill={BG} strokeWidth="1.5" opacity={o} />
      ))}
    </>
  );
}

// Petőfi sírja: szintvonalas domborzat, rajta a feltételezett sírhelyek kis keresztjei,
// egyetlen narancs helyjelölő.
function Terkep() {
  const sites = [[96, 110], [132, 172], [168, 96], [204, 210], [236, 132], [262, 182], [290, 98], [118, 228], [312, 220], [182, 150], [70, 172]];
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i}
          d={`M${20} ${70 + i * 44} C ${110} ${40 + i * 44}, ${170} ${120 + i * 40}, ${250} ${78 + i * 44} S ${350} ${60 + i * 46}, ${384} ${84 + i * 42}`}
          strokeWidth="1" opacity={0.25 + i * 0.1} />
      ))}
      {sites.map(([x, y], i) => (
        <g key={i} strokeWidth="1.5" opacity="0.75">
          <line x1={x - 5} y1={y - 5} x2={x + 5} y2={y + 5} />
          <line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} />
        </g>
      ))}
      <circle cx="236" cy="132" r="26" stroke={A} strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M236 132 c-14 -18 -14 -34 0 -40 c14 6 14 22 0 40 z" transform="translate(0 -6)" fill={A} stroke={A} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="236" cy="104" r="5" fill={BG} stroke="none" />
    </>
  );
}

// Pályakezdők: létra, amelynek alsó fokai hiányoznak; a hiányzó fok helye narancs,
// fönt emberalakok, lent egy, aki nem tud fellépni.
function Letra() {
  const rungs = [70, 104, 138, 172, 206, 240];
  return (
    <>
      <line x1="170" y1="40" x2="170" y2="262" strokeWidth="1.5" />
      <line x1="236" y1="40" x2="236" y2="262" strokeWidth="1.5" />
      {rungs.map((y, i) => {
        const missing = i >= 3;
        return missing ? (
          <line key={y} x1="176" y1={y} x2="230" y2={y} stroke={i === 4 ? A : "currentColor"}
            strokeWidth="1.5" strokeDasharray="3 5" opacity={i === 4 ? 1 : 0.45} />
        ) : (
          <line key={y} x1="170" y1={y} x2="236" y2={y} strokeWidth="1.5" />
        );
      })}
      {[[284, 74], [318, 104]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="8" fill={BG} strokeWidth="1.5" />
          <path d={`M${x - 14} ${y + 34} a14 14 0 0 1 28 0`} strokeWidth="1.5" />
        </g>
      ))}
      <circle cx="104" cy="214" r="8" fill={A} stroke="none" />
      <path d="M90 248 a14 14 0 0 1 28 0" fill={A} fillOpacity="0.15" stroke={A} strokeWidth="1.5" />
      <line x1="40" y1="262" x2="360" y2="262" strokeWidth="1.5" />
    </>
  );
}

// Vállalati MI-platform: egymásra épülő rétegek (izometrikus lapok); a középső narancs.
function Retegek() {
  const layers = [218, 176, 134, 92];
  const lap = (y) => `M200 ${y - 36} L316 ${y} L200 ${y + 36} L84 ${y} Z`;
  return (
    <>
      {layers.map((y, i) => {
        const on = i === 2;
        return (
          <g key={y}>
            <path d={lap(y)} fill={on ? A : BG} fillOpacity={on ? 0.16 : 1} stroke={on ? A : "currentColor"} strokeWidth="1.5" strokeLinejoin="round" />
            {i > 0 && [-1, 1].map((s) => (
              <line key={s} x1={200 + s * 116} y1={y} x2={200 + s * 116} y2={y + 42} strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
            ))}
          </g>
        );
      })}
      {[[-40, 0], [0, -14], [40, 0]].map(([dx, dy], i) => (
        <circle key={i} cx={200 + dx} cy={92 + dy} r="5" fill={BG} strokeWidth="1.5" />
      ))}
      <circle cx="200" cy="134" r="7" fill={A} stroke="none" />
    </>
  );
}

// MI-ágensek: az ágens-hurok (észlel, tervez, cselekszik, ellenőriz) négy csomóponttal
// és nyilakkal; a „cselekszik” csomópont narancs.
function Hurok() {
  const cx = 200;
  const cy = 150;
  const r = 92;
  const nodes = [0, 1, 2, 3].map((i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const arcs = [0, 1, 2, 3].map((i) => {
    const a1 = -Math.PI / 2 + (i * Math.PI) / 2 + 0.32;
    const a2 = a1 + Math.PI / 2 - 0.64;
    return [cx + r * Math.cos(a1), cy + r * Math.sin(a1), cx + r * Math.cos(a2), cy + r * Math.sin(a2), a2];
  });
  return (
    <>
      <circle cx={cx} cy={cy} r="34" fill="currentColor" fillOpacity="0.05" strokeWidth="1" strokeDasharray="3 5" />
      <circle cx={cx} cy={cy} r="7" fill="currentColor" stroke="none" opacity="0.6" />
      {arcs.map(([x1, y1, x2, y2, a], i) => {
        const tx = -Math.sin(a);
        const ty = Math.cos(a);
        const nx = Math.cos(a);
        const ny = Math.sin(a);
        return (
          <g key={i}>
            <path d={`M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`} strokeWidth="1.5" />
            <path d={`M${x2 - tx * 9 + nx * 6} ${y2 - ty * 9 + ny * 6} L${x2} ${y2} L${x2 - tx * 9 - nx * 6} ${y2 - ty * 9 - ny * 6}`}
              strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        );
      })}
      {nodes.map(([x, y], i) => {
        const on = i === 2;
        return (
          <rect key={i} x={x - 18} y={y - 18} width="36" height="36" rx={i % 2 ? 18 : 8}
            fill={on ? A : BG} stroke={on ? A : "currentColor"} strokeWidth="1.5" />
        );
      })}
      <path d="M318 222 l18 18 M336 222 l-18 18" strokeWidth="1.5" opacity="0.5" />
      <rect x="306" y="210" width="42" height="42" rx="10" strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
    </>
  );
}

// Adatvédelmi garanciák: pajzs, benne zár kulcslyukkal (narancs); kívülről adatpontok
// érkeznek, egy részük a pajzs szélén megáll.
function Pajzs() {
  const dots = [[48, 82], [72, 126], [44, 170], [80, 214], [352, 92], [330, 140], [358, 190], [322, 226]];
  return (
    <>
      {dots.map(([x, y], i) => (
        <g key={i} opacity="0.6">
          <line x1={x} y1={y} x2={x < 200 ? x + 46 : x - 46} y2={y + (150 - y) * 0.2} strokeWidth="1" strokeDasharray="2 4" />
          <rect x={x - 5} y={y - 5} width="10" height="10" rx="2" fill={BG} strokeWidth="1.5" />
        </g>
      ))}
      <path d="M200 36 L284 66 V146 C284 204 246 240 200 262 C154 240 116 204 116 146 V66 Z"
        fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M200 58 L264 81 V146 C264 192 236 220 200 238 C164 220 136 192 136 146 V81 Z"
        strokeWidth="1" strokeDasharray="3 5" opacity="0.5" strokeLinejoin="round" />
      <rect x="170" y="134" width="60" height="50" rx="8" fill={BG} strokeWidth="1.5" />
      <path d="M182 134 v-14 a18 18 0 0 1 36 0 v14" strokeWidth="1.5" />
      <circle cx="200" cy="154" r="7" fill={A} stroke="none" />
      <path d="M197 158 h6 l2 14 h-10 z" fill={A} stroke="none" />
    </>
  );
}

// AI stratégia: útiterv kanyargó úttal és mérföldkövekkel, a végén narancs zászló
// (a jóváhagyott stratégia).
function Utiterv() {
  const stops = [[56, 236], [128, 188], [208, 214], [262, 142], [196, 96]];
  return (
    <>
      <path d="M40 252 C 90 250, 96 196, 128 188 S 180 222, 208 214 S 270 180, 262 142 S 214 112, 196 96 S 250 56, 318 64"
        strokeWidth="1.5" strokeDasharray="5 6" />
      {stops.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="11" fill={BG} strokeWidth="1.5" />
          <circle cx={x} cy={y} r="3.5" fill="currentColor" stroke="none" opacity="0.6" />
        </g>
      ))}
      <line x1="318" y1="64" x2="318" y2="20" stroke={A} strokeWidth="2" />
      <path d="M318 22 L356 32 L318 44 Z" fill={A} stroke={A} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="318" cy="66" r="5" fill={A} stroke="none" />
      {[[300, 196], [330, 230], [92, 112]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="40" height="28" rx="4" strokeWidth="1" opacity="0.4" />
      ))}
    </>
  );
}

// AI-ágensek tanfolyam: a beszélgetéstől a cselekvésig, balra szövegbuborék,
// narancs nyíl, jobbra az eszközök (ablak, fogaskerék-szerű kör, mappa).
function Cselekves() {
  return (
    <>
      <path d="M44 74 h120 a14 14 0 0 1 14 14 v62 a14 14 0 0 1 -14 14 h-78 l-24 22 v-22 h-18 a14 14 0 0 1 -14 -14 v-62 a14 14 0 0 1 14 -14 z"
        fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" strokeLinejoin="round" />
      {[100, 120, 140].map((y, i) => (
        <line key={y} x1="56" y1={y} x2={i === 2 ? 120 : 160} y2={y} strokeWidth="1.5" opacity="0.55" />
      ))}
      <path d="M194 126 H254" stroke={A} strokeWidth="2" />
      <path d="M244 114 L258 126 L244 138" stroke={A} strokeWidth="2" strokeLinejoin="round" />
      <rect x="276" y="52" width="88" height="58" rx="8" fill={BG} strokeWidth="1.5" />
      <line x1="276" y1="68" x2="364" y2="68" strokeWidth="1.5" />
      <circle cx="320" cy="152" r="20" fill={BG} strokeWidth="1.5" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3;
        return <line key={i} x1={320 + 20 * Math.cos(a)} y1={152 + 20 * Math.sin(a)} x2={320 + 29 * Math.cos(a)} y2={152 + 29 * Math.sin(a)} strokeWidth="2" />;
      })}
      <circle cx="320" cy="152" r="6" fill={A} stroke="none" />
      <path d="M276 206 h30 l8 10 h50 v40 h-88 z" fill={BG} strokeWidth="1.5" strokeLinejoin="round" />
      <line x1="40" y1="262" x2="200" y2="262" strokeWidth="1" opacity="0.4" />
    </>
  );
}

// AI-jártasság tanfolyam: az AI által írt dokumentum, rajta nagyító; a nagyító alatt
// az egyetlen narancs sor (a magabiztos tévedés, amelyet az ellenőrzés kiszúr).
function Jartassag() {
  const rows = [96, 120, 144, 168, 192, 216];
  return (
    <>
      <rect x="64" y="40" width="190" height="230" rx="10" fill="currentColor" fillOpacity="0.03" strokeWidth="1.5" />
      <line x1="84" y1="66" x2="180" y2="66" strokeWidth="2" opacity="0.7" />
      {rows.map((y, i) => (
        <line key={y} x1="84" y1={y} x2={[234, 220, 230, 206, 228, 170][i]} y2={y} strokeWidth="1.5"
          stroke={i === 3 ? A : "currentColor"} opacity={i === 3 ? 1 : 0.45} />
      ))}
      <circle cx="226" cy="168" r="50" fill={BG} fillOpacity="0.55" strokeWidth="1.5" />
      <line x1="122" y1="168" x2="206" y2="168" stroke={A} strokeWidth="3" />
      <circle cx="226" cy="168" r="50" strokeWidth="1.5" />
      <line x1="262" y1="204" x2="312" y2="254" strokeWidth="9" />
      <line x1="262" y1="204" x2="312" y2="254" stroke={BG} strokeWidth="5" />
      <circle cx="226" cy="168" r="60" strokeWidth="1" strokeDasharray="3 5" opacity="0.5" />
      <path d="M300 64 l10 10 l20 -22" strokeWidth="2" opacity="0.55" strokeLinejoin="round" />
    </>
  );
}

// MI-szolgáltatások és adatvédelem tanfolyam: döntési térkép (sorok: konstrukciók, oszlopok: adatkörök).
// A felső sor csupa „nem” (áthúzott), a többi cella szaggatott („feltétellel”), egyetlen narancs
// cella a feltétel nélküli igen.
function Dontesiterkep() {
  const cols = [0, 1, 2, 3, 4];
  const rows = [0, 1, 2, 3, 4];
  return (
    <>
      <rect x="60" y="40" width="280" height="230" rx="12" fill="currentColor" fillOpacity="0.03" strokeWidth="1.5" />
      {cols.map((c) => (
        <line key={c} x1={112 + c * 48} y1="56" x2={136 + c * 48} y2="56" strokeWidth="2" opacity="0.5" />
      ))}
      {rows.map((r) => (
        <line key={r} x1="74" y1={90 + r * 38} x2="94" y2={90 + r * 38} strokeWidth="2" opacity="0.5" />
      ))}
      {rows.map((r) =>
        cols.map((c) => {
          const x = 104 + c * 48;
          const y = 74 + r * 38;
          const yes = r === 4 && c === 1;
          const no = r === 0 || (c === 4 && r < 4);
          return (
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width="40" height="30" rx="5"
                fill={yes ? A : "currentColor"} fillOpacity={yes ? 0.18 : no ? 0.06 : 0.02}
                stroke={yes ? A : "currentColor"} strokeWidth="1.5" strokeDasharray={yes || no ? undefined : "3 3"} />
              {no && <path d={`M${x + 14} ${y + 9} l12 12 M${x + 26} ${y + 9} l-12 12`} strokeWidth="1.5" opacity="0.6" />}
              {!yes && !no && <circle cx={x + 20} cy={y + 15} r="3" fill="currentColor" stroke="none" opacity="0.45" />}
              {yes && <path d={`M${x + 12} ${y + 15} l6 6 l11 -12`} stroke={A} strokeWidth="2.5" strokeLinejoin="round" />}
            </g>
          );
        })
      )}
    </>
  );
}

// AI Act megfelelés tanfolyam: a négy kockázati szint piramisa (a csúcson a tiltott, áthúzva),
// a narancs sáv a nagy kockázatú szint, ebből vezet a nyíl a megfelelési dossziéhoz.
function Piramis() {
  return (
    <>
      <path d="M150 56 L176 99 L124 99 Z" fill="currentColor" fillOpacity="0.08" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M142 72 l16 16 M158 72 l-16 16" strokeWidth="1.5" opacity="0.6" />
      <path d="M121 106 L179 106 L205 151 L95 151 Z" fill={A} fillOpacity="0.16" stroke={A} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M92 158 L208 158 L234 203 L66 203 Z" fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M63 210 L237 210 L264 256 L36 256 Z" fill="currentColor" fillOpacity="0.02" strokeWidth="1.5"
        strokeDasharray="3 4" strokeLinejoin="round" />
      <path d="M210 128 C 236 128 250 120 266 112" stroke={A} strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M260 106 l7 6 l-8 4" stroke={A} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="288" y="74" width="80" height="150" rx="8" fill={BG} strokeWidth="1.5" opacity="0.5" />
      <rect x="280" y="84" width="80" height="150" rx="8" fill={BG} strokeWidth="1.5" opacity="0.75" />
      <path d="M272 104 h28 l8 -10 h44 a8 8 0 0 1 8 8 v138 a8 8 0 0 1 -8 8 h-72 a8 8 0 0 1 -8 -8 Z"
        fill={BG} strokeWidth="1.5" strokeLinejoin="round" />
      {[132, 152, 172, 192].map((y, i) => (
        <line key={y} x1="286" y1={y} x2={[340, 328, 344, 320][i]} y2={y} strokeWidth="1.5" opacity="0.45" />
      ))}
      <path d="M300 214 l8 8 l16 -18" strokeWidth="2" opacity="0.6" strokeLinejoin="round" />
    </>
  );
}

// Idővonal 1940-től napjainkig: a hype-görbe két „téllel” (szaggatott mélypontok, hópehely),
// a három nagy ötlet jelölőivel, a végén narancs pont: itt tartunk.
function Idovonal() {
  const marks = [
    { x: 70, y: "1940" },
    { x: 138, y: "1956" },
    { x: 232, y: "1986" },
    { x: 300, y: "2017" },
    { x: 344, y: "2026" },
  ];
  const flake = (cx, cy) => (
    <g opacity="0.5" strokeWidth="1.2">
      <path d={`M${cx} ${cy - 7} v14 M${cx - 6} ${cy - 3.5} l12 7 M${cx - 6} ${cy + 3.5} l12 -7`} />
    </g>
  );
  return (
    <>
      <path d="M50 236 H360" strokeWidth="1.5" opacity="0.6" />
      {marks.map((m) => (
        <g key={m.y}>
          <line x1={m.x} y1="230" x2={m.x} y2="242" strokeWidth="1.5" opacity="0.6" />
          <text x={m.x} y="262" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none" opacity="0.6"
            fontFamily="ui-monospace, monospace">{m.y}</text>
        </g>
      ))}
      <path d="M70 196 C 100 190 118 120 150 104 C 170 96 178 150 196 178" strokeWidth="2" />
      <path d="M196 178 C 204 190 212 190 220 176" strokeWidth="2" strokeDasharray="3 4" opacity="0.7" />
      <path d="M220 176 C 232 150 240 128 252 130 C 262 132 266 162 276 172" strokeWidth="2" />
      <path d="M276 172 C 282 180 288 180 294 168" strokeWidth="2" strokeDasharray="3 4" opacity="0.7" />
      <path d="M294 168 C 308 132 320 90 344 58" stroke={A} strokeWidth="2.5" />
      {flake(208, 204)}
      {flake(285, 196)}
      {[150, 252].map((x, i) => (
        <circle key={x} cx={x} cy={[104, 130][i]} r="4" fill={BG} strokeWidth="1.5" />
      ))}
      <circle cx="344" cy="58" r="11" fill={A} fillOpacity="0.16" stroke="none" />
      <circle cx="344" cy="58" r="5.5" fill={A} stroke="none" />
      <line x1="344" y1="70" x2="344" y2="230" stroke={A} strokeWidth="1.2" strokeDasharray="2 4" opacity="0.7" />
    </>
  );
}

// Ágenstervezés Claude Code-ban tanfolyam: terminálablak promptjellel, belőle vezénylő csomópont
// és három végrehajtó (ágens-architektúra), a narancs végrehajtó a vakfolt, visszanyíllal a vezénylőhöz.
function Tervrajz() {
  return (
    <>
      <rect x="40" y="78" width="150" height="112" rx="10" fill={BG} strokeWidth="1.5" />
      <line x1="40" y1="100" x2="190" y2="100" strokeWidth="1.5" opacity="0.5" />
      {[54, 66, 78].map((x) => <circle key={x} cx={x} cy="89" r="3" strokeWidth="1.2" opacity="0.5" />)}
      <path d="M58 124 l12 10 l-12 10" strokeWidth="2" strokeLinejoin="round" />
      <line x1="80" y1="146" x2="102" y2="146" stroke={A} strokeWidth="2.5" />
      <line x1="58" y1="166" x2="150" y2="166" strokeWidth="1.5" opacity="0.35" />
      <path d="M190 134 C 214 134 222 134 240 134" strokeWidth="1.5" strokeDasharray="3 4" />
      <circle cx="262" cy="134" r="20" fill={BG} strokeWidth="1.5" />
      <circle cx="262" cy="134" r="7" fill="currentColor" fillOpacity="0.15" strokeWidth="1.2" />
      {[70, 134, 198].map((y) => (
        <path key={y} d={`M282 134 C 304 134 312 ${y} 330 ${y}`} strokeWidth="1.5" opacity="0.6" />
      ))}
      <rect x="330" y="56" width="32" height="28" rx="6" fill={BG} strokeWidth="1.5" />
      <rect x="330" y="120" width="32" height="28" rx="6" fill={A} fillOpacity="0.16" stroke={A} strokeWidth="1.5" />
      <rect x="330" y="184" width="32" height="28" rx="6" fill={BG} strokeWidth="1.5" />
      <path d="M346 212 C 346 246 262 250 262 160" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.5" />
      <path d="M256 168 l6 -9 l6 9" strokeWidth="1.2" opacity="0.5" strokeLinejoin="round" />
    </>
  );
}

// CADA tanfolyam: felhő, alatta adatközpont-szekrény, mellette a négy uniós megbízhatósági szint
// lépcsője, a legfelső (4. szint) narancs.
function Felho() {
  const steps = [40, 72, 104, 136];
  return (
    <>
      <path d="M70 150 H190 A30 30 0 0 0 194 92 A44 44 0 0 0 112 74 A44 44 0 0 0 70 150 Z"
        fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" strokeLinejoin="round" />
      <line x1="130" y1="150" x2="130" y2="178" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.6" />
      <rect x="92" y="178" width="76" height="76" rx="8" fill={BG} strokeWidth="1.5" />
      {[196, 218, 240].map((y) => (
        <g key={y}>
          <line x1="104" y1={y} x2="144" y2={y} strokeWidth="1.5" opacity="0.45" />
          <circle cx="155" cy={y} r="2.5" fill="currentColor" stroke="none" opacity="0.5" />
        </g>
      ))}
      {steps.map((h, i) => (
        <rect key={h} x={226 + i * 34} y={254 - h} width="28" height={h} rx="5"
          fill={i === 3 ? A : "currentColor"} fillOpacity={i === 3 ? 0.16 : 0.04 + i * 0.03}
          stroke={i === 3 ? A : "currentColor"} strokeWidth="1.5" />
      ))}
      {steps.map((h, i) => (
        <text key={i} x={240 + i * 34} y={254 - h + 20} textAnchor="middle" fontSize="12" fontWeight="600"
          fill={i === 3 ? A : "currentColor"} stroke="none" fontFamily="Inter, sans-serif">{i + 1}</text>
      ))}
      <path d="M196 112 C 250 112 290 96 334 96" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.5" />
      <circle cx="342" cy="96" r="6" fill={A} stroke="none" />
    </>
  );
}

// Stopper (a tízperces ismertető): a számlap hat fejezetcikkelyre osztva, a negyedik (a megbízhatósági
// szintek, a javaslat „szíve”) narancs; középen kis felhő, a mutató a végén áll.
function Stopper() {
  const cx = 200;
  const cy = 162;
  const r = 96;
  const total = 641;
  const marks = [0, 127, 195, 265, 397, 533, total];
  const pt = (t, rad) => {
    const a = (t / total) * 2 * Math.PI - Math.PI / 2;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  };
  return (
    <>
      <rect x="188" y="40" width="24" height="16" rx="4" fill={BG} strokeWidth="1.5" />
      <line x1="200" y1="56" x2="200" y2="66" strokeWidth="1.5" />
      <line x1="268" y1="80" x2="278" y2="70" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={r + 10} fill="currentColor" fillOpacity="0.03" strokeWidth="1.5" />
      {marks.slice(0, -1).map((t, i) => {
        const [x1, y1] = pt(t, r);
        const [x2, y2] = pt(marks[i + 1], r);
        const large = marks[i + 1] - t > total / 2 ? 1 : 0;
        const hot = i === 3;
        return (
          <path key={t} d={`M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`}
            fill={hot ? A : "currentColor"} fillOpacity={hot ? 0.16 : 0.02 + (i % 2) * 0.05}
            stroke={hot ? A : "currentColor"} strokeWidth="1.2" strokeLinejoin="round" opacity={hot ? 1 : 0.7} />
        );
      })}
      {Array.from({ length: 60 }, (_, i) => {
        const [x1, y1] = pt((i / 60) * total, r + 4);
        const [x2, y2] = pt((i / 60) * total, r + (i % 5 ? 7 : 10));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1" opacity="0.45" />;
      })}
      <circle cx={cx} cy={cy} r="34" fill={BG} strokeWidth="1.5" />
      <path d="M184 172 H214 A8 8 0 0 0 215 156 A12 12 0 0 0 193 151 A11 11 0 0 0 184 172 Z"
        fill="currentColor" fillOpacity="0.05" strokeWidth="1.3" strokeLinejoin="round" />
      {(() => {
        const [x, y] = pt(total - 8, r - 14);
        return <line x1={cx} y1={cy - 34} x2={x} y2={y} strokeWidth="1.5" opacity="0.6" strokeDasharray="3 4" />;
      })()}
      {(() => {
        const [x, y] = pt((265 + 397) / 2, r + 22);
        return <circle cx={x} cy={y} r="6" fill={A} stroke="none" />;
      })()}
    </>
  );
}

// Spirál (AI-projektmenedzsment): vízesés helyett felfelé ívelő spirál; halványan a lépcsőzetes vízesés,
// a spirálon a hat fázis pontja, a hatodik (az éles üzem) narancs.
function Spiral() {
  const pts = [];
  for (let i = 0; i <= 180; i++) {
    const t = (i / 180) * 3;
    pts.push([82 + t * 74 + 52 * Math.cos(Math.PI * 2 * t + Math.PI), 244 - t * 58 + 28 * Math.sin(Math.PI * 2 * t + Math.PI)]);
  }
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const phase = [0, 36, 72, 108, 144, 180].map((i) => pts[i]);
  return (
    <>
      <path d="M36 48 H88 V86 H140 V124 H192" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.35" />
      <path d={d} strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
      <path d={`M${phase[5][0] + 6} ${phase[5][1] - 8} l26 -22 m-12 0 h12 v12`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {phase.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 5 ? 7 : 5} fill={i === 5 ? A : BG}
          stroke={i === 5 ? "none" : "currentColor"} strokeWidth="1.5" />
      ))}
    </>
  );
}

// Marionett (Rendeltetésszerűen működik): fölül a mozgató kereszt, róla zsinórok futnak egy
// embersorhoz. Egy zsinór és a hozzá tartozó ember narancs: a befolyás, amit nem veszünk észre.
function Marionett() {
  const people = [0, 1, 2, 3, 4];
  const on = 3;
  return (
    <>
      <line x1="120" y1="60" x2="280" y2="60" strokeWidth="2" />
      <line x1="200" y1="34" x2="200" y2="96" strokeWidth="2" />
      <line x1="170" y1="84" x2="230" y2="84" strokeWidth="1.5" opacity="0.7" />
      <circle cx="200" cy="34" r="4" fill={BG} strokeWidth="1.5" />
      {people.map((i) => {
        const x = 80 + i * 60;
        const hot = i === on;
        const c = hot ? A : "currentColor";
        const sx = [120, 170, 200, 230, 280][i];
        const sy = i === 2 ? 96 : i === 1 || i === 3 ? 84 : 60;
        return (
          <g key={i} stroke={c}>
            <line x1={sx} y1={sy} x2={x} y2="186" strokeWidth={hot ? 1.5 : 1}
              strokeDasharray={hot ? undefined : "2 4"} opacity={hot ? 1 : 0.6} />
            <circle cx={x} cy="196" r="10" fill={hot ? A : BG} strokeWidth="1.5" />
            <path d={`M${x - 16} 256 v-22 a16 16 0 0 1 32 0 v22`} fill={hot ? A : "none"}
              fillOpacity={hot ? 0.15 : 0} strokeWidth="1.5" />
          </g>
        );
      })}
      <line x1="40" y1="264" x2="360" y2="264" strokeWidth="1.5" />
    </>
  );
}

// Jóváhagyás (Ha nem az ember dönt, nem is tanul): balra a gépi javaslat lapja teljes sorokkal,
// jobbra az ember lapja, amelyen a saját sorok lefelé halványodnak és szaggatottá válnak (a kopó
// tudás). Alul az aláírás vonala, rajta a narancs pecsét pipával: a formális felelősség megmarad.
function Jovahagyas() {
  const rows = [0, 1, 2, 3, 4, 5];
  return (
    <>
      <rect x="60" y="52" width="120" height="160" rx="6" strokeWidth="1.5" opacity="0.55" />
      <circle cx="80" cy="72" r="5" strokeWidth="1.2" opacity="0.55" />
      <line x1="92" y1="72" x2="160" y2="72" strokeWidth="1.2" opacity="0.55" />
      {rows.map((i) => (
        <line key={`g${i}`} x1="76" y1={98 + i * 18} x2={164 - (i % 3) * 14} y2={98 + i * 18}
          strokeWidth="1.2" opacity="0.55" />
      ))}
      <path d="M186 132 h26 m-8 -7 l8 7 l-8 7" strokeWidth="1.5" opacity="0.7" />
      <rect x="220" y="40" width="130" height="200" rx="6" strokeWidth="2" fill={BG} />
      {rows.map((i) => (
        <line key={`e${i}`} x1="238" y1={66 + i * 20} x2={332 - (i % 3) * 16} y2={66 + i * 20}
          strokeWidth="1.5" opacity={1 - i * 0.15} strokeDasharray={i < 2 ? undefined : `${12 - i * 2} ${i * 2 + 2}`} />
      ))}
      <line x1="238" y1="214" x2="300" y2="214" strokeWidth="1.5" />
      <path d="M240 208 q8 -12 14 -2 t14 -4 t12 2" strokeWidth="1.3" opacity="0.8" />
      <g stroke={A}>
        <circle cx="316" cy="206" r="22" strokeWidth="2" fill={A} fillOpacity="0.12" />
        <circle cx="316" cy="206" r="16" strokeWidth="1" strokeDasharray="2 3" />
        <path d="M307 206 l6 6 l11 -12" strokeWidth="2.2" />
      </g>
      <line x1="40" y1="262" x2="360" y2="262" strokeWidth="1.5" />
    </>
  );
}

// Mérőműszer (AI-felkészültség): félköríves skála öt szakasszal (az öt érettségi szint), a mutató
// a negyedik szakaszra áll, az a szakasz narancs. Alatta halványan az alapok sora.
function Mero() {
  const cx = 200, cy = 220, r = 130;
  const pt = (deg, rr) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy - rr * Math.sin((deg * Math.PI) / 180)];
  const arc = (a1, a2, rr) => {
    const [x1, y1] = pt(a1, rr);
    const [x2, y2] = pt(a2, rr);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${rr} ${rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const segs = [0, 1, 2, 3, 4].map((i) => [180 - i * 36 - 3, 180 - (i + 1) * 36 + 3]);
  const needle = 180 - 3.5 * 36;
  const [nx, ny] = pt(needle, r - 34);
  return (
    <>
      {segs.map(([a1, a2], i) => (
        <path key={i} d={arc(a1, a2, r)} stroke={i === 3 ? A : "currentColor"}
          strokeWidth={i === 3 ? 7 : 5} opacity={i === 3 ? 1 : 0.35 + i * 0.12} />
      ))}
      <path d={arc(180, 0, r - 22)} strokeWidth="1" strokeDasharray="2 5" opacity="0.5" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const [x1, y1] = pt(180 - i * 36, r + 10);
        const [x2, y2] = pt(180 - i * 36, r + 20);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1.3" opacity="0.6" />;
      })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} strokeWidth="2.2" />
      <circle cx={cx} cy={cy} r="9" fill={BG} strokeWidth="1.8" />
      <circle cx={cx} cy={cy} r="3" fill="currentColor" stroke="none" />
      <line x1="40" y1="262" x2="360" y2="262" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={70 + i * 70} y="270" width="50" height="10" rx="2" strokeWidth="1" opacity="0.45" />
      ))}
    </>
  );
}

// Mérleg (AI Act zero to hero): a kockázatalapú szabályozás; a könnyebbik serpenyőben narancs chip.
function Merleg() {
  return (
    <>
      <line x1="200" y1="62" x2="200" y2="252" strokeWidth="2" />
      <line x1="168" y1="252" x2="232" y2="252" strokeWidth="1.5" />
      <line x1="140" y1="266" x2="260" y2="266" strokeWidth="2" />
      <line x1="84" y1="86" x2="316" y2="66" strokeWidth="2" />
      <circle cx="200" cy="76" r="7" fill={BG} strokeWidth="1.5" />
      <path d="M84 86L54 166M84 86l30 80" strokeWidth="1" opacity="0.6" />
      <path d="M44 166q40 34 80 0z" fill="currentColor" fillOpacity="0.06" strokeWidth="1.5" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={62 + i * 2} y={154 - i * 12} width={40 - i * 4} height="10" rx="2" fill="currentColor" fillOpacity="0.1" strokeWidth="1.2" />
      ))}
      <path d="M316 66l-30 76M316 66l30 76" strokeWidth="1" opacity="0.6" />
      <path d="M276 142q40 34 80 0z" fill={A} fillOpacity="0.12" stroke={A} strokeWidth="1.5" />
      <rect x="302" y="116" width="28" height="24" rx="3" fill={A} stroke="none" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1={308 + i * 8} y1="110" x2={308 + i * 8} y2="116" stroke={A} strokeWidth="1.5" />
        </g>
      ))}
    </>
  );
}

// Lakat (GDPR zero to hero): a lakat testében narancs emberalak, körülötte szétszórt adatpontok.
function Lakat() {
  const dots = [[60, 90], [86, 150], [54, 210], [340, 96], [318, 160], [348, 214]];
  return (
    <>
      {dots.map(([x, y], i) => (
        <g key={i} opacity="0.5">
          <rect x={x - 9} y={y - 9} width="18" height="18" rx="4" fill="currentColor" fillOpacity="0.06" strokeWidth="1.2" />
          <line x1={x < 200 ? x + 12 : x - 12} y1={y} x2={x < 200 ? 104 : 296} y2={y < 150 ? 170 : 200} strokeWidth="1" strokeDasharray="3 5" />
        </g>
      ))}
      <path d="M144 132V102a56 56 0 0 1 112 0v30" strokeWidth="1.5" />
      <path d="M164 132V102a36 36 0 0 1 72 0v30" strokeWidth="1.5" />
      <rect x="110" y="132" width="180" height="136" rx="16" fill={BG} strokeWidth="1.5" />
      <rect x="110" y="132" width="180" height="136" rx="16" fill="currentColor" fillOpacity="0.04" stroke="none" />
      <circle cx="200" cy="184" r="17" fill={A} fillOpacity="0.16" stroke={A} strokeWidth="2" />
      <path d="M166 246a34 30 0 0 1 68 0" fill={A} fillOpacity="0.16" stroke={A} strokeWidth="2" />
    </>
  );
}

// Ujjlenyomat (GDPR a gyakorlatban): a személyes adat ujjlenyomata, egyik íve narancs (a védendő adat),
// mellette az adatlap sorai: kettő kipipálva, egy lakattal védve.
function Ujjlenyomat() {
  const cx = 130, cy = 160;
  const arcs = [14, 28, 42, 56, 70];
  return (
    <>
      <rect x="40" y="62" width="180" height="196" rx="20" fill={BG} strokeWidth="1.5" />
      {arcs.map((r, i) => {
        const on = i === 2;
        return (
          <path key={r} d={`M${cx - r} ${cy + 18} V${cy} a${r} ${r} 0 0 1 ${2 * r} 0 V${cy + 26 + i * 6}`}
            stroke={on ? A : "currentColor"} strokeWidth={on ? 2.4 : 1.5} strokeLinecap="round"
            strokeDasharray={i === 4 ? "5 6" : undefined} opacity={on ? 1 : 0.8} />
        );
      })}
      <line x1={cx} y1={cy - 4} x2={cx} y2={cy + 40} strokeWidth="1.5" strokeLinecap="round" />
      {[104, 152, 200].map((y, i) => (
        <g key={y}>
          <rect x="248" y={y - 16} width="112" height="32" rx="8" fill="currentColor" fillOpacity="0.04" strokeWidth="1.3" />
          <line x1="262" y1={y} x2={318 - i * 12} y2={y} strokeWidth="1.5" opacity="0.5" />
          {i < 2
            ? <path d={`M336 ${y} l4 4 l8 -9`} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
            : (
              <g stroke={A} strokeWidth="1.8">
                <path d={`M337 ${y - 2} v-4 a5 5 0 0 1 10 0 v4`} />
                <rect x="333" y={y - 2} width="18" height="12" rx="2" fill={A} fillOpacity="0.16" />
              </g>
            )}
        </g>
      ))}
      <path d="M220 160 H248" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.5" />
    </>
  );
}

// Dominó (NIS2 zero to hero): egyetlen támadás láncreakciót indít; az első, narancs dominó dönti a többit.
function Domino() {
  const tilt = [40, 28, 16, 6, 0, 0];
  return (
    <>
      <line x1="30" y1="232" x2="370" y2="232" strokeWidth="1.5" />
      {tilt.map((t, i) => {
        const x = 60 + i * 50;
        const first = i === 0;
        return (
          <g key={i} transform={`rotate(${t} ${x + 24} 232)`}>
            <rect x={x} y="132" width="24" height="100" rx="4" fill={first ? A : BG} fillOpacity={first ? 0.9 : 1}
              stroke={first ? A : "currentColor"} strokeWidth="1.5" />
            <line x1={x + 4} y1="182" x2={x + 20} y2="182" stroke={first ? BG : "currentColor"} strokeWidth="1.2" />
            <circle cx={x + 12} cy="157" r="3" fill={first ? BG : "currentColor"} stroke="none" />
            <circle cx={x + 12} cy="207" r="3" fill={first ? BG : "currentColor"} stroke="none" />
          </g>
        );
      })}
      <path d="M44 120a30 30 0 0 1 20-26M30 128a46 46 0 0 1 30-44" stroke={A} strokeWidth="1.5" opacity="0.8" />
      <path d="M300 70l20 8v22c0 14-9 24-20 28-11-4-20-14-20-28V78z" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
    </>
  );
}

// Eszköz és adat (Data Act zero to hero): az összekapcsolt eszköz adata a felhasználóhoz (narancs) és egy szervizhez jut.
function Eszkozadat() {
  return (
    <>
      <rect x="48" y="104" width="104" height="124" rx="14" fill="currentColor" fillOpacity="0.04" strokeWidth="1.5" />
      <circle cx="100" cy="174" r="32" fill={BG} strokeWidth="1.5" />
      <circle cx="100" cy="174" r="20" strokeWidth="1" opacity="0.5" />
      <line x1="66" y1="124" x2="96" y2="124" strokeWidth="1.5" opacity="0.6" />
      <circle cx="132" cy="124" r="4" fill="currentColor" stroke="none" />
      {[16, 30, 44].map((r, i) => (
        <path key={r} d={`M${100 - r * 0.7} ${86 - i * 2} a${r} ${r} 0 0 1 ${r * 1.4} 0`} strokeWidth="1.5" opacity={1 - i * 0.25} />
      ))}
      <path d="M156 150C210 150 220 104 268 104" stroke={A} strokeWidth="1.8" strokeDasharray="5 6" />
      <path d="M156 196C210 196 220 220 268 220" strokeWidth="1.5" strokeDasharray="5 6" opacity="0.6" />
      <circle cx="306" cy="88" r="15" fill={A} fillOpacity="0.16" stroke={A} strokeWidth="2" />
      <path d="M278 140a28 26 0 0 1 56 0" fill={A} fillOpacity="0.16" stroke={A} strokeWidth="2" />
      <rect x="272" y="192" width="68" height="56" rx="8" fill={BG} strokeWidth="1.5" />
      <path d="M292 232l20-20m-4-6a8 8 0 1 0 10 10" strokeWidth="1.5" />
      {[[196, 136], [228, 112]].map(([x, y]) => (
        <rect key={x} x={x - 5} y={y - 5} width="10" height="10" rx="2" fill={A} stroke="none" />
      ))}
    </>
  );
}

// Üzleti elemzés tanfolyam: követelménylista pipákkal, a nagyító egy még nyitott sort vizsgál (narancs).
function Nagyito() {
  const rows = [0, 1, 2, 3, 4];
  return (
    <>
      <rect x="62" y="44" width="200" height="220" rx="12" fill={BG} strokeWidth="1.5" />
      <line x1="84" y1="74" x2="200" y2="74" strokeWidth="2" />
      {rows.map((i) => {
        const y = 108 + i * 32;
        const open = i === 2;
        return (
          <g key={i} opacity={open ? 1 : 0.6}>
            <rect x="84" y={y - 9} width="18" height="18" rx="4" strokeWidth="1.4" />
            {!open && <path d={`M88 ${y} l4 4 l7 -8`} strokeWidth="1.6" strokeLinejoin="round" />}
            <line x1="114" y1={y} x2={i % 2 ? 210 : 240} y2={y} strokeWidth="1.5" />
          </g>
        );
      })}
      <circle cx="250" cy="172" r="44" fill={A} fillOpacity="0.1" stroke={A} strokeWidth="2.5" />
      <line x1="282" y1="204" x2="330" y2="252" stroke={A} strokeWidth="7" />
    </>
  );
}

// Két oldal: balra a követelmény (dokumentum pipákkal), jobbra a kódszerkesztő ablaka,
// köztük a narancs, kétirányú híd (a fejlesztés az üzleti elemző oldaláról nézve).
function KetOldal() {
  const code = [[0, 70], [16, 54], [16, 40], [32, 46], [16, 30], [0, 24]];
  return (
    <>
      <rect x="34" y="58" width="132" height="184" rx="10" fill={BG} strokeWidth="1.5" />
      <line x1="54" y1="84" x2="124" y2="84" strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => {
        const y = 116 + i * 30;
        return (
          <g key={i} opacity="0.7">
            <path d={`M54 ${y} l4 4 l7 -8`} strokeWidth="1.6" strokeLinejoin="round" />
            <line x1="76" y1={y} x2={i % 2 ? 128 : 146} y2={y} strokeWidth="1.5" />
          </g>
        );
      })}
      <rect x="234" y="58" width="132" height="184" rx="10" fill={BG} strokeWidth="1.5" />
      <line x1="234" y1="82" x2="366" y2="82" strokeWidth="1.5" />
      {[250, 262, 274].map((x) => <circle key={x} cx={x} cy="70" r="3" strokeWidth="1.2" />)}
      {code.map(([dx, w], i) => (
        <line key={i} x1={252 + dx} y1={106 + i * 22} x2={252 + dx + w} y2={106 + i * 22} strokeWidth="1.5" opacity="0.7" />
      ))}
      <path d="M182 136 h36 M208 126 l10 10 l-10 10" stroke={A} strokeWidth="3" strokeLinejoin="round" />
      <path d="M218 168 h-36 M192 158 l-10 10 l10 10" stroke={A} strokeWidth="3" strokeLinejoin="round" />
    </>
  );
}

// Tesztsor: webshop a böngészőablakban, alatta a tesztfutás lépései (kipipálva), az utolsó
// narancs: ott bukik el a teszt, vagyis ott a hiba.
function Tesztsor() {
  return (
    <>
      <rect x="60" y="34" width="280" height="152" rx="12" fill={BG} strokeWidth="1.5" />
      <line x1="60" y1="60" x2="340" y2="60" strokeWidth="1.5" />
      {[78, 92, 106].map((x) => <circle key={x} cx={x} cy="47" r="3.5" strokeWidth="1.2" />)}
      <rect x="126" y="41" width="130" height="12" rx="6" strokeWidth="1.2" opacity="0.5" />
      {[78, 162, 246].map((x, i) => (
        <g key={x}>
          <rect x={x} y="76" width="76" height="94" rx="8" fill="currentColor" fillOpacity="0.03" strokeWidth="1.5" />
          <rect x={x + 10} y="86" width="56" height="34" rx="5" fill="currentColor" fillOpacity="0.08" strokeWidth="1.2" opacity="0.7" />
          <line x1={x + 10} y1="132" x2={x + 52} y2="132" strokeWidth="1.5" opacity="0.6" />
          <rect x={x + 10} y="144" width="56" height="14" rx="7" strokeWidth="1.5"
            stroke={i === 2 ? A : "currentColor"} fill={i === 2 ? A : "none"} fillOpacity="0.14" />
        </g>
      ))}
      <line x1="66" y1="238" x2="284" y2="238" strokeWidth="1.5" strokeDasharray="3 6" opacity="0.6" />
      <path d="M284 162 V214" stroke={A} strokeWidth="1.5" strokeDasharray="3 5" />
      {[66, 141, 212].map((x) => (
        <g key={x}>
          <circle cx={x} cy="238" r="16" fill={BG} strokeWidth="1.5" />
          <path d={`M${x - 6} 238 l4 5 l8 -10`} strokeWidth="2" strokeLinejoin="round" />
        </g>
      ))}
      <circle cx="284" cy="238" r="21" fill={BG} stroke="none" />
      <circle cx="284" cy="238" r="21" fill={A} fillOpacity="0.14" stroke={A} strokeWidth="2.5" />
      <path d="M277 231 l14 14 M291 231 l-14 14" stroke={A} strokeWidth="3" />
    </>
  );
}

// Bogár (OWASP zero to hero): webalkalmazás ablaka tíz sorral (a tíz kockázat), előtte nagyítókörben narancs programhiba-bogár.
function Bogar() {
  return (
    <>
      <rect x="50" y="36" width="260" height="214" rx="12" fill={BG} strokeWidth="1.5" />
      <line x1="50" y1="64" x2="310" y2="64" strokeWidth="1.5" />
      {[68, 82, 96].map((x) => <circle key={x} cx={x} cy="50" r="3.5" strokeWidth="1.2" />)}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} opacity="0.65">
          <circle cx="72" cy={80 + i * 17} r="3.5" strokeWidth="1.2" />
          <line x1="86" y1={80 + i * 17} x2={258 - i * 13} y2={80 + i * 17} strokeWidth="5" opacity="0.35" />
        </g>
      ))}
      <circle cx="272" cy="186" r="70" fill={BG} strokeWidth="1.5" />
      <circle cx="272" cy="186" r="70" fill={A} fillOpacity="0.06" stroke={A} strokeWidth="1.5" strokeDasharray="4 5" />
      <g stroke={A} strokeWidth="2">
        <path d="M253 163 q19 -30 38 0" fill={A} fillOpacity="0.9" />
        <path d="M262 148 l-9 -13 M282 148 l9 -13" />
        <ellipse cx="272" cy="194" rx="24" ry="33" fill={A} fillOpacity="0.16" />
        <line x1="272" y1="162" x2="272" y2="227" />
        <path d="M250 180 l-20 -10 M248 196 h-24 M251 211 l-18 14 M294 180 l20 -10 M296 196 h24 M293 211 l18 14" />
      </g>
    </>
  );
}

// Rugók (DORA zero to hero): pénzintézet öt rugón (az öt pillér) egy kiszolgálósoron, a középső rugó narancs.
function Rugok() {
  const spring = (x) => `M${x} 166 ${[0, 1, 2, 3, 4].map((j) => `L${x + (j % 2 ? -13 : 13)} ${173 + j * 10}`).join(" ")} L${x} 222`;
  return (
    <>
      <path d="M86 78 L200 34 L314 78 Z" fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="200" cy="60" r="8" strokeWidth="1.5" />
      <rect x="96" y="78" width="208" height="12" fill={BG} strokeWidth="1.5" />
      {[112, 164, 216, 268].map((x) => (
        <rect key={x} x={x} y="90" width="20" height="50" fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" />
      ))}
      <rect x="80" y="140" width="240" height="14" fill={BG} strokeWidth="1.5" />
      <line x1="64" y1="160" x2="336" y2="160" strokeWidth="2" />
      {[96, 148, 200, 252, 304].map((x, i) => (
        <path key={x} d={spring(x)} stroke={i === 2 ? A : "currentColor"} strokeWidth={i === 2 ? 3 : 1.5} strokeLinejoin="round" />
      ))}
      <rect x="64" y="226" width="272" height="36" rx="6" fill={BG} strokeWidth="1.5" />
      {[84, 98, 112].map((x) => <circle key={x} cx={x} cy="244" r="3.5" strokeWidth="1.2" />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={200 + i * 20} y1="237" x2={200 + i * 20} y2="251" strokeWidth="1.5" opacity="0.5" />)}
      <path d="M40 92 q-12 22 0 44 M360 92 q12 22 0 44" stroke={A} strokeWidth="1.5" opacity="0.8" />
      <path d="M54 100 q-8 14 0 28 M346 100 q8 14 0 28" strokeWidth="1.2" opacity="0.5" />
    </>
  );
}

// Router (CRA zero to hero): hálózati eszköz antennákkal, felette pajzs, körülötte a frissítés narancs körforgása.
function Router() {
  return (
    <>
      <line x1="112" y1="206" x2="92" y2="96" strokeWidth="1.5" />
      <line x1="288" y1="206" x2="308" y2="96" strokeWidth="1.5" />
      <circle cx="92" cy="92" r="5" fill={BG} strokeWidth="1.5" />
      <circle cx="308" cy="92" r="5" fill={BG} strokeWidth="1.5" />
      <path d="M70 76 q-12 16 0 32 M54 66 q-20 26 0 52 M330 76 q12 16 0 32 M346 66 q20 26 0 52" strokeWidth="1.2" opacity="0.5" />
      <rect x="76" y="206" width="248" height="56" rx="12" fill={BG} strokeWidth="1.5" />
      <rect x="76" y="206" width="248" height="56" rx="12" fill="currentColor" fillOpacity="0.04" stroke="none" />
      {[100, 118, 136].map((x) => <circle key={x} cx={x} cy="234" r="4" strokeWidth="1.2" />)}
      {[196, 224, 252, 280].map((x) => <rect key={x} x={x} y="225" width="20" height="18" rx="3" strokeWidth="1.2" opacity="0.6" />)}
      <line x1="60" y1="270" x2="340" y2="270" strokeWidth="1.5" />
      <path d="M200 66 l34 12 v28 c0 24 -15 38 -34 46 c-19 -8 -34 -22 -34 -46 V78 Z" fill="currentColor" fillOpacity="0.05" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M186 108 l10 11 l19 -22" strokeWidth="2.2" strokeLinejoin="round" />
      <g stroke={A} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M140 124 a64 64 0 0 1 92 -70 M220 44 l14 10 l-11 13" />
        <path d="M260 94 a64 64 0 0 1 -92 70 M180 174 l-14 -10 l11 -13" />
      </g>
    </>
  );
}

// Radar (SAMM zero to hero): öttengelyű érettségi ábra három szinttel, a kitöltött mai állapot és a narancs cél.
function Radar() {
  const pt = (i, r) => {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    return `${(200 + r * Math.cos(a)).toFixed(1)},${(158 + r * Math.sin(a)).toFixed(1)}`;
  };
  const poly = (rs) => rs.map((r, i) => pt(i, r)).join(" ");
  const now = [66, 44, 52, 38, 58];
  const goal = [100, 84, 78, 86, 92];
  return (
    <>
      {[38, 76, 114].map((r) => (
        <polygon key={r} points={poly([r, r, r, r, r])} strokeWidth={r === 114 ? 1.5 : 1} opacity={r === 114 ? 1 : 0.45} strokeLinejoin="round" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const [x, y] = pt(i, 114).split(",");
        return <line key={i} x1="200" y1="158" x2={x} y2={y} strokeWidth="1" opacity="0.45" />;
      })}
      <polygon points={poly(goal)} fill={A} fillOpacity="0.08" stroke={A} strokeWidth="2" strokeDasharray="5 5" strokeLinejoin="round" />
      <polygon points={poly(now)} fill="currentColor" fillOpacity="0.12" strokeWidth="1.8" strokeLinejoin="round" />
      {now.map((r, i) => {
        const [x, y] = pt(i, r).split(",");
        return <circle key={i} cx={x} cy={y} r="4" fill={BG} strokeWidth="1.5" />;
      })}
      {goal.map((r, i) => {
        const [x, y] = pt(i, r).split(",");
        return <circle key={i} cx={x} cy={y} r="4.5" fill={A} stroke="none" />;
      })}
      {[0, 1, 2, 3, 4].map((i) => {
        const [x, y] = pt(i, 130).split(",");
        return <circle key={i} cx={x} cy={y} r="7" fill={BG} strokeWidth="1.5" />;
      })}
    </>
  );
}

// Szélzsák (Meteorológia érthetően): árboc, a szélben kifeszülő csíkos zsák, mögötte izobárok és két felhő,
// a narancs elem a zsák végső csíkja.
function Szelzsak() {
  const seg = (i) => {
    const x0 = 132 + i * 46;
    const x1 = x0 + 46;
    const h0 = 34 - i * 4.5;
    const h1 = h0 - 4.5;
    const y0 = 104 + i * 7;
    const y1 = y0 + 7;
    return `M${x0},${y0 - h0} L${x1},${y1 - h1} L${x1},${y1 + h1} L${x0},${y0 + h0} Z`;
  };
  return (
    <>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M30,${206 + i * 26} C120,${186 + i * 26} 250,${236 + i * 26} 370,${210 + i * 26}`}
          strokeWidth="1" opacity="0.4" strokeDasharray={i === 1 ? "4 5" : undefined} />
      ))}
      <path d="M232,62 a16,16 0 0 1 30,-8 a20,20 0 0 1 36,6 a13,13 0 0 1 4,25 h-68 a12,12 0 0 1 -2,-23 z"
        fill="currentColor" fillOpacity="0.04" strokeWidth="1.3" opacity="0.7" />
      <path d="M300,140 a11,11 0 0 1 20,-5 a14,14 0 0 1 25,4 a9,9 0 0 1 3,17 h-47 a8,8 0 0 1 -1,-16 z"
        fill="currentColor" fillOpacity="0.04" strokeWidth="1.2" opacity="0.5" />
      <line x1="126" y1="64" x2="126" y2="290" strokeWidth="2.2" />
      <line x1="96" y1="290" x2="156" y2="290" strokeWidth="1.5" />
      <ellipse cx="132" cy="104" rx="6" ry="34" fill={BG} strokeWidth="1.8" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={seg(i)} strokeWidth="1.5" strokeLinejoin="round"
          fill={i === 3 ? A : "currentColor"} fillOpacity={i === 3 ? 0.85 : i % 2 ? 0.02 : 0.14}
          stroke={i === 3 ? A : "currentColor"} />
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${330 + i * 6},${150 + i * 14} q10,-4 20,0`} strokeWidth="1.3" opacity="0.6" strokeLinecap="round" />
      ))}
    </>
  );
}

// Érintettek (FRIA zero to hero): hatpontos ellenőrzőlap, mellette az érintettek csoportja, a nagyító alatt a narancs alak.
function Erintettek() {
  const people = [[250, 104], [310, 104], [220, 172], [280, 172], [340, 172]];
  return (
    <>
      <rect x="56" y="64" width="124" height="176" rx="6" fill="currentColor" fillOpacity="0.04" strokeWidth="1.5" />
      <rect x="98" y="56" width="40" height="14" rx="3" fill={BG} strokeWidth="1.5" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = 94 + i * 25;
        const done = i < 5;
        const c = i === 4 ? A : "currentColor";
        return (
          <g key={i}>
            <rect x="70" y={y - 7} width="13" height="13" rx="2" fill={BG} strokeWidth="1.2" />
            {done && <path d={`M72 ${y} l4 4 l8 -9`} stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}
            <line x1="94" y1={y} x2={i % 2 ? 150 : 164} y2={y} strokeWidth="1.2" opacity="0.6" />
          </g>
        );
      })}
      {people.map(([x, y], i) => {
        const hot = i === 3;
        return (
          <g key={i} stroke={hot ? A : "currentColor"}>
            <circle cx={x} cy={y} r="11" fill={hot ? A : BG} strokeWidth="1.5" />
            <path d={`M${x - 19} ${y + 42} q0 -25 19 -25 t19 25`} fill={hot ? A : "currentColor"} fillOpacity={hot ? 0.25 : 0.06} strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        );
      })}
      <circle cx="280" cy="186" r="40" stroke={A} strokeWidth="2" />
      <line x1="309" y1="215" x2="334" y2="240" stroke={A} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

// Küszöb (MT04 – Üzleti elemzés AI-projektekhez): két pontszám-eloszlás (jó és hibás eset) egymásba lóg,
// a narancs függőleges vonal az átvételi küszöb, mögötte narancs a tévesen átengedett rész (a hiba költsége).
// Pillérek (Adatstratégia lépésről lépésre): a négy pillér (analitika, platform, irányítás, emberek) tartja a tetőt,
// rajta adatbázis-henger, mellette felfelé futó trendnyíl. A harmadik pillér narancs (a gazdátlan adat vakfoltja).
function Pillerek() {
  const xs = [92, 156, 220, 284];
  return (
    <>
      <line x1="48" y1="250" x2="352" y2="250" strokeWidth="1.5" />
      <rect x="62" y="236" width="276" height="14" rx="3" fill="currentColor" fillOpacity="0.04" strokeWidth="1.5" />
      {xs.map((x, i) => (
        <g key={x} stroke={i === 2 ? A : "currentColor"}>
          <rect x={x - 14} y="150" width="28" height="86" rx="3" fill={i === 2 ? A : "currentColor"}
            fillOpacity={i === 2 ? 0.16 : 0.03} strokeWidth={i === 2 ? 2.2 : 1.5} />
          <line x1={x - 5} y1="158" x2={x - 5} y2="228" strokeWidth="1.1" opacity="0.45" />
          <line x1={x + 5} y1="158" x2={x + 5} y2="228" strokeWidth="1.1" opacity="0.45" />
        </g>
      ))}
      <path d="M62 150 L200 112 L338 150 Z" fill={BG} strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="200" cy="62" rx="34" ry="10" fill={BG} strokeWidth="1.8" />
      <path d="M166 62 v34 c0 5.5 15 10 34 10 s34 -4.5 34 -10 v-34" fill="none" strokeWidth="1.8" />
      <path d="M166 79 c0 5.5 15 10 34 10 s34 -4.5 34 -10" fill="none" strokeWidth="1.3" opacity="0.6" />
      <path d="M262 92 l26 -20 l18 8 l28 -30" stroke={A} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M322 50 h12 v12" stroke={A} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Kuszob() {
  const x0 = 40, x1 = 360, base = 236, h = 150;
  const bell = (mu, sd, a, b) => {
    const pts = [];
    for (let x = a; x <= b; x += 4) pts.push([x, base - h * Math.exp(-((x - mu) ** 2) / (2 * sd * sd))]);
    return pts;
  };
  const path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y.toFixed(1)}`).join(" ");
  const t = 224;
  const bad = bell(150, 42, x0, x1);
  const good = bell(270, 40, x0, x1);
  const tail = bell(150, 42, t, x1);
  return (
    <>
      <line x1={x0} y1={base} x2={x1} y2={base} strokeWidth="1.5" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <line key={i} x1={x0 + i * 40} y1={base} x2={x0 + i * 40} y2={base + 7} strokeWidth="1.2" opacity="0.5" />
      ))}
      <path d={path(bad)} strokeWidth="1.8" strokeDasharray="5 4" opacity="0.7" />
      <path d={path(good)} strokeWidth="2.2" fill="currentColor" fillOpacity="0.05" />
      <path d={`${path(tail)} L${x1} ${base} L${t} ${base} Z`} fill={A} fillOpacity="0.28" stroke="none" />
      <line x1={t} y1="58" x2={t} y2={base + 14} stroke={A} strokeWidth="3" />
      <circle cx={t} cy="58" r="7" fill={A} stroke="none" />
      <path d={`M${t + 14} 70 h34 M${t + 40} 63 l8 7 l-8 7`} stroke={A} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

// Céltábla (MT14 – AI-minőségbiztosítás): balra válaszlista pipákkal (mérés), az utolsó sor narancs X (a talált hiba),
// jobbra céltábla célkereszttel, a közepébe szaggatott narancs nyíl fut (red teaming).
function Celtabla() {
  const cx = 282, cy = 150;
  return (
    <>
      <rect x="40" y="52" width="176" height="196" rx="12" fill={BG} strokeWidth="1.5" />
      {[84, 128, 172, 216].map((y, i) => (
        <g key={y}>
          <rect x="58" y={y - 12} width="102" height="24" rx="12" fill="currentColor" fillOpacity="0.04" strokeWidth="1.3" />
          <line x1="70" y1={y} x2={136 - i * 8} y2={y} strokeWidth="1.5" opacity="0.5" />
          <circle cx="188" cy={y} r="11" strokeWidth="1.5" stroke={i === 3 ? A : "currentColor"}
            fill={i === 3 ? A : "none"} fillOpacity="0.14" />
          {i === 3
            ? <path d="M183 211 l10 10 M193 211 l-10 10" stroke={A} strokeWidth="2.2" />
            : <path d={`M183 ${y} l4 4 l7 -8`} strokeWidth="1.8" strokeLinejoin="round" />}
        </g>
      ))}
      <circle cx={cx} cy={cy} r="78" fill={BG} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="54" strokeWidth="1.5" opacity="0.7" />
      <circle cx={cx} cy={cy} r="30" strokeWidth="1.5" />
      <path d={`M${cx} ${cy - 92} V${cy - 36} M${cx} ${cy + 36} V${cy + 92} M${cx - 92} ${cy} H${cx - 36} M${cx + 36} ${cy} H${cx + 92}`}
        strokeWidth="1.2" opacity="0.5" />
      <circle cx={cx} cy={cy} r="10" fill={A} stroke="none" />
      <path d={`M372 46 L${cx + 14} ${cy - 14}`} stroke={A} strokeWidth="2" strokeDasharray="6 5" strokeLinecap="round" />
      <path d={`M${cx + 14} ${cy - 30} V${cy - 14} H${cx + 30}`} stroke={A} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

// Útelágazás (MT05 – Megvalósíthatósági tanulmány és business case): bal oldalt a tanulmány öt fázissal,
// belőle a döntés három ága: javasolt (pipa), feltételekkel javasolt (narancs), nem javasolt (X).
function Utelagazas() {
  const nx = 250, ny = 150;
  const ends = [80, 150, 220];
  return (
    <>
      <rect x="40" y="48" width="150" height="204" rx="12" fill={BG} strokeWidth="1.5" />
      {[84, 120, 156, 192, 228].map((y, i) => (
        <g key={y}>
          <circle cx="66" cy={y} r="8" strokeWidth="1.5" fill={i === 4 ? "currentColor" : "none"} fillOpacity="0.12" />
          <line x1="84" y1={y} x2={166 - (i % 2) * 22} y2={y} strokeWidth="1.5" opacity="0.5" />
          {i < 4 && <line x1="66" y1={y + 8} x2="66" y2={y + 28} strokeWidth="1.2" opacity="0.5" />}
        </g>
      ))}
      <path d={`M190 ${ny} H${nx}`} strokeWidth="1.5" />
      <rect x={nx - 10} y={ny - 10} width="20" height="20" transform={`rotate(45 ${nx} ${ny})`} fill={BG} strokeWidth="1.5" />
      {ends.map((y, i) => (
        <g key={y}>
          <path d={`M${nx + 10} ${ny} C${nx + 40} ${ny} ${nx + 40} ${y} ${nx + 72} ${y} H${330}`}
            stroke={i === 1 ? A : "currentColor"} strokeWidth={i === 1 ? 2.2 : 1.5}
            strokeDasharray={i === 1 ? "6 5" : undefined} strokeLinecap="round" opacity={i === 1 ? 1 : 0.75} />
          <circle cx="348" cy={y} r="16" strokeWidth="1.5" stroke={i === 1 ? A : "currentColor"}
            fill={i === 1 ? A : "none"} fillOpacity="0.14" />
        </g>
      ))}
      <path d="M340 80 l6 6 l10 -12" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M340 150 l6 6 l10 -12" stroke={A} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="361" cy="137" r="4" fill={A} stroke="none" />
      <path d="M342 214 l12 12 M354 214 l-12 12" strokeWidth="1.8" strokeLinecap="round" />
    </>
  );
}

// Rendszerjel (MT03 – AI-lehetőségfeltárás szoftverszállítóknak): a meglévő rendszer ablaka sorokkal, a sorok mellett
// jelek (AI-jelek), a narancs jelből vezet a vonal a javaslatlapra, amelyen rangsorolt sávok és egy áthúzott tétel
// (a „nem javasoljuk” lista) látszik.
function Rendszerjel() {
  const rows = [112, 140, 168, 196, 224];
  const jel = [0, 2, 4];
  return (
    <>
      <rect x="36" y="56" width="190" height="196" rx="10" fill={BG} strokeWidth="1.5" />
      <line x1="36" y1="84" x2="226" y2="84" strokeWidth="1.5" />
      {[52, 64, 76].map((x) => <circle key={x} cx={x} cy="70" r="3.2" strokeWidth="1.2" />)}
      <line x1="80" y1="84" x2="80" y2="252" strokeWidth="1.2" opacity="0.5" />
      {[104, 124, 144].map((y) => <line key={y} x1="48" y1={y} x2="68" y2={y} strokeWidth="1.2" opacity="0.5" />)}
      {rows.map((y, i) => (
        <g key={y}>
          <line x1="94" y1={y} x2={190 - (i % 3) * 22} y2={y} strokeWidth="1.5" opacity="0.6" />
          {jel.includes(i) && (
            <circle cx="208" cy={y} r={i === 2 ? 6 : 4.5} strokeWidth="1.5"
              stroke={i === 2 ? A : "currentColor"} fill={i === 2 ? A : "none"} fillOpacity={i === 2 ? 0.9 : 0} />
          )}
        </g>
      ))}
      <path d="M214 168 C 250 168 250 120 284 120" stroke={A} strokeWidth="2.2" strokeDasharray="6 5" strokeLinecap="round" />
      <rect x="284" y="76" width="88" height="148" rx="8" fill={BG} strokeWidth="1.5" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <text x="296" y={112 + i * 28} fontSize="11" fill="currentColor" stroke="none" opacity="0.7">{i + 1}</text>
          <rect x="308" y={103 + i * 28} width={52 - i * 14} height="10" rx="3" strokeWidth="1.3"
            stroke={i === 0 ? A : "currentColor"} fill={i === 0 ? A : "none"} fillOpacity="0.18" />
        </g>
      ))}
      <line x1="298" y1="196" x2="358" y2="196" strokeWidth="1.4" opacity="0.5" />
      <line x1="294" y1="196" x2="362" y2="196" strokeWidth="1.6" />
    </>
  );
}

// Hajókormány (MT07 – AI-irányítás és kockázatkezelés): hat küllő = hat fázis, az egyik fogantyú és a tengely narancs
// (a vezetői döntés), körülötte a kormány pereme.
function Hajokormany() {
  const cx = 200, cy = 150;
  const ang = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3 - Math.PI / 2);
  const pt = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  return (
    <>
      <circle cx={cx} cy={cy} r="84" fill={BG} strokeWidth="2" />
      <circle cx={cx} cy={cy} r="70" strokeWidth="1.5" opacity="0.6" />
      {ang.map((a, i) => {
        const [x1, y1] = pt(a, 22);
        const [x2, y2] = pt(a, 84);
        const [x3, y3] = pt(a, 118);
        const on = i === 1;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="2" stroke={on ? A : "currentColor"} />
            <line x1={x2} y1={y2} x2={x3} y2={y3} strokeWidth="7" strokeLinecap="round"
              stroke={on ? A : "currentColor"} opacity={on ? 1 : 0.85} />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="22" fill={BG} strokeWidth="2" />
      <circle cx={cx} cy={cy} r="9" fill={A} stroke="none" />
      <path d="M318 248 a120 120 0 0 0 0 -196" strokeWidth="1.3" strokeDasharray="4 6" opacity="0.5" />
      <path d="M312 56 l7 -5 l2 9" strokeWidth="1.3" opacity="0.5" strokeLinejoin="round" />
    </>
  );
}

// Gondolatlánc (neuralese): balra olvasható szövegdobozok láncban, jobbra a lánc számsorokká (pontoszlopokká)
// válik. Felül a narancs szem (a monitor), szaggatott tekintete a szöveges részt látja, a számsoroknál megszakad.
function Gondolatlanc() {
  const tokens = [44, 104, 164];
  const vecs = [234, 282, 330];
  const dots = [0, 1, 2, 3, 4, 5];
  return (
    <>
      {tokens.map((x, i) => (
        <g key={`t${i}`}>
          <rect x={x} y="164" width="44" height="32" rx="5" strokeWidth="1.5" />
          <line x1={x + 9} y1="176" x2={x + 35} y2="176" strokeWidth="1.3" />
          <line x1={x + 9} y1="185" x2={x + 27 - i * 4} y2="185" strokeWidth="1.3" opacity="0.7" />
        </g>
      ))}
      {vecs.map((x, i) => (
        <g key={`v${i}`}>
          <rect x={x - 8} y="124" width="28" height="110" rx="6" strokeWidth="1.5" />
          {dots.map((d) => (
            <circle key={d} cx={x + 6} cy={138 + d * 16} r={2.6 + ((d * 7 + i * 3) % 4) * 0.7}
              fill="currentColor" stroke="none" opacity={0.35 + ((d * 5 + i * 2) % 6) * 0.11} />
          ))}
        </g>
      ))}
      {[[88, 104], [148, 164], [208, 226], [254, 274], [302, 322]].map(([x1, x2], i) => (
        <path key={`k${i}`} d={`M${x1 - 10} ${i < 3 ? 162 : 122} Q${(x1 + x2) / 2} ${i < 3 ? 138 : 102} ${x2 + 10} ${i < 2 ? 162 : 122}`}
          strokeWidth="1.3" opacity={i < 2 ? 0.8 : 0.55} strokeDasharray={i < 2 ? undefined : "3 4"} />
      ))}
      <g stroke={A}>
        <path d="M84 66 q36 -30 72 0 q-36 30 -72 0 z" strokeWidth="2" fill={A} fillOpacity="0.1" />
        <circle cx="120" cy="66" r="9" fill={A} stroke="none" />
        <path d="M110 84 L70 158 M120 86 L126 158 M130 84 L182 158" strokeWidth="1.2" strokeDasharray="3 5" />
        <path d="M152 78 L222 104" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.5" />
        <path d="M228 98 l10 10 m0 -10 l-10 10" strokeWidth="1.8" />
      </g>
      <line x1="40" y1="262" x2="360" y2="262" strokeWidth="1.5" />
    </>
  );
}

// Túlóra (túldolgoztatás): öt munkanap oszlopa a szaggatott 8 órás vonalig, a vonal fölötti részük
// csak szaggatott körvonal (a nyilvántartásban nem látszó túlóra), az egyik nap narancs. Mellette óralap.
function Tulora() {
  const days = [0, 1, 2, 3, 4];
  const extra = [36, 58, 44, 70, 28];
  const base = 214, eight = 134;
  return (
    <>
      <line x1="40" y1={eight} x2="300" y2={eight} strokeWidth="1.3" strokeDasharray="6 5" opacity="0.6" />
      {days.map((i) => {
        const x = 52 + i * 48;
        const on = i === 3;
        return (
          <g key={i}>
            <rect x={x} y={eight} width="30" height={base - eight} rx="3" strokeWidth="1.6"
              fill={on ? A : "none"} fillOpacity={on ? 0.12 : 0} stroke={on ? A : "currentColor"} />
            <rect x={x} y={eight - extra[i]} width="30" height={extra[i]} rx="3" strokeWidth="1.4"
              strokeDasharray="3 4" stroke={on ? A : "currentColor"} opacity={on ? 1 : 0.55} />
          </g>
        );
      })}
      <circle cx="330" cy="80" r="34" strokeWidth="1.8" />
      <path d="M330 56 v24 l16 12" strokeWidth="2" />
      <path d="M330 46 a34 34 0 0 1 32 22" strokeWidth="3" stroke={A} />
      <line x1="40" y1={base} x2="300" y2={base} strokeWidth="1.5" />
      <line x1="40" y1="262" x2="360" y2="262" strokeWidth="1.5" />
    </>
  );
}

// Tanúsítvány (MT09 – ISO/IEC 42001): irányítási rendszer tanúsítványa, a pecsétben a PDCA-kör négy íve,
// a negyedik (beavatkozás, fejlesztés) narancs
function Tanusitvany() {
  const cx = 276, cy = 186, r = 34;
  const arc = (i) => {
    const a0 = (i * Math.PI) / 2 - Math.PI / 2 + 0.22;
    const a1 = a0 + Math.PI / 2 - 0.44;
    const p = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    const e = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    const t = a1 + Math.PI / 2;
    const h1 = [e[0] - 7 * Math.cos(t) + 5 * Math.cos(a1), e[1] - 7 * Math.sin(t) + 5 * Math.sin(a1)];
    const h2 = [e[0] - 7 * Math.cos(t) - 5 * Math.cos(a1), e[1] - 7 * Math.sin(t) - 5 * Math.sin(a1)];
    return { d: `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`, h: `M${h1.join(" ")} L${e.join(" ")} L${h2.join(" ")}` };
  };
  return (
    <>
      <rect x="56" y="40" width="228" height="214" rx="10" fill="currentColor" fillOpacity="0.03" strokeWidth="1.6" />
      <rect x="68" y="52" width="204" height="190" rx="6" strokeWidth="1" opacity="0.45" />
      <line x1="104" y1="82" x2="236" y2="82" strokeWidth="3" strokeLinecap="round" />
      <line x1="122" y1="102" x2="218" y2="102" strokeWidth="1.5" opacity="0.6" />
      {[130, 148, 166].map((y, i) => (
        <line key={y} x1="88" y1={y} x2={i === 2 ? 180 : 214} y2={y} strokeWidth="1.4" opacity="0.5" />
      ))}
      <line x1="88" y1="220" x2="160" y2="220" strokeWidth="1.3" opacity="0.6" />
      <path d="M256 222 l-10 46 l18 -10 l12 16 l4 -48" fill={BG} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M296 222 l10 46 l-18 -10 l-12 16" fill={BG} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r="52" fill={BG} strokeWidth="2" />
      <circle cx={cx} cy={cy} r="46" strokeWidth="1" strokeDasharray="2 4" opacity="0.6" />
      {[0, 1, 2, 3].map((i) => {
        const { d, h } = arc(i);
        const on = i === 3;
        return (
          <g key={i} stroke={on ? A : "currentColor"}>
            <path d={d} strokeWidth={on ? 3 : 2} />
            <path d={h} strokeWidth={on ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="5" fill={A} stroke="none" />
    </>
  );
}

// MI a magyar cégeknél: hat cégépület sorban, ötben sötétek az ablakok, a hatodikban (minden hatodik cég)
// narancs fény ég, és jel fut ki belőle.
function Hatodik() {
  const houses = [
    { x: 30, h: 92 }, { x: 88, h: 138 }, { x: 146, h: 74 }, { x: 204, h: 120 }, { x: 262, h: 98 }, { x: 320, h: 150 },
  ];
  const base = 250;
  return (
    <>
      <line x1="16" y1={base} x2="384" y2={base} strokeWidth="1.6" />
      {houses.map(({ x, h }, i) => {
        const on = i === 5;
        const top = base - h;
        const rows = Math.floor((h - 34) / 22);
        return (
          <g key={x}>
            <rect x={x} y={top} width="46" height={h} rx="4" fill="currentColor" fillOpacity={on ? 0.08 : 0.03} strokeWidth={on ? 2 : 1.5} />
            {Array.from({ length: rows }, (_, r) => [0, 1].map((c) => (
              <rect key={`${r}-${c}`} x={x + 9 + c * 17} y={top + 12 + r * 22} width="11" height="12" rx="2"
                fill={on ? A : "currentColor"} fillOpacity={on ? 0.9 : 0.05} stroke={on ? A : "currentColor"}
                strokeWidth="1" strokeOpacity={on ? 1 : 0.55} />
            )))}
            <path d={`M${x + 17} ${base} v-13 h12 v13`} strokeWidth="1.3" opacity="0.7" />
          </g>
        );
      })}
      <line x1="343" y1="100" x2="343" y2="74" strokeWidth="1.6" />
      <circle cx="343" cy="70" r="6" fill={A} stroke="none" />
      <path d="M327 62 A18 18 0 0 1 359 62" stroke={A} strokeWidth="1.8" />
      <path d="M317 54 A30 30 0 0 1 369 54" stroke={A} strokeWidth="1.5" opacity="0.6" />
      <path d="M307 46 A42 42 0 0 1 379 46" stroke={A} strokeWidth="1.2" opacity="0.35" />
    </>
  );
}

// A gép mint barát (MI-társak és fiatalok): ülő fiatal és egy telefon beszélget, a gép buboréka narancs,
// mögöttük az emberi barát üres, szaggatott helye.
function Gepbarat() {
  return (
    <>
      <line x1="24" y1="256" x2="376" y2="256" strokeWidth="1.6" />
      <g strokeDasharray="4 5" opacity="0.55">
        <circle cx="200" cy="152" r="17" strokeWidth="1.4" />
        <path d="M170 256 v-46 a30 30 0 0 1 60 0 v46" strokeWidth="1.4" />
      </g>
      <circle cx="96" cy="140" r="20" fill="currentColor" fillOpacity="0.05" strokeWidth="1.8" />
      <path d="M60 256 v-50 a36 36 0 0 1 72 0 v50" fill="currentColor" fillOpacity="0.05" strokeWidth="1.8" />
      <rect x="268" y="120" width="76" height="136" rx="12" fill="currentColor" fillOpacity="0.04" strokeWidth="1.8" />
      <line x1="296" y1="132" x2="316" y2="132" strokeWidth="1.5" />
      <circle cx="292" cy="178" r="4.5" fill="currentColor" stroke="none" />
      <circle cx="320" cy="178" r="4.5" fill="currentColor" stroke="none" />
      <path d="M290 198 a18 14 0 0 0 32 0" strokeWidth="1.8" />
      <circle cx="306" cy="240" r="5" strokeWidth="1.3" opacity="0.6" />
      <path d="M72 52 h84 a10 10 0 0 1 10 10 v26 a10 10 0 0 1 -10 10 h-46 l-12 14 v-14 h-26 a10 10 0 0 1 -10 -10 v-26 a10 10 0 0 1 10 -10 z"
        strokeWidth="1.5" />
      <line x1="80" y1="68" x2="148" y2="68" strokeWidth="1.3" opacity="0.6" />
      <line x1="80" y1="82" x2="126" y2="82" strokeWidth="1.3" opacity="0.6" />
      <path d="M224 34 h108 a10 10 0 0 1 10 10 v36 a10 10 0 0 1 -10 10 h-18 v14 l-14 -14 h-76 a10 10 0 0 1 -10 -10 v-36 a10 10 0 0 1 10 -10 z"
        fill={A} fillOpacity="0.14" stroke={A} strokeWidth="1.8" />
      <path d="M278 78 c-20 -13 -19 -28 -9 -29 c5 0 8 4 9 7 c1 -3 4 -7 9 -7 c10 1 11 16 -9 29 z" fill={A} stroke="none" />
    </>
  );
}

const MOTIFS = {
  gepbarat: Gepbarat,
  hatodik: Hatodik,
  tanusitvany: Tanusitvany,
  tulora: Tulora,
  ujjlenyomat: Ujjlenyomat,
  gondolatlanc: Gondolatlanc,
  hajokormany: Hajokormany,
  rendszerjel: Rendszerjel,
  utelagazas: Utelagazas,
  celtabla: Celtabla,
  kuszob: Kuszob,
  pillerek: Pillerek,
  jovahagyas: Jovahagyas,
  erintettek: Erintettek,
  szelzsak: Szelzsak,
  radar: Radar,
  router: Router,
  bogar: Bogar,
  rugok: Rugok,
  tesztsor: Tesztsor,
  ketoldal: KetOldal,
  merleg: Merleg,
  lakat: Lakat,
  domino: Domino,
  eszkozadat: Eszkozadat,
  mero: Mero,
  marionett: Marionett,
  spiral: Spiral,
  stopper: Stopper,
  felho: Felho,
  idovonal: Idovonal,
  naptar: Naptar,
  osszefogas: Osszefogas,
  csillag: Csillag,
  terkep: Terkep,
  letra: Letra,
  retegek: Retegek,
  hurok: Hurok,
  pajzs: Pajzs,
  utiterv: Utiterv,
  cselekves: Cselekves,
  jartassag: Jartassag,
  dontesiterkep: Dontesiterkep,
  piramis: Piramis,
  tervrajz: Tervrajz,
  nagyito: Nagyito,
};

function CoverArt({ motif, category, className }) {
  const Art = MOTIFS[motif];
  if (!Art) return category ? <CategoryArt slug={category} className={className} /> : null;
  return (
    <svg className={className} viewBox="0 0 400 300" fill="none" stroke="currentColor"
      strokeLinecap="round" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <Art />
    </svg>
  );
}

export default CoverArt;
