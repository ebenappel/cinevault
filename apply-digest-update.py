from pathlib import Path
# Run from the repository root before deploying the app. No network or workflow runs.
p=Path('digest/digest.mjs'); s=p.read_text(encoding='utf-8'); original=s
if 'function cv166Match' in s: raise SystemExit('Digest update already applied')
def replace(a,b):
 global s
 if s.count(a)!=1: raise SystemExit('Unexpected digest source; no files written: '+a[:75])
 s=s.replace(a,b,1)
replace('s: x.s === "watching" ? "watching" : "want"','id: typeof x.id === "string" ? x.id.slice(0,140) : "", s: x.s === "watching" ? "watching" : "want"')
replace('export function compose({', '''function cv166Match(follow, row) {
  const pool = row.type === "movie" ? follow.movies : row.type === "series" || row.type === "tv" ? follow.shows : follow.shows.concat(follow.movies);
  return pool.some(x => fold(x.t) === fold(row.title) && x.y > 0 && x.y === row.year);
}
export function compose({''')
replace('const f = fol.has(fold(r.title)), svc', 'const f = cv166Match(follow,r), svc')
replace('let streaming = [], catalogs = [];','let streaming = [], catalogs = [], streamState = key ? "problem" : "off";')
replace('else streaming = await streamingSection(follow, key, now, get, catalogs);','else { streaming = await streamingSection(follow, key, now, get, catalogs); streamState = "ok"; }')
replace('const result = { sent: false, dry, preview, plan, msg, notes };','''let g=0; try { g=Date.parse(JSON.parse(env.CV_FOLLOW_JSON).g)||0; } catch {}
  const result = { sent: false, dry, preview, plan, msg, notes, generatedAt: Date.now(), states: { ep: follow.shows.length ? (eps.failed.length ? "partial" : "ok") : "off", sv: streamState }, followAge: g, followCount: follow.shows.length+follow.movies.length };''')
replace('const picked = new Set(chosen.map((c) => c.k + "|" + c.key)), rest = [];','const picked = new Set(chosen.map((c) => c.k + "|" + c.key)), rest = [], restIds = [];')
replace('rest.push(icon[k] + x.text);','{ rest.push(icon[k] + x.text); restIds.push(k + "|" + x.key); }')
replace('more, rest, leavingOther, total','more, rest, restIds, leavingOther, total')
q=Path('digest/run-and-save.mjs'); t=q.read_text(encoding='utf-8')
needle='  return { id: "g" + now, at: now, pv: !!r.preview, title: r.msg.title, lines: r.msg.message.split("\\n"), x: extra, m };'
if t.count(needle)!=1: raise SystemExit('Unexpected save-wrapper source; no files written')
t=t.replace(needle,'''  Object.assign(m,{w:"digest-v166",s:4,gen:r.generatedAt||now,fa:r.followAge||0,fc:r.followCount||0,ep:r.states?.ep,sv:r.states?.sv});
  const ids = { headline:(r.plan.chosen||[]).map(x=>x.k+"|"+x.key), extra:(r.plan.restIds||[]).slice(0,40) };
  return { id: "g" + now, at: now, pv: !!r.preview, title: r.msg.title, lines: r.msg.message.split("\\n"), x: extra, m, ids };''')
p.write_text(s,encoding='utf-8');q.write_text(t,encoding='utf-8')
