import { useEffect, useState, useSyncExternalStore } from "react";

// Vakzóna-fiók (Supabase Auth, supabase/README.md): e-mail + jelszó, felhasználónkénti hozzáférés a védett
// tartalmakhoz. Az e-mail-címet, a jelszó hash-ét és a tanfolyami haladást (megnézett leckék) tároljuk; az
// oklevél neve csak a látogató böngészőjében van. Ha a VITE_SUPABASE_URL / VITE_SUPABASE_KEY nincs megadva, a fiók ki van
// kapcsolva, és minden a közös jelszóval működik tovább.
const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_KEY;
export const FIOK = Boolean(URL_ && KEY);

const STORAGE = "vz_fiok";

// a Supabase-klienst csak akkor töltjük be, ha van mentett munkamenet, a címben belépő link érkezett,
// vagy a látogató a fiókoldalra lép, így a többi látogatónál nem nő az oldal mérete
function hasSession() {
  try {
    return Boolean(localStorage.getItem(STORAGE)) || /access_token|error_description/.test(window.location.hash);
  } catch (e) {
    return false;
  }
}

let state = { ready: !FIOK || (typeof window !== "undefined" && !hasSession()), user: null, recovery: false };
const listeners = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

let clientPromise = null;
export function client() {
  if (!FIOK) return Promise.reject(new Error("A fiókos belépés nincs bekapcsolva."));
  clientPromise ||= import("@supabase/supabase-js").then(({ createClient }) => {
    const c = createClient(URL_, KEY, { auth: { storageKey: STORAGE, persistSession: true, detectSessionInUrl: true } });
    c.auth.onAuthStateChange((event, session) => {
      set({ ready: true, user: session?.user || null, ...(event === "PASSWORD_RECOVERY" ? { recovery: true } : {}) });
    });
    return c;
  });
  return clientPromise;
}

export function startAccount() {
  if (FIOK && !clientPromise) client().catch(() => set({ ready: true }));
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// { ready, user, recovery }; force = a fiókoldal mindig betölti a klienst
export function useAccount(force = false) {
  const s = useSyncExternalStore(subscribe, () => state, () => state);
  useEffect(() => {
    if (force || hasSession()) startAccount();
  }, [force]);
  return s;
}

// a Supabase hibáinak magyar szövege
const MESSAGES = {
  invalid_credentials: "Hibás e-mail-cím vagy jelszó.",
  email_not_confirmed: "Az e-mail-cím még nincs megerősítve. Kérjük, kattintson a megerősítő levélben kapott linkre.",
  weak_password: "A jelszó túl gyenge. Legalább 8 karakter legyen.",
  same_password: "Az új jelszó nem lehet ugyanaz, mint a régi.",
  over_email_send_rate_limit: "Túl sok levelet kértünk rövid idő alatt. Kérjük, próbálja újra később.",
  over_request_rate_limit: "Túl sok próbálkozás. Kérjük, várjon egy kicsit.",
  email_address_invalid: "Az e-mail-cím érvénytelen.",
  validation_failed: "Kérjük, ellenőrizze a megadott adatokat.",
};
export const errorText = (e) => MESSAGES[e?.code] || "Hiba történt, kérjük, próbálja újra.";

const back = (path) => `${window.location.origin}${path}`;

async function call(fn) {
  const { data, error } = await fn(await client());
  if (error) throw error;
  return data;
}

// regisztráció; a megerősítő levél linkje a fiókoldalra visz vissza. Már regisztrált címnél a Supabase
// ugyanígy válaszol (nem árulja el, hogy a cím létezik), ezért a felület is ugyanazt az üzenetet mutatja.
// notify = külön hozzájárulás az értesítő levélhez; a fiók megerősítésekor lesz belőle feliratkozás
export const signUp = (email, password, notify = false) =>
  call((c) => c.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: back("/fiok"), ...(notify ? { data: { ertesites: true } } : {}) },
  }));

export const signIn = (email, password) => call((c) => c.auth.signInWithPassword({ email, password }));

export const resetPassword = (email) =>
  call((c) => c.auth.resetPasswordForEmail(email, { redirectTo: back("/fiok") }));

export async function updatePassword(password) {
  await call((c) => c.auth.updateUser({ password }));
  set({ recovery: false });
}

export const signOut = () => call((c) => c.auth.signOut());

export async function deleteAccount() {
  await call((c) => c.rpc("torol_fiokom"));
  await (await client()).auth.signOut({ scope: "local" });
}

// a bejelentkezett felhasználó hozzáférései: ["akademia/ai-strategia", "pdf/mi-agensek", …]
export async function accesses() {
  const rows = await call((c) => c.from("hozzaferes").select("tartalom"));
  return rows.map((r) => r.tartalom);
}

// van-e a bejelentkezett felhasználónak hozzáférése egy tartalomhoz: null = még nem tudjuk, true / false.
// Felhasználónként egyszer kérdezzük le (a menü, a lábléc és az oldal közösen használja).
let accessCache = { user: null, promise: null };
export function useAccess(id) {
  const { ready, user } = useAccount();
  const [has, setHas] = useState(null);
  useEffect(() => {
    if (!FIOK) return setHas(false);
    if (!ready) return setHas(null);
    if (!user) return setHas(false);
    if (accessCache.user !== user.id) accessCache = { user: user.id, promise: accesses().catch(() => []) };
    let live = true;
    accessCache.promise.then((list) => live && setHas(list.includes(id)));
    return () => {
      live = false;
    };
  }, [ready, user?.id, id]);
  return has;
}

// ---------- Fizetés (functions/api/fizetes-inditas.js; kapcsoló: src/data/fizetes.js) ----------

// a kosár tételeinek fizetése: a szerver ellenőrzi a belépést és az árakat, és visszaadja a Stripe fizetőoldalának
// címét, ahová a böngésző átirányít. consent = a vásárló kérte az azonnali hozzáférést (elállási jog, Cart.jsx)
export async function startCheckout(slugs, consent) {
  const { data } = await (await client()).auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw Object.assign(new Error("Nincs bejelentkezve."), { code: "nincs_belepve" });
  const r = await fetch("/api/fizetes-inditas", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ tetelek: slugs, azonnali: consent }),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok || !body.url) throw Object.assign(new Error(body.uzenet || "A fizetés nem indítható."), { code: body.kod, owned: body.megvan });
  return body.url;
}

// vásárlási szándék online fizetés helyett (supabase/schema.sql: vasarlasi_szandek): az adminok levelet kapnak a
// kosár tartalmáról, a vásárló visszaigazolást. tetelek: [{ slug, cim, ar }]
export const sendPurchaseIntent = (tetelek) => call((c) => c.rpc("vasarlasi_szandek", { p_tetelek: tetelek }));

// ---------- Tanfolyami haladás (supabase/schema.sql: haladas; src/utils/haladas.js) ----------

// a bejelentkezett felhasználó haladása egy tanfolyamon: a kész leckék azonosítói, vagy null, ha még nincs mentve
export async function loadProgress(slug) {
  const row = await call((c) => c.from("haladas").select("kesz").eq("tanfolyam", slug).maybeSingle());
  return row ? row.kesz : null;
}

export async function saveProgress(slug, done) {
  const c = await client();
  const { data } = await c.auth.getSession();
  const uid = data.session?.user?.id;
  if (!uid) return;
  const { error } = await c.from("haladas")
    .upsert({ user_id: uid, tanfolyam: slug, kesz: done, frissitve: new Date().toISOString() });
  if (error) throw error;
}

// ---------- Admin (supabase/schema.sql: adminok, meghivasok; az adatbázis minden hívásnál ellenőrzi a jogot) ----------

export const isAdmin = () => call((c) => c.rpc("admin_e"));

// a bejelentkezett felhasználó admin-e: null = még nem tudjuk, true / false. Fiók nélküli
// üzemmódban (FIOK = false) mindenki true, mert akkor csak a közös jelszó nyit.
export function useIsAdmin() {
  const { ready, user } = useAccount();
  const [admin, setAdmin] = useState(FIOK ? null : true);
  useEffect(() => {
    if (!FIOK || !ready) return;
    if (!user) return setAdmin(false);
    let live = true;
    setAdmin(null);
    isAdmin().then((a) => live && setAdmin(Boolean(a))).catch(() => live && setAdmin(false));
    return () => {
      live = false;
    };
  }, [ready, user]);
  return admin;
}

// [{ id, email, megerositve, utolso_belepes, letrehozva, tartalmak: [] }]
export const adminUsers = () => call((c) => c.rpc("admin_felhasznalok"));

export const setAccess = (userId, id, on) =>
  call((c) => c.rpc("admin_hozzaferes", { p_user: userId, p_tartalom: id, p_van: on }));

// [{ user_id, tanfolyam, kesz: [], frissitve }]
export const adminProgress = () => call((c) => c.rpc("admin_haladas"));

// [{ email, tartalom, letrehozva }]
export const adminInvites = () => call((c) => c.rpc("admin_meghivasok"));

// "hozzaferes" (már van megerősített fiók, rögtön kiosztva) | "meghivas" | "torolve"
export const setInvite = (email, id, on) =>
  call((c) => c.rpc("admin_meghivas", { p_email: email, p_tartalom: id, p_van: on }));

// egy védett tartalom kulcsa ({ so, kulcs }), ha a felhasználónak van hozzáférése; különben null
export const contentKey = (id) =>
  call((c) => c.from("kulcsok").select("so, kulcs").eq("tartalom", id).maybeSingle());

// ---------- Értesítő új tartalomról (supabase/schema.sql: ertesites; kapcsoló: src/data/ertesito.js) ----------

// fel van-e iratkozva a bejelentkezett felhasználó
export async function notifyStatus() {
  const rows = await call((c) => c.from("ertesites").select("user_id"));
  return rows.length > 0;
}

export const setNotify = (on) => call((c) => c.rpc("ertesites_beallit", { p_be: on }));

// leiratkozás belépés nélkül, a levélben kapott tokennel; true, ha volt ilyen feliratkozás
export const unsubscribe = (token) => call((c) => c.rpc("ertesites_leiratkozas", { p_token: token }));

export const adminNotifyCount = () => call((c) => c.rpc("admin_ertesites_szam"));

// [{ tartalom, targy, cimzettek, kuldve }]
export const adminNotifyLog = () => call((c) => c.rpc("admin_ertesites_naplo"));

// a kiküldött levelek száma; test = csak a hívó adminnak, naplózás nélkül
export const adminNotifySend = ({ id, subject, html, text, test }) =>
  call((c) => c.rpc("admin_ertesites_kuldes", { p_tartalom: id, p_targy: subject, p_html: html, p_szoveg: text, p_proba: test }));
