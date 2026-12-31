// Eşya Saklambacı: eşyaya dönüş, kıpırdama. Ebeler hangisinin sahte olduğunu arar.
import { cl, Ik, odali, rs } from '../aksiyon/odali.jsx';
import { Oyun } from './oyun.js';
import { sesAc, uyan } from './ses.js';
import './saklan.css';
const YL = [[-1, 'Karışık'], [0, 'Ev'], [1, 'Market']];
function Hud({ h, bas, son, cik }) {
  const oy = !son && h.ph !== 'mola' && h.ph !== 'bitti'; return <>{h.yak && <div className="sk-yk" />}
    <div className="bs-u"><button className="bs-g" onClick={cik} aria-label="Çık"><Ik n="geri" /></button><div className="sk-u"><span className={cl('sk-r', h.ebe && 'e')}>{h.ebe ? 'Ebesin' : 'Saklan'}</span><span className={cl('sk-s', h.kal <= 10 && h.ph === 'ara' && 'az')}>{h.kal}</span><span>{h.sk} saklı</span><span>Tur {h.tur}/4</span><span>{h.pu} puan</span></div></div>
    {h.uc.map((q, i) => q.x && <b key={i} className="sk-uc" style={{ left: q.x, top: q.y, color: q.c, opacity: Math.min(1, q.o * 2) }}>{q.b}</b>)}{h.isl.map((q, i) => <i key={'i' + i} className="sk-is" style={{ left: q.x, top: q.y, opacity: q.o }}><svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" /></svg></i>)}
    {oy && h.ebe && h.ph === 'sak' && h.t > 0 ? <div className="sk-kr"><h2>Gözlerin kapalı</h2><b>{h.kal}</b><p>Herkes saklanıyor. Eşyaların arasında sahte olanlar var, birazdan arayacaksın.</p></div> : null}
    {h.t < 0 && <div className="bs-bb"><h2>{h.ebe ? 'Ebesin' : 'Saklanıyorsun'}</h2><p>{h.ebe ? 'Eşya kılığındakileri bul. Yanlış eşyaya vurmak yorar.' : `Ebeler: ${h.ebeler.join(' ve ')}. Bir eşyaya dönüş, sonra kıpırdama.`}</p></div>}
    {oy && !h.ebe && h.ph === 'sak' && h.t > 0 && !h.ms && <div className="sk-ip">{h.esya ? 'Yerini seç ve kıpırdama' : 'Bir eşyanın yanına git, ona dönüş'}</div>}
    {oy && h.ebe && h.ph === 'ara' ? <button className={cl('sk-d v', h.he && 'he')} style={{ '--p': `${h.gc * 360}deg` }} {...bas('vur')}><span>Vur<em>Güç {Math.round(h.gc * 100)}</em></span></button> : null}
    {oy && !h.ebe && <><button className={cl('sk-d v', h.yk && h.ac >= 1 && 'don')} style={{ '--p': `${h.ac * 360}deg` }} {...bas('vur')}><span>{h.yk ? <>{h.yk}<em>ol</em></> : <em>Eşyaya yaklaş</em>}</span></button>{h.ph === 'ara' && <button className={cl('sk-d k1', h.is >= 1 && 'on')} style={{ '--p': `${h.is * 360}deg` }} {...bas('islik')}><span>Islık<em>+2</em></span></button>}{h.esya && <button className="sk-d k2" style={{ '--p': '360deg' }} {...bas('kac')}><span>Kaç</span></button>}</>}
    {h.ph === 'mola' && !son && h.sira && <div className="sk-so"><h2>{h.sk ? `${h.sk} kişi bulunamadı` : 'Herkes bulundu'}</h2><ol>{h.sira.map((q, i) => <li key={q.i} className={q.ben ? 'b' : ''}><i style={{ background: q.renk }}>{i + 1}</i><b>{q.ad}</b>{q.s && <u>saklı kaldı</u>}<span>{q.p}</span></li>)}</ol><p>{h.tur < 4 ? `Sıradaki tur ${h.kal} saniye sonra` : 'Sonuçlar geliyor'}</p></div>}</>;
}
const App = odali({
  ID: 'saklan', ad: 'Eşya Saklambacı', yuk: 'Eşyalar diziliyor', basla: 'Başla!', s: 'Vazo ol, koli ol, ama kıpırdama. Ebeler seni arıyor!', renk: '#3a2f6e', KISI: 8, Oyun, Hud, sesAc, uyan, klavye: 'WASD yürü, boşluk dönüş ya da vur, E ıslık, Shift kaç',
  tus: { ' ': 'vur', e: 'islik', Shift: 'kac' }, SEC: [{ k: 'yer', b: 'Nerede?', L: YL }], v0: { yer: -1 }, etiket: (o) => `8 kişi, ${YL.find((q) => q[0] === o.yer)?.[1] || 'Karışık'}`, kur: (o) => ({ th: 1 + rs(9000), yer: o.yer ?? -1 }), sonraki: (a) => ({ ...a, th: 1 + rs(9000) }),
  how: ['Her turda iki kişi ebe olur. Dört turda herkes bir kez ebe olur.', 'Saklanıyorsan bir eşyanın yanına git ve büyük düğmeye bas. O eşyaya dönüşürsün. Benzerlerinin yanına geçip kıpırdama.', 'Ebeysen kırmızı halkayla gösterilen eşyaya vurursun. Gerçek eşyaya vurmak gücünü azaltır, o yüzden rastgele vurma.', 'İlk vuruşta kılığın düşer ve kısa süre hızlı koşarsın. Kaçıp yeniden saklanabilirsin. İkinci vuruşta yakalanır ve sen de ebe olursun.', 'Arada bir herkesten ıslık sesi çıkar, ebeler yaklaşık yeri görür. Ebe yakındayken kendin ıslık çalarsan 2 puan alırsın.', 'Saklı kaldığın her 10 saniye 1 puan, tur sonuna dayanmak 5 puan, birini yakalamak 4 puan.', 'Bilgisayarda WASD yürü, boşluk dönüş ya da vur, E ıslık, Shift kaç.'],
  hesap: (q, r) => { const sr = r.sr.indexOf(q.ben) + 1 || 8; return { sr, b: sr === 1 ? 'Saklambaç ustası sensin!' : `${sr}. oldun`, a: `${r.pu[q.ben]} puan topladın`, L: r.sr.map((i, k) => ({ i, s: k + 1, ad: q.K[i].ad, renk: q.K[i].renk, ben: i === q.ben, y: `${r.pu[i]} puan` })) }; },
});
export default App;
