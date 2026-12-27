// おとばこノート はじめの画面・設定・バックアップ・見本
'use strict';
const TINT = {ice: ['氷', '#d9ebf7'], aurora: ['オーロラ', '#a9e0cf'], sakura: ['さくら', '#fbcadb'], twilight: ['夕ぐれ', '#d3c9fb'], noir: ['モノクロ', '#cfd1d5'], gold: ['ゴールド', '#ecd09a']};
/* 端末の設定に合わせる
   ・明るい/暗い:CSS が端末の設定を見て、開いたままでもすぐに変わる。上の帯の色もそろえる
   ・字の大きさ:iPhone・iPad は Dynamic Type、Android は端末の文字サイズ、パソコンはブラウザの字の大きさを測って、同じ割合にする
   ・動きを減らす・コントラストを上げる も、CSS が端末の設定を見る。画面の明るさの数字そのものは、Web からは読めない */
const FS = {auto: '端末に合わせる', l: '大', xl: '特大'};
function devFs() {
  const e = document.createElement('div'); e.style.cssText = 'position:absolute;visibility:hidden;width:calc(1000px*env(preferred-text-scale,1));font-size:medium'; document.body.append(e); const c = getComputedStyle(e); let k = (parseFloat(c.width) / 1000 || 1) * (parseFloat(c.fontSize) / 16 || 1);
  if (/iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) { e.style.font = '-apple-system-body'; const p = parseFloat(getComputedStyle(e).fontSize); if (p > 10) k = p / 17; } e.remove(); return k;
}
let fsWas = 0; function look() {
  const r = document.documentElement, d = r.dataset; d.tint = S.tint; S.mode === 'auto' ? delete d.mode : d.mode = S.mode; const z = S.fs === 'l' ? 1.18 : S.fs === 'xl' ? 1.36 : Math.max(0.9, Math.min(1.5, devFs())); r.style.setProperty('--fz', z.toFixed(3));
  const p = document.createElement('i'); p.style.cssText = 'position:absolute;background:var(--ice)'; document.body.append(p); const bg = getComputedStyle(p).backgroundColor; p.remove(); document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = bg; }); const ch = fsWas && fsWas !== z; fsWas = z; return ch;
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => look()); const reLook = () => { if (!document.hidden && look() && kids.length && !layers.length) draw(); }; addEventListener('focus', reLook); addEventListener('pageshow', reLook); document.addEventListener('visibilitychange', reLook);
const hasDemo = () => kids.some(k => k.demo), mb = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1e3)) + 'KB';

/* ========== はじめの画面 ========== */
function hello() {
  const h = $('hello'); h.hidden = false; h.innerHTML = `<div><svg class="pic" viewBox="0 0 440 236" aria-hidden="true"><rect x="22" y="20" width="396" height="196" rx="84" fill="none" stroke="#ffffff" stroke-opacity=".9" stroke-width="7"/><g fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.500"><path d="M30 170C90 190 190 140 210 74S160 4 150 54s90 150 262 80M30 80c120-50 250-30 290 34s-60 80-70 36 60-110 164-90"/></g><g fill="none" stroke-linecap="round" stroke-width="7"><path d="M112 130c22-54 74-66 98-32s-8 74-38 60 0-70 62-62" stroke="#62a8ff"/><path d="M234 96c40 6 66 48 104 14" stroke="#ff7387"/></g><g fill="#ffc72c"><rect x="98" y="122" width="24" height="22" rx="8"/><rect x="330" y="96" width="24" height="22" rx="8"/></g></svg>
    <h1>レッスンの予定と記録を、<br>ひとつに。</h1><p>貸切やレッスンの予定、先生に言われたこと、FP・SPの曲をまとめて残せます。</p><label class="fld"><span>お子さんの名前<small>ひらがながおすすめです</small></span><input type="text" id="hn" maxlength="20" autocomplete="off" placeholder="例:さくら"></label><button class="b go wide" data-ok>はじめる</button><div class="row" style="flex-wrap:wrap;justify-content:center"><button class="tx" data-demo>見本でためす</button><button class="tx" data-rst>バックアップから戻す</button></div></div>`;
  h.querySelector('[data-ok]').onclick = async () => { const n = $('hn').value.trim(); if (!n) { $('hn').focus(); return toast('名前を入れてください'); } await upd('kids', kids, {id: uid(), name: n, c: 0, o: 0, fp: null, sp: null, club: ''}); kid = kids[0].id; h.hidden = true; draw(true); fromHash(); navigator.storage?.persist?.().catch(() => {}); };
  h.querySelector('[data-demo]').onclick = e => busy(e.currentTarget, async () => { toast('見本を用意しています', 30000); await demo(); $('tst')?.remove(); h.hidden = true; view = 'cal'; draw(true); }); h.querySelector('[data-rst]').onclick = restore;
  if (/#c=/.test(location.hash)) h.querySelector('p').innerHTML = '<b>クラブから招待が届いています。</b>お子さんの名前を入れると、登録に進めます。';
}

/* ========== 設定 ========== */
function openSet() {
  if (!kids.length) return; const L = sheet('設定', '', '', {onClose: draw}), re = () => {
    L.q('.sb').innerHTML = `${hasDemo() ? '<section class="card stack"><h3>見本を表示しています</h3><p class="sub">自分の記録を始めるときは、見本を片づけてください。</p><button class="b go" data-a="undemo">見本を片づけて始める</button></section>' : ''}
    <section class="card"><h3>お子さん</h3>${kids.map(k => `<div class="set"><span class="row">${av(k)}<b>${esc(k.name)}</b></span><button class="b sm" data-a="kid" data-k="${k.id}">直す</button></div>`).join('')}${kids.length < 8 ? `<button class="b wide" data-a="kid" style="margin-top:8px">${ic('add')}お子さんを足す</button>` : ''}</section>
    <section class="card stack"><h3>スマホのカレンダーへ</h3><p class="sub">これから半年ぶんの予定を、iPhone や Google のカレンダーに入れます。お知らせも、そちらから届きます。</p><label class="fld"><span>お知らせ</span><select id="al">${[['day', '前の日'], ['h2', '2時間前'], ['both', '前の日と2時間前'], ['no', 'なし']].map(([k, l]) => `<option value="${k}" ${S.alarm === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><button class="b" data-a="ics">${ic('cal')}予定を書き出す</button></section>
    <section class="card stack"><h3>バックアップ</h3><p class="sub">記録はこの端末の中だけにあります。機種を変えるときや、もしものときのために、ときどき保存してください。${S.bk ? `前に保存したのは ${dtT(S.bk)}です。` : 'まだ保存していません。'}</p><div class="row" style="flex-wrap:wrap"><button class="b" data-a="bk">${ic('send')}保存する</button><button class="b" data-a="rst">戻す</button></div></section>
    <section class="card stack"><h3>見た目</h3><div class="tin">${Object.entries(TINT).map(([k, [l, c]]) => `<button data-tn="${k}" class="${S.tint === k ? 'on' : ''}" style="background:${c}" aria-label="${l}" aria-pressed="${S.tint === k}"></button>`).join('')}</div><span class="seg" style="justify-self:start">${[['auto', '端末に合わせる'], ['light', '明るい'], ['dark', '暗い']].map(([k, l]) => `<button data-md="${k}" class="${S.mode === k ? 'on' : ''}" aria-pressed="${S.mode === k}">${l}</button>`).join('')}</span><h3>字の大きさ</h3><span class="seg" style="justify-self:start">${Object.entries(FS).map(([k, l]) => `<button data-fz="${k}" class="${S.fs === k ? 'on' : ''}" aria-pressed="${S.fs === k}">${l}</button>`).join('')}</span><p class="sub">「端末に合わせる」にすると、スマホの明るい・暗いの切り替えや字の大きさが、そのまま反映されます。</p></section>
    <p class="sub">おとばこノート ${VERSION}・<a href="club.html" style="color:var(--alc);font-weight:700">クラブの受付</a><br>記録・写真・曲は、この端末の外には出ません。外に出るのは、自分で「送る」を押したものだけです。</p>`; }; re(); L.re = re;
  L.el.addEventListener('change', e => { if (e.target.id === 'al') { S.alarm = e.target.value; saveS(); } });
  L.el.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset; if (q.tn) { S.tint = q.tn; saveS(); look(); re(); } if (q.md) { S.mode = q.md; saveS(); look(); re(); } if (q.fz) { S.fs = q.fz; saveS(); look(); re(); } if (q.a === 'kid') editKid(kidOf(q.k), re); if (q.a === 'rst') restore(); if (q.a === 'undemo') { await undemo(); L.close(); hello(); }
    if (q.a === 'ics') busy(b, async () => { const {n, f} = makeIcs(); if (!n) return toast('これからの予定がありません'); if (await sendFiles([f])) toast(`${n}件の予定を書き出しました。ファイルを開くと、カレンダーに入ります`, 6000); }); if (q.a === 'bk') busy(b, async () => { const f = await backup(); if (await sendFiles([f])) { S.bk = Date.now(); saveS(); re(); toast('バックアップを保存しました'); } }); });
}
function editKid(k, done) {
  let c = k?.c ?? kids.length % 6; const L = sheet(k ? 'お子さんの情報' : 'お子さんを足す', `<label class="fld"><span>名前<small>クラブの登録と同じ書き方で</small></span><input type="text" id="kn" maxlength="20" value="${esc(k?.name || '')}"></label><div class="fld"><span>色</span><div class="tin">${KC.map((x, i) => `<button type="button" data-c="${i}" class="${i === c ? 'on' : ''}" style="background:${x}" aria-label="色${i + 1}" aria-pressed="${i === c}"></button>`).join('')}</div></div>`, `${k && kids.length > 1 ? `<button class="b f0 warn" data-del aria-label="消す">${ic('trash')}</button>` : ''}<button class="b go" data-ok>保存する</button>`);
  L.el.addEventListener('click', async e => { const b = e.target.closest('[data-c]'); if (b) { c = +b.dataset.c; L.qa('[data-c]').forEach(x => x.classList.toggle('on', x === b)); } if (e.target.closest('[data-ok]')) { const n = L.q('#kn').value.trim(); if (!n) return; const was = kids.length; await upd('kids', kids, k ? {...k, name: n, c} : {id: uid(), name: n, c, o: Date.now(), fp: null, sp: null, club: ''}); if (!k && was === 1) { const a = kids[0].id; for (const x of events.filter(x => !x.kids?.length)) await upd('events', events, {...x, kids: [a]}); kid = ''; LS.set('kid', ''); } L.close(); done(); drawKids(); }
    if (e.target.closest('[data-del]') && await ask(`${k.name}の記録・課題・曲を、すべて消します。元には戻せません。`, 'すべて消す', {warn: 1})) { const ph = recs.filter(r => r.kid === k.id).flatMap(r => r.ph || []), T = tracks.filter(t => t.kid === k.id).map(t => t.id); if (now && T.includes(now.tr.id)) stopSong(); await tx(STORES, 'readwrite', (ks, ev, rs, ts, tr, fs, ps) => { ks.delete(k.id); recs.filter(r => r.kid === k.id).forEach(r => rs.delete(r.id)); tasks.filter(t => t.kid === k.id).forEach(t => ts.delete(t.id)); T.forEach(t => { tr.delete(t); fs.delete(t); }); ph.forEach(p => ps.delete(p)); events.forEach(x => { if (x.kids?.includes(k.id)) { const l = x.kids.filter(i => i !== k.id); l.length ? ev.put({...x, kids: l}) : ev.delete(x.id); } }); }); await load(); L.close(); done(); drawKids(); } });
}

/* ========== バックアップ ========== */
async function backup() {
  const [fs, ps] = await Promise.all([all('files'), all('photos')]), kv = [['clubs', clubs], ['myEl', myEl], ['stamps', stamps]];
  return Link.make({kind: 'all', ver: VERSION, set: {tint: S.tint, alarm: S.alarm}, data: {kids, events, recs, tasks, tracks, kv}}, [...fs.map(f => ({info: {s: 'files', id: f.id, name: f.blob.name || ''}, blob: f.blob})), ...ps.map(f => ({info: {s: 'photos', id: f.id}, blob: f.blob}))], `otobako-note-backup-${today().replace(/-/g, '')}.otonote`);
}
function restore() {
  const f = $('fBk'); f.value = ''; f.onchange = async () => { const x = f.files[0]; if (!x) return; try {
    const h = await Link.read(x); if (!h) return toast('おとばこノートのバックアップではありません', 5000); if (h.kind !== 'all') return toast('これはクラブに送るファイルです。バックアップを選んでください', 5000); const D = h.data || {}; for (const s of ['kids', 'events', 'recs', 'tasks', 'tracks']) if (!Array.isArray(D[s]) || D[s].some(o => !o || typeof o.id !== 'string')) throw new Error('ファイルがこわれています'); if (!D.kids.length) throw new Error('中身が空のバックアップです');
    if (!(await ask(`${new Date(h.date).toLocaleDateString('ja-JP')}のバックアップに戻します。\n${D.kids.map(k => k.name).join('・')}/記録 ${D.recs.length}件・曲 ${D.tracks.length}曲${kids.length ? '\n\nいまの内容は、このバックアップに置きかわります。' : ''}`, '戻す', {warn: !!kids.length}))) return; toast('戻しています', 60000); const bl = []; for (const y of h.files) bl.push([y.s, {id: y.id, blob: await h.blob(y)}]);
    await tx(STORES, 'readwrite', (...st) => { const o = Object.fromEntries(STORES.map((n, i) => [n, st[i]])); st.forEach(s => s.clear()); for (const s of ['kids', 'events', 'recs', 'tasks', 'tracks']) D[s].forEach(v => o[s].put(v)); bl.forEach(([s, v]) => (s === 'photos' ? o.photos : o.files).put(v)); (D.kv || []).forEach(([k, v]) => o.kv.put(v, k)); });
    if (now) stopSong(); for (const u of urls.values()) if (u) URL.revokeObjectURL(u); urls.clear(); LS.del('draft'); if (TINT[h.set?.tint]) S.tint = h.set.tint; S.bk = Date.parse(h.date) || S.bk; saveS(); look(); await load(); $('hello').hidden = true; layers.slice().reverse().forEach(l => l.close()); draw(true); toast('バックアップから戻しました');
  } catch (e) { console.error(e); toast(/[ぁ-ん]/.test(e?.message || '') ? e.message : 'このファイルは読めませんでした', 6000); } }; f.click();
}

/* ========== 見本 ========== */
async function demo() {
  if (!self.Tune) await new Promise((r, j) => { const s = document.createElement('script'); s.src = 'tune.js'; s.onload = r; s.onerror = j; document.head.append(s); }); await new Promise(r => setTimeout(r, 30));
  const t0 = today(), k = {id: uid(), name: 'さくら', c: 1, o: 0, fp: null, sp: null, club: '', demo: 1}; kids.push(k); const a = await addTrack(Tune.make(0).file, k, {demo: 1, cue: [{t: 17.8, n: 'スピン'}, {t: 32.6, n: 'ステップ'}]}); await new Promise(r => setTimeout(r, 20)); const b = await addTrack(Tune.make(1).file, k, {demo: 1}); Object.assign(k, {fp: a.t.id, sp: b.t.id}); await put('kids', k);
  const mon = addD(t0, -D0(t0).getDay() + 1 - 35), E = [{k: 'les', d: addD(mon, 1), s: '18:00', e: '18:45', p: 'みなとリンク', c: '山田先生', f: 5000, rep: 1}, {k: 'ice', d: addD(mon, 5), s: '06:30', e: '08:00', p: 'みなとリンク', c: '', f: 3500, rep: 1}, {k: 'off', d: addD(mon, 3), s: '17:00', e: '18:00', p: '体育館', c: '佐藤先生', f: 2000, rep: 2}, {k: 'test', t: '4級バッジテスト', d: addD(t0, 16), s: '09:00', e: '11:00', p: '中央アイスアリーナ', f: 8000, rep: 0}, {k: 'comp', t: '冬の発表会', d: addD(t0, 30), s: '10:00', e: '16:00', p: 'みなとリンク', f: 12000, rep: 0, n: '衣装・タイツ2枚・髪かざり。8時半に入口で集合'}].map(e => ({id: uid(), t: '', n: '', c: '', u: '', kids: [k.id], ex: {}, demo: 1, ...e}));
  for (const e of E) { for (const o of [0, 1, 2, 3].map(n => addD(e.d, n * 7 * (e.rep || 9)))) if (e.rep && o < addD(t0, -9)) e.ex[o] = {paid: 1}; await upd('events', events, e); }
  const past = occs(addD(t0, -34), t0).filter(o => endAt(o) < Date.now() && o.e.k !== 'off').reverse(), T = [[3, {'2S': 2, '2T': 2, '1A': 2, 'シット': 1}, 'サルコウは踏み切りのタイミングがよくなった。つぎは、ループの右足にしっかり乗ること。', '帰りの車で「2回転ループ、もう少し」と話していました。', {FP: 2}], [2, {'2T': 2, '2Lo': 1, 'キャメル': 1, 'ステップ': 2}, 'ループは肩が先に回っている。胸をしめて、真上に跳ぶ。', '', {FP: 1, SP: 1}], [1, {'2Lo': 1, '2S': 1, 'シット': 2}, '疲れているときは、本数より1本ずつていねいに。', '学校の行事のあとで、少し眠そうでした。', {}], [3, {'2S': 2, '1Lz': 2, 'レイバック': 1, 'スパイラル': 2}, 'スパイラルの足が上がってきた。目線は遠くへ。', 'はじめて2回転サルコウがきまりました。', {SP: 2}], [2, {'2S': 1, '1F': 2, 'シット': 1, 'モホーク': 2}, 'シットスピンは、すわってから手をしめる。', '', {FP: 1}], [2, {'1A': 2, '2S': 1, 'アップライト': 2}, 'アクセルの右ひざを、もっと高く引き上げる。', '', {}]];
  for (let i = 0; i < T.length && past[i + 1]; i++) { const o = past[i + 1], [mood, el, say, memo, run] = T[i]; await upd('recs', recs, {id: uid(), kid: k.id, d: o.d, ev: o.e.id, k: o.e.k, c: '山田先生', min: mins(o.e.s, o.e.e), mood, el, say, memo, run, ph: [], at: Date.now() - i, demo: 1}); }
  const R = recOf(); for (const [x, r, dn] of [['ループの右足に、しっかり乗る', R[0], ''], ['胸をしめて、真上に跳ぶ', R[1], ''], ['アクセルの右ひざを高く', R[5], R[1]?.d || '']]) if (r) await upd('tasks', tasks, {id: uid(), kid: k.id, x, d: r.d, rec: r.id, done: dn, demo: 1}); kid = k.id; LS.set('kid', kid); await seedStamps();
}
async function undemo() { if (now) stopSong(); await tx(STORES, 'readwrite', (...st) => { st.forEach(s => s.clear()); }); LS.del('draft'); [kids, events, recs, tasks, tracks, clubs, myEl, stamps] = [[], [], [], [], [], [], [], []]; kid = ''; }

/* ========== はじまり ========== */
async function fromHash() { if (!/^#c=/.test(location.hash)) return; const [c] = await Link.find(decodeURIComponent(location.hash), 'c'); try { history.replaceState(history.state, '', location.pathname + location.search); } catch {} c ? openInvite(c) : toast('招待を読みとれませんでした。届いた文をまるごとコピーして、「クラブ」ではりつけてください', 7000); }
addEventListener('hashchange', () => { if (kids.length) fromHash(); });
let dayN = today(); setInterval(() => { if (document.hidden || layers.length || !kids.length) return; if (dayN !== today()) { if (selD === dayN) { selD = today(); ym = selD.slice(0, 7); } dayN = today(); draw(); } else if (view === 'cal') draw(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && kids.length && !layers.length) { if (dayN !== today()) { dayN = selD = today(); ym = selD.slice(0, 7); } draw(); } });
(async () => {
  if (!S.sync) { S.sync = 1; S.mode = S.fs = 'auto'; saveS(); } look(); const sp = $('spl'), t = performance.now(), bye = () => { if (!sp.isConnected) return; sp.classList.add('bye'); setTimeout(() => sp.remove(), 380); }; sp.onclick = bye;
  try { await load(); } catch (e) { console.error(e); bye(); $('main').innerHTML = '<div class="v"><div class="card empty"><h2>保存した記録を開けませんでした</h2><p>ブラウザのプライベートモードでは使えません。ふつうの画面で開き直してください。</p></div></div>'; return; }
  if (VIEWS[S.view]) view = S.view; paintMini(); if (kids.length) { draw(true); fromHash(); } else hello(); setTimeout(bye, matchMedia('(prefers-reduced-motion:reduce)').matches ? 500 : Math.max(0, 1750 - (performance.now() - t)));
  // どの記録からも使われていない写真を片づける
  try { const use = new Set(recs.flatMap(r => r.ph || []).concat(JSON.parse(LS.get('draft') || '{}').ph || [])), ks = await tx('photos', 'readonly', o => o.getAllKeys()); for (const x of ks) if (!use.has(x)) await del('photos', x); } catch {}
  if (solo && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (kids.length && !hasDemo() && recs.length > 9 && Date.now() - (S.bk || 0) > 45 * 864e5 && LS.get('bkr') !== today()) { LS.set('bkr', today()); setTimeout(() => toast('しばらくバックアップをしていません', 8000, ['保存する', openSet]), 3000); }
})();
