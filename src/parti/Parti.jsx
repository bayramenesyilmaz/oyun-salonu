// Ana sayfa. Sitede bütün oyunlar, telefon uygulamasında arkadaş oyunları. Veritabanına bağlanmaz.
import { useEffect, useMemo, useRef, useState } from 'react';
import { OYUN, BOLUM } from './liste.js';
import { enCok } from './sayac.js';
import AdSlot from './AdSlot.jsx';
import { AdSor, Av, RENK, useAd } from './ui.jsx';
import { ilkGelis } from './kimlik.js';
import { app, Gorev, ios, KisiKart, Kur, Profil, Sira as Siralama, Tanitim, useKasa, yuklu as inst } from './Uygulama.jsx';
import { Elmas } from './avatar.jsx';
import Online from './Online.jsx';
import Cagri from './Cagri.jsx';
import { gorevler, gunluk } from './kasa.js';
import Bayram from './bayram.jsx';
import { tema, ayarDinle } from './ayar.js';
import { c } from './dil.js';
import { checkUpdate, guncelle } from '../update.js';
import './ana.css';
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const AD = 'Hodri';
const resim = (id) => `/icons-${id}/kapak.webp`, HEP = OYUN, bul = (id) => HEP.find((o) => o.id === id), kucuk = (s) => s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]);
const VITRIN = [['ucus', 0, 'Kalk, kanyona dal, hedefi vur, in'], ['yergok', 0, 'Biri yerde, biri uçakta'], ['vurus', 0, 'Sıra yok, ilk giren kazanır'], ['kordamla', 0, 'İki kol tak, dev evde macera'], ['pinpon', 0, 'Savur, köşeye vur, on bire koş'], ['langirt', 0, 'Çubukları kaydır, golü at'], ['vampir', 0, 'Aranızda vampir var, kim?'], ['papaz', 0, 'Çiftleri at, papazdan kurtul'], ['mangala', 0, 'Taşları dağıt, hazineni doldur'], ['dama', 0, 'Zıpla, topla, dama ol'], ['domino', 0, 'Ucuna uydur, elini bitir'], ['saklan', 0, 'Eşyaya dönüş, kıpırdama'], ['ates', 0, 'Ateş sönüyor, son kalan sen ol'], ['bomba', 0, 'Değ, bombayı geçir, kaç'], ['tek', 0, 'Tek kartın kaldıysa ilk sen bağır'], ['kizma', 0, 'Altı at, önüne geleni evine yolla'], ['temas', 0, 'Koş, kay, sipere gir, bölgeyi al'], ['mutfak', 0, 'Doğra, pişir, yetiştir. Birlikte daha hızlı'], ['zirve', 0, 'Karda hayatta kal, dostunu kurtar'], ['oyuncak', 0, 'Koltuğun altından geç, kitaptan uç'], ['park', 0, 'Milim milim park et, sonra yan yan kay'], ['hat', 0, 'Işığı kapat, tuzağı kur, vur'], ['amiral', 0, 'Filonu sakla, düşmanı bul'], ['tavla', 0, 'Kapıyı al, pulu kır'], ['pisti', 0, 'Yakala, topla, pişti de'], ['viraj', 0, 'Nitroyu patlat, son virajda geç'], ['mesale', 0, 'Engelleri aş, meşaleyi yak'], ['halisaha', 0, 'Takımını kur, golü yaz'], ['vagon', 1, 'Tren durmuyor, hafızan yok'], ['tombala', 1, 'Yılbaşı masası kuruldu'], ['kayak', 1, 'Zıpla, takla at, gün batımına kay'], ['renk', 1, 'Turla, geri dön, alanı kap'], ['gezegen', 1, 'Filonu uçur, gökyüzünü kap'], ['yokus', 1, 'Gaza bas, tepeyi aş, havada takla at'], ['isik', 1, 'Aynayı çevir, kristali yak'], ['okey', 0, 'Istakanı diz, okeyi yakala'], ['golgedovus', 1, 'Karanlıkta iki gölge, tek kazanan'], ['kostebek', 1, 'Bombayı çek, bırak, bahçeyi uçur'], ['bulutyaris', 1, 'Bulutların üstünde nitro serbest'], ['satranc', 0, 'On iki rakip, tek şah']];
VITRIN.length = Math.min(14, VITRIN.length);
const SOZ = ['Sıra sende', 'Rövanş var mı?', 'Kule sallanıyor', 'Gol!', 'Nitro doldu', 'Mars ettim', 'Tam isabet', 'Kutu benim', 'Bu el sayılmaz', 'Casus sensin', 'Son bir el', 'Şah mat', 'Okey bende'];
const SUZ = [['', 'Hepsi'], ['a', 'Arkadaşınla'], ...BOLUM, ['t', 'Tek başına']];
const Isaret = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true">{[<path key="0" d="M6 6l12 12M18 6L6 18" />, <circle key="1" cx="12" cy="12" r="7" />, <path key="2" d="M12 5v14M5 12h14" />][n % 3]}</svg>;
const Kart = ({ o, sira }) => <a href={'/' + o.id} className="kr" style={{ '--c': o.c }}><span className="kr-g"><img src={resim(o.id)} alt="" loading="lazy" draggable="false" />{sira ? <i>{sira}</i> : null}</span><b>{o.t}</b><small>{o.a}</small></a>;
const Sira = ({ b, l, no, git }) => (l.length ? <section className="sr"><header><h2>{b}</h2>{git && <button onClick={git}>Hepsi</button>}</header><div className="sr-k">{l.map((o, i) => <Kart key={o.id} o={o} sira={no ? i + 1 : 0} />)}</div></section> : null);

// alt menü simgeleri: seçilince içleri dolar
const Sek = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true">{[<><path d="M7.5 6.5h9a5 5 0 014.9 4l.8 4.300a2.700 2.700 0 01-4.900 1.900l-1.100-1.700H7.800l-1.100 1.700a2.700 2.700 0 01-4.900-1.900l.8-4.300a5 5 0 014.900-4z" className="d" /><path d="M8 9v3.400M6.300 10.700h3.400M15.800 9.600v.01M17.600 11.800v.01" className="k" /></>, <><circle cx="9" cy="8.300" r="3.600" className="d" /><path d="M2.800 19.500a6.200 6.200 0 0112.400 0z" className="d" /><path d="M16 5.200a3.500 3.500 0 010 6.200M18.300 14.600a5.600 5.600 0 013 4.900" /></>, <><path d="M5.500 3.500h13a1.500 1.500 0 011.500 1.500v14a1.500 1.500 0 01-1.500 1.500h-13A1.500 1.500 0 014 19V5a1.500 1.500 0 011.500-1.500z" className="d" /><path d="M7.600 9l1.600 1.600 2.700-3M14.800 9h1.900M7.600 15.400l1.600 1.600 2.700-3M14.800 15.400h1.900" className="k" /></>, <><path d="M7 4h10v5.500a5 5 0 01-10 0z" className="d" /><path d="M7 5.800H3.800a3.600 3.600 0 003.700 4.700M17 5.800h3.200a3.600 3.600 0 01-3.700 4.700M12 14.500v3M8 20.300c0-1.800 1.800-2.800 4-2.800s4 1 4 2.800z" /></>, <><circle cx="12" cy="8" r="4.200" className="d" /><path d="M4.200 20.500a7.800 7.800 0 0115.600 0z" className="d" /></>][n]}</svg>;

// büyük kayan vitrin: ortadaki kart oyunun içinden bir kesit oynatır
function Vitrin() {
  const r = useRef(null), [a, setA] = useState(0), el = useRef(0), hedef = useRef(null);
  const git = (i) => { const k = r.current, c = k?.children[i]; if (!c) return; hedef.current = i; k.scrollTo({ left: c.offsetLeft - (k.clientWidth - c.clientWidth) / 2, behavior: sakin ? 'auto' : 'smooth' }); };
  const kay = () => { const k = r.current, m = k.scrollLeft + k.clientWidth / 2; let e = 0, d = 1e9; [...k.children].forEach((c, i) => { const u = Math.abs(c.offsetLeft + c.clientWidth / 2 - m); if (u < d) { d = u; e = i; } }); setA(e); };
  useEffect(() => { if (sakin) return undefined; const t = setInterval(() => { if (document.hidden || performance.now() - el.current < 7000) return; git((a + 1) % VITRIN.length); }, 5200); return () => clearInterval(t); }, [a]);
  useEffect(() => { [...r.current.querySelectorAll('video')].forEach((v) => { if (+v.dataset.i === a && !sakin) { v.play().catch(() => {}); } else v.pause(); }); }, [a]);
  useEffect(() => { if (innerWidth > 900) { const k = r.current, c = k.children[1]; k.scrollLeft = c.offsetLeft - (k.clientWidth - c.clientWidth) / 2; } }, []);
  const dok = () => { el.current = performance.now(); };
  return <div className="vt"><div className="vt-k" ref={r} onScroll={kay} onPointerDown={dok} onWheel={dok} onTouchMove={dok}>{VITRIN.map(([id, v, s], i) => { const o = bul(id); return <a key={id} href={'/' + id} className={'vt-s' + (i === a ? ' on' : '')} style={{ '--k': o.k || o.c }} onClick={(e) => { if (i !== a) { e.preventDefault(); dok(); git(i); } }} aria-label={`${o.t}, oyna`}>
    <img src={resim(id)} alt="" draggable="false" />{v ? <video data-i={i} src={Math.abs(i - a) < 2 || (a === VITRIN.length - 1 && !i) ? `/vitrin/${id}.mp4` : undefined} muted loop playsInline preload="auto" onPlaying={(e) => e.currentTarget.classList.add('oy')} /> : null}<span><b>{o.t}</b><small>{s}</small><em>Oyna</em></span></a>; })}</div>
    <div className="vt-n">{VITRIN.map(([id], i) => <button key={id} className={i === a ? 'on' : ''} onClick={() => { dok(); git(i); }} aria-label={bul(id).t} />)}</div></div>;
}
// Arkadaşla: oyunu seç, bağlantı hazır gelir
const DOST = ['ucus', 'vampir', 'pinpon', 'langirt', 'tek', 'tavla', 'papaz', 'domino', 'dama', 'mangala', 'bomba', 'saklan', 'ates', 'kizma', 'okey', 'temas', 'pisti', 'kafa', 'yuzbir', 'hokey', 'bilardo', 'batak', 'amiral', 'satranc', 'halisaha', 'viraj', 'mutfak', 'kose', 'ciz', 'zirve', 'kostebek', 'bil', 'xox', 'sumo', 'dart', 'yasak', 'hafiza', 'oyuncak'];
function Dostla({ git }) { return <section className="ds"><header><h2>Arkadaşınla oyna</h2><button onClick={git}>Hepsi</button></header><ol><li><b>1</b>Oyunu seç</li><li><b>2</b>Bağlantıyı yolla</li><li><b>3</b>Dokununca başlar</li></ol><div className="sr-k">{DOST.map(bul).filter(Boolean).map((o) => <a key={o.id} href={`/${o.id}?cagir=link`} className="ds-k" style={{ '--k': o.k || o.c }} aria-label={`${o.t}, arkadaşını çağır`}><img src={resim(o.id)} alt="" loading="lazy" draggable="false" /><span><b>{o.t}</b><em>Arkadaşını çağır</em></span></a>)}</div></section>; }
// Zar: sıradaki oyunu şansa bırakanlar için
function Zar({ l }) {
  const [o, setO] = useState(null), [n, setN] = useState(5), t = useRef(0); useEffect(() => () => clearTimeout(t.current), []);
  const at = () => { if (o) return; let k = 0; const f = () => { setN(1 + Math.floor(Math.random() * 6)); setO(l[Math.floor(Math.random() * l.length)]); if (++k < 13) t.current = setTimeout(f, 60 + k * 14); else t.current = setTimeout(() => setO((q) => { location.href = '/' + q.id; return q; }), 850); }; f(); };
  const Y = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n];
  return <button className={'zr' + (o ? ' at' : '')} onClick={at}><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="16" fill="#fff" />{Y.map(([x, y]) => <circle key={x + '' + y} cx={18 + x * 14} cy={18 + y * 14} r="5.4" fill={n === 1 ? '#ff5a2b' : '#13203a'} />)}</svg><span><b>{o ? o.t : 'Zar at, ne çıkarsa'}</b><small>{o ? 'Hazır ol…' : 'Kararsızsan oyunu zar seçsin'}</small></span></button>;
}
export default function Parti() {
  const [ad, , k, setK] = useAd(), [duz, setDuz] = useState(false), [pr, setPr] = useState(null), [s, setS] = useState(''), [ara, setAra] = useState(null), [yeni, setYeni] = useState(null), [sek, setSek] = useState(() => location.hash.slice(1) || ''), [kisi, setKisi] = useState(null), [kr, setKr] = useState(0), [tan, setTan] = useState(ilkGelis), v0 = useKasa(), [mes, setMes] = useState(0), [bil, setBil] = useState(''), sz = useRef(null), sk = useMemo(() => enCok().map(bul).filter(Boolean).slice(0, 8), []);
  useEffect(() => {
    document.title = AD; document.documentElement.classList.add('anasayfa'); const rn = () => { const t = document.querySelector('meta[name=theme-color]'); if (t) t.content = tema() ? '#0d1322' : '#e8ecf3'; }; rn(); const br = ayarDinle(rn), hs = () => { setSek(location.hash.slice(1)); document.querySelector('.an')?.scrollTo(0, 0); }; addEventListener('hashchange', hs); if (app) return () => { br(); removeEventListener('hashchange', hs); }; const f = (e) => { e.preventDefault(); window.__kur = e; setPr(e); }; addEventListener('beforeinstallprompt', f); const bak = () => !document.hidden && checkUpdate().then((v) => v && setYeni(v)); bak(); document.addEventListener('visibilitychange', bak); return () => { br(); removeEventListener('hashchange', hs); removeEventListener('beforeinstallprompt', f); document.removeEventListener('visibilitychange', bak); };
  }, []);
  const yenile = async () => { setMes(1); if (!(await guncelle())) { setMes(0); setBil('İnternete ulaşılamadı, sonra tekrar dene'); } };
  useEffect(() => { try { const v = sessionStorage.getItem('guncellendi'); if (v) { sessionStorage.removeItem('guncellendi'); setBil(v === 'yeni' ? 'Güncellendi, en yeni sürümdesin' : 'Zaten en yeni sürümdesin'); } } catch { /* yok say */ } }, []);
  useEffect(() => { if (!bil) return undefined; const t = setTimeout(() => setBil(''), 3600); return () => clearTimeout(t); }, [bil]);
  useEffect(() => { if (app && ad) window.__ads?.banner?.(true); }, [ad]);
  const sec = (v) => { setAra(null); setS(v); requestAnimationFrame(() => { const e = sz.current?.parentElement, y = (sz.current?.previousElementSibling?.offsetTop || 0) + (sz.current?.previousElementSibling?.offsetHeight || 0) - (e?.querySelector('.an-b')?.offsetHeight || 0); if (e && e.scrollTop > y) e.scrollTo({ top: y }); }); }, B = (b) => HEP.filter((o) => o.b === b), L = s === 'a' ? HEP.filter((o) => !o.tk) : s === 't' ? HEP.filter((o) => o.tk) : B(s), bas = ['halisaha', 'pisti', 'okey', 'amiral', 'batak', 'gezegen', 'isik', 'lokum', 'satranc', 'yokus', 'yuzbir', 'sekme', 'kostebek', 'bilardo', 'casus', 'sumo', 'tavla'].map(bul).filter(Boolean), q = kucuk((ara || '').trim()), bulunan = ara === null ? null : q ? HEP.filter((o) => kucuk(o.t + ' ' + o.a).includes(q)) : HEP;
  const git = (a) => { if (a === sek) return; if (a) location.hash = a; else { history.pushState(null, '', location.pathname); setSek(''); document.querySelector('.an')?.scrollTo(0, 0); } }, haber = gunluk().acik || gorevler().some((g) => !g.al && g.v >= g.n);
  const SK = ['', 'online', 'gorev', 'sira', 'profil'];
  return <div className={'pt an' + (app ? ' ap' : '')}>
    <div className="an-b"><header className="an-u"><h1><svg viewBox="0 0 1024 1024" aria-hidden="true"><path d="M208 396h236M326 278v236" strokeWidth="97" /><circle cx="702" cy="396" r="112" /><path d="M232 628Q512 916 806 596" strokeWidth="104" /></svg>{AD}</h1><div>{!app && <button className={'an-g' + (yeni ? ' yn' : '') + (mes ? ' dn' : '')} onClick={yenile} disabled={mes === 1}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 11-2.6-5.9M20 3.5V8h-4.5" /></svg><span>{mes === 1 ? 'Yükleniyor' : 'Güncelle'}</span></button>}<button className="an-el" key={v0.e} onClick={() => git('gorev')} aria-label={c('Elmasın')}><Elmas n={v0.e} /></button>{ad && <button className="an-ad" onClick={() => git('profil')} aria-label={c('Profilin')}><Av n={ad} a={k.av} f={k.cr} c={RENK[k.renk]} /><span>{ad}</span></button>}</div></header>
    <nav className="an-t" style={{ '--i': Math.max(0, SK.indexOf(sek)) }} aria-label={c('Bölümler')}><s aria-hidden="true" />{['Oyunlar', 'Online', 'Görevler', 'Sıralama', 'Profil'].map((t, i) => <button key={t} className={sek === SK[i] ? 'on' : ''} aria-current={sek === SK[i] ? 'page' : undefined} onClick={() => git(SK[i])}><span><Sek n={i} />{i === 2 && haber ? <u /> : null}</span>{c(t)}</button>)}</nav></div>
    {sek === 'online' ? <Online kisiAc={setKisi} /> : sek === 'gorev' ? <Gorev bil={setBil} /> : sek === 'sira' ? <Siralama bil={setBil} kisiAc={setKisi} /> : sek === 'profil' ? <Profil bil={setBil} git={git} k={k} setK={setK} adDegis={() => setDuz(true)} /> : <><Bayram bil={setBil} /><Vitrin /><Dostla git={() => sec('a')} />
    <div className="by" aria-hidden="true"><div>{[0, 1].map((x) => <p key={x}>{SOZ.map((t, i) => <span key={t}>{t}<Isaret n={i} /></span>)}</p>)}</div></div>
    <nav className="sz" ref={sz} aria-label="Oyunları süz">{ara === null ? <><div>{SUZ.map(([v, t]) => <button key={v} className={s === v ? 'on' : ''} onClick={() => sec(v)}>{t}</button>)}</div><button className="sz-a" onClick={() => setAra('')} aria-label="Oyun ara"><svg viewBox="0 0 24 24"><path d="M11 18a7 7 0 100-14 7 7 0 000 14zM16.2 16.2L21 21" /></svg></button></> : <label><input autoFocus value={ara} placeholder="Hangi oyun?" aria-label="Oyun ara" onChange={(e) => setAra(e.target.value)} /><button onClick={() => setAra(null)}>Kapat</button></label>}</nav>
    <main>{bulunan ? (bulunan.length ? <div className="iz">{bulunan.map((o) => <Kart key={o.id} o={o} />)}</div> : <p className="yk0">Böyle bir oyunumuz yok. Zar atmaya ne dersin?</p>) : s ? <div className="iz">{L.map((o) => <Kart key={o.id} o={o} />)}</div> : <>
      <Sira b={sk.length > 2 ? 'En çok oynadıkların' : 'Buradan başla'} l={sk.length > 2 ? sk : bas} no={sk.length > 2} />
      {BOLUM.map(([b, t]) => <Sira key={b} b={t} l={B(b)} git={() => sec(b)} />)}
      <Zar l={HEP} />{!app && <AdSlot slot="portal-feed" />}</>}
      {(bulunan || s) && <Zar key={s} l={s ? L : HEP} />}
      {!inst && (pr || ios || /android/i.test(navigator.userAgent)) && <button className="an-e" onClick={() => setKr(1)}>{c('Telefonuna kur')}</button>}</main></>}
    {bil ? <p className="an-y" role="status">{bil}</p> : yeni && !mes && <button className="an-y" onClick={yenile}>Yeni sürüm geldi, güncelle</button>}
    <Cagri />{tan ? <Tanitim onKapat={() => { setTan(0); setBil(`Adın ${ad}, Profil’den değişir`); }} /> : null}{kr ? <Kur onKapat={() => setKr(0)} /> : null}{kisi && <KisiKart p={kisi} bil={setBil} onKapat={() => setKisi(null)} />}{duz && <AdSor onTamam={(y) => { setK(y); setDuz(false); }} />}
  </div>;
}
