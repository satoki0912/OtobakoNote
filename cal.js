// おとばこノート カレンダー(レッスン・貸切の予定)
'use strict';
/* 予定 {id,k:種類,t:名前,d:はじめの日,s,e,p:場所,c:先生,f:費用,n:メモ,kids:[…],rep:0|1|2(週ごと),u:くり返しのおわり,src:クラブの番号,ex:{日:{off:1} か {st:{子:'y'|'l'|'n'},w:{子:ひとこと},paid:1}}}
   くり返しの1日だけを直すときは、その日を off にして、ふつうの予定を1つ作る */
let ym = today().slice(0, 7), selD = today(), stOn = '', stN = 0; // stOn:いま選んでいる「よく使う予定」、stN:つづけて入れた日の数
const mine = e => !kid || !e.kids?.length || e.kids.includes(kid);
const evName = e => e.t || KIND[kind(e.k)][0], EX = (e, d) => e.ex?.[d] || {}, who = e => (e.kids?.length ? e.kids.map(kidOf).filter(Boolean) : kids).filter(k => !kid || k.id === kid);
function occs(a, b, every) {
  const out = []; for (const e of events) {
    if (!every && !mine(e)) continue; const add = d => { if (d >= a && d <= b && !EX(e, d).off) out.push({e, d}); };
    if (!e.rep) add(e.d); else { let d = e.d; const step = 7 * e.rep, n = diffD(d, a); if (n > 0) d = addD(d, Math.floor(n / step) * step); const end = e.u && e.u < b ? e.u : b; for (let i = 0; d <= end && i < 400; i++, d = addD(d, step)) add(d); }
  } return out.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : (x.e.s || '') < (y.e.s || '') ? -1 : 1);
}
const goes = o => who(o.e).filter(k => EX(o.e, o.d).st?.[k.id] !== 'n'), restAll = o => !goes(o).length;
const recFor = (o, k) => recs.find(r => r.ev === o.e.id && r.d === o.d && r.kid === k.id);
const endAt = o => { const d = D0(o.d), t = o.e.e || o.e.s || '23:59'; d.setHours(+t.slice(0, 2), +t.slice(3)); if (o.e.s && o.e.e && o.e.e < o.e.s) d.setDate(d.getDate() + 1); return +d; }, startAt = o => { const d = D0(o.d), t = o.e.s || '00:00'; d.setHours(+t.slice(0, 2), +t.slice(3)); return +d; };
const tmT = e => e.s ? hm(e.s) + '〜' + hm(e.e) : '時間未定', where = e => [e.p, e.c].filter(Boolean).map(esc).join('・');
// 終わったのに、まだ記録していない練習(1週間ぶん)
const unrec = () => { const n = Date.now(); return occs(addD(today(), -7), today()).filter(o => RECK.has(o.e.k) && endAt(o) < n).flatMap(o => goes(o).filter(k => !recFor(o, k) && !(EX(o.e, o.d).skip || []).includes(k.id)).map(k => ({...o, kid: k}))).reverse(); };

const RING = '<svg viewBox="0 0 40 34" preserveAspectRatio="none" aria-hidden="true"><path d="M29 5C19 0 5 4 4 16s11 16 22 13S39 13 31 6 14 1 9 7"/></svg>';
const stOf = id => stamps.find(x => x.id === id), stName = x => x.t || KIND[kind(x.k)][0], wideCal = () => innerWidth >= 900;
DRAW.cal = () => {
  if (stOn && !stOf(stOn)) stOn = ''; const now = Date.now(), t0 = today(), nx = occs(t0, addD(t0, 60)).find(o => endAt(o) > now && !restAll(o)), un = unrec(), st = stOf(stOn);
  const cd = nx && (startAt(nx) <= now && nx.e.s ? 'いま練習中' : nx.d === t0 ? 'きょう' : diffD(t0, nx.d) === 1 ? 'あした' : `あと${diffD(t0, nx.d)}日`), pk = nx && goes(nx).length === 1 && (goes(nx)[0].fp || goes(nx)[0].sp) ? goes(nx)[0] : null;
  // 上の1行:予定を入れている間は使い方、ふだんは「つぎの予定」と「記録する」
  const bar = st ? `<div class="cs on" role="status"><span><b>${esc(stName(st))}</b>${stN ? `<small>${stN}日に入れました</small>` : '<small>入れる日を押してください</small>'}</span><button class="b sm" data-a="stend">おわる</button></div>`
    : `<div class="cs">${nx ? `<button class="nn" data-a="ev" data-id="${nx.e.id}" data-d="${nx.d}"><b class="n">${cd}</b><span>${nx.e.s ? `<b class="n">${hm(nx.e.s)}</b> ` : ''}${esc(evName(nx.e))}${nx.e.p ? `<small>${esc(nx.e.p)}</small>` : ''}</span></button>` : '<span class="nn"><span>つぎの予定はまだありません</span></span>'}${un.length ? `<button class="b go sm" data-a="recev" data-id="${un[0].e.id}" data-d="${un[0].d}" data-k="${un[0].kid.id}" aria-label="${md(un[0].d)}の${esc(evName(un[0].e))}を記録する">${ic('edit')}記録${un.length > 1 ? ` ${un.length}` : ''}</button>` : pk ? `<button class="b sm" data-a="playk" data-k="${pk.id}" aria-label="${pk.fp ? 'FP' : 'SP'}の曲を流す">${ic('play')}${pk.fp ? 'FP' : 'SP'}</button>` : ''}</div>`;
  const go1 = occs(ym + '-01', ym + '-31').filter(o => !restAll(o)), ice = go1.filter(o => ONICE.has(o.e.k)), im = ice.reduce((a, o) => a + mins(o.e.s, o.e.e), 0), fee = go1.reduce((a, o) => a + (o.e.f || 0), 0);
  const head = `<div class="ch"><button class="ib" data-a="mv" data-n="-1" aria-label="前の月">${ic('left')}</button><h1 aria-live="polite"><small class="n">${ym.slice(0, 4)}年</small>${ymN(ym)}</h1><button class="ib" data-a="mv" data-n="1" aria-label="次の月">${ic('right')}</button><span class="sp"></span>${ym !== t0.slice(0, 7) ? '<button class="b sm" data-a="tdy">今月</button>' : ''}<button class="mf" data-a="sum" aria-label="${ymN(ym)}のまとめ"><span>氷の上 <b class="n">${ice.length}</b>回</span><span class="n">${fee ? yen(fee) : im ? hours(im) : 'まとめ'}</span></button></div>`;
  const pal = `<div class="pal" role="group" aria-label="よく使う予定"><button class="b pri" data-a="add">${ic('add')}予定</button>${stamps.map(x => `<button class="stp1 ${x.id === stOn ? 'on' : ''}" style="--k:var(--k-${kind(x.k)})" data-a="stamp" data-i="${x.id}" aria-pressed="${x.id === stOn}">${ic(kind(x.k))}<span><b>${esc(stName(x))}</b><small class="n">${x.s ? hm(x.s) + '〜' + hm(x.e) : '時間なし'}</small></span></button>`).join('')}<button class="b" data-a="${stamps.length ? 'stlist' : 'stnew'}">${ic(stamps.length ? 'edit' : 'add')}${stamps.length ? '直す' : 'よく使う予定を作る'}</button></div>`;
  setTimeout(() => { fitCal(); const p = document.querySelector('.pal'); if (p) { p.scrollLeft = palX; p.onscroll = () => { palX = p.scrollLeft; }; } });
  return `<section class="cm ${st ? 'put' : ''}">${head}${bar}${monthHtml()}${pal}</section>${wideCal() ? `<aside class="card" id="day"><div class="dh"><h2>${md(selD)}${holiday(selD) ? `<small>${holiday(selD)}</small>` : ''}</h2></div>${dayHtml(selD)}</aside>` : ''}`;
};
let palX = 0;
function monthHtml() {
  const f = D0(ym + '-01'), a = addD(ym + '-01', -f.getDay()), last = D0(addM(ym, 1) + '-01'); last.setDate(0); const weeks = Math.ceil((f.getDay() + last.getDate()) / 7), by = {}, rd = new Set(recs.filter(r => !kid || r.kid === kid).map(r => r.d)), t0 = today(); occs(ym + '-01', ym + '-31').forEach(o => (by[o.d] = by[o.d] || []).push(o));
  return `<div class="wk">${[...WD].map((w, i) => `<span class="${i ? i === 6 ? 'sa' : '' : 'su'}">${w}</span>`).join('')}</div><div class="mo ${weeks > 5 ? 'w6' : ''}" style="--w:${weeks}">${Array.from({length: weeks * 7}, (_, i) => { const d = addD(a, i), w = i % 7; if (d.slice(0, 7) !== ym) return `<button class="d o" data-a="day" data-d="${d}" aria-label="${md(d)}"><b class="n">${+d.slice(8)}</b></button>`; const l = by[d] || [], h = holiday(d), mk = stOn && l.some(o => o.e.sid === stOn); return `<button class="d ${d === t0 ? 'td' : ''} ${d === selD && !stOn ? 'on' : ''} ${mk ? 'mk1' : ''}" data-a="day" data-d="${d}" aria-label="${md(d)}${h ? ' ' + h : ''} ${l.length ? l.map(o => evName(o.e)).join('、') : '予定なし'}${rd.has(d) ? ' 記録あり' : ''}" ${d === selD ? 'aria-current="date"' : ''}><b class="n ${!w || h ? 'su' : w === 6 ? 'sa' : ''}">${+d.slice(8)}${rd.has(d) ? RING : ''}</b><i class="mr n" hidden></i>${l.map(o => `<span class="ct ${restAll(o) ? 'no' : ''}" style="--k:var(--k-${kind(o.e.k)})">${o.e.s ? `<em class="n">${hm(o.e.s)}</em>` : ''}${esc(o.e.t || KIND[kind(o.e.k)][1])}</span>`).join('')}</button>`; }).join('')}</div>`;
}
// ますの高さに入るだけ予定を出し、入らない数は右上に「+2」と出す
function fitCal() { const D = [...document.querySelectorAll('.mo .d')], one = document.querySelector('.mo .ct'); if (!one) return; const h = D[0].clientHeight - D[0].querySelector('b').offsetHeight - 5, n = Math.max(1, Math.floor(h / (one.offsetHeight + 2))); for (const d of D) { const c = [...d.querySelectorAll('.ct')], m = d.querySelector('.mr'); c.forEach((x, i) => { x.hidden = i >= n; }); if (m) { m.hidden = c.length <= n; m.textContent = '+' + (c.length - n); } } }
let rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (view === 'cal' && kids.length) draw(); }, 120); });
function evRow(o, showD) {
  const {e, d} = o, x = EX(e, d), ks = who(e), st = ks.length === 1 ? x.st?.[ks[0].id] : '', rec = ks.some(k => recFor(o, k));
  return `<button class="ev ${restAll(o) ? 'no' : ''}" data-a="ev" data-id="${e.id}" data-d="${d}"><span class="tm n">${showD ? `${+d.slice(8)}日<small>${WD[D0(d).getDay()]} ${hm(e.s)}</small>` : e.s ? `${hm(e.s)}<small>${hm(e.e)}</small>` : '<small>時間<br>未定</small>'}</span>${ki(e.k)}<span><b>${esc(evName(e))}</b><span class="sub">${[where(e), kids.length > 1 && !kid && e.kids?.length ? ks.map(k => esc(k.name)).join('・') : ''].filter(Boolean).join('・')}</span></span>${rec ? `<span class="tag">${ic('ok')}記録</span>` : am(st)}</button>`;
}
function dayHtml(d) {
  const l = occs(d, d), rs = recs.filter(r => r.d === d && (!kid || r.kid === kid) && !l.some(o => o.e.id === r.ev));
  return `<div>${l.map(o => evRow(o)).join('')}${rs.map(r => `<button class="ev" data-a="rec" data-id="${r.id}"><span class="tm n"><small>記録</small></span>${ki(r.k)}<span><b>${KIND[kind(r.k)][0]}</b><span class="sub">${esc((r.say || r.memo || '').slice(0, 40))}</span></span><span class="tag">${ic('ok')}記録</span></button>`).join('')}${l.length || rs.length ? '' : '<p class="sub" style="padding:4px 0 10px">予定はありません</p>'}</div>
    ${stamps.length ? `<div class="fld"><span>押すと、この日に入ります</span><div class="chs">${stamps.map(x => { const on = l.some(o => o.e.sid === x.id); return `<button class="stp1 ${on ? 'on' : ''}" style="--k:var(--k-${kind(x.k)})" data-a="stput" data-i="${x.id}" data-d="${d}" aria-pressed="${on}">${ic(on ? 'ok' : kind(x.k))}<span><b>${esc(stName(x))}</b><small class="n">${x.s ? hm(x.s) + '〜' + hm(x.e) : '時間なし'}</small></span></button>`; }).join('')}</div></div>` : ''}<button class="b wide" data-a="addd" data-d="${d}">${ic('add')}ほかの予定を入れる</button>`;
}
function openDay(d) {
  const L = sheet(`${md(d)}${holiday(d) ? ' ' + holiday(d) : ''}`, dayHtml(d), '', {onClose: () => { if (view === 'cal') draw(); }});
  L.el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'stput') { putStamp(stOf(b.dataset.i), d); const y = L.q('.sb').scrollTop; L.q('.sb').innerHTML = dayHtml(d); L.q('.sb').scrollTop = y; L.el.querySelector(`[data-i="${b.dataset.i}"]`)?.focus({preventScroll: true}); } else { L.close(); ACT[b.dataset.a]?.(b.dataset, b, e); } });
}
/* ========== よく使う予定 ==========
   {id,k,t,s,e,p,c,f,n,kids}。選んでから日を押すと、その日に入る。もう一度押すと消える。入れた予定には sid をつけて覚える */
const saveStamps = () => put('kv', stamps, 'stamps');
function putStamp(x, d) { // 画面は待たずに変える(つづけて押せるように)。1:入れた -1:消した 0:変わらない
  if (!x) return 0; const was = events.find(e => e.sid === x.id && e.d === d && !e.rep && !EX(e, d).off);
  if (was) { const q = EX(was, d); if (recs.some(r => r.ev === was.id) || q.paid || Object.keys(q.st || {}).length) { toast('記録や出欠をつけた予定です。消すときは、予定を開いてください', 4500); return 0; } rm('events', events, was.id).catch(() => {}); return -1; }
  if (occs(d, d).some(o => o.e.k === x.k && (o.e.s || '') === (x.s || '') && (o.e.t || '') === (x.t || ''))) { toast(`${md(d)}には、同じ予定が入っています`); return 0; }
  const ks = (x.kids || []).filter(kidOf), {id, demo, ...v} = structuredClone(x); upd('events', events, {n: '', ...v, id: uid(), sid: id, d, rep: 0, u: '', ex: {}, kids: kid ? [kid] : ks.length ? ks : kids.map(k => k.id)}).catch(() => {}); return 1;
}
// はじめて開いたときは、これまでの予定から、よく使うものを作っておく
async function seedStamps() { const m = new Map(); for (const e of events) if (!e.src && !/comp|test/.test(e.k)) { const k = [e.k, e.t || '', e.s, e.e, e.p || '', e.c || ''].join('|'), o = m.get(k) || {n: 0, e}; o.n += e.rep ? 5 : 1; m.set(k, o); } stamps = [...m.values()].sort((a, b) => b.n - a.n).slice(0, 4).map(({e}) => ({id: uid(), k: e.k, t: e.t || '', s: e.s, e: e.e, p: e.p || '', c: e.c || '', f: e.f || 0, n: '', kids: e.kids || []})); if (stamps.length) await saveStamps(); }
function stampList() {
  const body = () => `<p class="sub">カレンダーの下にならびます。選んでから日を押すと、すぐに入ります。</p><div>${stamps.map((x, i) => `<div class="sg">${ki(x.k)}<button data-e="${x.id}" style="text-align:left;min-height:48px"><b>${esc(stName(x))}</b><span class="sub">${[x.s ? `<span class="n">${hm(x.s)}〜${hm(x.e)}</span>` : '', esc(x.p), esc(x.c)].filter(Boolean).join('・')}</span></button><span class="row" style="gap:0"><button class="ib" data-up="${i}" ${i ? '' : 'disabled'} aria-label="${esc(stName(x))}を前へ"><svg class="ic" viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button><button class="ib" data-e="${x.id}" aria-label="${esc(stName(x))}を直す">${ic('edit')}</button></span></div>`).join('')}</div>`;
  const L = sheet('よく使う予定', body(), `<button class="b pri" data-new>${ic('add')}新しく作る</button>`, {onClose: draw}); L.el.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.up) { const i = +b.dataset.up; [stamps[i - 1], stamps[i]] = [stamps[i], stamps[i - 1]]; await saveStamps(); L.q('.sb').innerHTML = body(); } const x = b.dataset.e; if (x || 'new' in b.dataset) { L.close(); editEv(null, null, {st: x ? stOf(x) : {}}); } });
}
Object.assign(ACT, {
  day(a) { const m = a.d.slice(0, 7); if (m !== ym) { ym = m; selD = a.d; return draw(); } if (stOn) { stN = Math.max(0, stN + putStamp(stOf(stOn), a.d)); return draw(); } selD = a.d; draw(); if (!wideCal()) openDay(a.d); },
  mv(a) { ym = addM(ym, +a.n); selD = ym === today().slice(0, 7) ? today() : ym + '-01'; draw(); }, tdy() { ym = today().slice(0, 7); selD = today(); draw(); },
  stamp(a) { stOn = stOn === a.i ? '' : a.i; stN = 0; draw(); }, stend() { stOn = ''; draw(); }, stlist() { stOn = ''; stampList(); }, stnew() { editEv(null, null, {st: {}}); }, stput(a) { putStamp(stOf(a.i), a.d); draw(); },
  add() { editEv(null, selD.slice(0, 7) === ym ? selD : ym + '-01'); }, addd(a) { editEv(null, a.d); }, ev(a) { openEv(a.id, a.d); }, recev(a) { editRec(null, {ev: a.id, d: a.d, kid: a.k}); }, playk(a) { const k = kidOf(a.k); playTr(k.fp || k.sp, k); }, sum() { openSum(ym); },
  async skip(a) { const e = events.find(x => x.id === a.id), x = {...EX(e, a.d)}; x.skip = [...(x.skip || []), a.k]; await upd('events', events, {...e, ex: {...e.ex, [a.d]: x}}); draw(); toast('この日は記録しないことにしました', 3000, ['元に戻す', async () => { await upd('events', events, e); draw(); }]); }
});
// 横になぞると、月が変わる
{ let x0 = null, y0 = 0; $('main').addEventListener('touchstart', e => { x0 = e.target.closest('.mo,.wk') && e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, {passive: true}); $('main').addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) ACT.mv({n: dx < 0 ? 1 : -1}); }); }

/* ========== 予定をひらく ========== */
const setEx = (e, d, f) => { const x = structuredClone(EX(e, d)); f(x); return upd('events', events, {...e, ex: {...e.ex, [d]: x}}); };
const a3 = (m, id) => `<span class="a3" data-att="${esc(id)}">${['y', 'l', 'n'].map(k => `<button type="button" class="${k} ${m === k ? 'on' : ''}" data-m="${k}" aria-pressed="${m === k}">${am(k)}${k === 'l' ? '遅早' : ATT[k]}</button>`).join('')}</span>`;
function openEv(id, d) {
  const E = () => events.find(x => x.id === id), body = () => { const e = E(), x = EX(e, d), o = {e, d}, cl = clubOf(e.src); return `<div class="row">${ki(e.k)}<div><b>${KIND[kind(e.k)][0]}</b><div class="sub">${e.rep ? `${e.rep === 1 ? '毎週' : '1週おき'}${WD[D0(e.d).getDay()]}曜${e.u ? `・${md(e.u)}まで` : ''}` : cl ? esc(cl.n) + 'から届いた予定' : ''}</div></div></div>
    <div><p style="font-size:calc(21px*var(--fz));font-weight:700" class="n">${tmT(e)}${e.s && e.e ? `<span class="sub"> ${hours(mins(e.s, e.e))}</span>` : ''}</p><p>${where(e)}</p>${e.n ? `<p class="note" style="margin-top:10px;white-space:pre-line">${esc(e.n)}</p>` : ''}</div>
    <div>${who(e).map(k => { const r = recFor(o, k); return `<div class="at1"><span class="row">${av(k)}<b>${esc(k.name)}</b></span>${a3(x.st?.[k.id], k.id)}${x.st?.[k.id] === 'l' || x.w?.[k.id] ? `<input type="text" maxlength="30" data-w="${k.id}" placeholder="例:19時から行きます" aria-label="ひとこと" value="${esc(x.w?.[k.id] || '')}">` : ''}${RECK.has(e.k) && x.st?.[k.id] !== 'n' && d <= today() ? `<button class="b ${r ? '' : 'go'}" style="grid-column:1/-1" data-r="${k.id}">${ic(r ? 'book' : 'edit')}${r ? '記録を見る' : 'レッスンを記録する'}</button>` : ''}</div>`; }).join('')}</div>
    ${e.f ? `<label class="row note" style="cursor:pointer"><input type="checkbox" id="pd" ${x.paid ? 'checked' : ''} style="width:22px;height:22px"><span class="sp">費用 <b class="n">${yen(e.f)}</b></span>${x.paid ? '支払い済み' : 'まだ払っていません'}</label>` : ''}`; };
  const L = sheet(`${md(d)} ${evName(E())}`, body(), `<button class="b f0 warn" data-del aria-label="予定を消す">${ic('trash')}</button><button class="b" data-ed>${ic('edit')}直す</button>${clubOf(E().src) ? `<button class="b" data-cl>${ic('send')}出欠を送る</button>` : ''}`, {onClose: draw}), re = () => { L.q('.sb').innerHTML = body(); };
  L.el.addEventListener('click', async ev => {
    const m = ev.target.closest('[data-m]'), r = ev.target.closest('[data-r]'); if (m) { const k = m.parentNode.dataset.att; await setEx(E(), d, x => { x.st = {...x.st}; x.st[k] === m.dataset.m ? delete x.st[k] : x.st[k] = m.dataset.m; if (x.st[k] !== 'l' && x.w) delete x.w[k]; }); re(); }
    if (r) { L.close(); const g = recFor({e: E(), d}, kidOf(r.dataset.r)); g ? openRec(g.id) : editRec(null, {ev: id, d, kid: r.dataset.r}); }
    if (ev.target.closest('[data-ed]')) { L.close(); editEv(E(), d); } if (ev.target.closest('[data-del]') && await delEv(E(), d)) L.close(); if (ev.target.closest('[data-cl]')) { L.close(); openReply(who(E())[0]); }
  });
  L.el.addEventListener('change', async ev => { if (ev.target.id === 'pd') { const v = ev.target.checked; await setEx(E(), d, x => { v ? x.paid = 1 : delete x.paid; }); re(); } const w = ev.target.dataset.w; if (w) { const v = ev.target.value.trim(); await setEx(E(), d, x => { x.w = {...x.w, [w]: v}; if (!v) delete x.w[w]; }); } });
}
async function delEv(e, d) {
  const old = structuredClone(e), undo = ['元に戻す', async () => { await upd('events', events, old); draw(); }]; let k = 'ok';
  if (e.rep) { k = await ask(`${md(d)}の「${evName(e)}」を消します。くり返しの予定です。`, 'これから先も全部', {more: [['one', 'この日だけ']], warn: 1}); if (!k) return false; } else if (!(await ask(`${md(d)}の「${evName(e)}」を消しますか?`, '消す', {warn: 1}))) return false;
  if (k === 'one' || e.src && !e.rep) await setEx(e, d, x => { x.off = 1; }); else if (e.rep && d > e.d) await upd('events', events, {...e, u: addD(d, -1)}); else await rm('events', events, e.id); draw(); toast('予定を消しました', 4000, undo); return true;
}

/* ========== 予定を入れる・直す ========== */
function editEv(e, d, {st} = {}) { // st があるときは「よく使う予定」を作る・直す
  const last = events.filter(x => !x.src && x.k === 'les').at(-1), v = e ? {...structuredClone(e), d: d || e.d} : {k: 'les', d: d || today(), s: last?.s || '18:00', e: last?.e || '19:00', p: last?.p || '', c: last?.c || '', f: last?.f || 0, kids: kid ? [kid] : kids.map(k => k.id), rep: 0}; if (st?.id) Object.assign(v, structuredClone(st), {rep: 0}); let dirty = false, seen = !!e;
  const L = sheet(st ? `よく使う予定を${st.id ? '直す' : '作る'}` : e ? '予定を直す' : '予定を入れる', `<div class="ks" role="group" aria-label="種類">${Object.entries(KIND).map(([k, [l]]) => `<button type="button" data-kd="${k}" class="${v.k === k ? 'on' : ''}" style="--k:var(--k-${k})" aria-pressed="${v.k === k}">${ic(k)}${l}</button>`).join('')}</div>
    ${st ? '' : `<label class="fld"><span>日にち</span><input type="date" id="ed" value="${v.d}" required></label>`}
    <div class="fld"><span>時間</span><div class="gt"><input type="time" id="es" value="${v.s || ''}" aria-label="はじまり"><span>〜</span><input type="time" id="ee" value="${v.e || ''}" aria-label="おわり"></div><div class="chs">${[30, 45, 60, 90, 120].map(n => `<button type="button" class="cc" data-len="${n}">${n < 60 ? n + '分' : hours(n)}</button>`).join('')}</div></div>
    ${kids.length > 1 ? `<div class="fld"><span>だれの予定</span><div class="chs">${kids.map(k => `<button type="button" class="cc ${(v.kids || []).includes(k.id) ? 'on' : ''}" data-kk="${k.id}" aria-pressed="${(v.kids || []).includes(k.id)}">${esc(k.name)}</button>`).join('')}</div></div>` : ''}
    <div class="fld"><label class="lb" for="ep">場所</label><input type="text" id="ep" maxlength="40" value="${esc(v.p || '')}" placeholder="例:○○スケートリンク">${chipsFor('p', 'ep')}</div>
    <div class="fld"><label class="lb" for="ec">先生</label><input type="text" id="ec" maxlength="30" value="${esc(v.c || '')}" placeholder="例:山田先生">${chipsFor('c', 'ec')}</div>
    <div class="fld" ${st ? 'hidden' : ''}><span>くり返し</span><div class="chs">${[[0, 'なし'], [1, '毎週'], [2, '1週おき']].map(([n, l]) => `<button type="button" class="cc ${(v.rep || 0) === n ? 'on' : ''}" data-rp="${n}" aria-pressed="${(v.rep || 0) === n}">${l}</button>`).join('')}</div><label class="fld" id="eul" ${v.rep ? '' : 'hidden'}><span>いつまで<small>空のままなら、ずっと</small></span><input type="date" id="eu" value="${v.u || ''}"></label></div>
    <div class="g2"><label class="fld"><span>費用<small>円</small></span><input type="text" inputmode="numeric" id="ef" maxlength="9" value="${v.f || ''}" placeholder="例:5000"></label><label class="fld"><span>名前<small>なくてもよい</small></span><input type="text" id="et" maxlength="30" value="${esc(v.t || '')}" placeholder="${KIND[v.k][0]}"></label></div>
    <label class="fld"><span>メモ</span><textarea id="en" maxlength="500" placeholder="持ち物、送り迎え、集合の場所など">${esc(v.n || '')}</textarea></label>${e || st ? '' : '<label class="note row" style="cursor:pointer"><input type="checkbox" id="ek" style="width:24px;height:24px;flex:none"><span><b>よく使う予定にも入れる</b><br><span class="sub">次から、日を押すだけで入ります</span></span></label>'}`, `${st?.id ? `<button class="b f0 warn" data-sd aria-label="よく使う予定を消す">${ic('trash')}</button>` : '<button class="b f0" data-x>やめる</button>'}<button class="b go" data-ok>${st ? '保存する' : e ? '直す' : '入れる'}</button>`, {guard: () => { if (!dirty || seen === 'bye') return false; ask('入力した内容を保存せずに閉じますか?', '閉じる', {no: '続ける', warn: 1}).then(r => { if (r) { seen = 'bye'; L.close(); } }); return true; }});
  const V = s => L.q('#' + s).value.trim(); fillClick(L); L.el.addEventListener('input', () => { dirty = true; }); L.q('#es').addEventListener('change', () => { const o = v.s, l = mins(o, V('ee')); if (V('es')) { if (o && l) L.q('#ee').value = addMin(V('es'), l); v.s = V('es'); } });
  L.el.addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b) return; const q = b.dataset, mark = s => L.qa(s).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    if (q.kd) { v.k = q.kd; mark('[data-kd]'); L.q('#et').placeholder = KIND[v.k][0]; if (!e && !st?.id) { const s = events.filter(x => x.k === v.k && !x.src).at(-1); if (s && !dirty) for (const [i, f] of [['es', 's'], ['ee', 'e'], ['ep', 'p'], ['ec', 'c'], ['ef', 'f']]) L.q('#' + i).value = s[f] || ''; v.s = V('es'); } } // 前に入れた同じ種類の予定から、時間と場所を写す
    if (q.len && V('es')) { L.q('#ee').value = addMin(V('es'), +q.len); dirty = true; } if (q.rp) { v.rep = +q.rp; mark('[data-rp]'); L.q('#eul').hidden = !v.rep; dirty = true; } if (q.kk) { const s = new Set(v.kids); s.has(q.kk) ? s.delete(q.kk) : s.add(q.kk); if (!s.size) return toast('1人は選んでください'); v.kids = [...s]; b.classList.toggle('on', s.has(q.kk)); b.setAttribute('aria-pressed', s.has(q.kk)); dirty = true; }
    if ('sd' in q && await ask(`「${stName(st)}」を、よく使う予定から消しますか? カレンダーに入れた予定は残ります。`, '消す', {warn: 1})) { stamps = stamps.filter(x => x.id !== st.id); await saveStamps(); seen = 'bye'; L.close(); draw(); toast('よく使う予定から消しました'); }
    const mkSt = id => ({id, k: v.k, t: V('et'), s: V('es'), e: V('ee'), p: V('ep'), c: V('ec'), f: parseInt(V('ef').normalize('NFKC').replace(/[^\d]/g, ''), 10) || 0, n: V('en'), kids: v.kids});
    if ('ok' in q && st) return busy(b, async () => { const n = mkSt(st.id || uid()), i = stamps.findIndex(x => x.id === n.id); i < 0 ? stamps.push(n) : stamps[i] = n; await saveStamps(); seen = 'bye'; L.close(); if (!st.id) { stOn = n.id; stN = 0; palX = 1e5; } draw(); toast(st.id ? '直しました。これから入れる予定に使います' : '作りました。入れる日を押してください'); });
    if ('ok' in q) busy(b, async () => {
      const nd = V('ed'); if (!nd) return toast('日にちを入れてください'); const f = parseInt(V('ef').normalize('NFKC').replace(/[^\d]/g, ''), 10) || 0, u = v.rep ? V('eu') : ''; if (u && u < nd) return toast('くり返しのおわりが、はじまりより前になっています');
      const n = {...v, d: nd, s: V('es'), e: V('ee'), p: V('ep'), c: V('ec'), f, t: V('et'), n: V('en'), u, id: e?.id || uid()}; delete n.sid; if (L.q('#ek')?.checked) { stamps.push(mkSt(uid())); await saveStamps(); } let msg = '予定を入れました';
      if (e?.rep) {
        const k = await ask('くり返しの予定です。どこまで直しますか?', 'これから先も全部', {more: [['one', 'この日だけ']]}); if (!k) return; msg = '予定を直しました';
        if (k === 'one') { const x = EX(e, d), id = uid(); await setEx(e, d, y => { y.off = 1; }); await upd('events', events, {...n, id, rep: 0, u: '', ex: {[nd]: x}}); await moveRec(e.id, d, id, nd); }
        else if (d > e.d) { const id = uid(), ex = Object.fromEntries(Object.entries(e.ex || {}).filter(([k]) => k >= d)); await upd('events', events, {...e, u: addD(d, -1), ex: Object.fromEntries(Object.entries(e.ex || {}).filter(([k]) => k < d))}); await upd('events', events, {...n, id, ex}); for (const r of recs.filter(r => r.ev === e.id && r.d >= d)) await upd('recs', recs, {...r, ev: id}); }
        else await upd('events', events, n);
      } else { if (e && e.d !== nd) { n.ex = {...e.ex, [nd]: EX(e, e.d)}; delete n.ex[e.d]; await moveRec(e.id, e.d, e.id, nd); } if (e) { msg = '予定を直しました'; delete n.src; if (e.src) { n.id = uid(); n.ex = {[nd]: EX(e, e.d)}; await setEx(e, e.d, x => { x.off = 1; }); await moveRec(e.id, nd, n.id, nd); } } await upd('events', events, n); }
      seen = 'bye'; L.close(); ym = nd.slice(0, 7); selD = nd; draw(); toast(msg);
    });
  });
}
async function moveRec(a, d, b, nd) { for (const r of recs.filter(r => r.ev === a && r.d === d)) await upd('recs', recs, {...r, ev: b, d: nd}); }

/* ========== 月のまとめ ========== */
function openSum(m) {
  const L0 = occs(m + '-01', m + '-31').filter(o => !restAll(o)), g = {}; for (const o of L0) { const x = g[kind(o.e.k)] = g[kind(o.e.k)] || {n: 0, m: 0, f: 0}; x.n++; x.m += mins(o.e.s, o.e.e); x.f += o.e.f || 0; }
  const fee = L0.reduce((a, o) => a + (o.e.f || 0), 0), due = L0.filter(o => o.e.f && !EX(o.e, o.d).paid), df = due.reduce((a, o) => a + o.e.f, 0);
  const L = sheet(`${ymN(m)}のまとめ`, L0.length ? `<div>${Object.entries(KIND).filter(([k]) => g[k]).map(([k, [l]]) => `<div class="sg">${ki(k)}<span><b>${l}</b><span class="sub">${g[k].n}回${g[k].m ? '・' + hours(g[k].m) : ''}</span></span><b class="n">${g[k].f ? yen(g[k].f) : ''}</b></div>`).join('')}</div>${fee ? `<div class="note row"><span class="sp">合計</span><b class="n" style="font-size:calc(22px*var(--fz))">${yen(fee)}</b></div>` : '<p class="sub">予定に費用を入れると、ここで合計がわかります。</p>'}${due.length ? `<div><h3>まだ払っていないもの <span class="n">${yen(df)}</span></h3>${due.map(o => `<label class="set" style="cursor:pointer"><span>${md(o.d)} ${esc(evName(o.e))}<br><span class="sub n">${yen(o.e.f)}</span></span><input type="checkbox" data-id="${o.e.id}" data-d="${o.d}" aria-label="支払い済みにする" style="width:26px;height:26px"></label>`).join('')}</div>` : fee ? '<p class="sub">すべて支払い済みです。</p>' : ''}` : '<div class="empty"><p>予定はまだありません</p></div>', '', {onClose: draw});
  L.el.addEventListener('change', async e => { const q = e.target.dataset, v = e.target.checked; if (q.id) await setEx(events.find(x => x.id === q.id), q.d, x => { v ? x.paid = 1 : delete x.paid; }); });
}

/* ========== スマホのカレンダーへ(.ics) ========== */
function makeIcs() {
  const t0 = today(), u = d => new Date(d).toISOString().replace(/[-:]|\.\d+/g, ''), q = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), fold = s => { const out = []; let l = ''; for (const c of s) { if (new TextEncoder().encode(l + c).length > 73) { out.push(l); l = ' '; } l += c; } out.push(l); return out.join('\r\n'); };
  const L = occs(t0, addD(t0, 180)).filter(o => !restAll(o)), al = {day: ['-P1D'], h2: ['-PT2H'], both: ['-P1D', '-PT2H'], no: []}[S.alarm] || [], out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Otobako Note//JA', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:おとばこノート'];
  for (const o of L) { const {e, d} = o, nm = evName(e) + (kids.length > 1 ? `(${goes(o).map(k => k.name).join('・')})` : ''); out.push('BEGIN:VEVENT', `UID:${e.id.replace(/[^\w-]/g, '')}-${d}@otobako-note`, `DTSTAMP:${u(Date.now())}`, ...(e.s ? [`DTSTART:${u(startAt(o))}`, `DTEND:${u(e.e ? endAt(o) : startAt(o) + 36e5)}`] : [`DTSTART;VALUE=DATE:${d.replace(/-/g, '')}`]), `SUMMARY:${q(nm)}`, ...(e.p ? [`LOCATION:${q(e.p)}`] : []), ...(e.c || e.n ? [`DESCRIPTION:${q([e.c, e.n].filter(Boolean).join('\n'))}`] : []), ...al.flatMap(a => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${q(nm)}`, `TRIGGER:${a}`, 'END:VALARM']), 'END:VEVENT'); }
  out.push('END:VCALENDAR'); return {n: L.length, f: new File([out.map(fold).join('\r\n') + '\r\n'], 'otobako-note.ics', {type: 'text/calendar'})};
}
