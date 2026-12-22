import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { bark, giftTag, noise2, random, snowNormal, softDot, spray, wrapping } from "./texturak";

// A karácsonyi üdvözlet térbeli jelenete (three.js, külső modell és kép nélkül, minden itt készül).
// A fa sötét, amíg a hóban világító narancs fénypont (a Vakzóna-logó közepe) fel nem repül a csúcsra,
// ott a nyitott kör várja, együtt adják ki a logót. Utána kigyulladnak a fények, és kinyitható az ajándék.

const ORANGE = 0xea580c;
const TREE_H = 5;
const TREE_R = 1.72;
const TOP = new THREE.Vector3(0, TREE_H + 0.42, 0);
const ORB_START = new THREE.Vector3(-0.62, 0.2, 2.75);
const GIFT = new THREE.Vector3(1.02, 0, 2.05);

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const radiusAt = (y) => TREE_R * Math.max(0, 1 - y / TREE_H) ** 0.86;

// a hótakaró magassága: a fa körül lapos, távolabb dombos
function groundAt(x, z) {
  const d = Math.hypot(x, z);
  const far = smooth(5, 26, d);
  return noise2(x * 0.09 + 4, z * 0.09) * 1.9 * far
    + (noise2(x * 0.55, z * 0.55 + 9) - 0.5) * 0.16 * smooth(1.5, 4, d)
    + 0.16 * Math.exp(-d * d * 0.55) - far * 0.55;
}

/* ---------- Fenyő ---------- */

// Három, tengelye körül elforgatott, enyhén lehajló lap: így egy ágnak minden irányból van tömege.
function sprayGeometry(segments) {
  const pos = [], uv = [], idx = [];
  [0, 1.05, -1.05].forEach((roll) => {
    const base = pos.length / 3;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      for (const s of [-0.5, 0.5]) {
        const w = s * 0.72;
        pos.push(w * Math.cos(roll), w * Math.sin(roll) - 0.16 * t * t - Math.abs(w) * 0.12, t);
        uv.push(s + 0.5, t);
      }
      if (i < segments) {
        const k = base + i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function placeSprays(density) {
  const rnd = random(11);
  const list = [];
  const put = (p, dir, size) => list.push({ p, dir, size, roll: (rnd() - 0.5) * 0.9 });
  let y = 0.34;
  while (y < TREE_H - 0.12) {
    const R = radiusAt(y);
    const n = Math.max(5, Math.round((6 + R * 9) * density));
    const spin = rnd() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = spin + (i / n) * 6.283 + (rnd() - 0.5) * 0.35;
      const len = R * (0.82 + rnd() * 0.3);
      const by = y + (rnd() - 0.5) * 0.12;
      // az alsó ágak lehajlanak, a felsők fölfelé állnak
      const pitch = -0.3 + 0.85 * (y / TREE_H) + (rnd() - 0.5) * 0.16;
      const out = new THREE.Vector3(Math.cos(a), pitch, Math.sin(a)).normalize();
      const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
      const steps = Math.max(1, Math.round(len / 0.27));
      for (let k = 0; k < steps; k++) {
        const t = (k + 0.5) / steps;
        if (t < 0.22 && steps > 3) continue;
        const p = out.clone().multiplyScalar(len * t * 0.86);
        p.y += by - 0.1 * t * t * len;
        const size = (0.42 - 0.1 * t) * (0.75 + 0.35 * Math.min(1, R));
        [-1, 1].forEach((s) => {
          const d = out.clone().addScaledVector(side, s * (0.65 + rnd() * 0.45));
          d.y += (rnd() - 0.5) * 0.3;
          put(p, d.normalize(), size * (0.9 + rnd() * 0.25));
        });
      }
      const tip = out.clone().multiplyScalar(len * 0.8);
      tip.y += by - 0.08 * len;
      put(tip, out.clone().setY(out.y + 0.06).normalize(), 0.36 * (0.7 + 0.4 * Math.min(1, R)));
    }
    y += 0.12 + 0.05 * (1 - y / TREE_H);
  }
  // a csúcshajtás
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    put(new THREE.Vector3(0, TREE_H - 0.3 + i * 0.03, 0),
      new THREE.Vector3(Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45).normalize(), 0.3);
  }
  return list;
}

function buildFir(maps, sprays, bulbs, uniforms, snowAmount) {
  const geo = sprayGeometry(4);
  const n = sprays.length;
  const normal = new Float32Array(n * 3), glowA = new Float32Array(n * 3), glowB = new Float32Array(n * 3);
  const extra = new Float32Array(n * 3); // takarás, magasság, hó
  const mat = new THREE.MeshStandardMaterial({
    map: maps, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82, metalness: 0,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), roll = new THREE.Quaternion();
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), basis = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0), Zaxis = new THREE.Vector3(0, 0, 1), end = new THREE.Vector3();
  const rnd = random(5);
  const glowAt = (p, arr, i) => {
    let r = 0, g = 0, b = 0;
    for (const l of bulbs) {
      const d2 = p.distanceToSquared(l.p);
      if (d2 > 0.3) continue;
      const w = Math.min(1.5, 0.012 / (d2 + 0.006)) * (1 - d2 / 0.3);
      r += l.c.r * w; g += l.c.g * w; b += l.c.b * w;
    }
    arr.set([r, g, b], i * 3);
  };
  sprays.forEach((s, i) => {
    X.crossVectors(up, s.dir).normalize();
    Y.crossVectors(s.dir, X);
    basis.makeBasis(X, Y, s.dir);
    q.setFromRotationMatrix(basis).multiply(roll.setFromAxisAngle(Zaxis, s.roll));
    m.compose(s.p, q, new THREE.Vector3(s.size, s.size, s.size));
    mesh.setMatrixAt(i, m);
    end.copy(s.p).addScaledVector(s.dir, s.size * 0.8);
    const rr = Math.hypot(end.x, end.z), R = radiusAt(Math.max(0, end.y)) + 0.05;
    const nv = new THREE.Vector3(end.x / (rr + 0.01), 0.55, end.z / (rr + 0.01)).addScaledVector(s.dir, 0.35).normalize();
    normal.set([nv.x, nv.y, nv.z], i * 3);
    extra.set([0.12 + 0.88 * smooth(0.45, 1.02, rr / R), end.y / TREE_H, (0.45 + rnd() * 0.75) * snowAmount], i * 3);
    if (bulbs.length) { glowAt(s.p, glowA, i); glowAt(end, glowB, i); }
  });
  geo.setAttribute("aN", new THREE.InstancedBufferAttribute(normal, 3));
  geo.setAttribute("aA", new THREE.InstancedBufferAttribute(glowA, 3));
  geo.setAttribute("aB", new THREE.InstancedBufferAttribute(glowB, 3));
  geo.setAttribute("aE", new THREE.InstancedBufferAttribute(extra, 3));

  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uLit = uniforms.uLit;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>
        attribute vec3 aN, aA, aB, aE; varying vec3 vGlow, vE; varying vec3 vW; varying float vUp;`)
      .replace("#include <defaultnormal_vertex>", `
        vec3 cardN = normalize(mat3(instanceMatrix) * objectNormal);
        if (dot(cardN, aN) < 0.) cardN = -cardN;
        vec3 wN = normalize(aN + cardN * .55);
        vUp = wN.y;
        vec3 transformedNormal = normalMatrix * wN;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vGlow = mix(aA, aB, position.z); vE = aE; vE.x *= mix(.6, 1., position.z);
        vW = (instanceMatrix * vec4(position, 1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uLit; varying vec3 vGlow, vE; varying vec3 vW; varying float vUp;
        float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
          return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace("#include <map_fragment>", `#include <map_fragment>
        float sn = n3(vW * 5.) * .6 + n3(vW * 19.) * .4;
        float snow = smoothstep(.62, .82, sn * .75 + vUp * .3 + (vE.z - .6) * .32) * smoothstep(.1, .5, vE.x);
        diffuseColor.rgb = mix(diffuseColor.rgb * vE.x, vec3(.86,.91,1.), snow * .92);`)
      .replace("#include <normal_fragment_begin>", `float faceDirection = 1.;
        vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`)
      .replace("#include <emissivemap_fragment>", `
        float on = smoothstep(0., .08, uLit * 1.15 - vE.y);
        totalEmissiveRadiance += diffuseColor.rgb * vGlow * on * 2.0;`);
  };
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

function placeBulbs(count) {
  const rnd = random(3), warm = new THREE.Color(1, 0.62, 0.27), orange = new THREE.Color(1, 0.24, 0.03);
  return Array.from({ length: count }, (_, i) => {
    // egyenletes sűrűség a kúp palástján, csigavonalban
    const y = 0.42 + (TREE_H - 0.72) * (1 - Math.sqrt(1 - (i + 0.5) / count));
    const a = Math.sqrt(1 - y / TREE_H) * 62 + (rnd() - 0.5) * 0.12;
    const r = radiusAt(y) * (0.93 + rnd() * 0.13) + 0.03;
    return { p: new THREE.Vector3(Math.cos(a) * r, y + (rnd() - 0.5) * 0.09, Math.sin(a) * r), c: i % 7 === 3 ? orange : warm, h: y / TREE_H };
  });
}

/* ---------- Környezet, amely a gömbökön tükröződik ---------- */
function environment(renderer) {
  const s = new THREE.Scene(), rnd = random(21), junk = [];
  const add = (geo, color, k, x, y, z) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide });
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.lookAt(0, 0, 0);
    s.add(o); junk.push(geo, mat);
  };
  s.background = new THREE.Color(0x070b16);
  add(new THREE.CircleGeometry(14, 32), 0x6d7fa8, 0.5, 0, -5, 0.01);
  add(new THREE.SphereGeometry(0.8, 12, 12), 0xcfe0ff, 26, -5, 6, 5);
  add(new THREE.PlaneGeometry(3, 1.6), 0xffb070, 5, 5, 3, 6);
  add(new THREE.PlaneGeometry(1.4, 3.5), 0xff7a2a, 2.5, -7, 1, 2);
  for (let i = 0; i < 70; i++) {
    const a = rnd() * 6.28, y = -2 + rnd() * 7, r = 6 + rnd() * 2;
    add(new THREE.SphereGeometry(0.07 + rnd() * 0.07, 6, 6), i % 6 ? 0xffb765 : ORANGE, 24, Math.cos(a) * r, y, Math.sin(a) * r);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.012);
  pm.dispose();
  junk.forEach((j) => j.dispose());
  return rt;
}

/* ---------- Ajándékok ---------- */

// szalaghurok: egy zárt görbe mentén futó, széles csík
function ribbonLoop(size, width, tail) {
  const pos = [], uv = [], idx = [], N = 28;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    let x, y, w = width;
    if (tail) {
      x = size * t; y = 0.018 + Math.sin(t * 5) * 0.02 * (1 - t) - t * 0.008;
    } else {
      const a = (t - 0.5) * 2 * Math.PI * 0.86;
      x = size * (0.5 + 0.5 * Math.cos(a)) ** 0.8; y = 0.02 + size * 0.36 * (1 + Math.sin(a) * 0.95) * (0.25 + 0.75 * (x / size));
      w = width * (0.45 + 0.55 * Math.min(1, x / (size * 0.6)));
    }
    pos.push(x, y, -w / 2, x, y, w / 2);
    uv.push(t, 0, t, 1);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function gift({ w, h, d, paper, top, ribbon, env, tag }) {
  const g = new THREE.Group(), lid = new THREE.Group();
  const side = new THREE.MeshPhysicalMaterial({ map: paper, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, envMap: env, envMapIntensity: 0.7 });
  // a tető egyszínű: az alacsony oldalán összenyomódna a minta
  const plain = side.clone();
  plain.map = null;
  plain.color.set(top);
  const satin = new THREE.MeshPhysicalMaterial({ color: ribbon, roughness: 0.34, sheen: 0.6, sheenColor: new THREE.Color(ribbon).lerp(new THREE.Color(0xffffff), 0.5), envMap: env, envMapIntensity: 1, side: THREE.DoubleSide });
  const box = (a, b, c, mat, x, y, z, parent = g, r = 0.012) => {
    const o = new THREE.Mesh(new RoundedBoxGeometry(a, b, c, 3, r), mat);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const T = 0.024, bh = h - 0.02;
  // üreges doboz, hogy kinyitva be lehessen látni
  box(w, bh, T, side, 0, bh / 2, d / 2 - T / 2);
  box(w, bh, T, side, 0, bh / 2, -d / 2 + T / 2);
  box(T, bh, d, side, w / 2 - T / 2, bh / 2, 0);
  box(T, bh, d, side, -w / 2 + T / 2, bh / 2, 0);
  const rw = w * 0.13, e = 0.007;
  [1, -1].forEach((s) => {
    box(rw, bh, e, satin, 0, bh / 2, s * (d / 2 + e / 3), g, 0.003);
    box(e, bh, rw, satin, s * (w / 2 + e / 3), bh / 2, 0, g, 0.003);
  });
  const lh = Math.min(0.13, h * 0.24), lw = w + 0.035, ld = d + 0.035;
  box(lw, lh, ld, plain, 0, lh / 2, 0, lid);
  box(rw, lh + e, ld + e, satin, 0, lh / 2 + e / 3, 0, lid, 0.004);
  box(lw + e, lh + e, rw, satin, 0, lh / 2 + e / 3, 0, lid, 0.004);
  const bow = new THREE.Group();
  const put = (geo, a, tilt) => {
    const o = new THREE.Mesh(geo, satin), p = new THREE.Group();
    o.rotation.z = tilt; p.rotation.y = a; p.add(o); o.castShadow = true;
    bow.add(p);
  };
  const S = Math.min(w, d) * 0.44;
  for (let i = 0; i < 6; i++) put(ribbonLoop(S, rw * 0.95), (i / 6) * 6.283 + 0.3, 0.12);
  for (let i = 0; i < 4; i++) put(ribbonLoop(S * 0.68, rw * 0.85), (i / 4) * 6.283 + 0.75, 0.62);
  put(ribbonLoop(S * 1.15, rw * 0.9, true), 0.95, 0);
  put(ribbonLoop(S * 1.15, rw * 0.9, true), 2.3, 0);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(rw * 0.42, 16, 12), satin);
  knot.position.y = 0.035;
  bow.add(knot);
  bow.position.y = lh + e;
  lid.add(bow);
  lid.position.y = h - lh * 0.75;
  g.add(lid);
  if (tag) {
    const card = new THREE.Mesh(new RoundedBoxGeometry(w * 0.74, w * 0.74 * 0.56, 0.008, 2, 0.003), [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshStandardMaterial({ map: i === 4 ? tag : null, color: 0xffffff, roughness: 0.7 })));
    card.position.set(0, h * 0.4, d / 2 + 0.02);
    card.rotation.z = -0.03;
    card.castShadow = true;
    g.add(card);
  }
  g.userData.lid = lid;
  return g;
}

/* ---------- A jelenet ---------- */
export default function createScene(canvas, { calm = false, onFrame } = {}) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.75);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  const FOG = new THREE.Color(0x0b1222);
  scene.fog = new THREE.FogExp2(FOG, 0.03);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 140);
  const uniforms = { uLit: { value: 0 }, uTime: { value: 0 } };
  const envRT = environment(renderer);
  const env = envRT.texture;

  // égbolt: majdnem fekete, a látóhatáron halvány narancs derengés
  const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms,
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `varying vec3 d; uniform float uTime;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.; a*=.5; } return s; }
      void main(){
        vec3 v = normalize(d); float y = max(v.y, 0.);
        vec3 c = mix(vec3(.013,.024,.055), vec3(.002,.004,.011), smoothstep(0.,.55,y));
        c += vec3(.085,.026,.007) * exp(-y*10.) * (.55 + .45*exp(-pow(v.x*1.5,2.)));
        float cl = fbm(vec2(v.x, v.z)/(y+.22)*1.3 + uTime*.004);
        c += vec3(.03,.037,.058) * smoothstep(.42,.85,cl) * smoothstep(.02,.35,y);
        vec2 g = vec2(atan(v.x,-v.z)*70., asin(v.y)*70.), id=floor(g); float r=h(id);
        float st = step(.955,r) * smoothstep(.12,0.,length(fract(g)-.5-(vec2(h(id+3.),h(id+9.))-.5)*.6));
        c += st * (.25+1.1*h(id+5.)) * (.75+.25*sin(uTime*(1.+r*3.)+r*90.)) * smoothstep(.06,.3,y) * (1.-smoothstep(.45,.75,cl)) * vec3(.85,.92,1.);
        gl_FragColor = vec4(c,1.);
      }`,
  }));
  scene.add(sky);

  // fények
  const moon = new THREE.DirectionalLight(0xa9c4ff, 1.15);
  moon.position.set(-7, 10, 6);
  const warm = new THREE.SpotLight(0xffb27a, 0, 18, 0.5, 0.9, 1.6);
  warm.position.set(3.6, 5.2, 7.5);
  warm.target.position.set(0.2, 0.6, 1);
  [moon, warm].forEach((l) => {
    l.castShadow = true;
    l.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 5;
  });
  Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 7, bottom: -4, near: 1, far: 30 });
  scene.add(moon, warm, warm.target, new THREE.HemisphereLight(0x4a64a0, 0x1a2036, 0.55));
  const pools = [[0, 0.75, 2.15], [-1.95, 0.7, 0.7], [1.95, 0.7, 0.7]].map(([x, y, z]) => {
    const l = new THREE.PointLight(0xff9a4a, 0, 7, 1.7);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  });

  // hó
  const ground = (size, seg, y0) => {
    const g = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundAt(p.getX(i), p.getZ(i)) + y0);
    g.computeVertexNormals();
    return g;
  };
  const nrm = snowNormal();
  nrm.repeat.set(34, 34);
  nrm.anisotropy = aniso;
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xdfe8f8, roughness: 0.86, normalMap: nrm, normalScale: new THREE.Vector2(0.75, 0.75) });
  snowMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vWp; float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }`)
      .replace("#include <opaque_fragment>", `
        // hókristályok csillanása, a nézőponttal együtt változik
        vec2 cell = floor(vWp.xz * 95.); float hh = hs(cell);
        vec3 V = normalize(cameraPosition - vWp);
        float gl = step(.985, hh) * pow(.5 + .5 * sin(hh * 9000. + dot(V, vec3(41., 67., 53.)) * 3.), 14.);
        gl *= smoothstep(.5, .1, length(fract(vWp.xz * 95.) - .5)) * smoothstep(13., 4., length(cameraPosition - vWp));
        outgoingLight += gl * outgoingLight * 14.;
        #include <opaque_fragment>`);
  };
  const snow = new THREE.Mesh(ground(90, small ? 180 : 280, 0), snowMat);
  snow.receiveShadow = true;
  scene.add(snow);

  // a fenyő
  const bulbs = placeBulbs(small ? 260 : 380);
  const twig = spray();
  twig.anisotropy = aniso;
  const sprays = placeSprays(small ? 0.8 : 1);
  const fir = buildFir(twig, sprays, bulbs, uniforms, 0.8);
  fir.castShadow = true;
  fir.receiveShadow = true;
  scene.add(fir);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.15, TREE_H, 14), new THREE.MeshStandardMaterial({ map: bark(), roughness: 1 }));
  trunk.position.y = TREE_H / 2 - 0.05;
  trunk.castShadow = true;
  scene.add(trunk);

  // háttérerdő: ugyanilyen havas fa képe, egyszer lefényképezve
  const shotRT = new THREE.WebGLRenderTarget(small ? 512 : 1024, small ? 1024 : 2048, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 4 });
  {
    const s = new THREE.Scene();
    const wild = buildFir(twig, placeSprays(0.7), [], uniforms, 1.12);
    const l = new THREE.DirectionalLight(0xa9c4ff, 1.5);
    l.position.set(-6, 7, 5);
    const back = new THREE.DirectionalLight(0xff9a5a, 0.35);
    back.position.set(5, 1, 4);
    s.add(wild, trunk.clone(), l, back, new THREE.HemisphereLight(0x4a64a0, 0x101626, 0.5));
    const c = new THREE.OrthographicCamera(-1.35, 1.35, 5.35, -0.05, 0.1, 20);
    wild.scale.set(0.68, 1, 0.68);
    c.position.set(0, 0, 8);
    renderer.setRenderTarget(shotRT);
    renderer.setClearColor(0x0a1020, 0);
    renderer.clear();
    renderer.render(s, c);
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 1);
    wild.geometry.dispose(); wild.material.dispose();
  }
  {
    const rnd = random(77), spots = [];
    let guard = 0;
    while (spots.length < 120 && guard++ < 4000) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 2.7, r = 11 + rnd() ** 0.8 * 34;
      const x = Math.cos(a) * r, z = Math.sin(a) * r + 3;
      if (Math.abs(x) < 3.4 && z > -17) continue;
      if (z > -1 && Math.abs(x) < 9) continue;
      if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 1.7)) continue;
      spots.push({ x, z });
    }
    const g = new THREE.PlaneGeometry(2.7, 5.4).translate(0, 2.65, 0);
    const pineMat = new THREE.MeshBasicMaterial({ map: shotRT.texture, alphaTest: 0.35, side: THREE.DoubleSide });
    const forest = new THREE.InstancedMesh(g, pineMat, spots.length), o = new THREE.Object3D(), c = new THREE.Color();
    spots.sort((a, b) => b.z - a.z).forEach((s, i) => {
      const k = 1.05 + rnd() * 1.15;
      o.position.set(s.x, groundAt(s.x, s.z) - 0.12, s.z);
      o.scale.set(k * (rnd() < 0.5 ? -1 : 1) * (0.85 + rnd() * 0.3), k, k);
      o.rotation.y = Math.atan2(-s.x, 9 - s.z);
      o.updateMatrix();
      forest.setMatrixAt(i, o.matrix);
      forest.setColorAt(i, c.setScalar(0.65 + rnd() * 0.45));
    });
    forest.frustumCulled = false;
    scene.add(forest);
  }

  // égők
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  bulbMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aB; uniform float uLit, uTime; varying float vOn;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vOn = smoothstep(0., .05, uLit * 1.15 - aB.x) * (.78 + .22 * sin(uTime * (.6 + aB.y * 1.8) + aB.y * 60.));`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vOn;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(vec3(.05,.045,.04), diffuseColor.rgb * 6.5, vOn);");
  };
  const bulbGeo = new THREE.SphereGeometry(0.0135, 8, 6).scale(1, 1.45, 1);
  const bulbMesh = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbs.length);
  {
    const a = new Float32Array(bulbs.length * 2), m = new THREE.Matrix4(), rnd = random(8);
    bulbs.forEach((b, i) => {
      bulbMesh.setMatrixAt(i, m.makeTranslation(b.p.x, b.p.y, b.p.z));
      bulbMesh.setColorAt(i, b.c);
      a.set([b.h, rnd()], i * 2);
    });
    bulbGeo.setAttribute("aB", new THREE.InstancedBufferAttribute(a, 2));
  }
  bulbMesh.frustumCulled = false;
  scene.add(bulbMesh);

  // gömbök
  const shiny = [];
  {
    const rnd = random(19), sets = { glass: [], satin: [] };
    const palette = [[0xe2500a, "glass"], [0xf3efe8, "satin"], [0x15171c, "glass"], [0xd9a066, "glass"], [0xe2500a, "satin"], [0xc9ced8, "glass"]];
    let tries = 0, placed = [];
    while (placed.length < 74 && tries++ < 3000) {
      const y = 0.5 + (TREE_H - 1.0) * (1 - Math.sqrt(1 - rnd() * 0.97)), a = rnd() * 6.283;
      const s = 0.062 + rnd() * 0.05 * (1 - y / TREE_H) + 0.02 * (1 - y / TREE_H);
      const r = radiusAt(y) * 1.0 + 0.05;
      const p = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (placed.some((q) => q.p.distanceTo(p) < 0.34)) continue;
      const [color, kind] = palette[placed.length % palette.length];
      const o = { p, s, color };
      placed.push(o); sets[kind].push(o);
    }
    const mats = {
      glass: new THREE.MeshPhysicalMaterial({ metalness: 0.85, roughness: 0.09, clearcoat: 1, clearcoatRoughness: 0.03, envMap: env, envMapIntensity: 1 }),
      satin: new THREE.MeshPhysicalMaterial({ metalness: 0.45, roughness: 0.38, clearcoat: 0.3, clearcoatRoughness: 0.3, envMap: env, envMapIntensity: 1 }),
    };
    shiny.push(mats.glass, mats.satin);
    const m = new THREE.Matrix4(), c = new THREE.Color(), Q = new THREE.Quaternion();
    Object.entries(sets).forEach(([k, list]) => {
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 40, 28), mats[k], list.length);
      list.forEach((o, i) => {
        mesh.setMatrixAt(i, m.compose(o.p, Q, new THREE.Vector3(o.s, o.s, o.s)));
        mesh.setColorAt(i, c.set(o.color));
      });
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
    });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd8b070, metalness: 1, roughness: 0.28, envMap: env });
    shiny.push(gold);
    const cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.27, 0.24, 16).translate(0, 1.06, 0), gold, placed.length);
    const loop = new THREE.InstancedMesh(new THREE.TorusGeometry(0.15, 0.03, 6, 18).translate(0, 1.3, 0), gold, placed.length);
    placed.forEach((o, i) => {
      m.compose(o.p, Q, new THREE.Vector3(o.s, o.s, o.s));
      cap.setMatrixAt(i, m); loop.setMatrixAt(i, m);
    });
    cap.frustumCulled = loop.frustumCulled = false;
    scene.add(cap, loop);
  }

  // csúcsdísz: a logó nyitott köre
  const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xf5f1ea, metalness: 0.7, roughness: 0.18, clearcoat: 1, envMap: env, emissive: 0xffd9b8, emissiveIntensity: 0 });
  shiny.push(ringMat);
  const topper = new THREE.Group();
  {
    const R = 0.27, arc = (62 / 82) * Math.PI * 2, t = 0.031;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, t, 20, 90, arc), ringMat);
    // az SVG-ben az óramutató járása szerint, −60°-tól indul: itt tükrözve
    ring.rotation.z = Math.PI / 3 - arc;
    const caps = [0, arc].map((a) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(t, 16, 12), ringMat);
      s.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
      return s;
    });
    ring.add(...caps);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.34, 10), ringMat);
    stem.position.y = -R - 0.16;
    topper.add(ring, stem);
    topper.position.copy(TOP);
    scene.add(topper);
  }

  // a fénypont
  const orb = new THREE.Group();
  const orbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.16, 0.008).multiplyScalar(2.6) });
  orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.088, 32, 24), orbMat));
  const dot = softDot();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(1, 0.2, 0.02), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, fog: false }));
  halo.scale.setScalar(1.5);
  const orbLight = new THREE.PointLight(0xff7a2a, 5, 7, 1.8);
  orbLight.position.set(0, 0.12, 0.05);
  orb.add(halo, orbLight);
  orb.position.copy(ORB_START);
  scene.add(orb);

  // ajándékok
  const main = gift({ w: 0.78, h: 0.62, d: 0.7, paper: wrapping("vilagos"), top: 0xf4efe6, ribbon: ORANGE, env, tag: giftTag() });
  const gifts = [main,
    gift({ w: 0.62, h: 0.46, d: 0.56, paper: wrapping("sotet"), top: 0x121419, ribbon: 0xe8e2d8, env }),
    gift({ w: 0.44, h: 0.72, d: 0.42, paper: wrapping("narancs"), top: 0xd24a08, ribbon: 0x16181d, env }),
    gift({ w: 0.5, h: 0.24, d: 0.38, paper: wrapping("barna"), top: 0xa87c50, ribbon: ORANGE, env })];
  [[GIFT.x, GIFT.z, -0.3], [-1.42, 1.72, 0.45], [0.26, 1.7, 0.25], [-0.98, 2.3, -0.35]].forEach(([x, z, r], i) => {
    gifts[i].position.set(x, groundAt(x, z) - 0.015, z);
    gifts[i].rotation.y = r;
    scene.add(gifts[i]);
  });
  const lid = main.userData.lid, lidBase = lid.position.clone();
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  inner.position.y = 0.3;
  const innerLight = new THREE.PointLight(0xffa050, 0, 5, 1.6);
  innerLight.position.y = 0.75;
  main.add(inner, innerLight);

  // részecskék: hóesés és a fénypont / ajándék szikrái
  const particles = (n, build, frag, blending) => {
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 4), rnd = random(n);
    for (let i = 0; i < n; i++) build(rnd, a, b, i);
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    g.setAttribute("aR", new THREE.BufferAttribute(b, 4));
    const u = { ...uniforms, uMap: { value: dot }, uPx: { value: 1 }, uBurst: { value: 0 } };
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending, vertexShader: frag, fragmentShader: "uniform sampler2D uMap; varying vec4 vC; void main(){ gl_FragColor = vec4(vC.rgb, vC.a * texture2D(uMap, gl_PointCoord).a); }" }));
    p.frustumCulled = false;
    scene.add(p);
    return u;
  };
  const snowU = particles(small ? 900 : 1900, (r, a, b, i) => {
    a.set([(r() - 0.5) * 22, r() * 10, 8.5 - r() * 20], i * 3);
    b.set([r(), r(), r(), r()], i * 4);
  }, `attribute vec4 aR; uniform float uTime, uPx; varying vec4 vC;
    void main(){ vec3 p = position; float sp = .32 + aR.x * .42;
      p.y = mod(p.y - uTime * sp, 10.) - .1;
      p.x += sin(uTime * (.3 + aR.y * .5) + aR.z * 20.) * .35 + uTime * .02; p.z += cos(uTime * .35 + aR.w * 20.) * .25;
      p.x = mod(p.x + 11., 22.) - 11.;
      vec4 mv = modelViewMatrix * vec4(p, 1.); float d = -mv.z;
      gl_PointSize = min(uPx * (.018 + aR.y * .026) * 3.2 / d, uPx * .05);
      vC = vec4(vec3(.82, .89, 1.) * .9, smoothstep(.5, 2.6, d) * mix(.8, .25, smoothstep(4., 18., d)) * (.45 + .55 * aR.w));
      gl_Position = projectionMatrix * mv; }`, THREE.NormalBlending);
  const giftTop = main.position.clone().setY(main.position.y + 0.5);
  const sparkU = particles(420, (r, a, b, i) => {
    a.set([giftTop.x, giftTop.y, giftTop.z], i * 3);
    b.set([r(), r(), r(), r()], i * 4);
  }, `attribute vec4 aR; uniform float uBurst, uTime, uPx; varying vec4 vC;
    void main(){ float t = clamp(uBurst * 1.5 - aR.x * .5, 0., 1.); float e = 1. - pow(1. - t, 2.6);
      float a = aR.y * 6.283, r = sqrt(aR.z) * 1.5 * e;
      vec3 p = position + vec3(cos(a) * r, (1.1 + aR.w * 2.6) * e - t * t * 1.1, sin(a) * r);
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      gl_PointSize = uPx * (.02 + aR.w * .035) * 2.6 / -mv.z;
      float k = step(.001, t) * (1. - smoothstep(.55, 1., t)) * (.6 + .4 * sin(uTime * 14. + aR.x * 90.));
      vC = vec4(mix(vec3(6., 1.6, .25), vec3(5., 3.4, 1.8), step(.5, aR.w)) , k);
      gl_Position = projectionMatrix * mv; }`, THREE.AdditiveBlending);

  // utómunka: élsimítás, fényudvar, tónusleképezés
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.62, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- Kamera ---------- */
  // v: látószögbe férő magasság-távolság, h: szükséges félszélesség a célpontnál, x: a kép eltolása (széles képernyőn)
  const SHOTS = {
    kezdes: { pos: [-0.35, 0.95, 7.4], look: [-0.1, 1.22, 1], half: 1.55 },
    fa: { pos: [0.5, 1.75, 13.2], look: [0, 2.75, 0], half: 2.25 },
    ajandek: { pos: [1.75, 1.35, 5.9], look: [0.72, 0.72, 1.6], half: 1.05 },
    uzenet: { pos: [-0.7, 1.55, 14.2], look: [0, 2.7, 0], half: 2.2, shift: 0.2 },
  };
  let width = 1, height = 1;
  const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3(), shift: 0, drop: 0 };
  const resolve = (name) => {
    const s = SHOTS[name], look = new THREE.Vector3(...s.look), pos = new THREE.Vector3(...s.pos);
    const dist = pos.distanceTo(look), tan = Math.tan((camera.fov * Math.PI) / 360), aspect = width / height;
    let k = Math.max(1, s.half / (tan * aspect) / dist);
    const wide = aspect > 1.05;
    // álló képernyőn az üzenet fölül van, a fa alatta
    if (name === "uzenet" && !wide) k = Math.max(k, 1.68);
    pos.sub(look).multiplyScalar(k).add(look);
    pos.y = Math.max(pos.y, 0.75);
    return { pos, look, shift: wide ? s.shift || 0 : 0, drop: name === "uzenet" && !wide ? 0.18 : 0 };
  };
  let shot = "kezdes";
  const applyShot = (s) => { cam.pos.copy(s.pos); cam.look.copy(s.look); cam.shift = s.shift; cam.drop = s.drop; };

  const tweens = new Set();
  let alive = true;
  const tween = (seconds, fn, e = ease) => new Promise((done) => {
    if (calm) { fn(1); done(); return; }
    tweens.add({ t: 0, seconds, fn: (x) => fn(e(x)), done });
  });
  const goTo = (name, seconds) => {
    shot = name;
    const from = { pos: cam.pos.clone(), look: cam.look.clone(), shift: cam.shift, drop: cam.drop };
    return tween(seconds, (t) => {
      const to = resolve(name);
      cam.pos.lerpVectors(from.pos, to.pos, t);
      cam.look.lerpVectors(from.look, to.look, t);
      cam.shift = from.shift + (to.shift - from.shift) * t;
      cam.drop = from.drop + (to.drop - from.drop) * t;
    });
  };

  let lit = 0, open = 0;
  const setLit = (v) => {
    lit = v;
    uniforms.uLit.value = v;
    pools.forEach((p) => { p.intensity = 2.3 * v; });
    warm.intensity = 40 * v;
    shiny.forEach((m) => { m.envMapIntensity = 0.28 + 0.95 * v; });
    ringMat.emissiveIntensity = 0.16 * smooth(0, 0.2, v);
  };
  const setOpen = (v) => {
    open = v;
    const up = smooth(0, 0.6, v), side = smooth(0.35, 1, v);
    lid.position.set(lidBase.x + 0.66 * side, lidBase.y + 0.62 * up - 0.92 * side * side, lidBase.z + 0.16 * side);
    lid.rotation.set(0.12 * up, 0.5 * side, -1.12 * side);
    inner.material.color.setRGB(3.2, 1.25, 0.3).multiplyScalar(smooth(0, 0.35, v));
    innerLight.intensity = 5 * smooth(0, 0.4, v);
    renderer.shadowMap.needsUpdate = true;
  };
  const curve = (() => {
    const pts = [ORB_START.clone(), new THREE.Vector3(-1.3, 0.75, 2.6)];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22, y = 0.9 + (TREE_H - 0.6) * t, a = 2.2 + t * 13.2;
      const r = radiusAt(Math.min(y, TREE_H)) + 0.42 - 0.1 * t;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    pts.push(TOP.clone().add(new THREE.Vector3(0, 0.25, 0.3)), TOP.clone());
    return new THREE.CatmullRomCurve3(pts, false, "centripetal");
  })();

  const reset = () => {
    tweens.clear();
    setLit(0); setOpen(0);
    sparkU.uBurst.value = 0;
    orb.position.copy(ORB_START);
    shot = "kezdes";
    applyShot(resolve(shot));
  };

  const resize = () => {
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    snowU.uPx.value = sparkU.uPx.value = height * pixelRatio;
    camera.aspect = width / height;
    if (!tweens.size) applyShot(resolve(shot));
  };

  const v = new THREE.Vector3();
  const project = (p) => {
    v.copy(p).project(camera);
    return { x: (v.x * 0.5 + 0.5) * width, y: (0.5 - v.y * 0.5) * height };
  };

  // ha a gép nem bírja, a jelenet kisebb felbontásban rajzolódik, hogy a mozgás folyamatos maradjon
  let frame = 0, last = 0, time = 0, slow = 0, counted = 0;
  const adapt = (ms) => {
    if (ms > 250) return; // háttérben volt a lap
    slow += ms;
    if (++counted < 30) return;
    if (slow / counted > 27 && pixelRatio > 0.7) {
      pixelRatio = Math.max(0.7, pixelRatio * 0.82);
      resize();
    }
    slow = counted = 0;
  };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e) => { pointer.x = e.clientX / width - 0.5; pointer.y = e.clientY / height - 0.5; };
  const render = (now) => {
    if (!alive) return;
    frame = requestAnimationFrame(render);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    if (last) adapt(now - last);
    last = now;
    [...tweens].forEach((tw) => {
      tw.t = Math.min(1, tw.t + dt / tw.seconds);
      tw.fn(tw.t);
      if (tw.t === 1) { tweens.delete(tw); tw.done(); }
    });
    if (!calm) {
      time += dt;
      pointer.sx += (pointer.x - pointer.sx) * 0.035;
      pointer.sy += (pointer.y - pointer.sy) * 0.035;
    }
    uniforms.uTime.value = time;
    const pulse = 1 + 0.12 * Math.sin(time * 2.4);
    halo.scale.setScalar((lit > 0.95 ? 1.7 : 1.5) * pulse);
    orbLight.intensity = 5 * pulse;
    camera.position.copy(cam.pos);
    camera.position.x += Math.sin(time * 0.17) * 0.16 + pointer.sx * 0.7;
    camera.position.y += Math.sin(time * 0.23) * 0.05 - pointer.sy * 0.25;
    camera.lookAt(cam.look);
    camera.setViewOffset(width, height, -cam.shift * width, -cam.drop * height, width, height);
    camera.updateMatrixWorld();
    composer.render(dt);
    onFrame?.({ orb: project(orb.position), gift: project(giftTop) });
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  window.addEventListener("pointermove", onMove, { passive: true });
  resize();
  reset();
  frame = requestAnimationFrame(render);

  return {
    reset,
    async light() {
      goTo("fa", 4.6);
      tween(7, (t) => setLit(smooth(0.12, 1, t)), (t) => t);
      await tween(6.4, (t) => curve.getPointAt(t, orb.position), (t) => ease(t) * 0.55 + t * 0.45);
      await tween(1.4, () => {});
      await goTo("ajandek", 3.6);
    },
    async open() {
      tween(1.9, setOpen, (t) => 1 - (1 - t) ** 2.4);
      await tween(0.5, () => {});
      tween(3.4, (t) => { sparkU.uBurst.value = t; }, (t) => t);
      await tween(1.3, () => {});
      await goTo("uzenet", 4.4);
    },
    // próbához és a megosztási képhez: ugrás egy jelenetre
    jump(name) {
      if (name !== "kezdes") { setLit(1); orb.position.copy(TOP); }
      if (name === "uzenet") setOpen(1);
      shot = name;
      applyShot(resolve(name));
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().filter(Boolean).forEach((m) => {
          Object.values(m).forEach((x) => x?.isTexture && x.dispose());
          m.dispose();
        });
        o.shadow?.map?.dispose();
      });
      [envRT, shotRT, rt, composer, bloom].forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
