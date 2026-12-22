import * as THREE from "three";

// A karácsonyi jelenet kódból rajzolt anyagmintái (fenyőág, hó, csomagolópapír, címke).

export function random(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise2(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}

function board(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}
function texture(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Egy fenyőág felülnézetből: fő hajtás, oldalhajtások, rajtuk több ezer tűlevél. Az ág töve alul van.
export function spray() {
  const S = 1024, [c, g] = board(S, S), rnd = random(2);
  // a tűk közti átlátszó képpontok is zöldek, különben távolról világos szegély keletkezik
  g.fillStyle = "rgba(20,46,30,0.004)";
  g.fillRect(0, 0, S, S);
  g.lineCap = "round";
  const twig = (x, y, a, len, wood) => {
    const n = Math.round(len / 2.6), pts = [];
    let px = x, py = y, pa = a;
    for (let i = 0; i <= n; i++) {
      pts.push([px, py, pa]);
      px += Math.cos(pa) * (len / n); py += Math.sin(pa) * (len / n);
      pa += (rnd() - 0.5) * 0.035;
    }
    g.strokeStyle = "#4a3322"; g.lineWidth = wood;
    g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.stroke();
    // alul sötét, fölötte világosabb tűk
    [0, 1, 2].forEach((layer) => pts.forEach(([u, v, d], i) => {
      const t = i / n;
      [-1, 1].forEach((s) => {
        const L = (34 + rnd() * 16) * (1 - 0.45 * t ** 3) * (layer === 2 ? 0.78 : 1);
        const b = d + s * (0.62 + rnd() * 0.42 - 0.3 * t - layer * 0.12);
        const l = [13, 20, 29][layer] + rnd() * 9 + t * 7;
        g.strokeStyle = `hsl(${138 + rnd() * 22 - t * 16}, ${34 + rnd() * 16}%, ${l}%)`;
        g.lineWidth = 2.5 + rnd() * 1.3;
        g.beginPath(); g.moveTo(u, v);
        g.quadraticCurveTo(u + Math.cos(b) * L * 0.55, v + Math.sin(b) * L * 0.55, u + Math.cos(b - s * 0.16) * L, v + Math.sin(b - s * 0.16) * L);
        g.stroke();
      });
    }));
    return pts;
  };
  const up = -Math.PI / 2, main = [];
  for (let i = 0; i < 6; i++) {
    const t = 0.05 + i * 0.145;
    [-1, 1].forEach((s) => main.push([t + (s > 0 ? 0.05 : 0), s]));
  }
  main.forEach(([t, s]) => twig(S / 2, S * (0.99 - t * 0.93), up + s * (0.86 - t * 0.2), S * (0.5 - t * 0.33) * (0.88 + rnd() * 0.16), 6));
  twig(S / 2, S * 0.995, up, S * 0.9, 9);
  return texture(c);
}

export function bark() {
  const [c, g] = board(128, 256), rnd = random(6);
  g.fillStyle = "#2c2018"; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `hsla(24, 26%, ${8 + rnd() * 20}%, .5)`;
    g.fillRect(rnd() * 128, rnd() * 256, 1 + rnd() * 3, 6 + rnd() * 26);
  }
  return texture(c);
}

// ismételhető domborzat a hó felszínéhez
export function snowNormal() {
  const N = 256, H = new Float32Array(N * N), [c, g] = board(N, N);
  const wrap = (x, y, f) => {
    // csempézhető zaj: a négy sarok felé áttűnik
    const u = x / N, v = y / N, n = (a, b) => noise2(a * f + f * 3, b * f + f * 5);
    return n(u, v) * (1 - u) * (1 - v) + n(u - 1, v) * u * (1 - v) + n(u, v - 1) * (1 - u) * v + n(u - 1, v - 1) * u * v;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    H[y * N + x] = wrap(x, y, 6) * 1.1 + wrap(x, y, 22) * 0.55 + wrap(x, y, 70) * 0.4 + hash(x, y) * 0.16;
  }
  const img = g.createImageData(N, N), at = (x, y) => H[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * 1.6, dy = (at(x, y + 1) - at(x, y - 1)) * 1.6, l = Math.hypot(dx, dy, 1), k = (y * N + x) * 4;
    img.data.set([(dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255, 255], k);
  }
  g.putImageData(img, 0, 0);
  const t = texture(c, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function softDot() {
  const [c, g] = board(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 1], [0.18, 0.72], [0.42, 0.22], [0.7, 0.05], [1, 0]].forEach(([p, a]) => r.addColorStop(p, `rgba(255,255,255,${a})`));
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return texture(c);
}

// a Vakzóna-logó (nyitott kör, benne a pont), ahogyan a Logo.jsx rajzolja
export function drawLogo(g, x, y, size, ring, dot) {
  const k = size / 32;
  g.save();
  g.translate(x, y); g.rotate(-Math.PI / 3);
  g.strokeStyle = ring; g.lineWidth = 3 * k;
  g.beginPath(); g.arc(0, 0, 13 * k, 0, 62 / 13); g.stroke();
  g.fillStyle = dot; g.beginPath(); g.arc(0, 0, 4.5 * k, 0, 7); g.fill();
  g.restore();
}

export function wrapping(kind) {
  const N = 512, [c, g] = board(N, N), rnd = random(kind.length * 7);
  const [base, ring, dot] = {
    vilagos: ["#f4efe6", "#1a1c21", "#ea580c"],
    sotet: ["#121419", "#d9d2c6", "#ea580c"],
    narancs: ["#d24a08", "#e9681f", "#f6b98a"],
    barna: ["#a87c50", "#a87c50", "#a87c50"],
  }[kind];
  g.fillStyle = base; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? "0,0,0" : "255,255,255"},${kind === "barna" ? 0.07 : 0.025})`;
    g.fillRect(rnd() * N, rnd() * N, 1 + rnd() * 9, 1);
  }
  if (kind !== "barna") {
    const step = N / 4;
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) drawLogo(g, (q + (r % 2 ? 0.75 : 0.25)) * step, (r + 0.5) * step, 40, ring, dot);
  }
  return texture(c);
}

export function giftTag() {
  const W = 1000, H = 560, [c, g] = board(W, H);
  g.fillStyle = "#fffdf9"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#ea580c"; g.lineWidth = 5; g.strokeRect(28, 28, W - 56, H - 56);
  g.textAlign = "center"; g.fillStyle = "#64748b";
  g.font = "500 50px Inter, system-ui, sans-serif"; g.fillText("Feladó", W / 2, 138);
  g.fillStyle = "#0f172a"; g.letterSpacing = "-5px";
  g.font = "700 122px Inter, system-ui, sans-serif"; g.fillText("Salamon Edit", W / 2, 282);
  g.letterSpacing = "-2px"; g.font = "600 66px Inter, system-ui, sans-serif";
  // „a ◉ Vakzóna szerkesztője”: a logó a név előtt
  const before = "a", after = "Vakzóna szerkesztője", gap = 16, mark = 68;
  const wa = g.measureText(before).width, wb = g.measureText(after).width;
  const x = (W - wa - wb - mark - gap * 2) / 2;
  g.textAlign = "left";
  g.fillText(before, x, 436);
  drawLogo(g, x + wa + gap + mark / 2, 413, mark, "#0f172a", "#ea580c");
  g.fillText(after, x + wa + mark + gap * 2, 436);
  return texture(c);
}
