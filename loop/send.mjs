// Sends The Loop's waiting push notifications. Run by .github/workflows/loop-send.yml every few minutes.
// LOOP_SENDER (a GitHub Actions secret, made in the planner's Loop tab) = {"pub":..., "priv":..., "out":...}
import fs from 'node:fs';
import * as wp from 'web-push';
const webpush = wp.default || wp;

const S = JSON.parse(process.env.LOOP_SENDER || '{}');
if (!S.pub || !S.priv || !S.out) { console.log('LOOP_SENDER is not set up.'); process.exit(0); }
const cfg = fs.readFileSync(new URL('../config.js', import.meta.url), 'utf8');
const key = (cfg.match(/apiKey:\s*"([^"]+)"/) || [])[1], project = (cfg.match(/projectId:\s*"([^"]+)"/) || [])[1];
const HOST = process.env.LOOP_FIRESTORE || 'https://firestore.googleapis.com';
const root = `${HOST}/v1/projects/${project}/databases/(default)/documents`;
const base = `${root}/loopOut/${S.out}`;
webpush.setVapidDetails('https://chalklinesg.github.io/PlannerMark/loop/', S.pub, S.priv);

const val = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(val) : 'mapValue' in v ? obj(v.mapValue.fields || {}) : null;
const obj = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, val(v)]));
const enc = v => typeof v === 'number' ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) };
async function call(url, opt = {}) {
  const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'key=' + key, { ...opt, headers: { 'content-type': 'application/json' } });
  if (!r.ok) throw new Error((opt.method || 'GET') + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}
let sent = 0, gone = 0, failed = 0;
const res = await call(`${base}/q?pageSize=50`);
for (const d of res.documents || []) {
  const job = obj(d.fields || {});
  const payload = JSON.stringify({ title: job.title || 'The Loop', body: job.body || '', tab: job.tab || '', tag: job.tag || undefined });
  const retry = [];
  for (const s of job.subs || []) {
    try { await webpush.sendNotification(JSON.parse(s.sub), payload, { TTL: 86400 * 3, urgency: 'normal' }); sent++; }
    catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) { gone++; try { await call(`${base}/dead`, { method: 'POST', body: JSON.stringify({ fields: { sid: enc(s.sid || ''), id: enc(s.id || ''), at: enc(Date.now()) } }) }); } catch (x) {} }
      else { failed++; retry.push(s); }
    }
  }
  if (retry.length && (job.tries || 0) < 3) {
    const subs = { arrayValue: { values: retry.map(s => ({ mapValue: { fields: { sid: enc(s.sid || ''), id: enc(s.id || ''), sub: enc(s.sub) } } })) } };
    await call(HOST + '/v1/' + d.name + '?updateMask.fieldPaths=subs&updateMask.fieldPaths=tries', { method: 'PATCH', body: JSON.stringify({ fields: { subs, tries: enc((job.tries || 0) + 1) } }) });
  } else await call(HOST + '/v1/' + d.name, { method: 'DELETE' });
}
await call(`${base}/hb/last`, { method: 'PATCH', body: JSON.stringify({ fields: { at: enc(Date.now()), sent: enc(sent), failed: enc(failed) } }) });
console.log(`Jobs ${(res.documents || []).length}, sent ${sent}, expired ${gone}, failed ${failed}`);
