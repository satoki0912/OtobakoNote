// おとばこノート ⇔ クラブの受付。リンク・返事・とうろくファイルの形(アプリと受付の両方で使う)
'use strict';
/* サーバーは使わない。送るのは、LINE などで送れる文とファイルだけ。
   招待  #c=… {v,i:クラブの番号,n:クラブの名前,t:色,r:[はじめの日,おわりの日],d:[[日,始,終,名前]…],m:お知らせ}
   出欠   a=… {v,c:クラブの番号,i:子どもの番号,n:名前,a:[[日,しるし,ひとこと]…]}
   とうろくファイル  "OTNK" + 見出しの長さ(4バイト) + 見出し(JSON) + 音声をつなげたもの */
const Link = (() => {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
  // 1文字目が z なら縮めてある、j ならそのまま
  async function pack(o) { const u = enc.encode(JSON.stringify(o)); try { return 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch { return 'j' + b64(u); } }
  async function unpack(s) { const u = un64(s.slice(1)); if (u.length > 60000) throw 0; const r = s[0] === 'z' ? await pipe(u, new DecompressionStream('deflate-raw')) : u; if (r.length > 400000) throw 0; return JSON.parse(dec.decode(r)); }
  const D = /^\d{4}-\d\d-\d\d$/, T = /^\d\d:\d\d$/, str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  // 文の中から探す。人から届いたものなので、形を確かめて、知っている項目だけを取り出す
  async function find(txt, kind) {
    const out = [];
    for (const m of String(txt || '').matchAll(/(?:#|〔|\b)([ca])=([zj][\w-]{8,})/g)) {
      if (kind && m[1] !== kind) continue; let o; try { o = await unpack(m[2]); } catch { continue; } if (!o || typeof o !== 'object') continue;
      if (m[1] === 'c' && str(o.n, 1) && str(o.i, 1)) out.push({k: 'c', i: str(o.i, 40), n: str(o.n, 40), t: str(o.t, 12), m: str(o.m, 300), r: Array.isArray(o.r) && D.test(o.r[0]) && D.test(o.r[1]) ? [o.r[0], o.r[1]] : null, d: (Array.isArray(o.d) ? o.d : []).slice(0, 200).filter(x => Array.isArray(x) && D.test(x[0])).map(x => [x[0], T.test(x[1]) ? x[1] : '', T.test(x[2]) ? x[2] : '', str(x[3], 40)])});
      if (m[1] === 'a' && str(o.n, 1) && str(o.i, 1)) out.push({k: 'a', c: str(o.c, 40), i: str(o.i, 40), n: str(o.n, 40), a: (Array.isArray(o.a) ? o.a : []).slice(0, 200).filter(x => Array.isArray(x) && D.test(x[0]) && ['y', 'l', 'n'].includes(x[1])).map(x => [x[0], x[1], str(x[2], 30)])});
    }
    return out;
  }
  const MAGIC = 'OTNK';
  function make(head, blobs, name, type) {
    let off = 0; const files = blobs.map(b => { const o = {...b.info, off, size: b.blob.size, type: b.blob.type || ''}; off += b.blob.size; return o; });
    const h = enc.encode(JSON.stringify({app: 'otobako-note', fmt: 1, date: new Date().toISOString(), ...head, files, total: off})), p = new Uint8Array(8); p.set(enc.encode(MAGIC)); new DataView(p.buffer).setUint32(4, h.length, true);
    return new File([p, h, ...blobs.map(b => b.blob)], name, {type: type || 'application/octet-stream'});
  }
  async function read(file) {
    if (file.size < 8) return null; const p = new Uint8Array(await file.slice(0, 8).arrayBuffer()); if (dec.decode(p.slice(0, 4)) !== MAGIC) return null;
    const n = new DataView(p.buffer).getUint32(4, true); if (!n || 8 + n > file.size) throw new Error('ファイルがこわれています'); const h = JSON.parse(dec.decode(await file.slice(8, 8 + n).arrayBuffer()));
    if (h.app !== 'otobako-note' || !Array.isArray(h.files)) throw new Error('ファイルがこわれています'); if (h.fmt > 1) throw new Error('新しい版のノートで作られたファイルです。アプリを新しくしてください');
    let s = 0; for (const f of h.files) { if (!(f.size >= 0) || f.off !== s) throw new Error('ファイルがこわれています'); s += f.size; } if (8 + n + s > file.size) throw new Error('ファイルが途中で切れています。もう一度送ってもらってください');
    // iPhone では、切り出したものをそのまま保存すると元のファイル全体が入るので、必ず中身を読み出してから新しく作る
    h.blob = async f => new File([await file.slice(8 + n + f.off, 8 + n + f.off + f.size).arrayBuffer()], f.name || 'audio', {type: f.type || ''}); return h;
  }
  async function hash(b) { // おとばこplus と同じ指紋。同じ曲を2回入れないために使う
    try { if (self.crypto?.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join(''); } catch {}
    let h = 2166136261 >>> 0; const n = b.size; for (const o of [0, Math.max(0, (n >> 1) - 32768), Math.max(0, n - 65536)]) for (const x of new Uint8Array(await b.slice(o, o + 65536).arrayBuffer())) h = Math.imul(h ^ x, 16777619) >>> 0; return 'f:' + n + ':' + h.toString(16);
  }
  return {pack, find, make, read, hash};
})();
