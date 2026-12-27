// おとばこノート 中核(保存・かさなる画面・日付)
'use strict';
const VERSION = '1.1.0', $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), p2 = n => String(n).padStart(2, '0');
// 同じ住所に「おとばこ」たちもあるので、保存の名前は obn. で始めて混ざらないようにする
const LS = {get(k) { try { return localStorage.getItem('obn.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('obn.' + k, v); } catch {} }, del(k) { try { localStorage.removeItem('obn.' + k); } catch {} }};
let S = {tint: 'ice', mode: 'auto', fs: 'auto', alarm: 'day', bk: 0, view: 'cal'}; try { Object.assign(S, JSON.parse(LS.get('set') || '{}')); } catch {}
const saveS = () => LS.set('set', JSON.stringify(S));

/* ========== 絵 ========== */
const P = {
  play: '<path class="f" d="M7 4.800v14.400c0 .8.9 1.300 1.600.9l11.300-7.200c.6-.4.6-1.400 0-1.800L8.600 3.900C7.900 3.500 7 4 7 4.800z"/>', pause: '<rect class="f" x="6" y="4" width="4" height="16" rx="1.200"/><rect class="f" x="14" y="4" width="4" height="16" rx="1.200"/>',
  add: '<path d="M12 4.500v15M4.500 12h15"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', ok: '<path d="m5 12.500 4.700 4.700L19.500 7"/>',
  note: '<path d="M9 18V6.200l11-2.200v11.800"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="15.800" r="2.500"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="5"/><path d="M3.500 10h17M8 3v3.500M16 3v3.500"/>',
  book: '<path d="M6.500 3.500h10A2.500 2.500 0 0 1 19 6v14.500H7A2.500 2.500 0 0 1 4.500 18V5.500a2 2 0 0 1 2-2zM4.500 18A2.500 2.500 0 0 1 7 15.500h12"/><path d="m8.800 9.200 2 2 3.900-4"/>', club: '<circle cx="9" cy="8.500" r="3.200"/><path d="M3 19.500c.6-3.400 2.900-5.200 6-5.200s5.400 1.800 6 5.200M15.500 5.700a3.100 3.100 0 0 1 0 5.700M17.700 14.800c1.900.8 3 2.300 3.400 4.700"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M5.500 18.500l1.700-1.700M16.800 7.200l1.700-1.700"/><circle cx="12" cy="12" r="6.600"/>',
  edit: '<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/><path d="m13.500 6.500 4 4"/>', trash: '<path d="M4 6.500h16M9.500 6.500V4.800c0-.7.5-1.300 1.200-1.300h2.600c.7 0 1.200.6 1.200 1.300v1.700M6.200 6.500l.9 12.300c.1 1 .9 1.700 1.900 1.700h6c1 0 1.800-.7 1.900-1.700l.9-12.300"/>',
  search: '<circle cx="10.800" cy="10.800" r="6.300"/><path d="m15.500 15.500 4.700 4.700"/>', send: '<path d="M20.500 3.500 3.500 10.200l6.800 3.500 3.500 6.800z"/><path d="m10.300 13.700 4.200-4.200"/>', copy: '<rect x="8.500" y="8.500" width="12" height="12" rx="3"/><path d="M15.500 5.500a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
  photo: '<rect x="3" y="5" width="18" height="14.500" rx="4"/><circle cx="8.500" cy="10" r="1.600"/><path d="m4 17.500 5-4.500 3 2.500 4-4 5 5"/>', again: '<path d="M5.500 4.500v5h5"/><path d="M5.800 9.500a7.300 7.300 0 1 1-.9 5"/>', flag: '<path d="M6 21V4M6 4.500c4-2 7.500 2 12.500 0v9c-5 2-8.500-2-12.500 0"/>', loop: '<path d="M17 2.500 20 5.500l-3 3M20 5.500H8a4 4 0 0 0-4 4v1M7 21.500l-3-3 3-3M4 18.500h12a4 4 0 0 0 4-4v-1"/>',
  // 予定の種類
  ice: '<rect x="3" y="6" width="18" height="12" rx="6"/><path d="M12 6v12M8 6v12M16 6v12"/>', les: '<path d="M7 3.500v8.700l8.800 1.900c1.700.4 2.700 1.500 2.700 3.400H5.500V3.500z"/><path d="M4 21h15.500M8 17.500V21M16 17.500V21"/>', gen: '<path d="M4 18c5.500 0 5-9 10-9 3.800 0 4.300 5.500.7 5.500-3.200 0-3-6.500 5.300-9.500"/>', off: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  comp: '<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0zM7.500 5.500H4.500c0 3 1 4.500 3.200 4.900M16.500 5.500h3c0 3-1 4.500-3.200 4.900M12 14v3.500M8.500 20.500h7"/>', test: '<circle cx="12" cy="9" r="5.300"/><path d="m8.500 13.200-1.700 7.300 5.200-2.700 5.200 2.700-1.700-7.300"/>', etc: '<circle class="f" cx="5.500" cy="12" r="1.800"/><circle class="f" cx="12" cy="12" r="1.800"/><circle class="f" cx="18.500" cy="12" r="1.800"/>'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[k] || ''}</svg>`;
const AMK = {y: '<path d="M12 4.300a7.700 7.700 0 1 1-.01 0"/>', l: '<path d="M12 4.800 19.700 18.500H4.300z"/>', n: '<path d="M5.900 5.900 18.100 18.100M18.100 5.900 5.900 18.100"/>'}, ATT = {y: '行く', l: '遅刻・早退', n: '休む'};
const am = m => m ? `<svg class="am ${m}" viewBox="0 0 24 24" role="img" aria-label="${ATT[m]}">${AMK[m]}</svg>` : '';
const MOOD = {3: 'よく滑れた', 2: 'いつもどおり', 1: '苦戦した'}, moodI = m => `<svg class="md m${m}" viewBox="0 0 30 30" role="img" aria-label="${MOOD[m]}">${{3: '<circle cx="15" cy="15" r="11.500"/><circle cx="15" cy="15" r="5.500"/>', 2: '<circle cx="15" cy="15" r="10.500"/>', 1: '<path d="M15 5 26 24H4z"/>'}[m]}</svg>`;
const KIND = {les: ['個人レッスン', '個人'], ice: ['貸切', '貸切'], club: ['クラブ練習', 'クラブ'], gen: ['一般滑走', '一般'], off: ['陸トレ・バレエ', '陸トレ'], comp: ['大会・発表会', '大会'], test: ['バッジテスト', 'テスト'], etc: ['そのほか', 'ほか']};
const kind = k => KIND[k] ? k : 'etc', ki = k => `<span class="ki" style="--k:var(--k-${kind(k)})">${ic(kind(k))}</span>`, ONICE = new Set(['les', 'ice', 'club', 'gen']), RECK = new Set(['les', 'ice', 'club', 'gen', 'off', 'comp', 'test']);
const KC = ['#0a5bd3', '#c2255c', '#0b7285', '#6b3fc4', '#a65a00', '#2b7a3d'];
const av = k => `<span class="av" style="--c:${KC[(k.c || 0) % 6]}">${esc([...k.name.trim()][0] || '?')}</span>`;
const TRACE = '<svg class="tr" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-20 170C90 190 190 120 200 60S150-10 140 40s90 150 280 90M-10 60c120-60 260-40 300 30s-60 90-70 40S320 20 420 10M30 210c10-90 80-140 170-130s150 80 230 60"/></svg>';

/* ========== 日付 ========== */
const D0 = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }, ds = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const today = () => ds(new Date()), addD = (s, n) => { const d = D0(s); d.setDate(d.getDate() + n); return ds(d); }, addM = (ym, n) => { const [y, m] = ym.split('-').map(Number); return ds(new Date(y, m - 1 + n, 1)).slice(0, 7); }, diffD = (a, b) => Math.round((D0(b) - D0(a)) / 864e5);
const WD = '日月火水木金土', md = s => `${+s.slice(5, 7)}月${+s.slice(8)}日(${WD[D0(s).getDay()]})`, ymN = ym => `${+ym.slice(5)}月`;
const mins = (s, e) => { if (!s || !e) return 0; const f = x => +x.slice(0, 2) * 60 + +x.slice(3); let n = f(e) - f(s); return n < 0 ? n + 1440 : n; }, addMin = (s, n) => { const x = ((+s.slice(0, 2) * 60 + +s.slice(3) + n) % 1440 + 1440) % 1440; return p2(x / 60 | 0) + ':' + p2(x % 60); };
const hm = t => t ? t.replace(/^0/, '') : '', hours = m => m % 60 ? `${m / 60 | 0 ? (m / 60 | 0) + '時間' : ''}${m % 60}分` : `${m / 60}時間`, yen = n => n.toLocaleString('ja-JP') + '円', mmss = s => { s = Math.max(0, Math.round(s || 0)); return `${s / 60 | 0}:${p2(s % 60)}`; };
const HOL = new Map(); // 日本の祝日(2024年からの決まりで計算)
function holiday(s) {
  const y = +s.slice(0, 4); if (!HOL.has(y)) {
    const H = {}, put = (m, d, n) => { H[`${y}-${p2(m)}-${p2(d)}`] = n; }, mon = (m, k, n) => { const f = new Date(y, m - 1, 1).getDay(); put(m, 1 + (8 - f) % 7 + (k - 1) * 7, n); }, eq = b => Math.floor(b + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
    put(1, 1, '元日'); mon(1, 2, '成人の日'); put(2, 11, '建国記念の日'); put(2, 23, '天皇誕生日'); put(3, eq(20.8431), '春分の日'); put(4, 29, '昭和の日'); put(5, 3, '憲法記念日'); put(5, 4, 'みどりの日'); put(5, 5, 'こどもの日'); mon(7, 3, '海の日'); put(8, 11, '山の日'); mon(9, 3, '敬老の日'); put(9, eq(23.2488), '秋分の日'); mon(10, 2, 'スポーツの日'); put(11, 3, '文化の日'); put(11, 23, '勤労感謝の日');
    for (const d of Object.keys(H).sort()) { if (H[addD(d, 2)] && !H[addD(d, 1)] && D0(addD(d, 1)).getDay() !== 0) H[addD(d, 1)] = '国民の休日'; if (D0(d).getDay() === 0) { let e = addD(d, 1); while (H[e]) e = addD(e, 1); H[e] = '振替休日'; } } HOL.set(y, H);
  } return HOL.get(y)[s] || '';
}

/* ========== 保存(IndexedDB) ========== */
const STORES = ['kids', 'events', 'recs', 'tasks', 'tracks', 'files', 'photos', 'kv']; let db;
const openDB = () => new Promise((res, rej) => { const r = indexedDB.open('otobako-note', 1); r.onupgradeneeded = () => STORES.forEach(n => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, n === 'kv' ? undefined : {keyPath: 'id'}); }); r.onsuccess = () => { const d = r.result; d.onclose = () => { db = null; }; d.onversionchange = () => { d.close(); db = null; }; res(d); }; r.onerror = () => rej(r.error); });
async function tx(stores, mode, fn) {
  for (let a = 0; ; a++) try {
    if (!db) db = await openDB(); return await new Promise((res, rej) => { const l = [].concat(stores), t = db.transaction(l, mode), out = fn(...l.map(n => t.objectStore(n))); t.oncomplete = () => res(out instanceof IDBRequest ? out.result : out); t.onerror = t.onabort = () => rej(t.error || new Error('保存できませんでした')); });
  } catch (e) { if (a > 1 || e?.name === 'QuotaExceededError') { toast(e?.name === 'QuotaExceededError' ? '端末の空きが足りず、保存できませんでした' : '保存できませんでした。もう一度お試しください', 6000); throw e; } db = null; await new Promise(r => setTimeout(r, 200)); }
}
const all = s => tx(s, 'readonly', o => o.getAll()), get1 = (s, k) => tx(s, 'readonly', o => o.get(k)), put = (s, v, k) => tx(s, 'readwrite', o => { o.put(v, k); }), del = (s, k) => tx(s, 'readwrite', o => { o.delete(k); });

/* ========== いまのデータ ========== */
let kids = [], events = [], recs = [], tasks = [], tracks = [], clubs = [], myEl = [], stamps = []; let kid = ''; // kid:いま見ている子('' は全員)
const kidOf = id => kids.find(k => k.id === id), trOf = id => tracks.find(t => t.id === id), clubOf = id => clubs.find(c => c.i === id), K = () => kidOf(kid) || kids[0];
async function load() {
  [kids, events, recs, tasks, tracks] = await Promise.all(['kids', 'events', 'recs', 'tasks', 'tracks'].map(all)); clubs = (await get1('kv', 'clubs')) || []; myEl = (await get1('kv', 'myEl')) || []; const st = await get1('kv', 'stamps'); stamps = st || []; if (!st && events.length) await seedStamps();
  kids.sort((a, b) => (a.o || 0) - (b.o || 0)); kid = LS.get('kid') || ''; if (kids.length === 1 || !kidOf(kid)) kid = kids.length === 1 ? kids[0].id : '';
}
const upd = async (store, arr, o) => { const i = arr.findIndex(x => x.id === o.id); if (i < 0) arr.push(o); else arr[i] = o; await put(store, o); }, rm = async (store, arr, id) => { const i = arr.findIndex(x => x.id === id); if (i >= 0) arr.splice(i, 1); await del(store, id); };
const saveClubs = () => put('kv', clubs, 'clubs');

/* ========== かさなる画面・お知らせ ========== */
const layers = [], solo = self === top; let hSync = 0;
// スマホの「もどる」で、いちばん上の画面だけが閉じるようにする
const syncH = () => { if (!solo) return; clearTimeout(hSync); hSync = setTimeout(() => { let h = history.state?.n || 0; if (h > layers.length) history.go(layers.length - h); else while (h < layers.length) history.pushState({n: ++h}, ''); }, 0); };
addEventListener('popstate', e => { const h = e.state?.n || 0; while (layers.length > h) { const l = layers.at(-1); if (l.guard?.()) { syncH(); return; } l.close(true); } });
function sheet(title, body, foot = '', o = {}) {
  const el = document.createElement('div'), last = document.activeElement; el.className = 'ly ' + (o.cls || ''); el.innerHTML = `<section class="sh" role="dialog" aria-modal="true" aria-label="${esc(title || o.label || '')}" tabindex="-1">${title ? `<header><h2>${esc(title)}</h2><button class="ib" data-x aria-label="閉じる">${ic('x')}</button></header>` : ''}<div class="sb">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</section>`;
  const L = {el, q: s => el.querySelector(s), qa: s => [...el.querySelectorAll(s)], guard: o.guard, close(pop) { const i = layers.indexOf(L); if (i < 0) return; layers.splice(i, 1); el.remove(); o.onClose?.(); if (!pop) syncH(); last?.isConnected && last.focus?.({preventScroll: true}); }};
  const bye = () => { if (!L.guard?.()) L.close(); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-x]')) bye(); }); el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); bye(); } if (e.key === 'Tab') { const f = [...el.querySelectorAll('button,input,textarea,select,a[href]')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } } });
  document.body.append(el); layers.push(L); syncH(); el.firstElementChild.focus({preventScroll: true}); return L;
}
document.addEventListener('keydown', e => { const l = layers.at(-1); if (e.key === 'Escape' && l && !l.el.contains(document.activeElement) && !l.guard?.()) l.close(); });
const ask = (msg, ok = 'OK', o = {}) => new Promise(res => { let v = null; const L = sheet('', `<p>${esc(msg)}</p>`, `<button class="b f0" data-x>${esc(o.no || 'やめる')}</button>${(o.more || []).map(([k, l]) => `<button class="b" data-k="${k}">${esc(l)}</button>`).join('')}<button class="b ${o.warn ? 'warn' : 'pri'}" data-k="ok">${esc(ok)}</button>`, {cls: 'ask', label: msg, onClose: () => res(v)}); L.el.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { v = k; L.close(); } }); });
let tT; function toast(msg, ms = 3200, act) {
  $('tst')?.remove(); clearTimeout(tT); const e = document.createElement('div'); e.id = 'tst'; e.setAttribute('role', 'status'); e.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${esc(act[0])}</button>` : ''}`; if (act) e.querySelector('button').onclick = () => { e.remove(); act[1](); }; document.body.append(e); tT = setTimeout(() => e.remove(), act ? Math.max(ms, 6000) : ms);
}
const busy = async (b, f) => { if (b?.disabled) return; if (b) b.disabled = true; try { return await f(); } catch (e) { console.error(e); toast(e?.message && /[ぁ-ん]/.test(e.message) ? e.message : 'うまくいきませんでした。もう一度お試しください', 5000); } finally { if (b) b.disabled = false; } };

/* ========== 送る・保存する ========== */
async function copy(txt) { try { await navigator.clipboard.writeText(txt); toast('コピーしました。LINE などにはりつけてください'); return true; } catch { const L = sheet('文をコピー', `<p class="sub">長押しして、すべてを選んでコピーしてください。</p><textarea rows="9">${esc(txt)}</textarea>`); L.q('textarea').select(); return false; } }
async function sendText(txt) { if (solo && navigator.share) try { await navigator.share({text: txt}); return true; } catch (e) { if (e?.name === 'AbortError') return false; } return copy(txt); }
async function download(f) {
  if (!solo && self.claude?.use) { const d = await claude.use('downloads'); if (d) try { await d.save({filename: f.name, data: f}); return true; } catch { return false; } }
  const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); return true;
}
// 共有できる端末では LINE などを選ぶ画面、できなければ保存。Android は知らない種類のファイルを送れないので、名前だけ .txt にする
async function sendFiles(fs, text) {
  if (solo && navigator.canShare) for (const l of [fs, fs.length === 1 && /\.otonote$/.test(fs[0].name) ? [new File([fs[0]], fs[0].name + '.txt', {type: 'text/plain'})] : null]) if (l && navigator.canShare({files: l})) try { await navigator.share(text ? {files: l, text} : {files: l}); return 'sent'; } catch (e) { if (e?.name === 'AbortError') return ''; }
  let ok = true; for (const f of fs) ok = await download(f) && ok; return ok ? 'saved' : '';
}

/* ========== 画面の切り替え ========== */
const VIEWS = {cal: ['カレンダー', 'cal'], rec: ['記録', 'book'], song: ['曲', 'note'], club: ['クラブ', 'club']}, DRAW = {}; let view = 'cal';
function drawTabs() {
  $('tabs').innerHTML = Object.entries(VIEWS).map(([k, [l, i]]) => `<button data-v="${k}" class="${k === view ? 'on' : ''}" ${k === view ? 'aria-current="page"' : ''}><svg class="ln" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4.200C22 1.200 60 .2 97 .9L100 5.100C62 3.900 24 4 0 4.200Z"/></svg>${ic(i)}${l}${k === 'club' && kids.some(needSend) ? '<i class="dot" aria-label="送り直しがあります"></i>' : ''}</button>`).join('');
}
function drawKids() { $('kids').innerHTML = (kids.length > 1 ? `<button class="kid ${kid ? '' : 'on'}" role="tab" aria-selected="${!kid}" data-kid="" style="padding-left:14px">みんな</button>` : '') + kids.map(k => `<button class="kid ${k.id === kid && kids.length > 1 ? 'on' : ''}" role="tab" aria-selected="${k.id === kid}" data-kid="${k.id}">${av(k)}${esc(k.name)}</button>`).join(''); }
function draw(top) { if (!kids.length) return; drawKids(); drawTabs(); document.body.dataset.view = view; const m = $('main'), y = top ? 0 : m.scrollTop; m.innerHTML = `<div class="v v-${view}">${DRAW[view]()}</div>`; m.scrollTop = y; const f = $('fab'); f.hidden = view !== 'rec'; f.innerHTML = ic('add') + '記録'; }
const go = v => { view = v; stOn = ''; S.view = v; saveS(); draw(true); };
$('tabs').onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v) v === view ? $('main').scrollTo({top: 0, behavior: 'smooth'}) : go(v); };
$('kids').onclick = e => { const b = e.target.closest('[data-kid]'); if (!b || kids.length < 2) return; kid = b.dataset.kid; LS.set('kid', kid); draw(); };
$('gear').innerHTML = ic('gear'); $('gear').onclick = () => openSet();
$('fab').onclick = () => editRec(null);
const ACT = {}; $('main').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a]?.(b.dataset, b, e); });
// どちらの子の話か、1人に決める必要があるとき
async function pickKid(title) { if (kidOf(kid)) return kidOf(kid); if (kids.length < 2) return kids[0]; return new Promise(res => { let v = null; const L = sheet(title, `<div class="stack">${kids.map(k => `<button class="b" data-k="${k.id}">${av(k)}${esc(k.name)}</button>`).join('')}</div>`, '', {onClose: () => res(v)}); L.el.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { v = kidOf(k); L.close(); } }); }); }
const hist = (f, n = 8) => { const m = new Map(); for (const e of events) if (e[f]) m.set(e[f], (m.get(e[f]) || 0) + 1 + (e.d > addD(today(), -90) ? 5 : 0)); for (const r of recs) if (r[f]) m.set(r[f], (m.get(r[f]) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]); };
const chipsFor = (f, id) => { const l = hist(f, 5); return l.length ? `<div class="chs">${l.map(x => `<button type="button" class="cc" data-fill="${id}" data-val="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''; };
const fillClick = L => L.el.addEventListener('click', e => { const b = e.target.closest('[data-fill]'); if (b) { const i = L.q('#' + b.dataset.fill); i.value = b.dataset.val; i.dispatchEvent(new Event('input', {bubbles: true})); } });
