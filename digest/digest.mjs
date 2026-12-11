// CineVault daily digest. Runs in GitHub Actions and sends one ntfy notification.
// No dependencies. Node 20+ (the workflow uses Node 22).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const TZ = "Australia/Sydney";
const H = 3600e3, D = 24 * H;
const CAP = 5; // items shown in the notification itself

export const fold = (s) => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
export const localDay = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);
export const dayName = (ms) => new Intl.DateTimeFormat("en-AU", { timeZone: TZ, weekday: "long" }).format(ms);
export const shortDay = (ms) => new Intl.DateTimeFormat("en-AU", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(ms);
export const ep = (s, n) => "S" + String(s).padStart(2, "0") + "E" + String(n).padStart(2, "0");
const clip = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "\u2026" : s; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- small HTTP helper with polite retry ----------
export async function getJSON(url, { headers = {}, retries = 2, fetchImpl = globalThis.fetch } = {}) {
  let last;
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetchImpl(url, { headers: { Accept: "application/json", ...headers }, signal: AbortSignal.timeout(20000) });
      if (res.status === 404) return null;
      if (res.status === 429 || res.status >= 500) { last = new Error("HTTP " + res.status); await sleep(1500 * (i + 1)); continue; }
      if (!res.ok) throw Object.assign(new Error("HTTP " + res.status), { status: res.status });
      return await res.json();
    } catch (e) { last = e; if (e && e.status) throw e; await sleep(800 * (i + 1)); }
  }
  throw last || new Error("request failed");
}

// ---------- follow list (made by the app, stored in the CV_FOLLOW_JSON secret) ----------
export function parseFollow(text) {
  let o; try { o = JSON.parse(text || "{}"); } catch { throw new Error("CV_FOLLOW_JSON is not valid JSON"); }
  if (!o || o.v !== 1) throw new Error("CV_FOLLOW_JSON is missing or not from CineVault v147+");
  const list = (a, n) => (Array.isArray(a) ? a : []).filter((x) => x && typeof x.t === "string" && x.t.trim()).slice(0, n)
    .map((x) => ({ t: x.t.trim().slice(0, 200), y: Number.isInteger(x.y) ? x.y : 0, id: typeof x.id === "string" ? x.id.slice(0, 140) : "", s: x.s === "watching" ? "watching" : "want" }));
  return { services: (Array.isArray(o.sv) ? o.sv : []).filter((c) => typeof c === "string").map((c) => c.toUpperCase().slice(0, 4)).slice(0, 20),
    shows: list(o.shows, 300), movies: list(o.movies, 300) };
}

// ---------- TVMaze: episodes, premieres, finales ----------
export async function resolveShow(item, state, get) {
  const key = fold(item.t) + "|" + item.y, hit = state.ids[key];
  if (hit && Date.now() - hit.at < 30 * D) return hit.id;
  const show = await get("https://api.tvmaze.com/singlesearch/shows?q=" + encodeURIComponent(item.t));
  let id = 0;
  if (show && fold(show.name) === fold(item.t)) {
    const yr = Number(String(show.premiered || "").slice(0, 4));
    if (!item.y || !yr || Math.abs(yr - item.y) <= 1) id = show.id;
  }
  state.ids[key] = { id, at: Date.now() };
  return id;
}

export function judgeShow(item, prev, next, seasons, now) {
  const out = [], pt = prev && prev.airstamp ? Date.parse(prev.airstamp) : NaN, nt = next && next.airstamp ? Date.parse(next.airstamp) : NaN;
  const finale = prev && Number.isFinite(pt) && now - pt <= 7 * D && pt <= now && (seasons || []).some((s) => s.number === prev.season && s.episodeOrder && prev.number >= s.episodeOrder);
  if (finale) out.push({ kind: "finale", key: "finale:" + item.t + ":" + prev.season, text: item.t + " season " + prev.season + " has finished airing. Ready to binge." });
  else if (prev && Number.isFinite(pt) && pt <= now && now - pt <= 26 * H)
    out.push({ kind: "aired", key: "ep:" + prev.id, text: item.t + " " + ep(prev.season, prev.number) + (prev.name ? " \u201c" + clip(prev.name, 40) + "\u201d" : "") + " aired " + (localDay(pt) === localDay(now) ? "today" : "yesterday") });
  if (next && Number.isFinite(nt) && nt > now) {
    if (nt - now <= 30 * H) out.push({ kind: "soon", key: "soon:" + next.id, text: item.t + " " + ep(next.season, next.number) + " airs " + (localDay(nt) === localDay(now) ? "tonight" : "tomorrow") });
    else if (next.number === 1 && nt - now <= 7 * D) out.push({ kind: "premiere", key: "prem:" + next.id, text: item.t + " season " + next.season + " premieres " + shortDay(nt) });
  }
  return out;
}

export async function episodeSection(follow, state, now, get0) {
  const out = [], failed = [];
  // TVMaze allows about 20 calls per 10 seconds, so every call is followed by a short pause.
  const get = async (...a) => { const r = await get0(...a); await sleep(get0.delay || 0); return r; };
  for (const item of follow.shows.filter((s) => s.s === "watching").concat(follow.shows.filter((s) => s.s !== "watching")).slice(0, 200)) {
    try {
      const id = await resolveShow(item, state, get);
      if (!id) continue;
      const show = await get("https://api.tvmaze.com/shows/" + id + "?embed%5B%5D=nextepisode&embed%5B%5D=previousepisode");
      const emb = (show && show._embedded) || {};
      const prev = emb.previousepisode, nextEp = emb.nextepisode;
      let seasons = null;
      if (prev && Date.parse(prev.airstamp) <= now && now - Date.parse(prev.airstamp) <= 7 * D) { seasons = (await get("https://api.tvmaze.com/shows/" + id + "/seasons")) || []; }
      out.push(...judgeShow(item, prev, nextEp, seasons, now).map((x) => ({ ...x, followed: true })));
    } catch (e) { failed.push(item.t); if (failed.length >= 5) break; }
  }
  return { items: out, failed };
}

// ---------- Streaming Availability API (Movie of the Night) ----------
const SERVICE_NAMES = [["NF", /netflix/i], ["DP", /disney/i], ["PV", /prime|amazon/i], ["HM", /\bmax\b|hbo/i], ["ST", /\bstan\b/i], ["BG", /binge/i], ["PP", /paramount/i], ["AT", /apple/i], ["CR", /crunchyroll/i], ["BB", /britbox/i]];
export function pickCatalogs(services, codes) {
  const want = new Set((codes || []).filter((c) => c !== "FT"));
  const chosen = (services || []).filter((s) => s && s.id && SERVICE_NAMES.some(([c, re]) => (!want.size || want.has(c)) && re.test(String(s.name || s.id))));
  return chosen.map((s) => ({ id: s.id, name: s.name || s.id }));
}
function showInfo(shows, id) { const s = (shows && shows[id]) || {}; return { title: s.title || "", year: Number(s.releaseYear || s.firstAirYear || 0), type: s.showType || "" }; }
export function normChanges(resp, kind) {
  const rows = (resp && resp.changes) || [], shows = (resp && resp.shows) || {};
  return rows.filter((c) => !c.streamingOptionType || ["subscription", "free"].includes(c.streamingOptionType)).map((c) => {
    const s = showInfo(shows, c.showId); let ts = Number(c.timestamp || 0); if (ts && ts < 1e12) ts *= 1000;
    return { kind, title: s.title, year: s.year, type: c.showType || s.type, service: (c.service && c.service.name) || "", ts, itemType: c.itemType };
  }).filter((r) => r.title);
}
export async function streamingSection(follow, key, now, get, catalogs) {
  const q = (p) => Object.entries(p).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
  const base = "https://api.movieofthenight.com/v4/", hdr = { headers: { "X-API-Key": key } };
  const ids = catalogs.map((c) => c.id).join(",");
  const rows = [];
  for (const [kind, from] of [["new", now - 26 * H], ["expiring", now], ["upcoming", now]]) {
    let cursor = "";
    for (let page = 0; page < 3; page++) {
      const resp = await get(base + "changes?" + q({ country: "au", catalogs: ids, change_type: kind, item_type: "show", from: Math.floor(from / 1000), ...(cursor ? { cursor } : {}) }), hdr);
      if (!resp) break; rows.push(...normChanges(resp, kind));
      if (!resp.hasMore || !resp.nextCursor) break; cursor = resp.nextCursor;
    }
  }
  return rows;
}
export function followedSet(follow) { const s = new Set(); for (const x of follow.shows.concat(follow.movies)) s.add(fold(x.t)); return s; }

// ---------- compose ----------
function cv166Match(follow, row) {
  const pool = row.type === "movie" ? follow.movies : (row.type === "series" || row.type === "tv") ? follow.shows : follow.shows.concat(follow.movies);
  return pool.some((x) => fold(x.t) === fold(row.title) && (!x.y || !row.year || Math.abs(x.y - row.year) <= 1));
}
export function compose({ episodes, streaming, pick, follow, now, sent = {} }) {
  const fol = followedSet(follow), yr = Number(localDay(now).slice(0, 4)), fresh = (k) => !sent[k];
  const cats = { aired: [], finale: [], last: [], premiere: [], soon: [], leaving: [], newF: [], upcoming: [], newO: [], pick: [] };
  for (const e of episodes) if (fresh(e.key)) (cats[e.kind] || cats.soon).push(e);
  let leavingOther = 0;
  for (const r of streaming || []) {
    const f = cv166Match(follow, r), svc = r.service ? " (" + r.service + ")" : "";
    if (r.kind === "expiring") {
      if (r.ts && r.ts - now > 7 * D) continue;
      const last = r.ts && r.ts - now <= 36 * H;
      const row = { key: (last ? "last:" : "exp:") + fold(r.title) + ":" + (r.ts ? localDay(r.ts) : ""), followed: f, text: (last ? "Last chance: " : "Leaving ") + r.title + (r.ts ? (last ? " is leaving " + (localDay(r.ts) === localDay(now) ? "tonight" : "tomorrow") : " on " + shortDay(r.ts)) : " soon") + svc };
      if (!fresh(row.key)) continue;
      if (last && (f || cats.last.length < 3)) cats.last.push(row); else if (f) cats.leaving.push(row); else if (!last) leavingOther++;
    } else if (r.kind === "new") {
      if (!fresh("new:" + fold(r.title) + ":" + r.service)) continue;
      if (f) cats.newF.push({ key: "new:" + fold(r.title) + ":" + r.service, followed: true, text: "New on" + (r.service ? " " + r.service : "") + ": " + r.title + (r.year ? " (" + r.year + ")" : "") });
      else if (r.year >= yr - 1 && cats.newO.length < 6) cats.newO.push({ key: "new:" + fold(r.title) + ":" + r.service, followed: false, text: "New on" + (r.service ? " " + r.service : "") + ": " + r.title + (r.year ? " (" + r.year + ")" : "") });
    } else if (r.kind === "upcoming" && f && fresh("up:" + fold(r.title) + ":" + r.service) && (!r.ts || r.ts - now <= 7 * D)) {
      cats.upcoming.push({ key: "up:" + fold(r.title) + ":" + r.service, followed: true, text: "Coming" + (r.service ? " to " + r.service : "") + ": " + r.title + (r.ts ? " on " + shortDay(r.ts) : "") });
    }
  }
  if (pick && fresh(pick.key)) cats.pick.push(pick);
  const icon = { aired: "\ud83d\udcfa ", finale: "\ud83c\udfc1 ", last: "\u23f3 ", premiere: "\ud83c\udf1f ", soon: "\ud83d\udd5b ", leaving: "\ud83d\udcc5 ", newF: "\ud83c\udd95 ", upcoming: "\ud83d\udd1c ", newO: "\ud83c\udd95 ", pick: "\ud83c\udf7f " };
  const order = ["aired", "finale", "last", "premiere", "soon", "leaving", "newF", "upcoming", "newO", "pick"];
  for (const k of order) cats[k].sort((a, b) => (b.followed ? 1 : 0) - (a.followed ? 1 : 0));
  const chosen = []; let round = 0;
  while (chosen.length < CAP && order.some((k) => cats[k].length > round)) { for (const k of order) { if (cats[k][round] && chosen.length < CAP) chosen.push({ k, ...cats[k][round] }); } round++; }
  const total = order.reduce((n, k) => n + cats[k].length, 0), more = total - chosen.length;
  // Items that did not fit in the notification. The app shows them in its Today's digest card.
  const picked = new Set(chosen.map((c) => c.k + "|" + c.key)), rest = [], restIds = [];
  for (const k of order) for (const x of cats[k]) if (!picked.has(k + "|" + x.key)) { rest.push(icon[k] + x.text); restIds.push(k + "|" + x.key); }
  if (dayName(now) !== "Sunday") leavingOther = 0;
  return { chosen: chosen.map((c) => ({ ...c, line: icon[c.k] + c.text })), more, rest, restIds, leavingOther, total };
}

export function message({ plan, notes, now }) {
  const lines = plan.chosen.map((c) => c.line);
  if (plan.more > 0) lines.push("\u2026and " + plan.more + " more in CineVault.");
  if (plan.leavingOther > 0) lines.push(plan.leavingOther + " other title" + (plan.leavingOther === 1 ? "" : "s") + " leaving within a week. See Leaving soon in CineVault.");
  if (notes.length) lines.push("Not checked today: " + notes.join("; ") + ".");
  return { title: "CineVault tonight \u00b7 " + shortDay(now), message: lines.join("\n") };
}

export async function publish({ server, topic, title, message: text, click }, fetchImpl = globalThis.fetch) {
  const res = await fetchImpl(server.replace(/\/+$/, "") + "/", { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ topic, title, message: text, click, tags: ["clapper"], priority: 3 }) });
  if (!res.ok) throw new Error("ntfy answered HTTP " + res.status);
}

// ---------- state ----------
export function loadState(dir, now) {
  let s = { ids: {}, sent: {} };
  try { const o = JSON.parse(fs.readFileSync(path.join(dir, "state.json"), "utf8")); if (o && o.ids && o.sent) s = o; } catch { /* first run */ }
  for (const k of Object.keys(s.sent)) if (now - s.sent[k] > 45 * D) delete s.sent[k];
  for (const k of Object.keys(s.ids)) if (now - s.ids[k].at > 90 * D) delete s.ids[k];
  return s;
}
export function saveState(dir, s) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "state.json"), JSON.stringify(s)); }

// ---------- movie-night pick (Fridays only) ----------
export async function moviePick(follow, key, catalogs, state, now, get) {
  if (dayName(now) !== "Friday" || !key) return null;
  const names = new Set(catalogs.map((c) => c.id));
  const cands = follow.movies.filter((m) => m.s === "want").slice(0, 12).sort((a, b) => fold(a.t).localeCompare(fold(b.t)) || 0);
  const start = Math.floor(now / (7 * D)) % Math.max(1, cands.length);
  for (let i = 0; i < Math.min(3, cands.length); i++) {
    const m = cands[(start + i) % cands.length];
    const r = await get("https://api.movieofthenight.com/v4/shows/search/title?country=au&show_type=movie&title=" + encodeURIComponent(m.t), { headers: { "X-API-Key": key } });
    const hit = (Array.isArray(r) ? r : []).find((x) => fold(x.title) === fold(m.t));
    const opts = hit && hit.streamingOptions && hit.streamingOptions.au;
    const on = (opts || []).filter((o) => o.type === "subscription" && o.service && names.has(o.service.id));
    if (on.length) return { key: "pick:" + fold(m.t) + ":" + localDay(now), followed: true, text: "Movie night: " + m.t + (m.y ? " (" + m.y + ")" : "") + " is on " + on[0].service.name };
  }
  return null;
}

// ---------- main ----------
export async function run(env = process.env, deps = {}) {
  const now = deps.now || Date.now(), get = deps.get || Object.assign((u, o) => getJSON(u, o), { delay: 520 });
  const dir = env.DIGEST_STATE_DIR || ".digest-cache", dry = String(env.DRY_RUN || "") === "true", preview = String(env.PREVIEW || "") === "true", notes = [];
  const follow = parseFollow(env.CV_FOLLOW_JSON);
  const state = loadState(dir, now), key = (env.MOTN_API_KEY || "").trim();
  const eps = await episodeSection(follow, state, now, get);
  if (eps.failed.length) notes.push("some episode lookups (" + eps.failed.slice(0, 3).join(", ") + ")");
  let streaming = [], catalogs = [], streamState = key ? "problem" : "off";
  if (key) {
    try {
      const c = await get("https://api.movieofthenight.com/v4/countries/au", { headers: { "X-API-Key": key } });
      const services = (c && (c.services || (c.country && c.country.services))) || (Array.isArray(c) ? c : []);
      catalogs = pickCatalogs(services, follow.services);
      if (!catalogs.length) notes.push("streaming services (none matched your list)");
      else { streaming = await streamingSection(follow, key, now, get, catalogs); streamState = "ok"; }
    } catch (e) { notes.push("streaming changes (" + clip(e && e.message, 40) + ")"); }
  }
  let pick = null; try { pick = await moviePick(follow, key, catalogs, state, now, get); } catch { /* optional */ }
  const plan = compose({ episodes: eps.items, streaming, pick, follow, now, sent: state.sent });
  const msg = message({ plan, notes, now });
  if (preview) msg.title = "[Preview] " + msg.title;
  let g = 0; try { g = Date.parse(JSON.parse(env.CV_FOLLOW_JSON).g) || 0; } catch { /* no export time */ }
  const result = { sent: false, dry, preview, plan, msg, notes, generatedAt: Date.now(), states: { ep: follow.shows.length ? (eps.failed.length ? "partial" : "ok") : "off", sv: streamState }, followAge: g, followCount: follow.shows.length + follow.movies.length };
  if (!plan.total && !plan.leavingOther && !notes.length) { result.reason = "nothing to report"; saveState(dir, state); return result; }
  if (!plan.total && !plan.leavingOther && notes.length) {
    if (now - (state.sent.notes || 0) < 3 * D) { result.reason = "only source problems, already reported recently"; saveState(dir, state); return result; }
    state.sent.notes = now;
  }
  if (!dry) {
    if (!env.NTFY_TOPIC) throw new Error("NTFY_TOPIC secret is not set");
    await (deps.publish || publish)({ server: env.NTFY_SERVER || "https://ntfy.sh", topic: env.NTFY_TOPIC, title: msg.title, message: msg.message, click: env.SITE_URL || "https://ebenappel.github.io/cinevault/" });
    if (!preview) for (const c of plan.chosen) state.sent[c.key] = now;
    result.sent = true;
  }
  saveState(dir, state);
  return result;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain && process.env.PING === "true") {
  publish({ server: process.env.NTFY_SERVER || "https://ntfy.sh", topic: process.env.NTFY_TOPIC || "", title: "CineVault digest test", message: "If you can read this, GitHub can reach your phone. The real digest arrives around 5:17 pm.", click: process.env.SITE_URL || "https://ebenappel.github.io/cinevault/" })
    .then(() => console.log("Test notification sent.")).catch((e) => { console.error("Test failed: " + (e && e.message)); process.exit(1); });
} else if (isMain) {
  run().then((r) => {
    // The repository is public, so the log only says how many items there were, never which titles.
    const summary = r.reason ? "Nothing sent: " + r.reason + "." : (r.dry ? "Dry run: " : r.preview ? "Preview sent to your phone: " : "Digest sent: ") + r.plan.chosen.length + " item(s) shown, " + r.plan.more + " more in the app" + (r.notes.length ? ", " + r.notes.length + " source problem(s)" : "") + ".";
    console.log(summary);
    if (process.env.SHOW_TEXT === "true") console.log(r.msg.title + "\n" + r.msg.message);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### CineVault digest\n\n" + summary + "\n");
  }).catch((e) => { console.error("Digest failed: " + (e && e.message)); process.exit(1); });
}
