// Son Ateş: sekiz kişi, bir ada, sönen bir ateş. Son kalan kazanır.
import { cl, Ik, odali, rs } from '../aksiyon/odali.jsx';
import { Oyun } from './oyun.js';
import { YC } from './kural.js';
import { sesAc, uyan } from './ses.js';
import './ates.css';
const AD = ['Yumruk', 'Sapan', 'Mızrak', 'Yay', 'Balta'], S = { 0: 'M7 11V7a1.500 1.500 0 013 0v3V5.500a1.500 1.500 0 013 0V10 6a1.500 1.500 0 013 0v5 -2a1.500 1.500 0 013 0v5c0 4-2.500 7-6.500 7S7 19 6 16l-1.500-3.500a1.500 1.500 0 012.500-1.500z', 1: 'M12 21v-8M12 13L6 4M12 13l6-9M6 4c3 3 9 3 12 0', 2: 'M4 20L17 7M20 4l-5 1.500 3.500 3.500z', 3: 'M6 3c10 2 13 5 15 15M6 3l15 15M3 21L15 9M15 9h-4M15 9v4', 4: 'M5 21L14 10M11 6l7 6c2.500-3 1.500-7-1-9-2 0-4.500 1-6 3z' };
const Silah = ({ k }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={S[k]} /></svg>;
function Harita({ h }) { const k = 46 / (YC + 2); return <svg className="as-hr" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="48" className="z" /><circle r={Math.min(47, h.r * k)} className="i" /><circle r="4" className="a" />{h.dus && <path d="M0-5L5 4H-5z" transform={`translate(${h.dus.x * k} ${h.dus.z * k})`} className="d" />}{h.mp.map((q, i) => <circle key={i} cx={q[0] * k} cy={q[1] * k} r={q[3] ? 6 : 4.5} fill={q[2]} stroke="#fff" strokeWidth={q[3] ? 2.5 : 1} />)}</svg>; }
function Hud({ h, bas, son, cik }) {
  const c = h.can > 0; return <>{h.vr && <div className="as-vr" />}{h.dis === 1 && !son && <div className="as-kr" />}
    <div className="bs-u"><button className="bs-g" onClick={cik} aria-label="Çık"><Ik n="geri" /></button><div className="as-u">{c && <div className={cl('as-cn', h.can <= 30 && 'az')}><i style={{ width: h.can + '%' }} /><b>{h.can}</b></div>}<div className="as-bl"><span>{h.sag} kişi kaldı</span>{h.ol > 0 && <span>{h.ol} eledin</span>}</div></div><Harita h={h} /></div>
    {h.dis === 1 && !son && <div className="as-uy">Karanlıktasın! Ateşe koş</div>}{h.cali && !h.dis && !son && <div className="as-uy s">Çalıdasın, seni göremezler</div>}
    {h.uc.map((q, i) => q.x && <b key={i} className="as-uc" style={{ left: q.x, top: q.y, color: q.c, opacity: Math.min(1, q.o * 2) }}>{q.b}</b>)}
    {h.t < 0 && <div className="bs-bb"><h2>Son Ateş</h2><p>Ortadaki silahlara koş ya da ormana kaç. Son kalan kazanır.</p></div>}
    {!son && c && <><button className={cl('as-d v', h.he && 'he')} style={{ '--p': `${h.vb * 360}deg` }} {...bas('vur')} aria-label={AD[h.sil]}><span><Silah k={h.sil} />{h.ok >= 0 && <em>{h.ok}</em>}</span></button><button className={cl('as-d k1', h.at >= 1 && 'on')} style={{ '--p': `${h.at * 360}deg` }} {...bas('at')}><span>Atıl</span></button>{h.tz > 0 && <button className="as-d k2 on" style={{ '--p': '360deg' }} {...bas('tz')}><span>Tuzak<em>{h.tz}</em></span></button>}{h.el && <button className={cl('as-el', h.el.kb && 'kb', h.el.bz && 'bz')} {...bas('el')}>{h.el.bz ? `${h.el.ad} dostun · Boz` : h.el.kb ? `${h.el.ad} ile dost ol` : `${h.el.ad} için el uzat`}</button>}</>}
    {!son && !c && h.izle && <div className="as-iz"><p><i style={{ background: h.izle.renk }} />{h.izle.ad} izleniyor<b>{h.izle.can}</b></p><div><button className={h.hd >= 1 ? 'y' : ''} disabled={h.hd < 1} {...bas('ilac')}>İlaç yolla</button><button className={h.hd >= 1 ? 'k' : ''} disabled={h.hd < 1} {...bas('yld')}>Yıldırım at</button><button {...bas('vur')}>Sonraki</button></div>{h.hd < 1 && <u><s style={{ width: h.hd * 100 + '%' }} /></u>}</div>}</>;
}
const App = odali({
  ID: 'ates', ad: 'Son Ateş', yuk: 'Ateş yakılıyor', basla: 'Koş!', s: 'Sekiz kişi, bir ada, sönen bir ateş. Son kalan kazanır.', renk: '#26305c', KISI: 8, Oyun, Hud, sesAc, uyan, klavye: 'WASD koş, boşluk vur, Shift atıl, E tuzak, F el uzat',
  tus: { ' ': 'vur', Shift: 'at', e: 'tz', f: 'el', q: 'ilac', r: 'yld' }, SEC: [], v0: {}, etiket: () => '8 kişi', kur: () => ({ th: 1 + rs(9000) }), sonraki: () => ({ th: 1 + rs(9000) }),
  how: ['Ortadaki ateşin çevresinde silahlar durur. Kapışmaya mı koşacaksın, ormana mı kaçacaksın?', 'Büyük düğme en yakındaki rakibe saldırır. Yay ve sapan uzaktan vurur ama cephanesi biter, balta çok yakar.', 'Ateş söndükçe ışık daralır. Mor çizginin dışında canın azalır.', 'Çalıya girip vurmazsan seni göremezler. Kırmızı böğürtlen ve ilaç can verir.', 'Tuzağını yola kur. Basan rakip yerinde kalır.', 'Yakınındaki birine el uzatabilirsin. Kabul ederse birbirinizi vuramazsınız, ama sona iki kişi kalınca dostluk biter.', 'Elenince birini izler, sevdiğine ilaç, sevmediğine yıldırım yollarsın.', 'Bilgisayarda WASD koş, boşluk vur, Shift atıl, E tuzak, F el uzat.'],
  hesap: (q, r) => { const sr = r.sr.indexOf(q.ben) + 1 || 8; return { sr, b: sr === 1 ? 'Son ateş senin!' : `${sr}. oldun`, a: r.ol[q.ben] ? `${r.ol[q.ben]} kişi eledin` : '', L: r.sr.map((i, k) => ({ i, s: k + 1, ad: q.K[i].ad, renk: q.K[i].renk, ben: i === q.ben, y: r.ol[i] ? `${r.ol[i]} eledi` : '' })) }; },
});
export default App;
