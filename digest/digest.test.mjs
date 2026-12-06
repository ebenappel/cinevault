import assert from "node:assert";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as d from "./digest.mjs";

const SUN = Date.parse("2026-12-06T06:17:00Z");   // Sunday 5:17 pm in Sydney
const FRI = Date.parse("2026-12-11T06:17:00Z");   // Friday 5:17 pm in Sydney
const H = 3600e3, D = 24 * H;
const iso = (ms) => new Date(ms).toISOString();
const follow = JSON.stringify({ v: 1, sv: ["NF", "DP"], shows: [
  { t: "Severance", y: 2022, s: "watching" }, { t: "Andor", y: 2022, s: "watching" }, { t: "Shrinking", y: 2023, s: "want" },
  { t: "Nobody Show", y: 2020, s: "want" }, { t: "Paradise", y: 2025, s: "watching" }],
  movies: [{ t: "Dune", y: 2021, s: "want" }, { t: "Heat", y: 1995, s: "want" }] });
const tvm = {
  Severance: { id: 1, name: "Severance", premiered: "2022-02-18", prev: { id: 11, season: 2, number: 10, name: "Cold Harbor", airstamp: iso(SUN - 3 * H) }, next: null, seasons: [{ number: 2, episodeOrder: 10 }] },
  Andor: { id: 2, name: "Andor", premiered: "2022-09-21", prev: { id: 21, season: 2, number: 4, name: "Sagrona", airstamp: iso(SUN - 20 * H) }, next: { id: 22, season: 2, number: 5, airstamp: iso(SUN + 5 * H) }, seasons: [{ number: 2, episodeOrder: 12 }] },
  Shrinking: { id: 3, name: "Shrinking", premiered: "2023-01-27", prev: { id: 31, season: 2, number: 12, airstamp: iso(SUN - 30 * D) }, next: { id: 32, season: 3, number: 1, name: "Back", airstamp: iso(SUN + 4 * D) }, seasons: [] },
  Paradise: { id: 4, name: "Paradise", premiered: "2025-01-20", prev: { id: 41, season: 1, number: 3, airstamp: iso(SUN - 20 * D) }, next: null, seasons: [] },
};
const calls = [];
const mkGet = (opts = {}) => Object.assign(async (url, o) => {
  calls.push(url);
  let m;
  if ((m = url.match(/singlesearch\/shows\?q=(.+)$/))) { const k = decodeURIComponent(m[1]); return tvm[k] ? { id: tvm[k].id, name: tvm[k].name, premiered: tvm[k].premiered } : null; }
  if ((m = url.match(/tvmaze\.com\/shows\/(\d+)\?embed/))) { const t = Object.values(tvm).find((x) => x.id === +m[1]); return { _embedded: { ...(t.prev ? { previousepisode: t.prev } : {}), ...(t.next ? { nextepisode: t.next } : {}) } }; }
  if ((m = url.match(/tvmaze\.com\/shows\/(\d+)\/seasons/))) { const t = Object.values(tvm).find((x) => x.id === +m[1]); return t.seasons; }
  if (url.includes("movieofthenight.com/v4/countries/au")) { if (opts.motnFail) throw Object.assign(new Error("HTTP 401"), { status: 401 }); return { services: [{ id: "netflix", name: "Netflix" }, { id: "disney", name: "Disney+" }, { id: "prime", name: "Prime Video" }, { id: "stan", name: "Stan" }] }; }
  if (url.includes("v4/changes")) {
    const kind = url.match(/change_type=(\w+)/)[1];
    assert.ok(url.includes("country=au") && url.includes("catalogs=netflix%2Cdisney") && !url.includes("stan"), "catalogs follow the family's services: " + url);
    if (kind === "new") return { changes: [
      { showId: "a", changeType: "new", itemType: "show", showType: "movie", service: { id: "netflix", name: "Netflix" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN - 5 * H) / 1000) },
      { showId: "b", changeType: "new", itemType: "show", showType: "series", service: { id: "disney", name: "Disney+" }, streamingOptionType: "rent", timestamp: Math.floor((SUN - 5 * H) / 1000) },
      { showId: "c", changeType: "new", itemType: "show", showType: "movie", service: { id: "netflix", name: "Netflix" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN - 5 * H) / 1000) },
      { showId: "o", changeType: "new", itemType: "show", showType: "movie", service: { id: "netflix", name: "Netflix" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN - 5 * H) / 1000) }],
      shows: { a: { title: "Dune", releaseYear: 2021 }, b: { title: "Rented Thing", releaseYear: 2026 }, c: { title: "Old Classic", releaseYear: 1970 }, o: { title: "Fresh Flick", releaseYear: 2026 } }, hasMore: false };
    if (kind === "expiring") return { changes: [
      { showId: "e1", changeType: "expiring", itemType: "show", showType: "movie", service: { id: "netflix", name: "Netflix" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN + 20 * H) / 1000) },
      { showId: "e2", changeType: "expiring", itemType: "show", showType: "movie", service: { id: "disney", name: "Disney+" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN + 3 * D) / 1000) },
      { showId: "e3", changeType: "expiring", itemType: "show", showType: "movie", service: { id: "netflix", name: "Netflix" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN + 20 * D) / 1000) },
      { showId: "e4", changeType: "expiring", itemType: "show", showType: "movie", service: { id: "netflix", name: "Netflix" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN + 2 * D) / 1000) }],
      shows: { e1: { title: "Heat", releaseYear: 1995 }, e2: { title: "Mystery Movie", releaseYear: 2001 }, e3: { title: "Far Off", releaseYear: 2010 }, e4: { title: "Another Leaver", releaseYear: 2012 } }, hasMore: false };
    return { changes: [{ showId: "u1", changeType: "upcoming", itemType: "show", showType: "series", service: { id: "disney", name: "Disney+" }, streamingOptionType: "subscription", timestamp: Math.floor((SUN + 2 * D) / 1000) }], shows: { u1: { title: "Andor", firstAirYear: 2022 } }, hasMore: false };
  }
  if (url.includes("shows/search/title")) return [{ title: "Dune", streamingOptions: { au: [{ type: "subscription", service: { id: "netflix", name: "Netflix" } }] } }];
  throw new Error("unexpected url " + url);
}, { delay: 0 });

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "dg-"));
const sent = [];
const deps = (now, o = {}) => ({ now, get: mkGet(o), publish: async (p) => { sent.push(p); } });
const env = (dir, extra = {}) => ({ CV_FOLLOW_JSON: follow, NTFY_TOPIC: "cv-secret-topic", MOTN_API_KEY: "k", DIGEST_STATE_DIR: dir, ...extra });

assert.strictEqual(d.localDay(Date.parse("2026-12-05T13:30:00Z")), "2026-12-06");
assert.strictEqual(d.dayName(SUN), "Sunday"); assert.strictEqual(d.dayName(FRI), "Friday");
assert.strictEqual(d.fold("Am\u00e9lie & Co."), "amelie and co");
assert.throws(() => d.parseFollow("nope")); assert.throws(() => d.parseFollow("{}"));
assert.strictEqual(d.parseFollow(follow).shows.length, 5);
assert.deepStrictEqual(d.pickCatalogs([{ id: "netflix", name: "Netflix" }, { id: "stan", name: "Stan" }, { id: "x", name: "Other" }], ["NF"]).map((c) => c.id), ["netflix"]);

// Sunday run
const dir1 = tmp(); sent.length = 0;
let r = await d.run(env(dir1), deps(SUN));
assert.ok(r.sent && sent.length === 1, "one notification");
const msg = sent[0].message;
if (process.env.SHOW) console.log(sent[0].title + "\n" + msg);
assert.strictEqual(sent[0].topic, "cv-secret-topic"); assert.ok(/CineVault tonight/.test(sent[0].title)); assert.ok(/ebenappel\.github\.io/.test(sent[0].click));
const lines = msg.split("\n");
assert.ok(lines.filter((l) => /^[\p{Extended_Pictographic}]/u.test(l)).length === 5, "headline items capped at five:\n" + msg);
assert.ok(/Severance season 2 has finished airing/.test(msg), "finale flagged\n" + msg);
assert.ok(!/Severance S02E10/.test(msg), "finale replaces the plain aired line");
assert.ok(/Andor S02E04/.test(msg), "aired item\n" + msg);
assert.ok(/Last chance: Heat is leaving (tonight|tomorrow) \(Netflix\)/.test(msg), "last chance\n" + msg);
assert.ok(/and \d+ more in CineVault/.test(msg), "overflow count");
assert.ok(/other titles? leaving within a week/.test(msg), "Sunday weekly summary");
assert.ok(!/Rented Thing/.test(msg), "rent/buy options are ignored");
assert.ok(!/Nobody Show/.test(msg), "unknown show skipped quietly");
assert.ok(calls.some((u) => u.includes("api.tvmaze.com/singlesearch")));
sent.length = 0; r = await d.run(env(dir1), deps(SUN + 1000));
const msg2 = sent.length ? sent[0].message : "";
assert.ok(!/Severance season 2/.test(msg2) && !/Last chance: Heat/.test(msg2), "no repeats\n" + msg2);

// preview goes to the phone but is not remembered
sent.length = 0; const dirP = tmp(); await d.run(env(dirP, { PREVIEW: "true" }), deps(SUN)); await d.run(env(dirP, { PREVIEW: "true" }), deps(SUN));
assert.strictEqual(sent.length, 2); assert.ok(sent.every((p) => p.title.startsWith("[Preview] ")) && sent[0].message === sent[1].message, "preview repeats because it is not remembered");
sent.length = 0; await d.run(env(dirP), deps(SUN)); assert.ok(/Severance season 2/.test(sent[0].message) && !/^\[Preview\]/.test(sent[0].title));

// dry run never publishes
sent.length = 0; r = await d.run(env(tmp(), { DRY_RUN: "true" }), deps(SUN));
assert.ok(!r.sent && sent.length === 0 && r.plan.total > 0);

// no streaming key: episodes still work
sent.length = 0; r = await d.run(env(tmp(), { MOTN_API_KEY: "" }), deps(SUN));
assert.ok(sent.length === 1 && !/Last chance|Leaving|New on/.test(sent[0].message));

// streaming failure is reported honestly and does not stop the digest
sent.length = 0; r = await d.run(env(tmp()), deps(SUN, { motnFail: true }));
assert.ok(/Not checked today: streaming changes/.test(sent[0].message) && /Andor S02E04/.test(sent[0].message));

// Friday adds one movie-night pick and omits the Sunday summary
const fridayPlan = d.compose({ episodes: [], streaming: [], pick: { key: "pick:x", followed: true, text: "Movie night: Dune (2021) is on Netflix" }, follow: d.parseFollow(follow), now: FRI });
assert.ok(fridayPlan.chosen.some((c) => c.k === "pick") && fridayPlan.leavingOther === 0);
const pick = await d.moviePick(d.parseFollow(follow), "k", [{ id: "netflix", name: "Netflix" }], { ids: {}, sent: {} }, FRI, mkGet());
assert.ok(pick && /Movie night: Dune/.test(pick.text));
assert.strictEqual(await d.moviePick(d.parseFollow(follow), "k", [{ id: "netflix" }], { ids: {}, sent: {} }, SUN, mkGet()), null);

// quiet day: nothing to report, nothing sent
sent.length = 0; const quiet = JSON.stringify({ v: 1, sv: [], shows: [], movies: [] });
r = await d.run(env(tmp(), { CV_FOLLOW_JSON: quiet, MOTN_API_KEY: "" }), deps(SUN));
assert.ok(!r.sent && sent.length === 0);

await assert.rejects(() => d.run({ ...env(tmp()), NTFY_TOPIC: "" }, deps(SUN)), /NTFY_TOPIC/);

let seen; await d.publish({ server: "https://ntfy.sh/", topic: "t", title: "A \u00b7 B", message: "\ud83d\udcfa x", click: "https://x/" }, async (u, o) => { seen = { u, o }; return { ok: true }; });
assert.strictEqual(seen.u, "https://ntfy.sh/"); assert.strictEqual(JSON.parse(seen.o.body).topic, "t"); assert.strictEqual(seen.o.headers["Content-Type"], "application/json");
console.log("digest tests passed");
