// Runs the daily digest, then keeps an encrypted copy of the last few digests for the CineVault app.
// The copy is encrypted with your private ntfy topic, so the public repository only ever holds scrambled text.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
import { run } from "./digest.mjs";

const ITER = 150000, FILE = "digests.enc";

export function encryptHistory(obj, topic) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(topic, salt, ITER, 32, "sha256");
  const c = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final(), c.getAuthTag()]);
  return JSON.stringify({ v: 1, s: salt.toString("base64"), n: iv.toString("base64"), c: ct.toString("base64") });
}

export function decryptHistory(text, topic) {
  try {
    const o = JSON.parse(text);
    if (!o || o.v !== 1) return null;
    const all = Buffer.from(o.c, "base64"), key = crypto.pbkdf2Sync(topic, Buffer.from(o.s, "base64"), ITER, 32, "sha256");
    const d = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(o.n, "base64"));
    d.setAuthTag(all.subarray(all.length - 16));
    return JSON.parse(Buffer.concat([d.update(all.subarray(0, all.length - 16)), d.final()]).toString("utf8"));
  } catch { return null; }
}

export function addHistory(prev, entry, keep = 7) {
  const old = prev && Array.isArray(prev.items) ? prev.items : [];
  const items = old.filter((x) => x && x.at && Array.isArray(x.lines) && !x.pv).concat([entry]);
  items.sort((a, b) => b.at - a.at);
  return { v: 1, items: items.slice(0, keep) };
}

export function saveHistory(dir, topic, entry) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, FILE);
  let prev = null;
  try { prev = decryptHistory(fs.readFileSync(file, "utf8"), topic); } catch { /* first run, or the topic changed */ }
  fs.writeFileSync(file, encryptHistory(addHistory(prev, entry), topic));
}

// The notification shows at most 5 items. The app copy also keeps the rest, so the app can show everything.
// Entry field m reports build, data format, times, source states and follow-list age to the app (counts and states only, no titles).
export function makeEntry(r, now = Date.now(), env = process.env) {
  const rest = (r.plan && r.plan.rest) || [];
  const extra = rest.slice(0, 40).map((s) => String(s).slice(0, 220));
  let fa = 0, fc = 0;
  try { const o = JSON.parse(env.CV_FOLLOW_JSON || "{}"); fa = Date.parse(o.g) || 0; fc = (Array.isArray(o.shows) ? o.shows.length : 0) + (Array.isArray(o.movies) ? o.movies.length : 0); } catch { /* follow list unreadable */ }
  const notes = Array.isArray(r.notes) ? r.notes : [], text = notes.join(" ");
  const m = {
    w: "digest-2026-12-10b", s: 3, gen: now, pub: 0,
    src: notes.length,
    shown: r.plan && Array.isArray(r.plan.chosen) ? r.plan.chosen.length : 0,
    more: r.plan && Number.isFinite(r.plan.more) ? r.plan.more : 0,
    kept: extra.length, cut: Math.max(0, rest.length - 40),
    fa, fc,
    ep: /episode/i.test(text) ? "partial" : "ok",
    sv: !String(env.MOTN_API_KEY || "").trim() ? "off" : /streaming/i.test(text) ? "problem" : "ok",
  };
  Object.assign(m, { w: "digest-v166", s: 4, gen: r.generatedAt || now, fa: r.followAge || 0, fc: r.followCount || 0, ep: r.states && r.states.ep, sv: r.states && r.states.sv });
  const ids = { headline: ((r.plan && r.plan.chosen) || []).map((x) => x.k + "|" + x.key), extra: ((r.plan && r.plan.restIds) || []).slice(0, 40) };
  return { id: "g" + now, at: now, pv: !!r.preview, title: r.msg.title, lines: r.msg.message.split("\n"), x: extra, m, ids };
}

async function main() {
  const r = await run();
  // The repository is public, so the log only says how many items there were, never which titles.
  const summary = r.reason ? "Nothing sent: " + r.reason + "." : (r.dry ? "Dry run: " : r.preview ? "Preview sent to your phone: " : "Digest sent: ") + r.plan.chosen.length + " item(s) shown, " + r.plan.more + " more in the app" + (r.notes.length ? ", " + r.notes.length + " source problem(s)" : "") + ".";
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### CineVault digest\n\n" + summary + "\n");
  const dir = process.env.DIGEST_OUT_DIR, topic = process.env.NTFY_TOPIC;
  if (r.sent && dir && topic) {
    try {
      const entry = makeEntry(r);
      entry.m.pub = Date.now();
      saveHistory(dir, topic, entry);
      console.log("Encrypted copy for the app is ready.");
    } catch (e) { console.log("Could not prepare the encrypted copy: " + (e && e.message)); }
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main().catch((e) => { console.error("Digest failed: " + (e && e.message)); process.exit(1); });
