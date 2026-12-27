// Arkadaşla oynanan masa oyunları: her oyun kendi adresinde ayrı oyundur, menü ve oda ekranı ortaktır.
import '../../parti/cevir.js';
import { useEffect, useRef, useState } from 'react';
import Oda, { arada, Kapak, useAd, useBanner, Ik, Secenek, botAd } from '../../parti/ui.jsx';
import Cagri from '../../parti/Cagri.jsx';
import { gorun } from '../../parti/salon.js';
import Laf from '../../parti/Laf.jsx';
import { KisiKart } from '../../parti/Uygulama.jsx';
import { titre } from '../../parti/ayar.js';
import { OYUN } from '../../parti/liste.js';
import Lig, { Odul } from '../../parti/Lig.jsx';
import { LIG, donanim, odul } from '../../parti/lig.js';
import { Stage, COLORS } from './stage.js';
import { Stage2 } from './stage2.js';
import { Match } from './match.js';
import { FX, unlock, setSound } from './sfx.js';
import './masa.css';
const LIST = {
  kostebek: { kol: 1, har: ['Bostan', 'Kış bahçesi', 'Ay ışığı', 'Son yaz'], s: 'Bahçe paylaşılamadı. Köstebek takımını seç, ötekileri havaya uçur!', load: () => import('./oyun/kostebek.js'), how: ['Sıran gelince köstebeğini oklarla yürüt, zıplat.', 'Köstebeğe dokunup geriye çek, nişan al, bırak. Boş yeri sürüklersen haritaya bakarsın.', 'Sağ alttan silah seç. Havuç roketini rüzgâr iter, patates bombası yerden seker, köstebeğe değince ya da üç saniyede patlar.', 'Toprak gerçekten kazılır. Suya düşen oyundan çıkar, bir süre sonra su yükselmeye başlar.', 'Takımı ayakta kalan son oyuncu kazanır.'] },
  denge: { s: 'Bir blok çek, en üste koy. Kuleyi deviren kaybeder.', load: () => import('./oyun/kule.js'), how: ['Bir bloğa dokun: kule kararır, seçtiğin blok parlar ve iki ucunda ok çıkar.', 'Bloğu okların yönüne yavaşça çek. Gevşek olan kolay gelir, sıkışığı zorlama.', 'Boş yerde sürükleyince kule döner. Yandaki düğmelerle yukarı ve aşağı bakarsın.', 'Çıkan bloğu en üste yerleştirip bırak. Kule kimin sırasında yıkılırsa o kaybeder.'] },
  bilardo: { s: 'Topları deliğe gönder, siyahı en sona sakla.', load: () => import('./oyun/bilardo.js'), how: ['Masada sürükleyerek nişan al. Sarı çizgi topun gideceği yönü gösterir.', 'Sağdaki çubuğu aşağı çekip bırak: ne kadar çekersen o kadar sert vurur.', 'Soldaki beyaz toptan falso ver: üstte ileri gider, altta geri gelir, yanlar banttan saptırır.', '2 ve 4 kişide düz ya da çizgili topların hepsini sok, sonra siyahı. 4 kişide 1 ve 3 takım, 2 ve 4 takım.', '3 kişide her top 1 puan, en çok sokan kazanır.'] },
  tavla: { max: 2, s: 'Kapıyı al, pulu kır, evine topla.', load: () => import('./oyun/tavla.js'), how: ['Sıran gelince zar at. Oynayabileceğin pullar parlar.', 'Pula dokun, sonra gideceği yere dokun ya da sürükle. Çift gelirse dört kez oynarsın.', 'Rakibin tek kalan pulunu kırabilirsin. Kırılan pul önce yeniden girmek zorunda.', 'On beş pulun evine girince toplamaya başlarsın. İlk toplayan kazanır, rakip hiç toplayamadıysa mars olur.'] },
  dart: { kol: 1, s: '301’den geriye say, tam sıfırda bitir.', load: () => import('./oyun/dart.js'), how: ['Basılı tut, hedefi parmağının biraz üstünde göreceksin.', 'Halka açılıp kapanır. Küçülüp yeşil olunca bırak.', 'Her turda 3 ok atarsın. Dış ince halka 2 kat, içteki 3 kat puan.', 'Tam sıfıra inmelisin. Fazla gelirse o tur sayılmaz.'] },
  misket: { kol: 1, s: 'Büyük misketi çek, bırak, ötekileri topla.', load: () => import('./oyun/misket.js'), tip: [{ id: 'daire', t: 'Daire', a: 'Çizgiden at, daireden çıkardığın senin' }, { id: 'ucgen', t: 'Üçgen', a: 'Misketin nerede durduysa oradan devam et' }, { id: 'kuyu', t: 'Kuyu', a: 'Üç kuyuya sırayla gir, sonra rakibini vur' }], yer: [['toprak', 'Köy meydanı'], ['kum', 'Sahil'], ['tas', 'Taş avlu'], ['hali', 'Evde halı']], how: ['Büyük misketi geriye doğru çek, nişan al, bırak. Ne kadar çekersen o kadar hızlı gider.', 'Daire: çizgide yerini seçersin, daireden çıkardığın misket senin olur ve bir daha atarsın.', 'Üçgen: misketin durduğu yerden devam edersin. Üçgenin içinde kalırsan bir misketini geri koyarsın.', 'Kuyu: üç kuyuya sırayla gir, her giriş bir atış daha verir. Üçünü bitiren zehirlidir, rakibini vurup oyundan çıkarır.', 'Zemin fark eder: kumda çabuk durur, taşta kayar gider.'] },
  golf: { kol: 1, s: 'Çarklara, kuma, suya takılma. En az vuruş kazanır.', solo: 12, load: () => import('./oyun/golf.js'), how: ['Topu parmağınla geri çek, noktalar yönü ve gücü gösterir. Bırakınca vurur.', 'Pembe tamponlar sektirir, kum yavaşlatır, turuncu oklar iter.', 'Suya düşersen bir vuruş ceza yersin, top eski yerine döner.', 'Arkadaşla 6 delik oynanır, toplamda en az vuruş yapan kazanır.'] },
};
Object.assign(LIST, {
  xox: { max: 2, s: 'Bildiğin XOX, ama tahta büyüyor. Rakibinden önce diz!', load: () => import('./oyun/tahta.js').then((m) => ({ default: m.xox })), tip: [{ id: 'k', t: 'Küçük', a: '3 × 3, üç tane diz' }, { id: 'o', t: 'Orta', a: '5 × 5, dört tane diz' }, { id: 'b', t: 'Büyük', a: '8 × 8, beş tane diz' }, { id: 'd', t: 'Dev', a: '11 × 11, beş tane diz' }], how: ['Sıran gelince boş bir kareye dokun.', 'Yan yana, üst üste ya da çapraz dizen eli kazanır.', 'Küçük tahtada 3, ortada 4, büyükte 5 tane dizmen gerekir.', 'Küçük tahtada 3, ortada 2 el alan maçı kazanır.'] },
  sos: { kol: 1, s: 'S mi, O mu? SOS yazan bir hamle daha kapar.', load: () => import('./oyun/tahta.js').then((m) => ({ default: m.sos })), tip: [{ id: 'k', t: 'Küçük', a: '4 × 4' }, { id: 'o', t: 'Orta', a: '6 × 6' }, { id: 'b', t: 'Büyük', a: '8 × 8' }, { id: 'd', t: 'Dev', a: '10 × 10' }], how: ['Harfini seç: S ya da O. Sonra boş bir kareye dokun.', 'Yatay, dikey ya da çapraz SOS tamamlarsan 1 puan alır, bir daha yazarsın.', 'Rakibine SOS hazırlamamaya bak!', 'Tahta dolunca en çok puanı olan kazanır.'] },
  kutu: { kol: 1, s: 'Çizgi çek, kutuyu kapat, tahtayı boya.', load: () => import('./oyun/tahta.js').then((m) => ({ default: m.kutu })), tip: [{ id: 'k', t: 'Küçük', a: '9 kutu' }, { id: 'o', t: 'Orta', a: '25 kutu' }, { id: 'b', t: 'Büyük', a: '49 kutu' }, { id: 'd', t: 'Dev', a: '81 kutu' }], how: ['İki nokta arasına dokunup çizgi çek.', 'Bir kutunun son kenarını çizen o kutuyu alır ve bir daha çizer.', 'Üçüncü kenarı çizersen kutuyu rakibine hediye edersin, dikkat!', 'En çok kutusu olan kazanır.'] },
});
Object.assign(LIST, {
  okey: { dort: 1, zor: 1, tek: 1, tb: 'Kaç el oynayalım?', s: 'Istakanı diz, okeyi yakala, eli bitir.', load: () => import('./oyun/okey.js').then((m) => ({ default: m.okey })), tip: [{ id: '1', t: 'Tek el', a: 'Çabucak' }, { id: '3', t: '3 el', a: 'Bir çay içimlik' }, { id: '5', t: '5 el', a: 'Uzun oturanlara' }], how: ['Sıran gelince desteden ya da solundakinin attığından bir taş çek.', 'Taşları ıstakada sürükle. Yeşil çizgi, yan yana duran taşların per olduğunu gösterir.', 'Aynı renkten ardışık üç taş ya da aynı sayıdan farklı renkte üç taş per olur. 12-13-1 de olur.', 'İşin bitince bir taşı “At” yerine bırak. On dört taşın perse “Bitir” düğmesi çıkar.', 'Okey her taşın yerine geçer. Yedi çiftle de bitebilirsin, o zaman puan ikiye katlanır.', 'Eksik oyuncuların yerine bilgisayar oturur.'] },
  yuzbir: { dort: 1, zor: 1, tek: 1, tb: 'Kaç el oynayalım?', s: '101 topla, elini aç, masaya işle. En az puan kazanır.', load: () => import('./oyun/okey.js').then((m) => ({ default: m.yuzbir })), tip: [{ id: '1', t: 'Tek el', a: 'Çabucak' }, { id: '3', t: '3 el', a: 'Bir çay içimlik' }, { id: '5', t: '5 el', a: 'Uzun oturanlara' }], how: ['Perlerinin toplamı 101 olunca “Aç” düğmesi yanar, taşların masaya iner. Beş çiftle de açabilirsin.', 'Açtıktan sonra taşlarını masadaki perlere sürükleyip işleyebilirsin.', 'Yandan aldığın taşı o elde kullanmak zorundasın. Kullanamazsan “Geri koy” de.', 'Masaya işleyen bir taşı ya da okeyi atarsan 101 ceza yersin.', 'Biten 101 puan siler. Açamayan 202, açan elinde kalan taş kadar puan yazar.', 'En az puanı olan kazanır. Eksik oyuncuların yerine bilgisayar oturur.'] },
  satranc: { max: 2, s: 'Vezirini koru, şahı köşeye sıkıştır.', load: () => import('./oyun/satranc.js'), how: ['Taşına dokun: gidebileceği kareler görünür. Kareye dokun ya da taşı sürükle.', 'Rok için şahını iki kare yana oynat. Geçerken alma ve piyon terfisi de var.', 'Şah tehdit altındaysa kırmızı yanar, önce onu kurtarman gerekir.', 'Şah mat eden kazanır. Pat, üç kez aynı konum ve elli hamle kuralı berabere sayılır.', 'Hamle başına iki dakikan var, süresi biten kaybeder.'] },
});
const id = location.pathname.split('/').filter(Boolean)[0] || 'denge', G = LIST[id] || LIST.denge, KIM = OYUN.find((o) => o.id === id) || OYUN[0], QS = new URLSearchParams(location.search);
// oda ve bot ekranındaki seçimler
const SECIM = [...(G.tip ? [{ k: 'k', b: G.tb || (G.yer ? 'Hangi oyun?' : 'Tahta'), L: G.tip.map((t) => [t.id, t.t, t.a]) }] : []), ...(G.yer ? [{ k: 'y', b: 'Nerede?', L: G.yer }] : []), ...(G.har ? [{ k: 'h', b: 'Harita', L: [[-1, 'Karışık'], ...G.har.map((t, i) => [i, t])] }] : []), ...(G.zor ? [{ k: 'z', b: 'Bilgisayar', L: [[0, 'Kolay'], [1, 'Orta'], [2, 'Zor']] }] : [])], KOLTUK = G.dort || G.kol ? 4 : 0;
const tohum = (v) => { let s = 1 + Math.floor(Math.random() * 9990); if (G.har && v.h >= 0) s = s - (s % G.har.length) + v.h + G.har.length; return s; }, etiket = (v) => SECIM.filter((g) => g.k !== 'z' && !(g.k === 'h' && v.h < 0)).map((g) => g.L.find((x) => x[0] === v[g.k])?.[1]).filter(Boolean).join(' · ');
const pref = () => { try { return JSON.parse(localStorage.getItem('masa') || '{}'); } catch { return {}; } };
const BOTS = ['Kaptan', 'Zeynep', 'Usta'];

const DIZ = ['seri', 'cift', 'oto']; // taş dizme düğmeleri: yan ekranda ıstakanın soluna, hamle düğmeleri sağına geçer
export default function App() {
  const cv = useRef(null), eng = useRef({}), bot0 = useRef(0), [scr, setScr] = useState(QS.get('oda') || QS.get('hizli') || QS.get('cagir') ? 'lobby' : 'menu'), [nick, sor] = useAd(), [ok, setOk] = useState({ k: G.tip?.[G.dort ? 1 : 0].id, y: G.yer?.[0][0], h: -1, z: 1 }), [bek, setBek] = useState(0), [niyet, setNiyet] = useState(null), [od, setOd] = useState(null), [snd, setSnd] = useState(pref().snd !== false), [h, setH] = useState(null), [over, setOver] = useState(null), [msg, setMsg] = useState(''), [names, setNames] = useState(pref().names || ['', '', '', '']), [cnt, setCnt] = useState(2), [busy, setBusy] = useState(false), [call, setCall] = useState(null);
  useEffect(() => { try { localStorage.setItem('masa', JSON.stringify({ ...pref(), snd, names })); } catch { /* yok */ } setSound(snd); }, [nick, snd, names]);
  useEffect(() => { document.documentElement.style.setProperty('--a', KIM.c); document.documentElement.style.setProperty('--b', KIM.k); return () => stop(); /* eslint-disable-next-line */ }, []);
  useBanner(!!over || scr === 'lig' || scr === 'levels'); const [kisi, setKisi] = useState(null);
  const me = nick.trim() || 'Oyuncu';
  const stop = () => { const e = eng.current; cancelAnimationFrame(e.raf); e.match?.dispose(); e.stage?.dispose(); eng.current = {}; };
  const play = async (players, room, meta, opt) => {
    stop(); setBusy(true); setOver(null); setH(null); setMsg(''); setScr('play'); unlock(); await new Promise((r) => setTimeout(r, 30));
    try {
      if (G.dort) { players = [...players]; for (let i = 1; players.length < 4; i++) players.push({ id: 'bot' + i, n: ['Neriman', 'Kâzım', 'Bedia'][i - 1], kind: 'bot', c: COLORS[players.length] }); } const def = (await G.load()).default; if (def.renk) players = players.map((p, i) => ({ ...p, c: def.renk[i] })); const old = cv.current, c = old.cloneNode(); old.replaceWith(c); cv.current = c; const stage = def.flat ? new Stage2(c) : new Stage(c); let lastTurn = -1;
      const M = new Match({ stage, def, players, room, me: room?.uid, opt, seed: meta?.seed || Math.floor(Math.random() * 9999) + 1, onHud: (x) => { setH(x); }, onOver: (o) => { if (o.stars !== undefined) { const eski = stars[o.lv] > 0; if (o.stars) setStars(saveStar(o.lv, o.stars)); setOd(odul(id, { kazandi: o.stars > 0 && !eski, n: Math.min(11, o.lv) })); } else if (room || players.some((p) => p.kind === 'bot')) { const w = o.rank.slice(0, o.team ? 2 : 1).includes(room ? M.P.findIndex((p) => p.id === room.uid) : 0) && !bera(M); titre(w ? [40, 60, 90] : 60); setOd(odul(id, { n: opt?.lig?.n || 0, kazandi: w, online: !!room })); } else setOd(null); setTimeout(() => !M.dead && setOver(o), o.stars === undefined ? 1500 : 1000); } }); void lastTurn; const e = (eng.current = { stage, match: M });
      M.onClosed = () => { stop(); setScr('menu'); setMsg('Oda kapandı.'); }; const beg = M.begin.bind(M); M.begin = () => { setOver(null); beg(); const s = M.S; if (!def.sessiz && !s.over && s.turn !== M.lt) { M.lt = s.turn; if (players.length > 1 && !opt?.lv) { setCall({ n: M.cur.n, c: M.cur.c, me: M.mine && !!room, k: s.n }); clearTimeout(M.ct); M.ct = setTimeout(() => setCall(null), 1300); } } };
      await M.start(); let t = performance.now(); const loop = (n) => { if (eng.current !== e) return; const dt = Math.min(0.05, (n - t) / 1000); t = n; if (!window.__hold) { M.update(dt); if (eng.current === e) stage.frame(dt); } e.raf = requestAnimationFrame(loop); }; e.raf = requestAnimationFrame(loop); if (import.meta.env.DEV) window.__m = M;
    } catch (x) { console.error(x); stop(); setScr('menu'); setMsg('Oyun açılamadı. Sayfayı yenileyip tekrar dene.'); }
    setBusy(false);
  };
  const [stars, setStars] = useState(readStars); const solo = (lv) => play([{ id: 'ben', n: me, kind: 'me', c: COLORS[0] }], null, {}, { lv });
  const again = (d) => arada(() => { const m = eng.current.match, lv = Math.min(G.solo, m.opt.lv + d); setOver(null); m.opt.lv = lv; m.rematch(); }), sec = (f) => { FX.ui(); setMsg(''); if (SECIM.length) { setNiyet(() => f); setScr('tip'); } else f(); };
  if (import.meta.env.DEV) { window.__play = play; window.__solo = solo; }
  const Ov = (v) => { const o = {}; if (G.tip) o.k = v.k; if (G.yer) o.y = v.y; if (G.zor) o.z = v.z; return Object.keys(o).length ? o : undefined; }, O = Ov(ok), local = () => play(Array.from({ length: cnt }, (_, i) => ({ id: 'y' + i, n: names[i].trim() || (i ? `${i + 1}. Oyuncu` : me), kind: 'local', c: COLORS[i] })), null, { seed: tohum(ok) }, O);
  const mac = (n) => play([{ id: 'ben', n: me, kind: 'me', c: COLORS[0] }, { id: 'bot', n: LIG[id].ad[n], kind: 'bot', c: COLORS[1] }], null, {}, { lig: { n }, don: donanim(id) });
  if (import.meta.env.DEV && LIG[id]) window.__bot = (n = 0) => mac(n);
  const bot = () => play([{ id: 'ben', n: me, kind: 'me', c: COLORS[0] }, { id: 'bot', n: BOTS[Math.floor(Math.random() * 3)], kind: 'bot', c: COLORS[1] }], null, { seed: tohum(ok) }, O);
  const isin = () => { setBek(1); bot(); };
  const online = (room, host, meta) => { const pl = room.players; setBek(0); gorun({ g: id }); play(meta.order.map((u, i) => (/^bot/.test(u) ? { id: u, n: botAd(i), kind: 'bot', c: COLORS[i] } : { id: u, n: pl[u]?.n || 'Oyuncu', kind: u === room.uid ? 'me' : 'remote', c: COLORS[i] })), room, meta, meta.opt); };
  const ptr = (f) => (e) => { const g = eng.current.match?.game; if (!g || eng.current.match.dead) return; if (f === 'down') { unlock(); e.currentTarget.setPointerCapture?.(e.pointerId); eng.current.pid = e.pointerId; } else if (eng.current.pid !== e.pointerId) return; g[f]?.(e.clientX, e.clientY); if (f === 'up') eng.current.pid = null; };
  const quit = () => { if (over) window.__ads?.ara?.(); stop(); setOver(null); setH(null); if (bek) { setBek(0); setScr('lobby'); return; } setScr('menu'); if (QS.get('oda')) history.replaceState(null, '', location.pathname); };
  const g = () => eng.current.match?.game, M = eng.current.match, sc = (i) => (M?.def.scoreText ? M.def.scoreText(M.S, i) : h.sc[i] + (M?.def.unit || ''));
  return (
    <div className={'ms o-' + id + (h?.gizle && scr === 'play' ? ' gz' : '') + (scr === 'play' ? ' ' + (eng.current.match?.def.sade || (id === 'kostebek' ? '' : 'sut')) : '')}>
      <canvas ref={cv} className="ms-cv" />
      {scr === 'play' && <div className="ms-touch" onPointerDown={ptr('down')} onPointerMove={ptr('move')} onPointerUp={ptr('up')} onPointerCancel={ptr('up')} />}
      {scr === 'play' && busy && !h && <div className="ms-load">Hazırlanıyor…</div>}
      {scr === 'play' && h && !over && (
        <>
          <div className="ms-top">
            <button className="ms-x" onClick={quit} aria-label="Çık"><Ik n="geri" /></button>
            <div className="ms-ps">{M?.opt?.lv ? <div className="ms-p on solo"><small>Bölüm</small><b>{M.opt.lv}</b></div> : h.P.map((p, i) => <div key={p.id} role={M?.room ? 'button' : undefined} onClick={() => { const q = M?.room?.players?.[p.id]; if (q) setKisi({ ...q, id: p.id, ben: p.id === M.room.uid }); }} className={'ms-p' + (M?.room ? ' tk' : '') + (i === h.turn ? ' on' : '') + (h.gone.includes(p.id) ? ' gone' : '')} style={{ '--c': p.c }}><small>{p.n}</small>{h.hp ? <u><i style={{ width: h.hp[i] * 100 + '%' }} /></u> : null}<b>{sc(i)}</b></div>)}</div>
            {h.left > 0 && h.left <= 15 && <div className="ms-time">{h.left}</div>}
            {window.__cevir && <button className="ms-x" onClick={() => window.__cevir()} aria-label="Ekranı çevir"><svg viewBox="0 0 24 24"><path d="M4 9V5h4M4.5 5.5a9 9 0 0115 4M20 15v4h-4M19.5 18.5a9 9 0 01-15-4" /></svg></button>}
          </div>
          <div className={"ms-info" + (h.hp ? " cn2" : "")}>{h.info}</div>
          {h.wind != null && <div className="ms-wind"><i style={{ transform: `rotate(${h.wind < 0 ? 180 : 0}deg)`, opacity: Math.abs(h.wind) < 0.2 ? 0.25 : 1 }}>➜</i><b>{Math.abs(h.wind).toFixed(1)}</b><small>rüzgâr</small></div>}
          {h.toast && <div className="ms-toast" key={h.tk}>{h.toast}</div>}
          {call && <div className="ms-call" key={'c' + call.k} style={{ '--c': call.c }}><small>SIRA</small><b>{call.me ? 'SENDE!' : call.n}</b></div>}
          {h.tip && !h.busy && (h.rot || h.keep || M.S.n < 6) && <div className={'ms-tip' + (h.ctl === 'power' ? ' sp' : h.wp ? ' up' : '')}>{h.tip}</div>}
          {!h.mine && !h.busy && M?.room && !M.def.sessiz && <div className="ms-tip wait">{h.P[h.turn].n} oynuyor…</div>}
          {h.ctl === 'power' && !h.busy && <><Power g={g} /><Spin key={M.S.n} g={g} /></>}
          {h.pots && <div className="ms-pots">{h.pots.map((L, i) => <div key={i}>{L.map((k) => <i key={k} className={k > 8 ? 's' : ''} style={{ '--c': h.pcol[k > 8 ? k - 8 : k] }}>{k}</i>)}</div>)}</div>}
          {h.sway != null && <div className="ms-sway"><small>Sallantı</small><u><i style={{ width: `${8 + h.sway * 92}%`, background: h.sway > 0.6 ? '#ff5147' : h.sway > 0.3 ? '#ffc22e' : '#4fd67f' }} /></u></div>}
          {h.wp && h.mine && !h.busy && <Silah key={'w' + M.S.n} w={h.wp} s={h.ws || 0} g={g} />}
          {h.pad && h.mine && !h.busy && <Yuru g={g} />}
          {h.bar != null && <div className="ms-bar"><i style={{ width: h.bar * 100 + '%', background: h.bar > 0.9 ? '#5dff9a' : h.bar > 0.6 ? '#ffd23f' : '#ff8a5a' }} /></div>}
          {h.up && !h.rot && !h.busy && <div className="ms-ud"><button onClick={() => { const q = g(); q.zy = Math.min(q.ty, q.zy + 1.8); q.view(5); }}>▲</button><button onClick={() => { const q = g(); q.zy = Math.max(1.5, q.zy - 1.8); q.view(5); }}>▼</button></div>}
          {h.dgm && !h.busy && h.mine && <div className="ms-act"><button onClick={() => { FX.ui(); g().bas(); }}>{h.dgm}</button></div>}
          {h.dg && (h.dgh || (h.mine && !h.busy)) && <div className={'ms-dg' + (h.dgh ? ' yan' : '') + (h.dg.length > 4 ? ' cok' : '')} style={{ bottom: h.dgy }}>{(h.dgh ? [['sol', h.dg.filter((q) => DIZ.includes(q.k))], ['sag', h.dg.filter((q) => !DIZ.includes(q.k))]].reverse() : [['', h.dg]]).map(([y, L]) => <span key={y} className={y}>{L.map((q) => <button key={q.k} className={(q.v ? 'v' : '') + (q.a ? ' a' : '') + (q.o ? ' o' + q.o : '')} disabled={q.d} onClick={() => { FX.ui(); g()?.dugme(q.k); }}>{q.t}</button>)}</span>)}</div>}
          {h.rot && !h.busy && h.mine && h.P[h.turn].kind !== 'bot' && <div className="ms-act"><button className="w" onClick={() => g().rotate()}>Çevir</button><button onClick={() => g().release()}>Bırak</button></div>}
        </>
      )}
      {scr === 'menu' && <Kapak id={id} s={G.s} msg={msg} how={G.how} snd={snd} setSnd={setSnd}>
        {G.solo && <button className="bt" onClick={() => { FX.ui(); unlock(); setScr('levels'); }}>Parkurlar</button>}
        <button className={'bt kp-on' + (G.solo ? ' i2' : '')} onClick={() => { FX.ui(); unlock(); setMsg(''); setScr('lobby'); }}>Arkadaşlarınla online</button>
        <div className="kp-iki">{!G.tek && <button className="bt i2 kp-yr" onClick={() => { bot0.current = 0; sec(() => setScr('local')); }}>Aynı telefonda</button>}<button className="bt i2 kp-bt" onClick={() => (LIG[id] ? (FX.ui(), setMsg(''), setScr('lig')) : (bot0.current = 1, sec(bot)))}>{LIG[id] ? 'Macera' : 'Bota karşı'}</button></div></Kapak>}
      {scr === 'lig' && <Lig id={id} onGeri={() => setScr('menu')} onOyna={(n) => { FX.ui(); unlock(); mac(n); }} />}
      {scr === 'tip' && <div className="pt kp ms-tp"><div className="kp-u"><button className="yv" onClick={() => setScr('menu')} aria-label="Geri"><Ik n="geri" /></button></div><div className="ms-tg"><h2>Nasıl oynayalım?</h2><Secenek s={SECIM.filter((g) => g.k !== 'z' || bot0.current)} v={ok} on={(v) => { FX.ui(); setOk(v); }} /><button className="bt v ms-dv" onClick={() => niyet()}>Devam</button></div></div>}
      {scr === 'levels' && (() => { let open = 1; while (open < G.solo && stars[open]) open++; return <div className="ms-menu lv"><h2>Bölümler</h2><div className="ms-lv">{Array.from({ length: G.solo }, (_, i) => i + 1).map((n) => <button key={n} disabled={n > open} className={n === open ? 'on' : ''} onClick={() => solo(n)}>{n > open ? <svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z" /></svg> : <b>{n}</b>}<Stars n={n > open ? -1 : stars[n] || 0} /></button>)}</div><button className="ms-plain" onClick={() => setScr('menu')}>Geri</button></div>; })()}
      {scr === 'local' && (
        <div className="ms-menu"><h2>{G.max === 2 ? 'Kim kime karşı?' : 'Kaç kişisiniz?'}</h2>{G.max !== 2 && <div className="ms-cnt">{[2, 3, 4].map((n) => <button key={n} className={cnt === n ? 'on' : ''} onClick={() => setCnt(n)}>{n}</button>)}</div>}
          {Array.from({ length: cnt }).map((_, i) => <label key={i} className="ms-nick" style={{ '--c': COLORS[i] }}><i />{i + 1}.<input value={names[i]} maxLength={12} placeholder={`${i + 1}. Oyuncu`} onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))} /></label>)}
          <button className="ms-go" onClick={local}>Başla</button><button className="ms-plain" onClick={() => setScr('menu')}>Geri</button></div>
      )}
      {(scr === 'lobby' || bek > 0) && <Oda path={'/' + id} info={{ n: me }} maxPlayers={G.max || 4} hostMeta={{ game: id }} initialCode={QS.get('oda') || ''} secenek={SECIM} v={ok} setV={setOk} koltuk={KOLTUK} botVar={G.dort ? 1 : 0} etiket={etiket} beklerken={KOLTUK ? null : isin} gizli={bek > 0 && scr === 'play'} buildStartMeta={(_, _o, v) => ({ seed: tohum(v), ...(Ov(v) ? { opt: Ov(v) } : {}) })} onStart={online} onBack={() => { setScr('menu'); if (location.search) history.replaceState(null, '', location.pathname); }} />}
      <Cagri mesgul={!!eng.current.match?.room} />
      {over && h && over.stars !== undefined && (
        <div className="ms-over"><small>{over.txt}</small><h2>{over.stars ? 'Bölüm geçildi!' : 'Bu sefer olmadı'}</h2><Stars n={over.stars} big /><Odul key={'s' + over.lv + (od?.altin || 0)} o={od} />
          {over.stars > 0 && over.lv < G.solo && <button className="ms-go" onClick={() => again(1)}>Sonraki bölüm</button>}<button className={over.stars ? 'ms-go alt' : 'ms-go'} onClick={() => again(0)}>Tekrar oyna</button><button className="ms-plain" onClick={() => { quit(); setScr('levels'); }}>Bölümler</button></div>
      )}
      {over && h && over.stars === undefined && (
        <div className="ms-over"><small>{over.txt}</small><h2>{bera(M) ? 'Berabere!' : over.team ? 'Takım kazandı!' : `${h.P[over.rank[0]].n} kazandı!`}</h2>
          <ol>{over.rank.map((i, k) => <li key={i} style={{ '--c': h.P[i].c }}><b>{over.loser === i ? '✕' : over.team ? (k < 2 ? 1 : 2) : k + 1}</b><span>{h.P[i].n}</span><em>{id === 'denge' ? `${h.sc[i]} hamle` : sc(i)}</em></li>)}</ol>
          <Odul key={over.txt} o={od} />{M?.opt?.lig && over.rank[0] === 0 && !bera(M) && M.opt.lig.n < 11 && <button className="ms-go" onClick={() => { arada(() => { setOver(null); mac(M.opt.lig.n + 1); }); }}>Sıradaki rakip</button>}{M?.opt?.lig && LIG[id].guc.length > 0 && <button className="ms-go alt" onClick={() => { quit(); setScr('lig'); }}>Güçlen</button>}
          {!M?.room || M.room.isHost ? <button className={'ms-go' + (M?.opt?.lig && over.rank[0] === 0 && !bera(M) ? ' alt' : '')} onClick={() => { arada(() => { setOver(null); M.lt = -1; M.rematch(); }); }}>{M?.opt?.lig ? 'Tekrar oyna' : 'Rövanş'}</button> : <p>Rövanşı kurucu başlatır</p>}<button className="ms-plain" onClick={quit}>Menü</button></div>
      )}
      {scr === 'play' && M?.room && h && !h.gizle && <Laf room={M.room} kose="sag" adlar={(u) => M.room.players[u]?.n || 'Rakip'} />}{kisi && <KisiKart p={kisi} onKapat={() => setKisi(null)} bil={() => {}} />}
      {sor}
    </div>
  );
}
const bera = (M) => { const r = M?.S.over?.rank, s = M?.S.sc; return !!M?.def.tie && !M.S.over.ayr && r?.length > 1 && s[r[0]] === s[r[1]]; };
const readStars = () => { try { return JSON.parse(localStorage.getItem('masa-yildiz-' + id) || '{}'); } catch { return {}; } };
const saveStar = (lv, n) => { const s = readStars(); s[lv] = Math.max(s[lv] || 0, n); try { localStorage.setItem('masa-yildiz-' + id, JSON.stringify(s)); } catch { /* yok */ } return s; };
function Stars({ n, big }) { return <div className={'ms-st' + (big ? ' big' : '')}>{n < 0 ? null : [1, 2, 3].map((i) => <svg key={i} viewBox="0 0 24 24" className={i <= n ? 'y' : ''}><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z" /></svg>)}</div>; }
function Spin({ g }) {
  const [p, setP] = useState([0, 0]); const set = (e) => { const r = e.currentTarget.getBoundingClientRect(); let x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2; const d = Math.hypot(x, y); if (d > 0.72) { x *= 0.72 / d; y *= 0.72 / d; } if (d < 0.14) x = y = 0; setP([x, y]); g().spin(x / 0.72, y / 0.72); };
  return <div className="ms-spin" onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); set(e); }} onPointerMove={(e) => e.buttons && set(e)}><i style={{ left: `${50 + p[0] * 50}%`, top: `${50 - p[1] * 50}%` }} /><small>Falso</small></div>;
}
function Power({ g }) {
  const [v, setV] = useState(0), st = useRef(null), val = useRef(0); const set = (y) => { const q = Math.max(0, Math.min(1, (y - st.current) / 210)); val.current = q; setV(q); g().power(q); };
  return <div className="ms-pow" onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); st.current = e.clientY; }} onPointerMove={(e) => st.current != null && set(e.clientY)} onPointerUp={() => { if (st.current == null) return; st.current = null; setV(0); g().release(); }} onPointerCancel={() => { st.current = null; setV(0); g().power(0); }}><i style={{ height: v * 100 + '%' }} /><b style={{ top: `calc(${v * 100}% * .78)` }} /><small>GÜÇ</small></div>;
}

const SI = { ok: 'M4 20L20 4M20 4h-6M20 4v6M4 20l1-4M4 20l4-1', uclu: 'M3 18L15 6M15 6h-4M15 6v4M8 21L20 9M20 9h-4M20 9v4M3 11l6-6M9 5H6M9 5v3', ates: 'M12 3c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10z', bomba: 'M11 21a7 7 0 100-14 7 7 0 000 14zM15.5 8.5L18 6M18 6c0-2 2-2 3-1', balta: 'M5 21L15 9M12 5l7 6c2-3 1-7-2-9-2 0-4 1-5 3z', roket: 'M4 20l3-7L16 4c2-1 4-1 4-1s0 2-1 4l-9 9zM4 20l2-5M4 20l5-2M14 7l3 3', patates: 'M12 5c5 0 8 3 8 7s-3 8-8 8-8-3-8-7 3-8 8-8zM9 11v.01M14 10v.01M12 15v.01M16 14v.01', tufek: 'M3 15l4-3h14v-3H9L4 11zM12 12v4M7 12l-1 6', dinamit: 'M8 9h8v12H8zM12 9V6c0-2 3-2 3-4M8 13h8M8 17h8', yagmur: 'M7 3v7M7 10l-2-2M7 10l2-2M17 3v7M17 10l-2-2M17 10l2-2M12 10v10M12 20l-3-3M12 20l3-3', isin: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 16a4 4 0 100-8 4 4 0 000 8z' };
function Silah({ w, s, g }) {
  const [a, setA] = useState(false), I = ({ k }) => <svg viewBox="0 0 24 24"><path d={SI[k]} /></svg>, c = w[s];
  return <>{a && <div className="ms-wl">{w.map((x, i) => <button key={x.k} disabled={x.c === 0} className={i === s ? 'on' : ''} onClick={() => { FX.ui(); g().silah(i); setA(false); }}><I k={x.k} /><span>{x.t}</span><em>{x.c < 0 ? '' : x.c}</em></button>)}</div>}<button className={'ms-wb' + (a ? ' on' : '')} onClick={() => { FX.ui(); setA(!a); }} aria-label="Silah seç"><I k={c.k} /><small>{c.t}</small></button></>;
}
function Yuru({ g }) {
  const b = (d) => ({ onPointerDown: (e) => { e.currentTarget.setPointerCapture?.(e.pointerId); unlock(); g().yuru(d); }, onPointerUp: () => g()?.yuru(0), onPointerCancel: () => g()?.yuru(0) }); useEffect(() => { const k = (d) => (e) => { const q = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (q) g()?.yuru(d ? q : 0); if (d && e.key === ' ') g()?.zipla(); }, a = k(1), z = k(0); addEventListener('keydown', a); addEventListener('keyup', z); return () => { removeEventListener('keydown', a); removeEventListener('keyup', z); }; /* eslint-disable-next-line */ }, []);
  return <div className="ms-yu"><button {...b(-1)} aria-label="Sola yürü"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button><button {...b(1)} aria-label="Sağa yürü"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button><button onPointerDown={() => g().zipla()} aria-label="Zıpla"><svg viewBox="0 0 24 24"><path d="M5 14l7-7 7 7" /></svg></button></div>;
}
