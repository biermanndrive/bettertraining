/* Better Training – Version 1
   Lokale Daten (IndexedDB) mit optionalem Sync über Supabase. */
(() => {
'use strict';

/* ---------- Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const now = () => Date.now();
const num = (v) => (v === '' || v == null ? NaN : parseFloat(String(v).replace(',', '.')));
const fin = (n) => typeof n === 'number' && isFinite(n);
const fmtN = (n, d = 1) => (fin(n) ? n.toLocaleString('de-DE', { maximumFractionDigits: d }) : '–');
const pad = (n) => String(n).padStart(2, '0');
const fmtDur = (ms) => { let s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); s %= 60; return h ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s); };
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const fmtDate = (t) => { const d = new Date(t); return WD[d.getDay()] + ', ' + d.getDate() + '. ' + MON[d.getMonth()]; };
const fmtTime = (t) => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const dayKey = (t) => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const toLocalInput = (t) => { const d = new Date(t); return dayKey(t) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const timeToday = (hhmm, base = now()) => { const [h, m] = String(hhmm).split(':').map(Number); const d = new Date(base); if (!fin(h)) return base; d.setHours(h, m || 0, 0, 0); return d.getTime(); };
const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const splitList = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

const CATS = ['Push', 'Pull', 'Legs', 'Frei'];
const LIB_CATS = ['Push', 'Pull', 'Legs', 'Core', 'Cardio', 'Sonstiges'];
const TAGS = ['Normal', 'Aufwärmen', 'Power', 'All-Out'];
const UNITS = { kg: { l: 'kg', name: 'kg gesamt' }, kgh: { l: 'kg/Hantel', name: 'kg pro Hantel' }, stufe: { l: 'Stufe', name: 'Stufe' }, bw: { l: '+kg', name: 'Körpergewicht + Zusatz' } };
const CARDIO = ['Laufband', 'Fahrrad', 'Crosstrainer', 'Rudergerät', 'Stepper'];
const BREAKS = ['Toilettenpause', 'Trinken', 'Gespräch', 'Handy', 'Sonstiges'];
const FT = { num: 'Zahl', choice: 'Auswahl', text: 'Text', na: 'nicht zutreffend' };
const DISTRACT = ['Handy', 'Sonstiges', 'In Gedanken', 'Keine'];
const SORE = ['In Ordnung', 'Leicht', 'Stark'];

const svg = (inner, size = 22, sw = 1.9) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const I = {
  plus: (s = 22) => svg('<path d="M12 5v14M5 12h14"/>', s, 2.4),
  gear: (s = 21) => svg('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>', s),
  dumbbell: (s = 24) => svg('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>', s),
  home: (s = 24) => svg('<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>', s),
  chart: (s = 24) => svg('<path d="M4 19h16"/><path d="M5 15l4.5-4.5 3.5 3 6-7"/><path d="M15 6.5h4v4"/>', s),
  check: (s = 20) => svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', s, 2.6),
  close: (s = 16) => svg('<path d="M6 6l12 12M18 6 6 18"/>', s, 2.4),
  back: (s = 18) => svg('<path d="m15 6-6 6 6 6"/>', s, 2.4),
  chev: (s = 14) => svg('<path d="m9 6 6 6-6 6"/>', s, 2.4),
  run: (s = 22) => svg('<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-5.5L14 17v4M7 11l3-3 4 2 2.5 2.5M11.5 15.5 12 10"/>', s),
  stretch: (s = 22) => svg('<circle cx="12" cy="4.5" r="1.8"/><path d="M12 7.5v6l-4 7M12 13.5l4 7M4.5 9.5l7.5 1 7.5-3"/>', s),
  pause: (s = 22) => svg('<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>', s),
  timer: (s = 20) => svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>', s, 2),
  sliders: (s = 18) => svg('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', s, 2),
  trend: (s = 18) => svg('<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>', s, 2),
  play: (s = 18) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>'
};

/* ---------- Daten ---------- */
let S = null;
const CFG = window.BT_CONFIG || {};

function normEx(e) {
  return {
    id: e.id || uid(), name: e.name || 'Übung', category: e.category || 'Sonstiges',
    primary: e.primary || [], secondary: e.secondary || [], description: e.description || '', cues: e.cues || '',
    machineNo: e.machineNo || '', unit: e.unit || 'kg', dir: e.dir || 'up', unilateral: !!e.unilateral,
    settingFields: e.settingFields || [], lastSettings: e.lastSettings || {}, machineId: e.machineId || '',
    repMin: e.repMin || 8, repMax: e.repMax || 12, step: e.step || 2.5, needsInfo: !!e.needsInfo,
    ...(e.u ? { u: e.u, _h: e._h } : {})
  };
}
const seedExercises = () => (window.SEED_EXERCISES || []).map((e) => normEx({ ...e, id: 'seed-' + slug(e.name) }));
function freshState() {
  return { v: 1, settings: { pauseSec: 120, wakeLock: true, autoNext: true, lastExportAt: 0 }, settingsU: 0, exercises: seedExercises(), machines: [], workouts: [], body: [], activeWorkoutId: null, activeU: 0, deleted: {} };
}
function upgrade(s) {
  const f = freshState();
  s = { ...f, ...s, settings: { ...f.settings, ...(s.settings || {}) } };
  s.deleted = s.deleted || {};
  const have = new Set(s.exercises.map((e) => e.id));
  for (const e of f.exercises) if (!have.has(e.id) && !s.deleted[e.id]) s.exercises.push(e);
  s.exercises = s.exercises.map(normEx);
  migrateMachines(s);
  return s;
}
function normMachine(m) {
  return { id: m.id || uid(), name: m.name || 'Maschine', no: m.no || '', fields: (m.fields || []).map((f) => ({ name: f.name || '', type: FT[f.type] ? f.type : 'num', options: f.options || [] })), lastSettings: m.lastSettings || {}, ...(m.u ? { u: m.u, _h: m._h } : {}) };
}
/* Bisherige Einstellungsfelder und Gerätenummern der Übungen werden einmalig zu eigenen Maschinen. Die Kennung ist fest, damit mehrere Geräte dieselbe Maschine bilden. */
function migrateMachines(s) {
  s.machines = (s.machines || []).map(normMachine);
  const have = new Set(s.machines.map((m) => m.id));
  for (const e of s.exercises) {
    if (e.machineId) continue;
    const fl = e.settingFields || [];
    if (!e.machineNo && !fl.length) continue;
    const id = 'm-' + e.id;
    if ((s.deleted || {})[id]) continue;
    if (!have.has(id)) {
      const fields = fl.map((f) => (/polster/i.test(f) && /beinbeug|beinstreck/i.test(e.name) ? { name: f, type: 'choice', options: ['S', 'M', 'L'] } : { name: f, type: 'num' }));
      if (/beinbeug/i.test(e.name)) fields.push({ name: 'Sitzpolster', type: 'na' });
      s.machines.push(normMachine({ id, name: e.name, no: e.machineNo, fields, lastSettings: e.lastSettings }));
      have.add(id);
    }
    e.machineId = id;
  }
}
const mById = (id) => (id ? S.machines.find((m) => m.id === id) : null);
const machNo = (e) => { const m = mById(e.machineId); return (m && m.no) || e.machineNo || ''; };
function remember(b, k, v) { const ex = exById(b.exerciseId); if (!ex) return; (mById(ex.machineId) || ex).lastSettings[k] = v; }
function rememberAll(b) { for (const [k, v] of Object.entries(b.settings || {})) if (v !== '') remember(b, k, v); }

/* Jede Änderung an einem Eintrag bekommt einen Zeitstempel – darüber wird beim Sync zusammengeführt. */
function stamp() {
  const t = now();
  for (const c of ['exercises', 'machines', 'workouts', 'body']) {
    for (const it of S[c]) {
      const { u, _h, ...rest } = it;
      const h = hash(JSON.stringify(rest));
      if (h !== _h) { it._h = h; it.u = t; }
    }
  }
  const sh = hash(JSON.stringify(S.settings));
  if (sh !== S._sh) { S._sh = sh; S.settingsU = t; }
  if (S.activeWorkoutId !== S._aid) { S._aid = S.activeWorkoutId; S.activeU = t; }
}
function merge(L, R) {
  const del = { ...(R.deleted || {}) };
  for (const [k, v] of Object.entries(L.deleted || {})) del[k] = Math.max(del[k] || 0, v);
  const out = { ...L, deleted: del };
  for (const c of ['exercises', 'machines', 'workouts', 'body']) {
    const m = new Map();
    for (const it of R[c] || []) m.set(it.id, it);
    for (const it of L[c] || []) { const o = m.get(it.id); if (!o || (it.u || 0) >= (o.u || 0)) m.set(it.id, it); }
    out[c] = [...m.values()].filter((it) => !(del[it.id] && del[it.id] >= (it.u || 0)));
  }
  if ((R.settingsU || 0) > (L.settingsU || 0)) { out.settings = { ...L.settings, ...R.settings }; out.settingsU = R.settingsU; out._sh = hash(JSON.stringify(out.settings)); }
  if ((R.activeU || 0) > (L.activeU || 0)) { out.activeWorkoutId = R.activeWorkoutId; out.activeU = R.activeU; out._aid = R.activeWorkoutId; }
  out.exercises = out.exercises.map(normEx);
  migrateMachines(out);
  out.workouts.sort((a, b) => a.startAt - b.startAt);
  return out;
}
function removeItem(coll, id) { S.deleted[id] = now(); S[coll] = S[coll].filter((x) => x.id !== id); }

/* Speicher: IndexedDB, sonst localStorage */
let idb = null;
const openIdb = () => new Promise((res) => { try { const r = indexedDB.open('bettertraining', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
const idbGet = (k) => new Promise((res) => { if (!idb) return res(null); try { const q = idb.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null); } catch (e) { res(null); } });
const idbSet = (k, v) => new Promise((res) => { if (!idb) return res(false); try { const tx = idb.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(true); tx.onerror = () => res(false); } catch (e) { res(false); } });

async function load() {
  idb = await openIdb();
  let s = await idbGet('state');
  if (!s) { try { s = JSON.parse(localStorage.getItem('bt-state') || 'null'); } catch (e) { s = null; } }
  S = s ? upgrade(s) : freshState();
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* egal */ }
}
let saveTimer = null;
async function persistNow() {
  clearTimeout(saveTimer); saveTimer = null;
  const plain = JSON.parse(JSON.stringify(S));
  const ok = await idbSet('state', plain);
  if (!ok) { try { localStorage.setItem('bt-state', JSON.stringify(plain)); } catch (e) { toast('Speichern fehlgeschlagen'); } }
}
function save() {
  stamp();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistNow, 250);
  scheduleSync();
}

/* ---------- Supabase-Sync ---------- */
let sb = null, session = null, authReady = false;
const sync = { busy: false, last: 0, err: '', timer: null, retry: null };
function initSupabase() {
  if (!CFG.supabaseUrl || !CFG.supabaseKey || !window.supabase) return;
  try {
    sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    sb.auth.getSession().then(({ data }) => { session = data.session; authReady = true; if (session) runSync(); updateSyncStatus(); if (!session) safeRender(); });
    sb.auth.onAuthStateChange((ev, s) => { const was = !!session; session = s; if (s && !was) runSync(); if (UI.sheet && UI.sheet.type === 'settings') render(); else if (!!s !== was) safeRender(); });
  } catch (e) { sb = null; }
}
function scheduleSync() { if (!sb || !session) return; clearTimeout(sync.timer); sync.timer = setTimeout(runSync, 1500); }
async function runSync() {
  if (!sb || !session || sync.busy) return;
  sync.busy = true; updateSyncStatus();
  try {
    stamp();
    const { data, error } = await sb.from('training_state').select('data').eq('user_id', session.user.id).maybeSingle();
    if (error) throw error;
    const before = JSON.stringify(S);
    if (data && data.data) S = merge(S, data.data);
    const after = JSON.stringify(S);
    if (after !== before) { await persistNow(); safeRender(); }
    if (!data || JSON.stringify(data.data) !== after) {
      const { error: e2 } = await sb.from('training_state').upsert({ user_id: session.user.id, data: JSON.parse(after), updated_at: new Date().toISOString() });
      if (e2) throw e2;
    }
    sync.last = now(); sync.err = '';
  } catch (e) {
    sync.err = (e && e.message) || String(e);
    clearTimeout(sync.retry); sync.retry = setTimeout(runSync, 20000);
  } finally { sync.busy = false; updateSyncStatus(); }
}
function syncText() {
  if (!session) return 'Nicht angemeldet. Daten liegen nur auf diesem Gerät.';
  if (sync.busy) return 'Synchronisiere …';
  if (sync.err) return 'Fehler beim Sync: ' + sync.err;
  return sync.last ? 'Synchronisiert um ' + fmtTime(sync.last) : 'Noch nicht synchronisiert';
}
function updateSyncStatus() { const el = $('[data-t=sync]'); if (el) el.textContent = syncText(); }

/* ---------- Abfragen ---------- */
const exById = (id) => S.exercises.find((e) => e.id === id);
const wById = (id) => S.workouts.find((w) => w.id === id);
const activeW = () => (S.activeWorkoutId ? wById(S.activeWorkoutId) : null);
const finished = () => S.workouts.filter((w) => w.endAt).sort((a, b) => b.startAt - a.startAt);
const curW = () => (UI.editId ? wById(UI.editId) : activeW());
const blockName = (b) => (b.exerciseId && exById(b.exerciseId) ? exById(b.exerciseId).name : b.name || 'Übung');
const isWorking = (s) => s.tag !== 'Aufwärmen';
function setReps(s, ex) {
  if (ex && ex.unilateral) { const a = num(s.repsL), b = num(s.repsR); return fin(a) && fin(b) ? Math.min(a, b) : fin(a) ? a : b; }
  return num(s.reps);
}
const setFilled = (s, ex) => fin(setReps(s, ex));
const setDone = (s, ex) => !!s.doneAt || setFilled(s, ex);
function unitL(ex) { return UNITS[ex ? ex.unit : 'kg'] ? UNITS[ex.unit].l : 'kg'; }
function valStr(v, ex) {
  if (!ex) return fmtN(v) + ' kg';
  if (ex.unit === 'stufe') return 'Stufe ' + fmtN(v);
  if (ex.unit === 'bw') return fin(v) && v > 0 ? '+' + fmtN(v) + ' kg' : 'Körpergewicht';
  if (ex.unit === 'kgh') return fmtN(v) + ' kg/Hantel';
  return fmtN(v) + ' kg';
}
function history(exId, excludeId) {
  const out = [];
  for (const w of finished()) {
    if (w.id === excludeId) continue;
    for (const b of w.blocks) if (b.type === 'exercise' && b.exerciseId === exId && b.sets.some((s) => setFilled(s, exById(exId)))) { out.push({ w, b }); break; }
  }
  return out;
}
function score(b, ex) {
  let best = -Infinity;
  for (const s of b.sets) {
    if (!isWorking(s)) continue;
    const r = setReps(s, ex), v = num(s.value);
    if (!fin(r)) continue;
    let sc;
    if (ex.dir === 'down') sc = -(fin(v) ? v : 0) * 1000 + r;
    else if (ex.unit === 'bw') sc = (fin(v) ? v : 0) * (1 + r / 30) + r * 0.01;
    else sc = fin(v) ? v * (1 + r / 30) : r * 0.01;
    best = Math.max(best, sc);
  }
  return best;
}
function avgFor(ex, idx, wid) {
  const h = history(ex.id, wid).filter(({ b }) => b.sets[idx] && setFilled(b.sets[idx], ex)).slice(0, 3);
  if (!h.length) return '';
  const r = h.map(({ b }) => setReps(b.sets[idx], ex));
  const v = h.map(({ b }) => num(b.sets[idx].value)).filter(fin);
  const ar = r.reduce((a, c) => a + c, 0) / r.length;
  let s = 'Ø ' + fmtN(ar, 0) + ' Wdh';
  if (v.length) s += ' · ' + valStr(v.reduce((a, c) => a + c, 0) / v.length, ex);
  return s;
}
function suggest(ex, wid) {
  const h = history(ex.id, wid);
  if (!h.length) return { t: 'Erstes Mal: Wähle ein Gewicht für ' + ex.repMin + '–' + ex.repMax + ' Wdh', s: 'Ab dem nächsten Training schlägt die App Steigerungen vor.' };
  const ws = h[0].b.sets.filter((s) => isWorking(s) && setFilled(s, ex));
  if (!ws.length) return null;
  const vals = ws.map((s) => num(s.value)).filter(fin);
  const top = vals.length ? (ex.dir === 'down' ? Math.min(...vals) : Math.max(...vals)) : NaN;
  const reps = ws.map((s) => setReps(s, ex));
  if (reps.every((r) => r >= ex.repMax)) {
    if (ex.unit === 'bw' && !fin(top)) return { t: 'Vorschlag: Zusatzgewicht +' + fmtN(ex.step) + ' kg', s: 'Letztes Mal alle Arbeitssätze mit ' + ex.repMax + '+ Wdh.', v: ex.step };
    const nv = ex.dir === 'down' ? Math.max(0, top - ex.step) : top + ex.step;
    return { t: 'Vorschlag: ' + valStr(nv, ex) + ' × ' + ex.repMin + '–' + ex.repMax, s: 'Letztes Mal alle Arbeitssätze mit ' + ex.repMax + '+ Wdh bei ' + valStr(top, ex) + (ex.dir === 'down' ? ', also eine Stufe weniger Unterstützung' : ', also +' + fmtN(ex.step) + ' ' + (ex.unit === 'stufe' ? 'Stufe' : 'kg')), v: nv };
  }
  const target = reps.map((r) => Math.min(ex.repMax, r + 1));
  return { t: 'Vorschlag: ' + (fin(top) ? valStr(top, ex) : 'gleiches Gewicht') + ', je 1 Wdh mehr', s: 'Ziel ' + target.join(' / ') + ' Wdh (letztes Mal ' + reps.join(' / ') + ')', v: top, reps: target };
}
function stagnates(ex, wid) {
  const h = history(ex.id, wid);
  if (h.length < 4) return false;
  const sc = h.map(({ b }) => score(b, ex));
  const before = Math.max(...sc.slice(3));
  return sc.slice(0, 3).every((x) => x <= before);
}
function lastDone(w) {
  let t = 0;
  for (const b of w.blocks) {
    if (b.type === 'exercise') for (const s of b.sets) if (s.doneAt) t = Math.max(t, s.doneAt);
    if (b.type === 'break' && b.endAt) t = Math.max(t, b.endAt);
  }
  return t;
}
function counts(w) {
  let ex = 0, sets = 0;
  for (const b of w.blocks) if (b.type === 'exercise') { ex++; const e = exById(b.exerciseId); sets += b.sets.filter((s) => setDone(s, e)).length; }
  return { ex, sets };
}
const countsText = (w) => { const c = counts(w); return fmtTime(w.startAt) + (w.category && w.category !== 'Frei' ? ' · ' + w.category : '') + ' · ' + c.ex + ' Üb · ' + c.sets + ' Sätze'; };
function volume(w) {
  let v = 0;
  for (const b of w.blocks) {
    if (b.type !== 'exercise') continue;
    const ex = exById(b.exerciseId);
    if (!ex || ex.unit === 'stufe' || ex.unit === 'bw') continue;
    for (const s of b.sets) { const r = setReps(s, ex), kg = num(s.value); if (isWorking(s) && fin(r) && fin(kg)) v += r * kg; }
  }
  return v;
}
function blockSummary(b) {
  if (b.type === 'exercise') {
    const ex = exById(b.exerciseId);
    const f = b.sets.filter((s) => setFilled(s, ex));
    if (!f.length) return b.sets.length + ' Sätze geplant';
    const vals = f.map((s) => num(s.value)).filter(fin);
    const top = vals.length ? (ex && ex.dir === 'down' ? Math.min(...vals) : Math.max(...vals)) : NaN;
    return f.length + ' Sätze' + (fin(top) ? ' · ' + valStr(top, ex) : '') + ' · ' + f.map((s) => setReps(s, ex)).join(' / ') + ' Wdh';
  }
  if (b.type === 'cardio') return [b.km ? b.km + ' km' : '', b.duration ? b.duration + ' min' : '', b.incline ? 'Steigung ' + b.incline : '', b.speed ? b.speed + ' km/h' : ''].filter(Boolean).join(' · ') || 'Noch keine Werte';
  if (b.type === 'stretch') return [b.what, b.duration ? b.duration + ' min' : ''].filter(Boolean).join(' · ') || 'Dehnen';
  if (b.type === 'break') return b.kind + ' · ' + fmtDur((b.endAt || now()) - b.startAt);
  return '';
}

/* ---------- UI-Zustand ---------- */
const UI = { tab: 'home', sheet: null, editId: null, open: {}, setOpen: {}, showAll: false, prog: { view: 'ex', ex: null, metric: null }, auth: { email: '', pass: '', msg: '' }, beeped: 0, pendingRender: false, showGoal: false, skipLogin: false, noteOpen: {}, autoT: null };

/* ---------- Rendering ---------- */
const gated = () => !!(sb && authReady && !session && !UI.skipLogin);
function viewLogin() {
  return `<header class="page-head"><div><p class="eyebrow">Better Training</p><h1 class="title">Anmelden</h1></div></header>
    <section class="card" style="display:flex;flex-direction:column;gap:10px"><p class="small muted" style="margin:0">Alle Trainings werden automatisch in deinem Konto gespeichert. So gehen sie nicht verloren, auch wenn du die App entfernst oder das Handy wechselst.</p>
    <input class="inp" type="email" autocomplete="username" placeholder="E-Mail" data-in="auth" data-k="email" value="${esc(UI.auth.email)}">
    <input class="inp" type="password" autocomplete="current-password" placeholder="Passwort (mind. 6 Zeichen)" data-in="auth" data-k="pass" value="${esc(UI.auth.pass)}">
    <div class="grid2"><button type="button" class="btn primary" data-a="login">Anmelden</button><button type="button" class="btn" data-a="signup">Konto erstellen</button></div>
    ${UI.auth.msg ? `<p class="small" style="margin:0">${esc(UI.auth.msg)}</p>` : ''}</section>
    <button type="button" class="bnote" style="text-align:center" data-a="skiplogin">Ohne Anmeldung weiter (nicht gesichert)</button>`;
}
const authRender = () => { if (gated()) render(); else renderSheet(); };
function render() {
  const y = window.scrollY;
  const v = $('#view');
  if (gated()) { v.innerHTML = viewLogin(); $('#tabbar').innerHTML = ''; $('#sheet').innerHTML = ''; window.scrollTo(0, 0); return; }
  v.innerHTML = UI.tab === 'home' ? viewHome() : UI.tab === 'training' ? viewTraining() : viewProgress();
  renderTabbar();
  renderSheet();
  window.scrollTo(0, y);
  tick();
}
function safeRender() {
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { UI.pendingRender = true; return; }
  render();
}
function renderTabbar() {
  const live = !!activeW();
  const tab = (id, label, icon) => `<button type="button" class="tab" data-a="tab" data-t="${id}" ${UI.tab === id ? 'aria-current="page"' : ''}>${icon}<span>${label}</span>${id === 'training' && live ? '<i class="live-dot"></i>' : ''}</button>`;
  $('#tabbar').innerHTML = tab('training', 'Training', I.dumbbell()) + tab('home', 'Home', I.home()) + tab('progress', 'Progress', I.chart());
}

/* Home */
function viewHome() {
  const a = activeW();
  const today = new Date();
  const dateStr = today.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  let h = `<header class="page-head"><div><p class="eyebrow">${esc(dateStr)}</p><h1 class="title">Home</h1></div>
    <div class="head-actions"><button type="button" class="icon-btn" data-a="sheet" data-s="settings" aria-label="Einstellungen">${I.gear()}</button>
    <button type="button" class="icon-btn primary" data-a="plus" aria-label="${a ? 'Zum laufenden Training' : 'Neues Training starten'}" style="color:#fff">${I.plus()}</button></div></header>`;
  if (a) h += `<button type="button" class="live" data-a="tab" data-t="training"><span class="dot"></span><span class="grow"><span class="b">Training läuft</span><span class="muted small" style="display:block">${esc(a.category)} · seit ${fmtTime(a.startAt)}</span></span><span class="b num" data-t="home-total">0:00</span>${I.chev()}</button>`;

  if (sb && authReady && !session) h += `<button type="button" class="warn-banner" data-a="sheet" data-s="settings"><span class="b">Nicht gesichert</span><span class="small" style="display:block">Deine Trainings liegen nur auf diesem Gerät und gehen verloren, wenn du die App entfernst. Tippe hier zum Anmelden.</span></button>`;

  if (session) h += sync.err ? `<div class="warn-banner"><span class="b">Sicherung fehlgeschlagen</span><span class="small" style="display:block">Deine Daten sind auf diesem Gerät sicher. Die App versucht es automatisch erneut. ${esc(sync.err)}</span></div>` : `<p class="tiny muted" style="margin:0 4px 10px" data-t="sync">${esc(syncText())}</p>`;

  // Woche
  const mon = new Date(today); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  const trained = new Set(S.workouts.map((w) => dayKey(w.startAt)));
  let wk = 0, days = '';
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon); d.setDate(mon.getDate() + i);
    const k = dayKey(d), done = trained.has(k), isT = k === dayKey(today);
    if (done) wk++;
    days += `<div class="d"><span>${WD[d.getDay()]}</span><span class="c ${done ? 'done' : ''} ${isT ? 'today' : ''}">${d.getDate()}</span></div>`;
  }
  h += `<section class="card"><div class="card-h"><h2>Diese Woche</h2><span class="small muted">${wk} ${wk === 1 ? 'Training' : 'Trainings'}</span></div><div class="week">${days}</div></section>`;

  const open = S.exercises.filter((e) => e.needsInfo);
  if (open.length) h += `<section class="card"><div class="card-h"><h2>Übungen nachtragen</h2><span class="small muted">${open.length}</span></div>
    <div class="stack" style="gap:0">${open.map((e) => `<button type="button" class="pick" data-a="exedit" data-id="${e.id}"><span><span class="b">${esc(e.name)}</span><span class="tiny muted" style="display:block">Muskeln, Einheit und Hinweise ergänzen</span></span>${I.chev()}</button>`).join('')}</div></section>`;

  const list = finished();
  const shown = UI.showAll ? list : list.slice(0, 8);
  h += `<section class="card" style="padding-bottom:6px"><div class="card-h" style="margin-bottom:2px"><h2>Letzte Trainings</h2>${list.length > 8 ? `<button type="button" class="btn link small" data-a="showall">${UI.showAll ? 'Weniger' : 'Alle ' + list.length}</button>` : ''}</div>`;
  if (!list.length) h += `<p class="empty">Noch keine Trainings. Starte dein erstes mit „+“.</p>`;
  for (const w of shown) {
    const c = counts(w);
    h += `<button type="button" class="w-row" data-a="detail" data-id="${w.id}"><span class="badge">${esc(({ Push: 'Ps', Pull: 'Pl', Legs: 'L', Frei: 'F' })[w.category] || w.category.slice(0, 2))}</span>
      <span class="grow"><span class="b it" style="display:block;font-size:16px">${esc(w.category)}</span><span class="small muted">${fmtDate(w.startAt)} · ${fmtTime(w.startAt)}</span></span>
      <span style="text-align:right"><span class="b" style="display:block">${Math.round((w.endAt - w.startAt) / 60000)} min</span><span class="tiny muted">${c.ex} ${c.ex === 1 ? 'Übung' : 'Übungen'} · ${c.sets} Sätze</span></span></button>`;
  }
  h += `</section>`;

  const lw = [...S.body].filter((b) => fin(num(b.weight))).sort((a, b) => b.date.localeCompare(a.date))[0];
  const lf = [...S.body].filter((b) => fin(num(b.fat))).sort((a, b) => b.date.localeCompare(a.date))[0];
  h += `<section class="card"><div class="card-h"><h2>Körper</h2><button type="button" class="btn sm" data-a="sheet" data-s="body">Eintragen</button></div>
    <div class="grid2"><div class="tile"><div class="l">Gewicht${lw ? ' · ' + esc(fmtDate(lw.date)) : ''}</div><div class="v">${lw ? fmtN(num(lw.weight)) : '–'} <span class="small muted">kg</span></div></div>
    <div class="tile"><div class="l">Körperfett${lf ? ' · ' + esc(fmtDate(lf.date)) : ''}</div><div class="v">${lf ? fmtN(num(lf.fat)) : '–'} <span class="small muted">%</span></div></div></div></section>`;
  return h;
}

/* Training */
function viewTraining() {
  const w = curW();
  if (!w) {
    return `<header class="page-head"><div><p class="eyebrow">Kein Training aktiv</p><h1 class="title">Training</h1></div></header>
      <section class="card" style="text-align:center;padding:28px 18px"><p class="muted" style="margin:0 0 16px">Starte eine neue Einheit. Timer und Pausen laufen dann automatisch.</p>
      <button type="button" class="btn primary block" data-a="sheet" data-s="start">${I.play()} Neues Training</button></section>`;
  }
  const edit = !!UI.editId;
  let h = '';
  if (edit) {
    h += `<header class="t-head"><div class="row between"><div><h1 class="t-cat">${esc(w.category)} bearbeiten</h1><p class="small muted" style="margin:2px 0 0">${fmtDate(w.startAt)}</p></div>
      <button type="button" class="btn primary sm" data-a="editdone">Fertig</button></div>
      <div class="grid2"><label class="f">Start<input class="inp" type="datetime-local" data-in="wtime" data-k="startAt" value="${toLocalInput(w.startAt)}"></label>
      <label class="f">Ende<input class="inp" type="datetime-local" data-in="wtime" data-k="endAt" value="${toLocalInput(w.endAt || now())}"></label></div></header>`;
  } else {
    const rest = w.rest;
    h += `<header class="t-head slim">
      <div class="row between" style="gap:10px"><button type="button" class="t-time" data-a="goal" aria-expanded="${UI.showGoal}" aria-label="Zielzeit ein- oder ausblenden"><span class="mid-time" data-t="total">0:00</span></button>
      <p class="small muted grow" style="margin:0;text-align:center" data-t="counts">${esc(countsText(w))}</p>
      <div class="row" style="gap:6px"><button type="button" class="icon-btn sm" data-a="menu" aria-label="Maschine und Übung">${I.gear(18)}</button><button type="button" class="icon-btn sm" data-a="sheet" data-s="pause" aria-label="Pausenzeit einstellen">${I.sliders()}</button></div></div>
      ${UI.showGoal ? `<div><div class="row between tiny muted" style="margin-bottom:6px"><span>Ziel ${w.targetMin} min</span><span data-t="left"></span></div><div class="bar" data-t="goalbar"><i></i></div></div>` : ''}
      ${rest ? `<div class="pause idle" data-t="pausebox"><span class="accent">${I.timer()}</span><div class="grow"><div class="row between" style="align-items:baseline"><span class="small b accent" data-t="pauselbl">Pause</span>
      <span class="num"><span class="b" style="font-size:18px" data-t="pause">–</span><span class="small muted"> / ${fmtDur(S.settings.pauseSec * 1000)}</span></span></div><div class="bar"><i data-t="pausebar"></i></div></div></div>
      <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn sm" data-a="rest" data-v="hold">${rest.held != null ? 'Weiter' : 'Anhalten'}</button><button type="button" class="btn sm" data-a="rest" data-v="restart">Neu</button><button type="button" class="btn sm danger" data-a="rest" data-v="cancel">Abbrechen</button></div>` : ''}
      </header>`;
  }
  if (!w.blocks.length) h += `<p class="empty">Noch nichts eingetragen. Tippe auf „+“, um eine Übung, Cardio, Dehnen oder eine Pause hinzuzufügen.</p>`;
  const last = w.blocks[w.blocks.length - 1];
  let prevB = null;
  for (const b of w.blocks) { if (prevB) h += stampRow(prevB, b); h += viewBlock(w, b, UI.open[b.id] ?? b === last); prevB = b; }
  h += `<button type="button" class="plus-big" data-a="add" aria-label="Block hinzufügen" style="color:#fff">${I.plus(30)}</button><div class="plus-cap">Block hinzufügen</div>`;
  if (!edit) h += `<button type="button" class="btn outline block" data-a="sheet" data-s="end" style="margin-top:6px">Training beenden</button>`;
  return h;
}

function blockHead(b, icon, done, title, sub, right) {
  return `<button type="button" class="block-h" data-a="toggle" data-b="${b.id}" aria-expanded="${UI.open[b.id] ? 'true' : 'false'}">
    <span class="b-ico ${done ? 'done' : ''}" style="color:${done ? '#fff' : '#D4D4D8'}">${done ? I.check(18) : icon}</span>
    <span class="grow"><span class="b" style="display:block;font-size:15px">${title}</span><span class="small muted">${sub}</span></span>${right || ''}</button>`;
}

function machineSummary(b, ex) {
  const m = mById(ex.machineId), parts = [];
  if (m) {
    if (m.no) parts.push('Gerät ' + m.no);
    for (const f of m.fields) { if (f.type === 'na') continue; const v = (b.settings || {})[f.name]; if (v !== undefined && v !== '') parts.push(f.name + ' ' + v); }
  }
  return parts.join(' · ') || (m ? m.name : 'Maschine und Übung');
}
function blockEnd(b) { let t = 0; if (b.type === 'exercise') for (const x of b.sets) if (x.doneAt) t = Math.max(t, x.doneAt); if (b.endAt) t = Math.max(t, b.endAt); return t; }
function stampRow(p, b) { const e = blockEnd(p); return `<div class="stamp"><span>${fmtTime(b.startAt)}${e && b.startAt > e ? ' · ' + fmtDur(b.startAt - e) + ' nach dem letzten Satz' : ''}</span></div>`; }
function curExBlock() {
  const w = curW(); if (!w) return null;
  const last = w.blocks[w.blocks.length - 1];
  const exs = w.blocks.filter((x) => x.type === 'exercise');
  return [...exs].reverse().find((x) => UI.open[x.id] ?? x === last) || exs[exs.length - 1] || null;
}
function viewBlock(w, b, open) {
  const time = `<span class="tiny muted">${fmtTime(b.startAt)}</span>`;
  if (b.type === 'exercise') {
    const ex = exById(b.exerciseId) || normEx({ name: b.name });
    const allDone = b.sets.length && b.sets.every((s) => s.doneAt);
    if (!open) return `<section class="card flat" data-block="${b.id}">${blockHead(b, I.dumbbell(20), allDone, esc(blockName(b)), esc(blockSummary(b)), (b.tag !== 'Normal' ? `<span class="tag hot">${esc(b.tag)}</span>` : '') + time)}</section>`;
    const sug = UI.editId ? null : suggest(ex, w.id);
    const cols = ex.unilateral ? 3 : 2;
    const lastH = history(ex.id, w.id)[0];
    let h = `<section class="card active" data-block="${b.id}">
      <button type="button" class="block-h" data-a="toggle" data-b="${b.id}" aria-expanded="true" style="align-items:flex-start">
        <span class="grow"><span class="row" style="gap:8px"><span style="width:3px;height:16px;border-radius:2px;background:var(--accent);flex-shrink:0"></span><span class="ex-name">${esc(blockName(b))}</span></span>
        <span class="tiny muted" style="display:block;margin:3px 0 0 11px">${esc([ex.primary.join(', '), ex.secondary.join(', ')].filter(Boolean).join(' · ') || ex.category)}</span></span>
        ${time}</button>`;
    h += `<button type="button" class="mach-row" data-a="menu" data-b="${b.id}">${I.sliders(16)}<span class="grow">${esc(machineSummary(b, ex))}</span>${I.chev(12)}</button>`;
    h += `<div class="chips tagrow" role="group" aria-label="Kennzeichnung">${TAGS.map((t) => `<button type="button" class="chip sm" data-a="btagc" data-b="${b.id}" data-v="${t}" aria-pressed="${b.tag === t}">${t}</button>`).join('')}</div>`;
    h += UI.noteOpen[b.id] ? `<textarea class="inp" data-in="b" data-b="${b.id}" data-k="note" placeholder="Notiz zur Übung">${esc(b.note || '')}</textarea>` : `<button type="button" class="bnote" data-a="bnote" data-b="${b.id}">${b.note ? esc(b.note) : '+ Notiz zur Übung'}</button>`;
    if (ex.cues) h += `<details class="cues"><summary>Worauf achten ${I.chev(12)}</summary><p>${esc(ex.cues)}</p></details>`;
    if (sug) h += `<div class="sugg"><span class="accent" style="margin-top:1px">${I.trend()}</span><div><div class="t">${esc(sug.t)}</div>${sug.s ? `<div class="s">${esc(sug.s)}</div>` : ''}</div></div>`;
    if (!UI.editId && stagnates(ex, w.id)) h += `<div class="warn">Seit 3 Einheiten kein Fortschritt. Optionen: kleiner steigern, Deload mit etwa 10 % weniger Gewicht oder eine Variante der Übung.</div>`;
    h += `<div class="sets-h" style="--cols:${cols}"><span>Satz</span>${ex.unilateral ? '<span>Wdh L</span><span>Wdh R</span>' : '<span>Wdh</span>'}<span>${esc(unitL(ex))}</span><span></span></div>`;
    b.sets.forEach((s, i) => {
      const prev = lastH && lastH.b.sets[i];
      const phR = sug && sug.reps && sug.reps[i] ? sug.reps[i] : prev ? setReps(prev, ex) : ex.repMin;
      const phV = sug && fin(sug.v) ? fmtN(sug.v) : prev && fin(num(prev.value)) ? fmtN(num(prev.value)) : '';
      const xo = UI.setOpen[s.id];
      const avg = avgFor(ex, i, w.id);
      const inp = (k, ph, mode) => `<input class="set-inp" type="text" inputmode="${mode}" autocomplete="off" data-in="set" data-b="${b.id}" data-s="${s.id}" data-k="${k}" value="${esc(s[k] ?? '')}" placeholder="${esc(ph)}" aria-label="${k === 'value' ? esc(unitL(ex)) : 'Wiederholungen'} Satz ${i + 1}">`;
      h += `<div class="set"><div class="set-row" style="--cols:${cols}">
        <button type="button" class="set-no ${s.note || s.tag !== b.tag ? 'has' : ''}" data-a="setx" data-s="${s.id}" aria-label="Details zu Satz ${i + 1}">${i + 1}${s.note ? '<i class="mk"></i>' : ''}</button>
        ${ex.unilateral ? inp('repsL', phR, 'numeric') + inp('repsR', phR, 'numeric') : inp('reps', phR, 'numeric')}
        ${inp('value', phV, 'decimal')}
        <button type="button" class="check ${s.doneAt ? 'on' : ''}" data-a="done" data-b="${b.id}" data-s="${s.id}" aria-pressed="${s.doneAt ? 'true' : 'false'}" aria-label="Satz ${i + 1} fertig">${I.check()}</button></div>
        <div class="set-sub"><span>${s.tag !== 'Normal' ? `<b class="accent">${esc(s.tag)}</b> · ` : ''}${s.stretched ? 'gedehnt · ' : ''}${esc(avg || (s.doneAt ? 'fertig ' + fmtTime(s.doneAt) : ''))}</span><button type="button" data-a="setx" data-s="${s.id}">${xo ? 'Schließen' : s.note ? 'Notiz' : '+ Notiz'}</button></div>`;
      if (s.note && !xo) h += `<div class="set-note">${esc(s.note)}</div>`;
      if (xo) h += `<div class="set-x"><div class="chips">${TAGS.map((t) => `<button type="button" class="chip" data-a="settag" data-b="${b.id}" data-s="${s.id}" data-v="${t}" aria-pressed="${s.tag === t}">${t}</button>`).join('')}</div>
        <textarea class="inp" data-in="set" data-b="${b.id}" data-s="${s.id}" data-k="note" placeholder="Notiz zu Satz ${i + 1}, z. B. besonders schwer">${esc(s.note)}</textarea>
        <div class="row between"><label class="row small"><input type="checkbox" data-in="setchk" data-b="${b.id}" data-s="${s.id}" ${s.stretched ? 'checked' : ''}> In der Pause gedehnt</label>
        <button type="button" class="btn sm danger" data-a="delset" data-b="${b.id}" data-s="${s.id}">Satz löschen</button></div></div>`;
      h += `</div>`;
    });
    h += `<div class="row between wrap"><button type="button" class="add-dashed" data-a="addset" data-b="${b.id}">+ Satz</button>
      <div class="row" style="gap:8px">
      <button type="button" class="btn sm danger" data-a="delblock" data-b="${b.id}">Entfernen</button></div></div>`;
    return h + `</section>`;
  }
  if (b.type === 'cardio') {
    if (!open) return `<section class="card flat" data-block="${b.id}">${blockHead(b, I.run(20), false, esc(b.kind) + (b.tag && b.tag !== 'Normal' ? ` <span class="tiny muted">· ${esc(b.tag)}</span>` : ''), esc(blockSummary(b)), time)}</section>`;
    const f = (k, label, mode, ph) => `<label class="f">${label}<input class="inp" type="text" inputmode="${mode}" data-in="b" data-b="${b.id}" data-k="${k}" value="${esc(b[k] ?? '')}" placeholder="${ph}"></label>`;
    return `<section class="card active" data-block="${b.id}">${blockHead(b, I.run(20), false, 'Cardio', 'seit ' + fmtTime(b.startAt), time)}
      <div class="grid2" style="margin-top:12px"><label class="f">Gerät<select class="inp" data-in="bsel" data-b="${b.id}" data-k="kind">${CARDIO.map((k) => `<option ${b.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <label class="f">Kennzeichnung<select class="inp" data-in="bsel" data-b="${b.id}" data-k="tag">${TAGS.map((t) => `<option ${b.tag === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${f('km', 'Distanz (km)', 'decimal', '1,2')}${f('duration', 'Dauer (min:s)', 'text', '8:11')}${f('incline', 'Steigung', 'decimal', '1,0')}${f('speed', 'Tempo (km/h)', 'decimal', 'optional')}</div>
      <textarea class="inp" style="margin-top:10px" data-in="b" data-b="${b.id}" data-k="note" placeholder="Notiz">${esc(b.note)}</textarea>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button type="button" class="btn sm danger" data-a="delblock" data-b="${b.id}">Entfernen</button></div></section>`;
  }
  if (b.type === 'stretch') {
    if (!open) return `<section class="card flat" data-block="${b.id}">${blockHead(b, I.stretch(20), false, 'Dehnen', esc(blockSummary(b)), time)}</section>`;
    return `<section class="card active" data-block="${b.id}">${blockHead(b, I.stretch(20), false, 'Dehnen', 'seit ' + fmtTime(b.startAt), time)}
      <div class="grid2" style="margin-top:12px"><label class="f">Was<input class="inp" type="text" list="stretch-list" data-in="b" data-b="${b.id}" data-k="what" value="${esc(b.what)}" placeholder="z. B. Brust an der Wand"></label>
      <label class="f">Dauer (min)<input class="inp" type="text" inputmode="decimal" data-in="b" data-b="${b.id}" data-k="duration" value="${esc(b.duration)}" placeholder="2"></label></div>
      <textarea class="inp" style="margin-top:10px" data-in="b" data-b="${b.id}" data-k="note" placeholder="Notiz">${esc(b.note)}</textarea>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button type="button" class="btn sm danger" data-a="delblock" data-b="${b.id}">Entfernen</button></div></section>`;
  }
  if (b.type === 'break') {
    const running = !b.endAt;
    const right = `<span class="b num ${running ? 'accent' : ''}" data-brk="${b.id}">${fmtDur((b.endAt || now()) - b.startAt)}</span>`;
    if (!open) return `<section class="card flat" data-block="${b.id}">${blockHead(b, I.pause(20), false, esc(b.kind), running ? 'läuft seit ' + fmtTime(b.startAt) : fmtTime(b.startAt) + '–' + fmtTime(b.endAt), right)}</section>`;
    return `<section class="card active" data-block="${b.id}">${blockHead(b, I.pause(20), false, esc(b.kind), running ? 'läuft seit ' + fmtTime(b.startAt) : fmtTime(b.startAt) + '–' + fmtTime(b.endAt), right)}
      <textarea class="inp" style="margin-top:12px" data-in="b" data-b="${b.id}" data-k="note" placeholder="Notiz">${esc(b.note)}</textarea>
      <div class="row between" style="margin-top:10px">${running ? `<button type="button" class="btn primary sm" data-a="brkend" data-b="${b.id}">Weiter trainieren</button>` : '<span></span>'}<button type="button" class="btn sm danger" data-a="delblock" data-b="${b.id}">Entfernen</button></div></section>`;
  }
  return '';
}

/* Progress */
function metricsFor(ex) {
  if (ex.unit === 'stufe') return [['stufe', 'Stufe'], ['reps', 'Wdh']];
  if (ex.unit === 'bw') return [['reps', 'Wdh'], ['top', 'Zusatz']];
  return [['e1rm', 'e1RM'], ['top', 'Gewicht'], ['vol', 'Volumen'], ['reps', 'Wdh']];
}
function sessionMetric(b, ex, m) {
  const ws = b.sets.filter((s) => isWorking(s) && setFilled(s, ex));
  if (!ws.length) return NaN;
  const vals = ws.map((s) => num(s.value)).filter(fin);
  const reps = ws.map((s) => setReps(s, ex));
  if (m === 'e1rm') { const e = ws.map((s) => num(s.value) * (1 + setReps(s, ex) / 30)).filter(fin); return e.length ? Math.max(...e) : NaN; }
  if (m === 'top') return vals.length ? Math.max(...vals) : 0;
  if (m === 'stufe') return vals.length ? Math.min(...vals) : NaN;
  if (m === 'vol') return ws.reduce((a, s) => a + (fin(num(s.value)) ? setReps(s, ex) * num(s.value) : 0), 0);
  if (m === 'reps') return Math.max(...reps);
  return NaN;
}
function chartSvg(pts, label) {
  if (!pts.length) return '';
  const W = 330, H = 130, ys = pts.map((p) => p.y), min = Math.min(...ys), max = Math.max(...ys);
  const xy = pts.map((p, i) => [pts.length === 1 ? W / 2 : 6 + (i / (pts.length - 1)) * (W - 12), Math.round(H - 14 - ((p.y - min) / (max - min || 1)) * (H - 34))]);
  const line = 'M' + xy.map((p) => p[0].toFixed(1) + ' ' + p[1]).join(' L');
  const area = line + ` L${xy[xy.length - 1][0].toFixed(1)} ${H - 8} L${xy[0][0].toFixed(1)} ${H - 8} Z`;
  const l = xy[xy.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="${esc(label)}">
    <line x1="0" y1="${H - 8}" x2="${W}" y2="${H - 8}" stroke="rgba(255,255,255,0.10)"/><line x1="0" y1="20" x2="${W}" y2="20" stroke="rgba(255,255,255,0.05)"/>
    ${pts.length > 1 ? `<path d="${area}" fill="rgba(224,58,62,0.14)"/><path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
    <circle cx="${l[0]}" cy="${l[1]}" r="9" fill="rgba(224,58,62,0.35)"/><circle cx="${l[0]}" cy="${l[1]}" r="4.5" fill="#fff" stroke="var(--accent)" stroke-width="2.5"/>
    <text x="0" y="${H + 14}" fill="#8E8E96" font-size="11">${esc(pts[0].l)}</text>${pts.length > 1 ? `<text x="${W}" y="${H + 14}" fill="#8E8E96" font-size="11" text-anchor="end">${esc(pts[pts.length - 1].l)}</text>` : ''}</svg>`;
}
function viewProgress() {
  let h = `<header class="page-head"><div><p class="eyebrow">Deine Entwicklung</p><h1 class="title">Progress</h1></div></header>
    <div class="seg soft" role="group" aria-label="Bereich"><button type="button" data-a="progview" data-v="ex" aria-pressed="${UI.prog.view === 'ex'}">Übungen</button><button type="button" data-a="progview" data-v="body" aria-pressed="${UI.prog.view === 'body'}">Körper</button></div>`;
  if (UI.prog.view === 'body') return h + viewBodyProgress();
  // Übungen mit Daten, zuletzt benutzte zuerst
  const used = [];
  for (const w of finished()) for (const b of w.blocks) if (b.type === 'exercise' && exById(b.exerciseId) && !used.includes(b.exerciseId) && b.sets.some((s) => setFilled(s, exById(b.exerciseId)))) used.push(b.exerciseId);
  if (!used.length) return h + `<section class="card"><p class="empty">Noch keine Daten. Nach deinem ersten Training siehst du hier die Entwicklung jeder Übung.</p></section>`;
  if (!used.includes(UI.prog.ex)) UI.prog.ex = used[0];
  const ex = exById(UI.prog.ex);
  const ms = metricsFor(ex);
  if (!ms.some((m) => m[0] === UI.prog.metric)) UI.prog.metric = ms[0][0];
  const m = UI.prog.metric;
  const hist = history(ex.id).slice(0, 20).reverse();
  const pts = hist.map(({ w, b }) => ({ y: sessionMetric(b, ex, m), l: w.startAt.toString() && (new Date(w.startAt).getDate() + '. ' + MON[new Date(w.startAt).getMonth()]) })).filter((p) => fin(p.y));
  const fmtM = (v) => (m === 'e1rm' || m === 'top' ? (ex.unit === 'bw' ? '+' + fmtN(v) + ' kg' : fmtN(v) + ' kg') : m === 'vol' ? fmtN(v, 0) + ' kg' : m === 'stufe' ? 'Stufe ' + fmtN(v) : fmtN(v, 0) + ' Wdh');
  let delta = '';
  if (pts.length > 1) {
    const d = pts[pts.length - 1].y - pts[0].y;
    const good = m === 'stufe' ? d < 0 : d > 0;
    delta = `<span class="small b" style="color:${good ? 'var(--accent-text)' : 'var(--muted)'}">${d > 0 ? '+' : ''}${m === 'stufe' ? fmtN(d) + ' Stufen' : m === 'reps' ? fmtN(d, 0) + ' Wdh' : fmtN(d) + ' kg'} seit ${esc(pts[0].l)}</span>`;
  }
  let best = null, bestSc = -Infinity;
  for (const { b } of history(ex.id)) for (const s of b.sets) { if (!isWorking(s) || !setFilled(s, ex)) continue; const sc = score({ sets: [s] }, ex); if (sc > bestSc) { bestSc = sc; best = s; } }
  h += `<section class="card stack" style="gap:12px">
    <label class="f" style="color:var(--text)"><span class="sr-only hidden">Übung</span><select class="inp" data-in="progex" style="font-weight:700">${used.map((id) => `<option value="${id}" ${id === ex.id ? 'selected' : ''}>${esc(exById(id).name)}</option>`).join('')}</select></label>
    <div class="chips">${ms.map(([k, l]) => `<button type="button" class="chip" data-a="metric" data-v="${k}" aria-pressed="${m === k}">${l}</button>`).join('')}</div>
    <div class="row" style="align-items:baseline;gap:10px;flex-wrap:wrap"><span class="big-val">${pts.length ? fmtM(pts[pts.length - 1].y) : '–'}</span>${delta}</div>
    ${chartSvg(pts, 'Verlauf ' + ex.name)}
    <div class="grid3"><div class="tile"><div class="l">Bester Satz</div><div class="v" style="font-size:15px">${best ? (fin(num(best.value)) ? (ex.unit === 'stufe' ? 'St. ' : '') + fmtN(num(best.value)) + ' × ' : '') + setReps(best, ex) : '–'}</div></div>
    <div class="tile"><div class="l">Einheiten</div><div class="v" style="font-size:15px">${history(ex.id).length}</div></div>
    <div class="tile"><div class="l">Wdh-Bereich</div><div class="v" style="font-size:15px">${ex.repMin}–${ex.repMax}</div></div></div></section>`;
  // alle Übungen
  const since = now() - 28 * 86400000;
  h += `<section class="card" style="padding-bottom:4px"><div class="card-h" style="margin-bottom:2px"><h2>Alle Übungen</h2><span class="tiny muted">letzte 4 Wochen</span></div>`;
  for (const id of used) {
    const e = exById(id), hs = history(id);
    const mm = metricsFor(e)[0][0];
    const recent = hs.filter(({ w }) => w.startAt >= since);
    const older = hs.find(({ w }) => w.startAt < since) || recent[recent.length - 1];
    let ch = '';
    if (hs.length > 1 && older && older !== hs[0]) {
      const d = sessionMetric(hs[0].b, e, mm) - sessionMetric(older.b, e, mm);
      if (fin(d) && Math.abs(d) >= 0.05) ch = (d > 0 ? '+' : '') + (mm === 'stufe' ? fmtN(d) + ' Stufen' : mm === 'reps' ? fmtN(d, 0) + ' Wdh' : fmtN(d) + ' kg');
    }
    h += `<button type="button" class="pick" data-a="progsel" data-id="${id}"><span><span class="b">${esc(e.name)}</span><span class="tiny muted" style="display:block">${esc(e.category)} · ${hs.length} ${hs.length === 1 ? 'Einheit' : 'Einheiten'}</span></span><span class="small b ${ch ? 'accent' : 'muted'}">${ch || '±0'}</span></button>`;
  }
  return h + `</section>`;
}
function viewBodyProgress() {
  const entries = [...S.body].sort((a, b) => a.date.localeCompare(b.date));
  const wPts = entries.filter((e) => fin(num(e.weight))).map((e) => ({ y: num(e.weight), l: fmtDate(e.date) }));
  const fPts = entries.filter((e) => fin(num(e.fat))).map((e) => ({ y: num(e.fat), l: fmtDate(e.date) }));
  let h = `<button type="button" class="btn primary block" data-a="sheet" data-s="body">${I.plus(18)} Gewicht eintragen</button>`;
  if (!entries.length) return h + `<section class="card"><p class="empty">Trag dein Gewicht regelmäßig ein, dann erscheint hier dein Verlauf.</p></section>`;
  const block = (title, pts, unit) => {
    if (!pts.length) return '';
    const d = pts.length > 1 ? pts[pts.length - 1].y - pts[0].y : 0;
    return `<section class="card stack" style="gap:10px"><div class="card-h" style="margin:0"><h2>${title}</h2></div>
      <div class="row" style="align-items:baseline;gap:10px"><span class="big-val">${fmtN(pts[pts.length - 1].y)} ${unit}</span>${pts.length > 1 ? `<span class="small muted">${d > 0 ? '+' : ''}${fmtN(d)} ${unit} seit ${esc(pts[0].l)}</span>` : ''}</div>${chartSvg(pts, title)}</section>`;
  };
  h += block('Körpergewicht', wPts, 'kg') + block('Körperfett', fPts, '%');
  h += `<section class="card" style="padding-bottom:4px"><div class="card-h" style="margin-bottom:2px"><h2>Einträge</h2></div>${[...entries].reverse().slice(0, 30).map((e) => `<div class="list-row"><span>${esc(fmtDate(e.date))}</span><span class="row" style="gap:12px"><span class="small">${fin(num(e.weight)) ? fmtN(num(e.weight)) + ' kg' : ''}${fin(num(e.fat)) ? ' · ' + fmtN(num(e.fat)) + ' %' : ''}</span><button type="button" class="btn sm danger" data-a="bodydel" data-id="${e.id}" aria-label="Eintrag löschen">${I.close(12)}</button></span></div>`).join('')}</section>`;
  return h;
}

/* ---------- Sheets ---------- */
function sheetWrap(title, body, opts = {}) {
  return `<div class="layer" data-a="bgclose"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grabber"></div>
    <div class="sheet-h">${opts.back ? `<button type="button" class="icon-btn sm" data-a="${opts.back}" aria-label="Zurück">${I.back()}</button>` : ''}<h2 class="grow">${esc(title)}</h2>
    <button type="button" class="icon-btn sm" data-a="close" aria-label="Schließen">${I.close()}</button></div>${body}</div></div>`;
}
function renderSheet() {
  const L = $('#sheet');
  const s = UI.sheet;
  document.body.classList.toggle('lock', !!s);
  if (!s) { L.innerHTML = ''; return; }
  const f = SHEETS[s.type];
  L.innerHTML = f ? f(s) : '';
}
const segBtns = (list, cur, action, cls = '') => `<div class="seg ${cls}" role="group">${list.map((v) => `<button type="button" data-a="${action}" data-v="${esc(v)}" aria-pressed="${cur === v}">${esc(v)}</button>`).join('')}</div>`;

const SHEETS = {
  start(s) {
    return sheetWrap('Neues Training', `
      <div><h3 class="sec-t">Kategorie</h3>${segBtns(CATS, s.cat, 'shset" data-k="cat', 'it')}</div>
      <div><div class="row between" style="align-items:baseline;margin-bottom:6px"><label class="sec-t" for="target" style="margin:0">Zielzeit</label><span class="big-val accent" style="font-size:28px"><span data-t="target">${s.target}</span> <span class="small">min</span></span></div>
        <div class="small muted" style="margin:-2px 0 8px">Ende ca. <b class="accent" data-t="endtime">${endText(s)}</b></div>
        <input id="target" type="range" min="30" max="120" step="5" value="${s.target}" data-in="sh" data-k="target">
        <div class="row between tiny muted" style="margin-top:4px"><span>30 min</span><span>1 h</span><span>1,5 h</span><span>2 h</span></div></div>
      <div><h3 class="sec-t">Vor dem Training</h3><div class="list-group" style="padding:12px 14px">
        <div class="small b" style="margin-bottom:8px">Muskelkater</div>${segBtns(SORE, s.sore, 'shset" data-k="sore', 'soft')}
        <div class="grid2" style="margin-top:12px"><label class="f">Nächster Sport-Tag<input class="inp" type="date" data-in="sh" data-k="next" value="${esc(s.next)}"></label>
        <label class="f">Startzeit<input class="inp" type="time" data-in="sh" data-k="time" value="${esc(s.time)}"></label></div>
        <label class="f" style="margin-top:12px">Notiz<textarea class="inp" data-in="sh" data-k="note" placeholder="Wie fühlst du dich?">${esc(s.note)}</textarea></label></div></div>
      <button type="button" class="btn primary block" style="min-height:56px;font-size:17px" data-a="start">${I.play()} Training starten</button>`);
  },
  pause() {
    return sheetWrap('Pausenzeit', `<div class="row between" style="align-items:baseline"><span class="muted small">Zielpause zwischen den Sätzen</span><span class="big-val accent" style="font-size:28px" data-t="pauseval">${fmtDur(S.settings.pauseSec * 1000)}</span></div>
      <input type="range" min="30" max="300" step="15" value="${S.settings.pauseSec}" data-in="pausesec" aria-label="Pausenzeit">
      <div class="row between tiny muted"><span>0:30</span><span>2:00</span><span>5:00</span></div>
      <p class="small muted" style="margin:0">Ist die Zeit um, leuchtet die Pausenanzeige rot und es ertönt ein kurzer Ton.</p>
      <button type="button" class="btn primary block" data-a="close">Fertig</button>`);
  },
  end(s) {
    const scale = (k) => `<div class="scale" role="group">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" data-a="endscale" data-k="${k}" data-v="${n}" aria-pressed="${s[k] === n}">${n}</button>`).join('')}</div>`;
    return sheetWrap('Training beenden', `
      <div><h3 class="sec-t">Intensität (1 = locker, 7 = am Limit)</h3>${scale('intensity')}</div>
      <div><h3 class="sec-t">Zufriedenheit</h3>${scale('satisfaction')}</div>
      <div><h3 class="sec-t">Ablenkung während des Trainings</h3><div class="chips">${DISTRACT.map((d) => `<button type="button" class="chip" data-a="enddis" data-v="${d}" aria-pressed="${s.distract.includes(d)}">${d}</button>`).join('')}</div></div>
      <div class="grid2"><label class="f">Endzeit<input class="inp" type="time" data-in="sh" data-k="time" value="${esc(s.time)}"></label><span></span></div>
      <label class="f">Notiz zum Training<textarea class="inp" data-in="sh" data-k="note" placeholder="Wie lief es?">${esc(s.note)}</textarea></label>
      <button type="button" class="btn primary block" style="min-height:54px" data-a="endsave">Speichern</button>
      <button type="button" class="btn danger block" data-a="discard">Training verwerfen</button>`);
  },
  summary(s) {
    const w = wById(s.wid);
    if (!w) return '';
    const c = counts(w), dur = w.endAt - w.startAt;
    const bests = [], openEx = [];
    for (const b of w.blocks) {
      if (b.type !== 'exercise') continue;
      const ex = exById(b.exerciseId);
      if (!ex) continue;
      if (ex.needsInfo && !openEx.includes(ex)) openEx.push(ex);
      const prev = history(ex.id, w.id).filter(({ w: o }) => o.startAt < w.startAt);
      if (prev.length && score(b, ex) > Math.max(...prev.map(({ b: pb }) => score(pb, ex)))) bests.push(ex.name);
    }
    return sheetWrap('Geschafft', `
      <div class="grid2"><div class="tile"><div class="l">Dauer</div><div class="v">${Math.round(dur / 60000)} min <span class="small muted">/ ${w.targetMin}</span></div></div>
      <div class="tile"><div class="l">Volumen</div><div class="v">${fmtN(volume(w), 0)} kg</div></div>
      <div class="tile"><div class="l">Übungen</div><div class="v">${c.ex}</div></div><div class="tile"><div class="l">Sätze</div><div class="v">${c.sets}</div></div></div>
      ${session ? `<p class="small muted" style="margin:0;text-align:center" data-t="sync">${esc(syncText())}</p>` : `<div class="warn-banner" style="cursor:default"><span class="b">Noch nicht gesichert</span><span class="small" style="display:block;margin-bottom:8px">Dieses Training liegt nur auf diesem Gerät. Melde dich an, dann wird es in der Cloud gespeichert.</span><div class="row" style="gap:8px"><button type="button" class="btn sm primary" data-a="tosettings">Anmelden</button><button type="button" class="btn sm" data-a="copy">Backup kopieren</button></div></div>`}
      ${bests.length ? `<div class="sugg"><span class="accent">${I.trend()}</span><div><div class="t">Neue Bestwerte</div><div class="s">${esc(bests.join(', '))}</div></div></div>` : ''}
      ${openEx.length ? `<div><h3 class="sec-t">Übungen nachtragen</h3><div class="list-group">${openEx.map((e) => `<button type="button" class="pick" data-a="exedit" data-id="${e.id}"><span class="b">${esc(e.name)}</span>${I.chev()}</button>`).join('')}</div></div>` : ''}
      <button type="button" class="btn primary block" data-a="close">Fertig</button>`);
  },
  detail(s) {
    const w = wById(s.wid);
    if (!w) return '';
    const c = counts(w);
    let body = `<p class="small muted" style="margin:-10px 0 0">${fmtDate(w.startAt)} · ${fmtTime(w.startAt)}–${w.endAt ? fmtTime(w.endAt) : 'läuft'}</p>
      <div class="grid3"><div class="tile"><div class="l">Dauer</div><div class="v" style="font-size:15px">${w.endAt ? Math.round((w.endAt - w.startAt) / 60000) : '–'} / ${w.targetMin} min</div></div>
      <div class="tile"><div class="l">Sätze</div><div class="v" style="font-size:15px">${c.sets}</div></div><div class="tile"><div class="l">Volumen</div><div class="v" style="font-size:15px">${fmtN(volume(w), 0)} kg</div></div></div>`;
    const pre = w.pre || {};
    if (pre.soreness || pre.nextSession || pre.note) body += `<div class="list-group" style="padding:10px 14px;font-size:14px"><div class="muted small b" style="margin-bottom:4px">Vor dem Training</div>${pre.soreness ? 'Muskelkater: ' + esc(pre.soreness) + '<br>' : ''}${pre.nextSession ? 'Nächster Sport-Tag: ' + esc(fmtDate(pre.nextSession)) + '<br>' : ''}${pre.note ? esc(pre.note) : ''}</div>`;
    for (const b of w.blocks) {
      if (b.type === 'exercise') {
        const ex = exById(b.exerciseId) || normEx({ name: b.name });
        body += `<div class="card flat" style="padding:12px 14px"><div class="row between"><span class="b">${esc(blockName(b))}</span><span class="tiny muted">${b.tag !== 'Normal' ? esc(b.tag) + ' · ' : ''}${fmtTime(b.startAt)}</span></div>
          ${b.note ? `<div class="tiny muted" style="margin-top:2px">${esc(b.note)}</div>` : ''}
          ${Object.keys(b.settings || {}).filter((k) => b.settings[k]).length ? `<div class="tiny muted" style="margin-top:2px">${Object.entries(b.settings).filter(([, v]) => v).map(([k, v]) => esc(k) + ' ' + esc(v)).join(' · ')}</div>` : ''}
          <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px">${b.sets.filter((st) => setFilled(st, ex) || st.note).map((st, i) => `<div class="small"><span class="muted">${i + 1}.</span> ${ex.unilateral ? esc(st.repsL || '–') + ' / ' + esc(st.repsR || '–') : esc(st.reps || '–')} Wdh${st.value !== '' ? ' × ' + esc(valStr(num(st.value), ex)) : ''}${st.tag !== 'Normal' ? ' <span class="accent">· ' + esc(st.tag) + '</span>' : ''}${st.note ? '<div class="tiny muted">' + esc(st.note) + '</div>' : ''}</div>`).join('') || '<span class="small muted">Keine Sätze eingetragen</span>'}</div></div>`;
      } else {
        const t = b.type === 'cardio' ? b.kind : b.type === 'stretch' ? 'Dehnen' : b.kind;
        body += `<div class="card flat" style="padding:12px 14px"><div class="row between"><span class="b">${esc(t)}</span><span class="tiny muted">${fmtTime(b.startAt)}</span></div><div class="small muted">${esc(blockSummary(b))}</div>${b.note ? `<div class="small" style="margin-top:4px">${esc(b.note)}</div>` : ''}</div>`;
      }
    }
    const post = w.post || {};
    if (w.endAt) body += `<div class="list-group" style="padding:10px 14px;font-size:14px"><div class="muted small b" style="margin-bottom:4px">Nach dem Training</div>Intensität: ${post.intensity || '–'} / 7 · Zufriedenheit: ${post.satisfaction || '–'} / 7${post.distract && post.distract.length ? '<br>Ablenkung: ' + esc(post.distract.join(', ')) : ''}${post.note ? '<br>' + esc(post.note) : ''}</div>`;
    body += `<div class="grid2"><button type="button" class="btn" data-a="editw" data-id="${w.id}">Bearbeiten</button><button type="button" class="btn danger" data-a="delw" data-id="${w.id}">Löschen</button></div>`;
    return sheetWrap(w.category, body);
  },
  body(s) {
    return sheetWrap('Körper eintragen', `<label class="f">Datum<input class="inp" type="date" data-in="sh" data-k="date" value="${esc(s.date)}"></label>
      <div class="grid2"><label class="f">Gewicht (kg)<input class="inp" type="text" inputmode="decimal" data-in="sh" data-k="weight" value="${esc(s.weight)}" placeholder="z. B. 78,4"></label>
      <label class="f">Körperfett (%)<input class="inp" type="text" inputmode="decimal" data-in="sh" data-k="fat" value="${esc(s.fat)}" placeholder="optional"></label></div>
      <button type="button" class="btn primary block" data-a="bodysave">Speichern</button>`);
  },
  settings() {
    const auth = sb ? (session
      ? `<div class="list-group" style="padding:12px 14px"><div class="small">Angemeldet als <b>${esc(session.user.email)}</b></div><div class="tiny muted" style="margin-top:4px" data-t="sync">${esc(syncText())}</div>
          <div class="grid2" style="margin-top:10px"><button type="button" class="btn sm" data-a="syncnow">Jetzt synchronisieren</button><button type="button" class="btn sm" data-a="logout">Abmelden</button></div></div>`
      : `<div class="list-group stack" style="padding:12px 14px"><p class="small muted" style="margin:0">Melde dich an, damit deine Daten in deiner Datenbank gesichert und auf allen Geräten gleich sind. Nur du kannst sie sehen.</p>
          <input class="inp" type="email" autocomplete="username" placeholder="E-Mail" data-in="auth" data-k="email" value="${esc(UI.auth.email)}">
          <input class="inp" type="password" autocomplete="current-password" placeholder="Passwort (mind. 6 Zeichen)" data-in="auth" data-k="pass" value="${esc(UI.auth.pass)}">
          <div class="grid2"><button type="button" class="btn primary sm" data-a="login">Anmelden</button><button type="button" class="btn sm" data-a="signup">Konto erstellen</button></div>
          ${UI.auth.msg ? `<p class="small" style="margin:0">${esc(UI.auth.msg)}</p>` : ''}</div>`)
      : `<div class="list-group" style="padding:12px 14px"><p class="small muted" style="margin:0">Sync ist noch nicht eingerichtet. Deine Daten liegen nur auf diesem Gerät.</p></div>`;
    return sheetWrap('Einstellungen', `
      <div><h3 class="sec-t">Training</h3><div class="list-group">
        <button type="button" class="list-row" style="width:100%;text-align:left" data-a="sheet" data-s="pause"><span>Pausenzeit</span><span class="row muted">${fmtDur(S.settings.pauseSec * 1000)} ${I.chev()}</span></button>
        <label class="list-row"><span>Nach Wdh und Gewicht automatisch weiter und abhaken</span><input type="checkbox" data-in="autonext" ${S.settings.autoNext !== false ? 'checked' : ''}></label>
        <label class="list-row"><span>Bildschirm während des Trainings anlassen</span><input type="checkbox" data-in="wakelock" ${S.settings.wakeLock ? 'checked' : ''}></label>
        <button type="button" class="list-row" style="width:100%;text-align:left" data-a="sheet" data-s="library"><span>Übungsbibliothek</span><span class="row muted">${S.exercises.length} ${I.chev()}</span></button></div></div>
      <div><h3 class="sec-t">Konto und Sync</h3>${auth}</div>
      <div><h3 class="sec-t">Daten</h3><div class="list-group stack" style="padding:12px 14px">
        <p class="small muted" style="margin:0">Backup als Datei. ${S.settings.lastExportAt ? 'Letztes Backup: ' + fmtDate(S.settings.lastExportAt) + '.' : 'Noch kein Backup erstellt.'}</p>
        <div class="grid2"><button type="button" class="btn sm" data-a="export">Backup speichern</button><button type="button" class="btn sm" data-a="copy">Als Text kopieren</button></div>
        <label class="btn sm" style="cursor:pointer">Backup laden<input type="file" accept="application/json,.json,text/plain" data-in="import" class="hidden"></label>
        <p class="tiny muted" style="margin:0">Beim Laden werden die Daten mit den vorhandenen zusammengeführt, es geht nichts verloren.</p></div></div>
      <button type="button" class="btn danger block" data-a="reset">Alle Trainings und Körperdaten löschen</button>
      <p class="tiny muted" style="text-align:center;margin:0">Better Training · Version 1.0</p>`);
  },
  library(s) {
    return sheetWrap('Übungsbibliothek', `<input class="inp" type="search" placeholder="Übung suchen" data-in="libq" value="${esc(s.q)}">
      <button type="button" class="btn primary block" data-a="exedit" data-id="">${I.plus(18)} Neue Übung</button><div id="lib-list">${libList(s.q)}</div>`, { back: 'tosettings' });
  },
  exedit(s) {
    const d = s.draft;
    const sel = (k, opts) => `<select class="inp" data-in="ed" data-k="${k}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(d[k]) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const txt = (k, label, ph = '', mode = 'text') => `<label class="f">${label}<input class="inp" type="text" inputmode="${mode}" data-in="ed" data-k="${k}" value="${esc(d[k])}" placeholder="${esc(ph)}"></label>`;
    return sheetWrap(s.id ? 'Übung bearbeiten' : 'Neue Übung', `
      ${d.needsInfo ? '<div class="warn">Diese Übung wurde im Training neu angelegt. Ergänze Muskeln, Einheit und Hinweise.</div>' : ''}
      ${txt('name', 'Name', 'z. B. Bankdrücken (Langhantel)')}
      <div class="grid2"><label class="f">Kategorie${sel('category', LIB_CATS.map((c) => [c, c]))}</label><label class="f">Maschine${sel('machineId', [['', 'Keine'], ...S.machines.map((m) => [m.id, (m.no ? m.no + ' · ' : '') + m.name])])}</label></div>
      ${txt('primary', 'Hauptmuskeln (mit Komma trennen)', 'Brust')}
      ${txt('secondary', 'Hilfsmuskeln', 'Trizeps, Schulter vorne')}
      <div class="grid2"><label class="f">Einheit${sel('unit', Object.entries(UNITS).map(([k, u]) => [k, u.name]))}</label>
      <label class="f">Fortschritt${sel('dir', [['up', 'Mehr ist besser'], ['down', 'Weniger ist besser']])}</label></div>
      <div class="grid3">${txt('repMin', 'Wdh von', '8', 'numeric')}${txt('repMax', 'Wdh bis', '12', 'numeric')}${txt('step', 'Steigerung', '2,5', 'decimal')}</div>
      <label class="list-row" style="border:0"><span>Einseitig (links und rechts getrennt)</span><input type="checkbox" data-in="edchk" data-k="unilateral" ${d.unilateral ? 'checked' : ''}></label>
      <label class="f">Beschreibung<textarea class="inp" data-in="ed" data-k="description" placeholder="Kurz, worum es geht">${esc(d.description)}</textarea></label>
      <label class="f">Worauf achten<textarea class="inp" data-in="ed" data-k="cues" placeholder="Technik-Hinweise">${esc(d.cues)}</textarea></label>
      <button type="button" class="btn primary block" data-a="exsave">Speichern</button>
      ${s.id ? '<button type="button" class="btn danger block" data-a="exdel">Übung löschen</button>' : ''}`, { back: s.from === 'library' ? 'tolibrary' : null });
  },
  menu(s) {
    const b = findBlock(s.bid); if (!b) return '';
    const w = curW(), ex = exById(b.exerciseId) || normEx({ name: b.name }), m = mById(ex.machineId);
    let body = segBtns(['Maschine', 'Übung'], s.tab === 'exercise' ? 'Übung' : 'Maschine', 'menutab');
    if (s.tab === 'exercise') {
      const sug = UI.editId ? null : suggest(ex, w.id), hist = history(ex.id, w.id).slice(0, 5);
      body += `<div class="list-group" style="padding:12px 14px"><div class="b">${esc(ex.name)}</div><div class="small muted">${esc([ex.category, ex.primary.join(', '), ex.secondary.join(', ')].filter(Boolean).join(' · '))}</div>${ex.description ? `<div class="small" style="margin-top:6px">${esc(ex.description)}</div>` : ''}</div>`;
      if (sug) body += `<div class="sugg"><span class="accent" style="margin-top:1px">${I.trend()}</span><div><div class="t">${esc(sug.t)}</div>${sug.s ? `<div class="s">${esc(sug.s)}</div>` : ''}</div></div>`;
      body += hist.length ? `<div><h3 class="sec-t">Letzte Einheiten</h3><div class="list-group" style="padding:2px 14px">${hist.map(({ w: ww, b: bb }) => `<div class="mrow col"><span class="tiny muted">${esc(fmtDate(ww.startAt))}</span><span class="small">${esc(blockSummary(bb))}</span></div>`).join('')}</div></div>` : '<p class="small muted" style="margin:0">Noch keine früheren Einheiten.</p>';
      if (exById(ex.id)) body += `<button type="button" class="btn block" data-a="exedit" data-id="${ex.id}">Übung bearbeiten</button>`;
    } else {
      body += `<label class="f">${esc(unitL(ex))} · Startwert für die Sätze<input class="inp" type="text" inputmode="decimal" data-in="bstart" data-b="${b.id}" value="${esc(b.start ?? '')}" placeholder="–"></label>
        <label class="f">Maschine<select class="inp" data-in="machpick" data-b="${b.id}"><option value="">Keine</option>${S.machines.map((mm) => `<option value="${esc(mm.id)}" ${m && m.id === mm.id ? 'selected' : ''}>${esc((mm.no ? mm.no + ' · ' : '') + mm.name)}</option>`).join('')}<option value="__new">+ Neue Maschine …</option></select></label>`;
      if (m) {
        body += `<div class="list-group" style="padding:2px 14px">${m.fields.map((f) => {
          const v = (b.settings || {})[f.name] ?? '';
          if (f.type === 'na') return `<div class="mrow"><span>${esc(f.name)}</span><span class="muted small">nicht zutreffend</span></div>`;
          if (f.type === 'choice') return `<div class="mrow col"><span>${esc(f.name)}</span><div class="chips">${f.options.map((o) => `<button type="button" class="chip" data-a="bsetc" data-b="${b.id}" data-k="${esc(f.name)}" data-v="${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`).join('')}</div></div>`;
          return `<label class="mrow"><span>${esc(f.name)}</span><input class="inp mini-inp" type="text" inputmode="${f.type === 'num' ? 'decimal' : 'text'}" data-in="bset" data-b="${b.id}" data-k="${esc(f.name)}" value="${esc(v)}" placeholder="–"></label>`;
        }).join('') || '<p class="small muted">Diese Maschine hat noch keine Einstellungen.</p>'}</div>
          <button type="button" class="btn block" data-a="machedit" data-id="${m.id}">Maschine bearbeiten</button>`;
      }
    }
    return sheetWrap(blockName(b), body);
  },
  machedit(s) {
    const d = s.draft;
    const rows = d.fields.map((f, i) => `<div class="frow"><input class="inp" type="text" data-in="mf" data-i="${i}" data-k="name" value="${esc(f.name)}" placeholder="z. B. Sitzhöhe">
      <select class="inp" data-in="mf" data-i="${i}" data-k="type">${Object.entries(FT).map(([k, l]) => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <button type="button" class="icon-btn sm" data-a="mfdel" data-i="${i}" aria-label="Einstellung entfernen">${I.close()}</button>
      ${f.type === 'choice' ? `<input class="inp" style="grid-column:1/-1" type="text" data-in="mf" data-i="${i}" data-k="options" value="${esc(f.options)}" placeholder="Optionen mit Komma, z. B. S, M, L">` : ''}</div>`).join('');
    return sheetWrap(s.id ? 'Maschine bearbeiten' : 'Neue Maschine', `
      <label class="f">Name<input class="inp" type="text" data-in="md" data-k="name" value="${esc(d.name)}"></label>
      <label class="f">Gerätenummer<input class="inp" type="text" inputmode="numeric" data-in="md" data-k="no" value="${esc(d.no)}" placeholder="optional"></label>
      <div><h3 class="sec-t">Einstellungen</h3><div class="ftable">${rows || '<p class="small muted" style="margin:0 0 8px">Noch keine Einstellungen.</p>'}</div><button type="button" class="add-dashed" data-a="mfadd">+ Einstellung</button></div>
      <button type="button" class="btn primary block" data-a="machsave">Speichern</button>
      ${s.id ? '<button type="button" class="btn danger block" data-a="machdel">Maschine löschen</button>' : ''}`, { back: 'machback' });
  },
  add(s) {
    let inner;
    if (s.step === 'exercise') {
      inner = `<div class="row"><button type="button" class="icon-btn sm" data-a="addback" aria-label="Zurück">${I.back()}</button><h2 class="title grow" style="font-size:28px">Übung</h2><button type="button" class="icon-btn sm" data-a="close" aria-label="Schließen">${I.close()}</button></div>
        <input class="inp" type="search" placeholder="Suchen oder neue Übung eingeben" data-in="q" value="${esc(s.q)}" autocomplete="off">
        <div><h3 class="sec-t">Kennzeichnung</h3><div class="chips">${TAGS.map((t) => `<button type="button" class="chip" data-a="addtag" data-v="${t}" aria-pressed="${s.tag === t}">${t}</button>`).join('')}</div></div>
        <div id="pick-list">${pickList(s.q)}</div>`;
    } else if (s.step === 'break') {
      inner = `<div class="row"><button type="button" class="icon-btn sm" data-a="addback" aria-label="Zurück">${I.back()}</button><h2 class="title grow" style="font-size:28px">Pause</h2><button type="button" class="icon-btn sm" data-a="close" aria-label="Schließen">${I.close()}</button></div>
        <p class="muted small" style="margin:0">Die Zeit läuft, bis du „Weiter trainieren“ tippst.</p>
        <div class="list-group">${BREAKS.map((k) => `<button type="button" class="pick" data-a="pickbreak" data-v="${k}"><span class="b">${k}</span>${I.chev()}</button>`).join('')}</div>`;
    } else {
      const tile = (v, icon, n, d) => `<button type="button" class="type" data-a="addtype" data-v="${v}"><span class="ico">${icon}</span><span><span class="n" style="display:block">${n}</span><span class="d">${d}</span></span></button>`;
      inner = `<div class="row"><h2 class="title grow">Hinzufügen</h2><button type="button" class="icon-btn" data-a="close" aria-label="Schließen">${I.close()}</button></div>
        <div class="type-grid">${tile('exercise', I.dumbbell(24), 'Übung', 'Kraft mit Sätzen')}${tile('cardio', I.run(24), 'Cardio', 'Laufband, Fahrrad …')}${tile('stretch', I.stretch(24), 'Dehnen', 'Was und wie lange')}${tile('break', I.pause(24), 'Pause', 'Toilette, Trinken …')}</div>`;
    }
    return `<div class="full" role="dialog" aria-modal="true" aria-label="Block hinzufügen"><div class="full-inner">${inner}</div></div>`;
  }
};
function libList(q) {
  const ql = (q || '').toLowerCase();
  let h = '';
  for (const c of LIB_CATS) {
    const list = S.exercises.filter((e) => e.category === c && (!ql || e.name.toLowerCase().includes(ql))).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    if (!list.length) continue;
    h += `<h3 class="sec-t" style="margin-top:14px">${c}</h3><div class="list-group">${list.map((e) => `<button type="button" class="pick" data-a="exedit" data-id="${e.id}" data-from="library"><span><span class="b">${esc(e.name)}</span><span class="tiny muted" style="display:block">${esc(e.primary.join(', ') || 'Muskeln fehlen')}${machNo(e) ? ' · Gerät ' + esc(machNo(e)) : ''}${e.needsInfo ? ' · <b class="accent">nachtragen</b>' : ''}</span></span>${I.chev()}</button>`).join('')}</div>`;
  }
  return h || '<p class="empty">Keine Übung gefunden.</p>';
}
function pickList(q) {
  const w = curW();
  const ql = (q || '').trim().toLowerCase();
  const catMap = { Push: 'Push', Pull: 'Pull', Legs: 'Legs' };
  const recent = [];
  for (const fw of finished()) for (const b of fw.blocks) if (b.type === 'exercise' && b.exerciseId && !recent.includes(b.exerciseId)) recent.push(b.exerciseId);
  const inW = new Set(w ? w.blocks.filter((b) => b.type === 'exercise').map((b) => b.exerciseId) : []);
  let list = S.exercises.filter((e) => !ql || e.name.toLowerCase().includes(ql));
  const rank = (e) => (w && catMap[w.category] === e.category ? 0 : 1) * 1000 + (recent.includes(e.id) ? recent.indexOf(e.id) : 500);
  list.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'de'));
  let h = '';
  if (ql && !S.exercises.some((e) => e.name.toLowerCase() === ql)) h += `<button type="button" class="pick" data-a="newex"><span><span class="b accent">„${esc(q.trim())}“ neu anlegen</span><span class="tiny muted" style="display:block">Details trägst du später nach</span></span>${I.plus(18)}</button>`;
  h += list.slice(0, 60).map((e) => `<button type="button" class="pick" data-a="pickex" data-id="${e.id}"><span><span class="b">${esc(e.name)}</span><span class="tiny muted" style="display:block">${esc(e.category)}${e.primary.length ? ' · ' + esc(e.primary.join(', ')) : ''}${machNo(e) ? ' · Gerät ' + esc(machNo(e)) : ''}${inW.has(e.id) ? ' · schon im Training' : ''}</span></span>${I.chev()}</button>`).join('');
  return `<div class="list-group">${h || '<p class="empty">Keine Übung gefunden.</p>'}</div>`;
}

/* ---------- Dialoge, Toast, Ton, Wake Lock ---------- */
function confirmDlg(msg, okLabel = 'Löschen') {
  return new Promise((res) => {
    const L = $('#dialog');
    L.innerHTML = `<div class="dialog-layer"><div class="dialog" role="alertdialog" aria-modal="true"><p>${esc(msg)}</p><div class="grid2"><button type="button" class="btn" data-r="0">Abbrechen</button><button type="button" class="btn primary" data-r="1">${esc(okLabel)}</button></div></div></div>`;
    L.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); L.innerHTML = ''; res(b.dataset.r === '1'); }));
  });
}
let toastT = null;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hidden'), 2200); }
let actx = null;
function unlockAudio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { /* kein Ton */ } }
function beep() {
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { /* egal */ }
  if (!actx) return;
  const t0 = actx.currentTime;
  [0, 0.22].forEach((d) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.3, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.18); o.connect(g).connect(actx.destination); o.start(t0 + d); o.stop(t0 + d + 0.2); });
}
let wl = null;
async function updateWakeLock() {
  const want = S.settings.wakeLock && !!activeW() && !document.hidden;
  try {
    if (want && !wl && 'wakeLock' in navigator) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    if (!want && wl) { await wl.release(); wl = null; }
  } catch (e) { wl = null; }
}

/* ---------- Timer ---------- */
function tick() {
  const t = now();
  const w = activeW();
  if (w) {
    const el = t - w.startAt;
    const set = (k, v) => { const n = $(`[data-t=${k}]`); if (n) n.textContent = v; };
    set('total', fmtDur(el)); set('home-total', fmtDur(el));
    if (!UI.editId) {
      const goal = w.targetMin * 60000, rest = goal - el;
      set('left', rest >= 0 ? 'noch ' + fmtDur(rest) : '+' + fmtDur(-rest));
      const gb = $('[data-t=goalbar]'); if (gb) { gb.firstElementChild.style.width = Math.min(100, (el / goal) * 100) + '%'; gb.classList.toggle('over', rest < 0); }
      set('counts', countsText(w));
      const r = w.rest, ps = S.settings.pauseSec * 1000, pb = $('[data-t=pausebox]');
      if (pb && r) {
        const p = r.held != null ? r.held : t - r.from, due = p >= ps;
        pb.classList.remove('idle'); pb.classList.toggle('due', due && r.held == null); pb.classList.toggle('held', r.held != null);
        set('pause', fmtDur(p)); set('pauselbl', r.held != null ? 'Pause angehalten' : due ? 'Pause vorbei' : 'Pause');
        const pbar = $('[data-t=pausebar]'); if (pbar) pbar.style.width = Math.min(100, (p / ps) * 100) + '%';
        if (r.held == null && due && p < ps + 5000 && UI.beeped !== r.from) { UI.beeped = r.from; beep(); }
      }
    }
  }
  $$('[data-brk]').forEach((n) => { const w2 = curW(); const b = w2 && w2.blocks.find((x) => x.id === n.dataset.brk); if (b) n.textContent = fmtDur((b.endAt || t) - b.startAt); });
}

/* ---------- Aktionen ---------- */
const findBlock = (id) => { const w = curW(); return w ? w.blocks.find((b) => b.id === id) : null; };
const findSet = (bid, sid) => { const b = findBlock(bid); return b ? b.sets.find((s) => s.id === sid) : null; };
function focusBlock(id) {
  requestAnimationFrame(() => { const el = $(`[data-block="${id}"]`); if (!el) return; const head = $('.t-head'); const off = (head ? head.getBoundingClientRect().height : 0) + 24; window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - off, behavior: 'smooth' }); });
}
function addBlock(b) {
  const w = curW(); if (!w) return;
  for (const x of w.blocks) UI.open[x.id] = false;
  w.blocks.push(b); UI.open[b.id] = true; UI.sheet = null;
  save(); render(); focusBlock(b.id);
}
function addExerciseBlock(exId, tag) {
  const ex = exById(exId), w = curW();
  const prev = history(exId, w.id)[0];
  const n = prev ? Math.min(6, Math.max(3, prev.b.sets.length)) : 3;
  const settings = {};
  const mm = mById(ex.machineId);
  if (mm) for (const f of mm.fields) if (f.type !== 'na') settings[f.name] = mm.lastSettings[f.name] ?? '';
  addBlock({ id: uid(), type: 'exercise', exerciseId: exId, name: ex.name, tag, settings, startAt: now(),
    sets: Array.from({ length: n }, () => ({ id: uid(), reps: '', repsL: '', repsR: '', value: '', tag: tag === 'Aufwärmen' ? 'Aufwärmen' : tag, note: '', stretched: false, doneAt: null })) });
}
function endText(s) {
  let st = timeToday(s.time); if (st > now() + 60000) st = now();
  return fmtTime(st + Number(s.target) * 60000);
}
function openSheet(type, extra = {}) {
  const t = new Date();
  const base = {
    start: { cat: 'Push', target: 60, sore: 'In Ordnung', next: '', time: pad(t.getHours()) + ':' + pad(t.getMinutes()), note: '' },
    end: { intensity: null, satisfaction: null, distract: [], note: '', time: pad(t.getHours()) + ':' + pad(t.getMinutes()) },
    body: { date: dayKey(now()), weight: '', fat: '' },
    library: { q: '' }
  }[type] || {};
  UI.sheet = { type, ...base, ...extra };
  render();
}
function exDraft(id) {
  const e = id ? exById(id) : normEx({ name: '', category: 'Push' });
  return { ...e, primary: e.primary.join(', '), secondary: e.secondary.join(', '), settingFields: e.settingFields.join(', '), repMin: String(e.repMin), repMax: String(e.repMax), step: fmtN(e.step, 2) };
}

const A = {
  tab(t) { UI.tab = t.dataset.t; if (UI.tab !== 'training' && UI.editId) { /* Bearbeiten bleibt offen */ } UI.sheet = null; render(); window.scrollTo(0, 0); },
  plus() { if (activeW()) { UI.tab = 'training'; render(); window.scrollTo(0, 0); } else openSheet('start'); },
  sheet(t) { if (t.dataset.s === 'start' && activeW()) { UI.tab = 'training'; UI.sheet = null; render(); return; } openSheet(t.dataset.s); },
  close() { UI.sheet = null; render(); },
  bgclose(t, e) { if (e.target === t) { UI.sheet = null; render(); } },
  tosettings() { openSheet('settings'); },
  tolibrary() { openSheet('library'); },
  shset(t) { UI.sheet[t.dataset.k] = t.dataset.v; renderSheet(); },
  start() {
    const s = UI.sheet;
    let startAt = timeToday(s.time);
    if (startAt > now() + 60000) startAt = now();
    const w = { id: uid(), category: s.cat, targetMin: Number(s.target), startAt, endAt: null, pre: { soreness: s.sore, nextSession: s.next, note: s.note }, post: null, blocks: [] };
    S.workouts.push(w); S.activeWorkoutId = w.id; UI.editId = null; UI.tab = 'training'; UI.sheet = null;
    unlockAudio(); save(); render(); window.scrollTo(0, 0); updateWakeLock();
  },
  add() { UI.sheet = { type: 'add', step: 'type', q: '', tag: 'Normal' }; renderSheet(); },
  addback() { UI.sheet.step = 'type'; renderSheet(); },
  addtag(t) { UI.sheet.tag = t.dataset.v; renderSheet(); },
  addtype(t) {
    const v = t.dataset.v, w = curW();
    if (v === 'exercise') { UI.sheet.step = 'exercise'; renderSheet(); setTimeout(() => { const i = $('#sheet input[data-in=q]'); if (i) i.focus(); }, 50); return; }
    if (v === 'break') { UI.sheet.step = 'break'; renderSheet(); return; }
    if (v === 'cardio') addBlock({ id: uid(), type: 'cardio', kind: 'Laufband', tag: w.blocks.length ? 'Normal' : 'Aufwärmen', km: '', duration: '', incline: '', speed: '', note: '', startAt: now() });
    if (v === 'stretch') addBlock({ id: uid(), type: 'stretch', what: '', duration: '', note: '', startAt: now() });
  },
  pickex(t) { addExerciseBlock(t.dataset.id, UI.sheet.tag); },
  newex() {
    const w = curW(), name = UI.sheet.q.trim(); if (!name) return;
    const cat = { Push: 'Push', Pull: 'Pull', Legs: 'Legs' }[w.category] || 'Sonstiges';
    const ex = normEx({ name, category: cat, needsInfo: true });
    S.exercises.push(ex); addExerciseBlock(ex.id, UI.sheet.tag);
  },
  pickbreak(t) { addBlock({ id: uid(), type: 'break', kind: t.dataset.v, note: '', startAt: now(), endAt: null }); },
  toggle(t) { const id = t.dataset.b, w = curW(); const last = w.blocks[w.blocks.length - 1]; const cur = UI.open[id] ?? (last && last.id === id); UI.open[id] = !cur; render(); },
  addset(t) { const b = findBlock(t.dataset.b); const prev = b.sets[b.sets.length - 1]; b.sets.push({ id: uid(), reps: '', repsL: '', repsR: '', value: prev ? prev.value : '', tag: b.tag, note: '', stretched: false, doneAt: null }); save(); render(); },
  done(t) {
    unlockAudio();
    const b = findBlock(t.dataset.b), s = findSet(t.dataset.b, t.dataset.s); if (!s) return;
    s.doneAt = s.doneAt ? null : now();
    if (s.doneAt && !UI.editId) { const w = activeW(); if (w) w.rest = { from: s.doneAt, held: null }; }
    const ex = exById(b.exerciseId);
    rememberAll(b);
    save(); render();
  },
  menu(t) {
    const b = t.dataset.b ? findBlock(t.dataset.b) : curExBlock();
    if (!b) { toast('Füge zuerst eine Übung hinzu'); return; }
    openSheet('menu', { bid: b.id, tab: 'machine' });
  },
  menutab(t) { UI.sheet.tab = t.dataset.v === 'Übung' ? 'exercise' : 'machine'; renderSheet(); },
  bsetc(t) { const b = findBlock(t.dataset.b); b.settings = b.settings || {}; const k = t.dataset.k; b.settings[k] = b.settings[k] === t.dataset.v ? '' : t.dataset.v; if (b.settings[k] !== '') remember(b, k, b.settings[k]); save(); renderSheet(); },
  machback() { openSheet('menu', { bid: UI.sheet.bid, tab: 'machine' }); },
  machedit(t) {
    const m = mById(t.dataset.id), b = findBlock(UI.sheet.bid);
    openSheet('machedit', { id: m ? m.id : '', bid: UI.sheet.bid, exid: b ? b.exerciseId : '', draft: { name: m ? m.name : '', no: m ? m.no : '', fields: m ? m.fields.map((f) => ({ name: f.name, type: f.type, options: f.options.join(', ') })) : [] } });
  },
  mfadd() { UI.sheet.draft.fields.push({ name: '', type: 'num', options: '' }); renderSheet(); },
  mfdel(t) { UI.sheet.draft.fields.splice(Number(t.dataset.i), 1); renderSheet(); },
  machsave() {
    const s = UI.sheet, d = s.draft;
    if (!String(d.name).trim()) { toast('Bitte einen Namen eingeben'); return; }
    const fields = d.fields.filter((f) => String(f.name).trim()).map((f) => ({ name: String(f.name).trim(), type: f.type, options: f.type === 'choice' ? (splitList(f.options).length ? splitList(f.options) : ['S', 'M', 'L']) : [] }));
    let m = s.id ? mById(s.id) : null;
    if (m) { m.name = String(d.name).trim(); m.no = String(d.no).trim(); m.fields = fields; }
    else { m = normMachine({ id: uid(), name: String(d.name).trim(), no: String(d.no).trim(), fields }); S.machines.push(m); const ex = exById(s.exid); if (ex) ex.machineId = m.id; }
    const b = findBlock(s.bid);
    if (b) { b.settings = b.settings || {}; for (const f of m.fields) if (f.type !== 'na' && !(f.name in b.settings)) b.settings[f.name] = m.lastSettings[f.name] ?? ''; }
    save(); toast('Gespeichert'); openSheet('menu', { bid: s.bid, tab: 'machine' });
  },
  async machdel() {
    const s = UI.sheet; if (!(await confirmDlg('Maschine löschen? Vergangene Trainings behalten ihre Einträge.'))) return;
    removeItem('machines', s.id); for (const e of S.exercises) if (e.machineId === s.id) e.machineId = '';
    save(); openSheet('menu', { bid: s.bid, tab: 'machine' });
  },
  goal() { UI.showGoal = !UI.showGoal; render(); },
  rest(t) {
    const w = activeW(); if (!w || !w.rest) return; const r = w.rest, v = t.dataset.v;
    if (v === 'hold') { if (r.held != null) { r.from = now() - r.held; r.held = null; } else r.held = now() - r.from; }
    else if (v === 'restart') { r.from = now(); r.held = null; }
    else if (v === 'cancel') delete w.rest;
    save(); render();
  },
  btagc(t) { const b = findBlock(t.dataset.b), old = b.tag; b.tag = t.dataset.v; for (const s of b.sets) if (s.tag === old && !s.doneAt) s.tag = b.tag; save(); render(); },
  bnote(t) { UI.noteOpen[t.dataset.b] = !UI.noteOpen[t.dataset.b]; render(); },
  setx(t) { UI.setOpen[t.dataset.s] = !UI.setOpen[t.dataset.s]; render(); },
  settag(t) { const s = findSet(t.dataset.b, t.dataset.s); s.tag = t.dataset.v; save(); render(); },
  async delset(t) { const b = findBlock(t.dataset.b); if (!(await confirmDlg('Diesen Satz löschen?'))) return; b.sets = b.sets.filter((s) => s.id !== t.dataset.s); save(); render(); },
  async delblock(t) { const w = curW(); if (!(await confirmDlg('Diesen Block mit allen Einträgen entfernen?', 'Entfernen'))) return; w.blocks = w.blocks.filter((b) => b.id !== t.dataset.b); save(); render(); },
  brkend(t) { const b = findBlock(t.dataset.b); b.endAt = now(); UI.open[b.id] = false; save(); render(); },
  endscale(t) { UI.sheet[t.dataset.k] = Number(t.dataset.v); renderSheet(); },
  enddis(t) { const d = UI.sheet.distract, v = t.dataset.v; if (v === 'Keine') UI.sheet.distract = d.includes('Keine') ? [] : ['Keine']; else { UI.sheet.distract = d.filter((x) => x !== 'Keine'); if (d.includes(v)) UI.sheet.distract = UI.sheet.distract.filter((x) => x !== v); else UI.sheet.distract.push(v); } renderSheet(); },
  endsave() {
    const w = activeW(), s = UI.sheet; if (!w) return;
    let end = timeToday(s.time); if (end <= w.startAt || end > now() + 60000) end = now();
    for (const b of w.blocks) { if (b.type === 'break' && !b.endAt) b.endAt = end; if (b.type === 'exercise') rememberAll(b); }
    delete w.rest; w.endAt = end; w.post = { intensity: s.intensity, satisfaction: s.satisfaction, distract: s.distract, note: s.note };
    S.activeWorkoutId = null; UI.tab = 'home'; UI.open = {}; UI.setOpen = {};
    save(); updateWakeLock(); if (session) runSync(); openSheet('summary', { wid: w.id }); window.scrollTo(0, 0);
  },
  async discard() {
    const w = activeW(); if (!w) return;
    if (!(await confirmDlg('Training verwerfen? Alle Einträge dieser Einheit gehen verloren.', 'Verwerfen'))) return;
    removeItem('workouts', w.id); S.activeWorkoutId = null; UI.sheet = null; UI.tab = 'home'; save(); updateWakeLock(); render();
  },
  detail(t) { openSheet('detail', { wid: t.dataset.id }); },
  editw(t) { if (activeW()) { toast('Beende zuerst das laufende Training'); return; } UI.editId = t.dataset.id; UI.tab = 'training'; UI.sheet = null; UI.open = {}; render(); window.scrollTo(0, 0); },
  editdone() { const id = UI.editId; UI.editId = null; UI.tab = 'home'; save(); openSheet('detail', { wid: id }); },
  async delw(t) { if (!(await confirmDlg('Dieses Training löschen?'))) return; removeItem('workouts', t.dataset.id); UI.sheet = null; save(); render(); },
  showall() { UI.showAll = !UI.showAll; render(); },
  bodysave() {
    const s = UI.sheet; if (!fin(num(s.weight)) && !fin(num(s.fat))) { toast('Gib Gewicht oder Körperfett ein'); return; }
    const ex = S.body.find((b) => b.date === s.date);
    if (ex) { if (s.weight !== '') ex.weight = s.weight; if (s.fat !== '') ex.fat = s.fat; } else S.body.push({ id: uid(), date: s.date, weight: s.weight, fat: s.fat });
    UI.sheet = null; save(); render(); toast('Gespeichert');
  },
  async bodydel(t) { if (!(await confirmDlg('Eintrag löschen?'))) return; removeItem('body', t.dataset.id); save(); render(); },
  exedit(t) { const id = t.dataset.id || ''; openSheet('exedit', { id, draft: exDraft(id), from: t.dataset.from || (UI.sheet && UI.sheet.type === 'library' ? 'library' : '') }); },
  exsave() {
    const s = UI.sheet, d = s.draft;
    if (!String(d.name).trim()) { toast('Bitte einen Namen eingeben'); return; }
    const data = normEx({ ...d, id: s.id || uid(), name: String(d.name).trim(), primary: splitList(d.primary), secondary: splitList(d.secondary), settingFields: splitList(d.settingFields),
      repMin: Math.max(1, parseInt(d.repMin, 10) || 8), repMax: Math.max(1, parseInt(d.repMax, 10) || 12), step: num(d.step) > 0 ? num(d.step) : 1, needsInfo: false, lastSettings: s.id ? exById(s.id).lastSettings : {} });
    if (data.repMax < data.repMin) data.repMax = data.repMin;
    if (s.id) { const i = S.exercises.findIndex((e) => e.id === s.id); data.u = S.exercises[i].u; data._h = S.exercises[i]._h; S.exercises[i] = data; } else S.exercises.push(data);
    save(); toast('Gespeichert');
    if (s.from === 'library') openSheet('library'); else { UI.sheet = null; render(); }
  },
  async exdel() {
    const s = UI.sheet; if (!(await confirmDlg('Übung aus der Bibliothek löschen? Vergangene Trainings behalten ihren Namen.'))) return;
    removeItem('exercises', s.id); save(); if (s.from === 'library') openSheet('library'); else { UI.sheet = null; render(); }
  },
  progview(t) { UI.prog.view = t.dataset.v; render(); },
  metric(t) { UI.prog.metric = t.dataset.v; render(); },
  progsel(t) { UI.prog.ex = t.dataset.id; UI.prog.metric = null; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  export() {
    const data = JSON.stringify(S, null, 1);
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      a.download = 'bettertraining-' + dayKey(now()) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      S.settings.lastExportAt = now(); save(); renderSheet();
    } catch (e) { toast('Speichern nicht möglich, nutze „Als Text kopieren“'); }
  },
  async copy() {
    try { await navigator.clipboard.writeText(JSON.stringify(S)); S.settings.lastExportAt = now(); save(); renderSheet(); toast('Backup kopiert'); }
    catch (e) { toast('Kopieren nicht möglich'); }
  },
  async reset() {
    if (!(await confirmDlg('Wirklich alle Trainings und Körperdaten löschen? Die Übungsbibliothek bleibt erhalten.'))) return;
    if (!(await confirmDlg('Letzte Sicherheitsabfrage: unwiderruflich löschen?', 'Endgültig löschen'))) return;
    for (const w of [...S.workouts]) removeItem('workouts', w.id);
    for (const b of [...S.body]) removeItem('body', b.id);
    S.activeWorkoutId = null; UI.sheet = null; UI.editId = null; save(); render(); toast('Gelöscht');
  },
  async login() {
    UI.auth.msg = 'Anmeldung läuft …'; authRender();
    const { error } = await sb.auth.signInWithPassword({ email: UI.auth.email.trim(), password: UI.auth.pass });
    UI.auth.msg = error ? 'Anmeldung fehlgeschlagen: ' + error.message : ''; if (!error) UI.auth.pass = '';
    if (gated() || (UI.sheet && UI.sheet.type === 'settings')) authRender();
  },
  async signup() {
    if (UI.auth.pass.length < 6) { UI.auth.msg = 'Das Passwort braucht mindestens 6 Zeichen.'; authRender(); return; }
    UI.auth.msg = 'Konto wird erstellt …'; authRender();
    const { data, error } = await sb.auth.signUp({ email: UI.auth.email.trim(), password: UI.auth.pass, options: { emailRedirectTo: location.origin + location.pathname } });
    UI.auth.msg = error ? 'Fehler: ' + error.message : data.session ? '' : 'Fast geschafft: Bestätige den Link in der E-Mail und melde dich dann hier an.';
    authRender();
  },
  async logout() { if (!(await confirmDlg('Abmelden? Deine Daten bleiben auf diesem Gerät.', 'Abmelden'))) return; await sb.auth.signOut(); session = null; renderSheet(); },
  syncnow() { runSync(); },
  skiplogin() { UI.skipLogin = true; render(); }
};

/* Eingaben ohne komplettes Neuzeichnen, damit der Fokus bleibt */
const IN = {
  set(t) {
    const s = findSet(t.dataset.b, t.dataset.s); if (!s) return; s[t.dataset.k] = t.value; save();
    if (UI.editId || S.settings.autoNext === false) return;
    const k = t.dataset.k, row = t.closest('.set-row'), inputs = row ? [...row.querySelectorAll('.set-inp')] : [];
    if (k !== 'value' && /^\d{2}$/.test(t.value.trim())) { const nx = inputs[inputs.indexOf(t) + 1]; if (nx) nx.focus(); }
    clearTimeout(UI.autoT);
    if (!s.doneAt && inputs.length && inputs.every((i) => i.value.trim() !== '')) {
      UI.autoT = setTimeout(() => {
        const s2 = findSet(t.dataset.b, t.dataset.s); if (!s2 || s2.doneAt || UI.editId) return;
        const b2 = findBlock(t.dataset.b), w = activeW(); if (!w) return;
        unlockAudio(); s2.doneAt = now(); w.rest = { from: s2.doneAt, held: null };
        rememberAll(b2);
        save(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); render();
      }, 1200);
    }
  },
  bstart(t) { const b = findBlock(t.dataset.b), old = b.start ?? ''; for (const x of b.sets) if (!x.doneAt && (x.value === '' || x.value === old)) x.value = t.value; b.start = t.value; save(); },
  machpick(t) {
    const b = findBlock(t.dataset.b), ex = b && exById(b.exerciseId); if (!ex) return;
    if (t.value === '__new') { openSheet('machedit', { id: '', bid: b.id, exid: ex.id, draft: { name: ex.name, no: '', fields: [] } }); return; }
    ex.machineId = t.value; const m = mById(t.value); b.settings = {};
    if (m) for (const f of m.fields) if (f.type !== 'na') b.settings[f.name] = m.lastSettings[f.name] ?? '';
    save(); renderSheet();
  },
  md(t) { UI.sheet.draft[t.dataset.k] = t.value; },
  mf(t) { const f = UI.sheet.draft.fields[Number(t.dataset.i)]; if (!f) return; f[t.dataset.k] = t.value; if (t.dataset.k === 'type') renderSheet(); },
  autonext(t) { S.settings.autoNext = t.checked; save(); },
  setchk(t) { const s = findSet(t.dataset.b, t.dataset.s); s.stretched = t.checked; save(); },
  b(t) { const b = findBlock(t.dataset.b); b[t.dataset.k] = t.value; save(); },
  bsel(t) { const b = findBlock(t.dataset.b); b[t.dataset.k] = t.value; save(); render(); },
  btag(t) { const b = findBlock(t.dataset.b); const old = b.tag; b.tag = t.value; for (const s of b.sets) if (s.tag === old && !s.doneAt) s.tag = t.value; save(); render(); },
  bset(t) { const b = findBlock(t.dataset.b); b.settings = b.settings || {}; b.settings[t.dataset.k] = t.value; if (t.value !== '') remember(b, t.dataset.k, t.value); save(); },
  sh(t) { UI.sheet[t.dataset.k] = t.value; if (t.dataset.k === 'target') { const n = $('[data-t=target]'); if (n) n.textContent = t.value; } if (UI.sheet.type === 'start') { const e = $('[data-t=endtime]'); if (e) e.textContent = endText(UI.sheet); } },
  q(t) { UI.sheet.q = t.value; $('#pick-list').innerHTML = pickList(t.value); },
  libq(t) { UI.sheet.q = t.value; $('#lib-list').innerHTML = libList(t.value); },
  pausesec(t) { S.settings.pauseSec = Number(t.value); const n = $('[data-t=pauseval]'); if (n) n.textContent = fmtDur(S.settings.pauseSec * 1000); save(); },
  wakelock(t) { S.settings.wakeLock = t.checked; save(); updateWakeLock(); },
  progex(t) { UI.prog.ex = t.value; UI.prog.metric = null; render(); },
  ed(t) { UI.sheet.draft[t.dataset.k] = t.value; },
  edchk(t) { UI.sheet.draft[t.dataset.k] = t.checked; },
  wtime(t) { const w = curW(); const v = Date.parse(t.value); if (fin(v)) { w[t.dataset.k] = v; save(); } },
  auth(t) { UI.auth[t.dataset.k] = t.value; },
  import(t) {
    const file = t.files && t.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data || !Array.isArray(data.workouts) || !Array.isArray(data.exercises)) throw new Error('Format');
        stamp(); S = merge(S, upgrade(data)); persistNow(); scheduleSync(); UI.sheet = null; render(); toast('Backup geladen');
      } catch (e) { toast('Die Datei ist kein gültiges Backup'); }
    };
    r.readAsText(file);
  }
};
const CHANGE_TYPES = /^(checkbox|file|date|time|datetime-local)$/;

function bindEvents() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a]');
    if (!t) return;
    const f = A[t.dataset.a];
    if (f) f(t, e);
  });
  document.addEventListener('input', (e) => {
    const t = e.target, k = t.dataset && t.dataset.in;
    if (!k || t.tagName === 'SELECT' || CHANGE_TYPES.test(t.type)) return;
    if (IN[k]) IN[k](t);
  });
  document.addEventListener('change', (e) => {
    const t = e.target, k = t.dataset && t.dataset.in;
    if (!k || !(t.tagName === 'SELECT' || CHANGE_TYPES.test(t.type))) return;
    if (IN[k]) IN[k](t);
  });
  document.addEventListener('focusout', () => { setTimeout(() => { if (UI.pendingRender && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { UI.pendingRender = false; render(); } }, 50); });
  document.addEventListener('pointerdown', unlockAudio, { once: true });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && UI.sheet) { UI.sheet = null; render(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (saveTimer) persistNow(); runSync(); }
    else { tick(); runSync(); }
    updateWakeLock();
  });
  window.addEventListener('pagehide', () => { if (saveTimer) persistNow(); });
  window.addEventListener('online', () => runSync());
}

/* ---------- Start ---------- */
async function boot() {
  await load();
  stamp(); persistNow();
  if (activeW()) UI.tab = 'training';
  bindEvents();
  render();
  setInterval(tick, 1000);
  setInterval(() => { if (session) runSync(); }, 60000);
  initSupabase();
  updateWakeLock();
}
boot();
})();
