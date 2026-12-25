// クラブの受付。同じ端末のおとばこplus の入れ物(otobako)に、スケーター・曲・出欠を書き足す
'use strict';
/* おとばこplus 側は何も変えなくてよい。plus は、画面に戻ったときに変わったところを自分で読み直す
   ・スケーターは plus.fam に、ノートの子どもの番号を覚える(2回目からは、名前が変わっても同じ人とわかる)
   ・いまある曲・割り当ては消さない。FP・SPを入れ替えたときも、前の曲はその人の曲として残す
   ・plus の入れ物が無いときは、作らずにやめる */
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]), uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), p2 = n => String(n).padStart(2, '0'), nz = s => String(s || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();
const today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; }, md = s => { const [y, m, d] = s.split('-').map(Number); return `${m}月${d}日(${'日月火水木金土'[new Date(y, m - 1, d).getDay()]})`; }, hm = t => t ? t.replace(/^0/, '') : '';
let db = null, club = null, sk = [], days = [], tT;
function toast(m, ms = 4000) { $('tst')?.remove(); clearTimeout(tT); const e = document.createElement('div'); e.id = 'tst'; e.setAttribute('role', 'status'); e.textContent = m; document.body.append(e); tT = setTimeout(() => e.remove(), ms); }
const open = () => new Promise(res => { let made = false; const r = indexedDB.open('otobako'); r.onupgradeneeded = () => { made = true; r.transaction.abort(); }; r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; res(r.result); }; r.onerror = e => { e.preventDefault(); res(null); }; });
const tx = async (l, mode, fn) => { if (!db) db = await open(); if (!db) throw new Error('この端末に、おとばこplus のデータが見つかりません'); return new Promise((res, rej) => { l = [].concat(l); const t = db.transaction(l, mode), o = fn(...l.map(n => t.objectStore(n))); t.oncomplete = () => res(o instanceof IDBRequest ? o.result : o); t.onerror = t.onabort = () => rej(t.error?.name === 'QuotaExceededError' ? new Error('端末の空きが足りません') : t.error || new Error('保存できませんでした')); }); };
const all = s => tx(s, 'readonly', o => o.getAll()), kv = k => tx('kv', 'readonly', o => o.get(k));
const plusSet = () => { try { return JSON.parse(localStorage.getItem('obp.settings') || 'null'); } catch { return null; } };

async function load() {
  db = await open(); const s = plusSet(), ok = db && ['tracks', 'files', 'skaters', 'kv'].every(n => db.objectStoreNames.contains(n)) && s;
  if (!ok) { if (db) { db.close(); db = null; } $('st').textContent = 'この端末に、おとばこplus が見つかりません'; $('sd').innerHTML = 'クラブで曲かけに使っている端末の、同じブラウザで開いてください。おとばこplus とこの画面は、<b>同じ GitHub Pages の住所</b>に置いてある必要があります。'; for (const b of document.querySelectorAll('#inv input,#inv textarea,#inv button,#rcv button,#rcv textarea')) b.disabled = true; $('inv').style.opacity = $('rcv').style.opacity = .5; $('dl').textContent = '—'; $('snd').textContent = '招待の文を作る'; $('who').innerHTML = '<p class="sub">まだいません</p>'; return; }
  club = (await kv('note.club')) || {i: uid(), n: s.club || '', m: ''}; if (!club.n) club.n = s.club || ''; club.t = s.tint; $('cn').value = club.n; $('cm').value = club.m || ''; await refresh();
}
async function refresh() {
  sk = await all('skaters'); const t0 = today(), ks = (await tx('kv', 'readonly', o => o.getAllKeys())).filter(k => /^plus\.att\.\d{4}-\d\d$/.test(k) && k.slice(9) >= t0.slice(0, 7)); days = []; for (const k of ks) { const o = await kv(k); for (const d in o || {}) if (/^\d{4}-\d\d-\d\d$/.test(d) && d >= t0 && o[d] && !o[d].off) days.push([d, o[d].f || '', o[d].e || '', o[d].t || '']); } days.sort((a, b) => a[0] < b[0] ? -1 : 1);
  $('st').textContent = 'おとばこplus とつながっています'; $('sd').textContent = `いまのスケーターは ${sk.length}人。そのうち ${sk.filter(x => x.plus?.fam).length}人が、おとばこノートから登録した人です。`;
  $('dl').innerHTML = days.length ? `<b style="color:var(--ink)">${days.length}回(${md(days[0][0])}〜${md(days.at(-1)[0])})</b><br>おとばこplus の「きろく」の出欠表に入れた練習日です` : 'これからの練習日がありません。おとばこplus の「きろく」の出欠表で「練習日を足す」と、ここに出ます'; $('snd').textContent = '招待の文を作る'; qr();
  const f = sk.filter(x => x.plus?.fam), T = new Map((await all('tracks')).map(t => [t.id, t.title])); $('who').innerHTML = f.length ? f.map(x => `<div class="set"><span><b>${esc(x.name)}</b><br><span class="sub">${['fp', 'sp'].map(p => T.has(x[p]) ? p.toUpperCase() + ' ' + esc(T.get(x[p])) : '').filter(Boolean).join('・') || '曲はまだありません'}</span></span><span class="sub">${esc(x.club || '')}</span></div>`).join('') : '<p class="sub">まだいません。招待を配って、届いたファイルを取り込むと、ここに出ます。</p>';
}
const saveClub = async () => { club.n = $('cn').value.trim(); club.m = $('cm').value.trim(); await tx('kv', 'readwrite', o => { o.put({i: club.i, n: club.n, m: club.m}, 'note.club'); }); };
const base = () => new URL('./', location.href.split('#')[0]).href;
async function qr() { if (!club.n) { $('qr').innerHTML = '<p style="color:#333;text-align:center">クラブの名前を入れてください</p>'; return; } const q = qrcode(0, 'M'); q.addData(base() + '#c=' + await Link.pack({v: 1, i: club.i, n: club.n, t: club.t})); q.make(); $('qr').innerHTML = q.createSvgTag({cellSize: 4, margin: 8, scalable: true}); }
for (const i of ['cn', 'cm']) $(i).addEventListener('change', () => saveClub().then(qr).catch(e => toast(e.message)));
$('snd').onclick = async () => {
  if (!$('cn').value.trim()) { $('cn').focus(); return toast('クラブの名前を入れてください'); } await saveClub(); const o = {v: 1, i: club.i, n: club.n, t: club.t}; if (club.m) o.m = club.m; if (days.length) { o.d = days; o.r = [today(), days.at(-1)[0]]; const last = new Date(+o.r[1].slice(0, 4), +o.r[1].slice(5, 7), 0); o.r[1] = `${last.getFullYear()}-${p2(last.getMonth() + 1)}-${p2(last.getDate())}`; }
  const txt = `【${club.n}】おとばこノートの招待です。${days.length ? `これからの練習 ${days.length}回ぶんの予定が入っています。` : ''}\nこの文をまるごとコピーして、おとばこノートの「クラブ」にはりつけてください。はじめての方は、リンクから開けます。${club.m ? '\n\n' + club.m : ''}\n\n${base()}#c=${await Link.pack(o)}`;
  dlg('招待の文ができました', `<textarea rows="10" id="tx" readonly>${esc(txt)}</textarea>`, `${navigator.share && self === top ? '<button class="b" data-k="share">送る</button>' : ''}<button class="b go" data-k="copy">コピーする</button>`, async (k, el) => { if (k === 'share') try { await navigator.share({text: txt}); } catch {} if (k === 'copy') try { await navigator.clipboard.writeText(txt); toast('コピーしました。保護者の LINE グループなどにはりつけてください'); el.remove(); } catch { const x = el.querySelector('textarea'); x.focus(); x.select(); toast('選ばれている文をコピーしてください'); } });
};
function dlg(title, body, foot, on) { const e = document.createElement('div'); e.className = 'ly'; e.innerHTML = `<section class="sh" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><header><h2>${esc(title)}</h2></header><div class="sb">${body}</div><footer><button class="b f0" data-x>閉じる</button>${foot}</footer></section>`; e.onclick = ev => { if (ev.target === e || ev.target.closest('[data-x]')) return e.remove(); const b = ev.target.closest('[data-k]'); if (b) on(b.dataset.k, e, b); }; e.onkeydown = ev => { if (ev.key === 'Escape') e.remove(); }; document.body.append(e); e.firstElementChild.focus(); return e; }

/* ========== とうろくファイル ========== */
$('pick').onclick = () => { $('ff').value = ''; $('ff').click(); }; $('ff').onchange = e => take([...e.target.files]);
for (const [n, f] of [['dragover', 1], ['dragleave', 0], ['drop', 0]]) $('drop').addEventListener(n, e => { e.preventDefault(); $('drop').classList.toggle('on', !!f); if (n === 'drop' && db) take([...e.dataTransfer.files]); });
const okS = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
async function take(fs) {
  const L = [], bad = []; for (const f of fs) try { const h = await Link.read(f); if (!h) throw new Error('とうろくファイルではありません'); if (h.kind !== 'kid') throw new Error('これは保護者のバックアップです。「とうろく_」で始まるファイルを送ってもらってください'); if (!okS(h.kid?.name, 1) || !okS(h.kid?.id, 1) || !Array.isArray(h.tracks)) throw new Error('ファイルがこわれています'); L.push(h); } catch (e) { bad.push(`${f.name}:${/[ぁ-ん]/.test(e?.message || '') ? e.message : 'ファイルがこわれています'}`); }
  if (!L.length) return toast(bad.join(' / ') || 'ファイルがありません', 7000); sk = await all('skaters'); const near = h => sk.find(s => s.plus?.fam === h.kid.id) || (l => l.length === 1 ? l[0] : null)(sk.filter(s => !s.plus?.fam && nz(s.name) === nz(h.kid.name) && (!s.club || nz(s.club) === nz(club.n))));
  dlg(`${L.length}人ぶんの登録`, `${bad.length ? `<p class="note">${bad.map(esc).join('<br>')}</p>` : ''}${L.map((h, i) => { const n = near(h), T = id => h.tracks.find(t => t.id === id); return `<div class="res"><h3>${esc(okS(h.kid.name, 40))}</h3>${h.club && h.club !== club.i ? `<p class="note">「${esc(okS(h.clubName, 40))}」あてのファイルです。このクラブの人か確かめてください。</p>` : ''}<p class="sub">${['fp', 'sp'].map(p => T(h[p]) ? `${p.toUpperCase()} ${esc(okS(T(h[p]).title, 80))}` : '').filter(Boolean).join('<br>') || '曲は入っていません'}</p><label class="fld"><span>登録のしかた</span><select data-i="${i}"><option value="">新しい人として登録</option>${sk.map(s => `<option value="${esc(s.id)}" ${s === n ? 'selected' : ''}>「${esc(s.name)}」${s.club ? `(${esc(s.club)})` : ''}を新しくする</option>`).join('')}</select></label></div>`; }).join('')}<p class="sub">前から入っている曲は消えません。</p>`, '<button class="b go" data-k="ok">おとばこplus に登録する</button>', async (k, el, b) => {
    b.disabled = true; b.textContent = '登録しています'; let n = 0; try { for (const [i, h] of L.entries()) { await apply(h, el.querySelector(`[data-i="${i}"]`).value); n++; } el.remove(); toast(`${n}人を登録しました。おとばこplus に戻ると出ています`, 6000); } catch (e) { console.error(e); b.disabled = false; b.textContent = 'もう一度'; toast(`${n}人まで登録しました。${e?.message || ''}`, 7000); } await refresh();
  });
}
async function apply(h, sid) {
  const cur = await all('tracks'), by = new Map(cur.filter(t => t.hash).map(t => [t.hash, t])), map = {}, addT = [], addF = [], up = [];
  for (const t of h.tracks.slice(0, 20)) {
    const f = h.files.find(x => x.id === t.id); if (!f) continue; const blob = await h.blob(f), hash = await Link.hash(blob); if (hash !== t.hash) throw new Error(`「${okS(t.title, 40)}」がこわれています。もう一度送ってもらってください`);
    const cue = (Array.isArray(t.cue) ? t.cue : []).filter(c => c && c.t >= 0 && okS(c.n, 1)).slice(0, 30).map(c => ({t: +c.t, n: okS(c.n, 16)})), ex = by.get(hash);
    if (ex) { map[t.id] = ex.id; if (cue.length && !ex.plus?.cue?.length) up.push({...ex, plus: {...ex.plus, cue}}); continue; }
    const id = uid(); map[t.id] = id; const o = {id, title: okS(t.title, 80) || h.kid.name, file: okS(t.file, 120) || 'audio', cats: [], dur: +t.dur || 0, size: blob.size, added: Date.now(), hash, ...(cue.length ? {plus: {cue}} : {})}; addT.push(o); addF.push({id, blob}); by.set(hash, o);
  }
  const old = sid ? await tx('skaters', 'readonly', o => o.get(sid)) : null, s = {id: uid(), name: '', club: club.n, songs: [], fp: null, sp: null, ...old}; if (!old) s.name = okS(h.kid.name, 40); s.plus = {...s.plus, fam: okS(h.kid.id, 40)};
  s.songs = [...new Set([...(s.songs || []), ...Object.values(map)])]; if (map[h.fp]) s.fp = map[h.fp]; if (map[h.sp]) s.sp = map[h.sp];
  await tx(['tracks', 'files', 'skaters'], 'readwrite', (a, b, c) => { addF.forEach(x => b.put(x)); [...addT, ...up].forEach(x => a.put(x)); c.put(s); });
}

/* ========== 出欠の返事 ========== */
$('rb').onclick = async () => {
  const l = await Link.find($('rp').value, 'a'); if (!l.length) return toast('出欠の返事が見つかりませんでした。いちばん下の〔a=…〕まで、全部はりつけてください', 6000); sk = await all('skaters'); const MK = {y: '○', l: '△', n: '×'}, R = l.map(o => ({o, s: sk.find(s => s.plus?.fam === o.i), a: o.a.filter(([d]) => days.some(x => x[0] === d)), z: o.a.filter(([d]) => !days.some(x => x[0] === d))}));
  dlg(`${l.length}人ぶんの出欠`, R.map(r => `<div class="res"><h3>${esc(r.o.n)}</h3>${r.s ? `<p>${r.a.map(([d, m, w]) => `${md(d)} <b>${MK[m]}</b>${w ? ' ' + esc(w) : ''}`).join('<br>') || '<span class="sub">取り込める日がありません</span>'}</p>` : '<p class="note">まだ登録されていない人です。先に、とうろくファイルを取り込んでください。</p>'}${r.z.length ? `<p class="sub">出欠表に無い日:${r.z.map(x => md(x[0])).join('、')}</p>` : ''}</div>`).join('') + '<p class="note">おとばこplus を開いたままのときは、取り込んだあとに一度開き直してください。</p>', R.some(r => r.s && r.a.length) ? '<button class="b go" data-k="ok">出欠表に入れる</button>' : '', async (k, el, b) => {
    b.disabled = true; try { const g = {}; for (const r of R) if (r.s) for (const [d, m, w] of r.a) (g[d.slice(0, 7)] = g[d.slice(0, 7)] || []).push([d, r.s, m, w]);
      for (const q in g) await tx('kv', 'readwrite', o => { const key = 'plus.att.' + q, G = o.get(key); G.onsuccess = () => { const v = G.result || {}; for (const [d, s, m, w] of g[q]) if (v[d]) { const x = v[d]; x.m = {...x.m, [s.id]: m}; x.nm = {...x.nm, [s.id]: s.name}; x.x = {...x.x}; w ? x.x[s.id] = w : delete x.x[s.id]; if (!Object.keys(x.x).length) delete x.x; } o.put(v, key); }; }); el.remove(); $('rp').value = ''; toast('出欠表に入れました', 5000); } catch (e) { b.disabled = false; toast(e.message, 6000); } });
};
load().catch(e => { console.error(e); toast('読み込めませんでした'); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && db && !document.querySelector('.ly')) refresh().catch(() => {}); });
