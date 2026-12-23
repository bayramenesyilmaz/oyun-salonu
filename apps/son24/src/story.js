import { mission, reached } from './missions.js';
// SON 24 SAAT: hikâye. Ekrandan bağımsızdır; test robotu da bu dosyayı oynar.
// S.K: döngüden döngüye kalan bilgi. S.L: yalnızca bugüne ait. S.t: dakika (0-1440).
export const hm = (h, m = 0) => h * 60 + m;
export const fmt = (t) => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}.${String(Math.floor(t) % 60).padStart(2, '0')}`;
export const PLACES = {
  dukkan: { name: 'Saatçi Dükkânı', sub: 'Vefa Yokuşu', w: 900, start: 420 },
  meydan: { name: 'Kule Meydanı', sub: 'Eski şehir', w: 1500, start: 300 },
  depo: { name: 'Tramvay Deposu', sub: 'Demir Kapı', w: 1300, start: 160 },
  iskele: { name: 'İskele', sub: 'Sahil yolu', w: 1500, start: 260 },
  hastane: { name: 'Hastane', sub: 'Çınarlı Bahçe', w: 1200, start: 220 },
};
export const WHO = { aras: 'Aras', defne: 'Defne', cemal: 'Gri Paltolu Adam', cemal2: 'Cemal', ela: 'Ela', tayfun: 'Tayfun', riza: 'Simitçi Rıza', sukru: 'Bekçi Şükrü', selim: 'Selim', vural: 'Vural Kont', neriman: 'Neriman Hanım', sevgi: 'Hemşire Sevgi' };
export const QUESTIONS = [
  ['fren', 'Tramvay neden durmadı?'], ['gri', 'Gri paltolu adam kim?'], ['defne', 'Defne neden aradı?'], ['dongu', 'Bu gün neden bitmiyor?'],
];
// bilgi: [soru, başlık, açıklama]
export const CLUES = {
  kaza22: ['fren', 'Son tramvay', '24 numara 22.40’ta yokuştan indi ve meydanda duramadı. İçinde Defne vardı.'],
  raylar: ['fren', 'Vatman frene bastı', 'Vatman son ana kadar frene asıldı. Tramvay yavaşlamadı bile.'],
  fren: ['fren', 'Boş fren', '24 numaranın fren hidroliği boş. Altından sahil yoluna kadar yağ damlatıyor. Yine de "sağlam" raporu var. İmza: Selim Arda.'],
  kodBilgi: ['fren', 'Duran saat', 'Kule saatinde akrep dördü geçmiş, yelkovan otuz sekizde kalmış.'],
  selim: ['fren', 'Selim konuştu', 'Gerçek rapor depoda, 24 numaralı dolapta. Şifre: kule saatinin durduğu an.'],
  rapor: ['fren', 'Gerçek rapor', '"24 numara sefere çıkamaz." Altında Vural Kont’un notu: "Törenden sonra bakarız."'],
  salter: ['fren', 'Kuledeki şalter', 'Hattın elektriği saat kulesinden kesilirse ray mıknatısları kapanır, tramvay frensiz de durur. Son an: 22.38.'],
  gri: ['gri', 'Adımı biliyor', 'Gri paltolu adam bana adımla seslendi. O da aynı günü yaşıyor.'],
  foto: ['gri', 'Düşen fotoğraf', 'Hastane bahçesinde gülümseyen küçük bir kız. Arkasında: "Ela, 8 yaş. Kalbim."'],
  ela: ['gri', 'Ela', 'Kalbi hasta. Babası bu gece bir kalp geleceğini şimdiden biliyor.'],
  cemal: ['gri', 'Cemal’in kızı', 'Ela kalp bekliyor. Kaza olursa Defne’nin kalbi Ela’yı yaşatıyor. Defne yaşarsa Ela gece yarısına çıkmıyor.'],
  nakil: ['gri', 'Yoldaki kalp', 'Ela için başka bir kalp zaten yola çıkmıştı. 17.45’te hastanede olacaktı. Hiç varmadı.'],
  kurye: ['gri', '17.20, sahil yolu', 'Kurye Tayfun, 24 numaranın sızdırdığı yağda kaydı. Taşıdığı kutu kırıldı.'],
  mesajYarim: ['defne', 'Yarım mesaj', '"Abi, benim..." Devamını dinlemeye elim varmadı.'],
  defne: ['defne', 'Keman sesi', 'Defne 16.00’da meydanda çalıyor. "Mesajımı dinlemedin, değil mi?" dedi.'],
  mesaj: ['defne', 'Defne’nin mesajı', '"Bu akşam sekizde dükkâna geleceğim. Kapı kapalıysa anlarım. Son tramvayla giderim."'],
  kapi: ['defne', 'Açılan kapı', 'Saat sekizde dükkândaydım. İki yıl, bir bardak çay kadar sürdü.'],
  donus: ['dongu', 'Gece yarısı', 'Cep saati gece yarısı duruyor. Sonra gün baştan başlıyor.'],
  saatler: ['dongu', 'Çift saat', 'Neriman Hanım’ın kocası iki saat yapmış. Biri bende, biri Cemal’de. İkisi aynı gece yarısında birlikte durdurulursa zaman yoluna devam eder.'],
};
// zaman çizgisi: hangi bilgi açılınca hangi randevu görünür
export const TIMES = [
  { k: 'donus', t: hm(0, 30), end: hm(5), loc: 'depo', txt: 'Depoda yalnız bekçi var' },
  { k: 'griGoruldu', t: hm(7), end: hm(9), loc: 'iskele', txt: 'Gri paltolu adam', off: (S) => S.K.foto },
  { k: 'fren', t: hm(9), end: hm(12), loc: 'iskele', txt: 'Selim vapuru bekliyor', off: (S) => S.K.salter && S.L.selim },
  { k: 'nerimanBilgi', t: hm(10), end: hm(11), loc: 'dukkan', txt: 'Neriman Hanım saatini almaya gelir' },
  { k: 'vuralBilgi', t: hm(13), end: hm(14), loc: 'meydan', txt: 'Vural Kont’un töreni' },
  { k: 'foto', t: hm(15), end: hm(17), loc: 'hastane', txt: 'Ela bahçede' },
  { k: 'defneBilgi', t: hm(16), end: hm(19), loc: 'meydan', txt: 'Defne keman çalıyor' },
  { k: 'kurye', t: hm(16, 50), end: hm(17, 15), loc: 'iskele', txt: 'Kurye birazdan kayacak' },
  { k: 'cemal', t: hm(18, 30), end: hm(21), loc: 'hastane', txt: 'Cemal kızının başında' },
  { k: 'mesaj', t: hm(19, 50), end: hm(20, 10), loc: 'dukkan', txt: 'Defne kapıya gelecek' },
  { k: 'kaza22', t: hm(22), end: hm(22, 30), loc: 'meydan', txt: 'Son tramvaydan önce' },
];

const T = (S, a, b) => S.t >= a && S.t < b;
const first = (S, k) => { if (S.L['_' + k]) return false; S.L['_' + k] = 1; return true; };
// n. gün için cümle: aynı insana her gün aynı şeyi sormak
const met = (S, k) => (S.K['n_' + k] = (S.K['n_' + k] || 0) + 1);
const nth = (S, k, arr) => arr[Math.min(arr.length, S.K['n_' + k] || 1) - 1];

export async function prologue(io) {
  const { S } = io;
  await io.scene('dukkan', 0); await io.tell('Gece yarısı.\nVefa Yokuşu’nda ışığı yanan tek dükkân.');
  await io.say('aras', 'Son bir dişli kaldı. Hadi bakalım ihtiyar, uyan.');
  await io.mini('saat', { rings: 2 });
  await io.say('aras', 'Kırk yıldır susan saat... çalışıyor.');
  await io.buzz(); await io.tell('DEFNE\n1 sesli mesaj');
  const c = await io.choose(['Mesajı dinle', 'Yarın dinlerim']);
  await io.say('aras', c === 0 ? 'Parmağım düğmenin üstünde kaldı. İki yıldan sonra ne denir ki? Yarın, dedim.' : 'Yarın, dedim. İnsan hep yarın var sanıyor.');
  await io.scene('meydan', hm(22, 34)); await io.tell('Ertesi akşam, 22.34.\nLodos şehri yerinden sökecek gibi.');
  await io.say('aras', 'Son tramvay. Yetişirsem eve ıslanmadan...'); await io.cut('tramvay');
  await io.say('aras', 'Defne? O pencerede... Defne!'); await io.cut('kaza');
  await io.scene('hastane', hm(23, 48)); await io.say('sevgi', 'Aras Bey... Kardeşiniz için elimizden geleni yaptık.');
  await io.tell('Karşımda gri paltolu bir adam oturuyordu.\nAğlıyordu. Ama üzüntüden değil gibiydi.');
  await io.say('aras', 'Mesajını bile dinlemedim.'); S.t = 1439; await io.cut('gece');
  S.K.kaza22 = S.K.donus = 1; await newDay(io, true);
}

export async function newDay(io, intro) {
  const { S } = io; S.n++; S.L = {}; S.hist = []; await io.scene('dukkan', 0, true); io.save();
  if (intro) {
    await io.title(); await io.say('aras', 'Tezgâhtayım. Saat... gece yarısı. Az önce hastanedeydim.'); await io.buzz(); await io.tell('DEFNE\n1 sesli mesaj');
    await io.say('aras', 'Aynı mesaj. Aynı gece. Demek Defne... hâlâ yaşıyor.');
    await io.say('aras', 'Yirmi dört saatim var.'); io.learn('kaza22'); io.learn('donus');
    await io.tip('Sıradaki görevin yukarıda yazar. Git düğmesi seni doğru saatte oraya götürür.');
  } else {
    const d = ['Yine tezgâh. Yine gece yarısı.', 'Günaydın Aras. Ya da iyi geceler. Artık fark etmiyor.', 'Çayım bile her seferinde aynı yerden soğuyor.', 'Bu sefer olacak. Geçen sefer de öyle demiştim.', 'Mandalinam yine bütün. En azından biri kazançlı çıkıyor.'];
    await io.say('aras', d[(S.n - 3) % d.length]);
  }
}

/* ---- saatte bir kendiliğinden olanlar ---- */
export const EVENTS = [
  { id: 'sekiz', t: hm(20), loc: 'dukkan', if: (S) => !S.L.defne, run: (io) => (reached(io.S, 'kapi') ? aksamSekiz(io) : erkenKapi(io)) },
  { id: 'neriman', t: hm(10), loc: 'dukkan', if: nerGelir, run: neriman },
  { id: 'kurye', t: hm(17, 20), loc: 'iskele', run: (io) => (reached(io.S, 'kurye') ? kuryeOlay(io) : io.tell('Sahil yolunun ucundan bir motor sesi geldi.\nSonra bir gürültü. Kalabalık toplandı, bir şey göremedim.')) },
  { id: 'tren', t: hm(22, 40), run: tren },
  { id: 'gelis', t: hm(23, 20), if: (S) => S.L.defne && !S.L.kalp && !S.L.durdu, run: cemalGelir },
  { id: 'gece', t: 1439, run: geceYarisi },
];

// Neriman Hanım: ilk sırrı anlattıktan sonra yalnız son günde yeniden gelir
function nerGelir(S) { return !S.L._ner && (!S.K.saatler || reached(S, 'rapor2')); }
async function erkenKapi(io) { io.S.L.defneGeldi = 1; await io.tell('20.00\nKapı üç kez çalındı.\nTezgâhtan kalkıp açana kadar sokak boşalmıştı.'); await io.say('aras', 'Kimdi acaba?'); }
async function tren(io) {
  const { S } = io; if (S.L.durdu) return;
  if (S.loc !== 'meydan') { await io.cut('uzak'); await io.tell('22.40\nŞehrin öbür ucundan bir gürültü geldi.\nSonra bütün ışıklar söndü.'); if (!S.L.defne) await io.say('aras', 'Hayır... Yine olmadı.'); else await io.say('defne', 'Abi... Ben o tramvaya binecektim.'); return; }
  await io.cut('tramvay'); await io.cut('kaza'); await io.say('aras', S.L.defne ? 'Defne içinde değildi. Ama on bir kişi içindeydi.' : 'Buradaydım. Yine de yetmedi.');
  if (!S.K.gri) { await io.say('cemal', 'Kendini hırpalama Aras. Başka türlü olmuyor. Denedim.'); await io.say('aras', 'Adımı nereden biliyor? Denedim mi dedi?'); io.learn('gri'); S.K.griGoruldu = 1; }
}

async function geceYarisi(io) {
  const { S } = io;
  if (S.L.durdu && S.L.kalp && S.L.cemal) return finalTrue(io);
  if (S.L.kalp && S.L.cemal && S.L.defne) {
    await io.scene('hastane', 1435); await io.say('cemal2', 'Ela uyuyor. Kalbi... kendi kendine atıyor.'); await io.say('defne', 'Ama tramvaydakiler, abi...');
    await io.say('cemal2', 'Saatleri şimdi durdurursak yarın gelir. On bir kişi olmadan.');
    if (await io.choose(['Bir gün daha. Hepsi için.', 'Saatleri durdur.']) === 1) return io.ending('eksik');
  }
  await io.cut('gece'); await newDay(io);
}

async function cemalGelir(io) {
  const { S } = io; if (S.loc !== 'dukkan') await io.scene('dukkan', S.t);
  await io.tell('23.20\nKapının zili çaldı.'); await io.say('cemal', 'Kardeşin yaşıyor. Tebrik ederim.');
  if (S.K.cemal) { await io.say('cemal2', 'Ela öldü. Kaçıncı kez öldüğünü saymıyorum artık.'); await io.say('aras', 'İkisini birden kurtaracağım Cemal. Söz.'); await io.say('cemal2', 'Söz... Onu da çok duydum.'); return; }
  await io.say('aras', 'Kimsin sen?'); await io.say('cemal2', 'Adım Cemal. Yirmi dakika önce kızımı kaybettim. Sekiz yaşındaydı.');
  await io.say('cemal2', 'Kaza olduğu gecelerde bir kalp bulunuyor. Uyumlu bir kalp. Kardeşininki.'); await io.say('defne', 'Ne diyor bu adam?');
  await io.say('cemal2', 'Bende de aynı saatten var, Aras. Ben de her gece yarısı başa dönüyorum. Ve her seferinde kızımı seçiyorum.');
  const c = await io.choose(['Ben de kardeşimi seçerim.', 'Başka bir yolu olmalı.', 'Kızının adı ne?']);
  await io.say('cemal2', ['Biliyorum. Bu yüzden düşman değiliz. Aynı kapının iki yanında duruyoruz, o kadar.', 'Kırk bir gün aradım. Yok.', 'Ela.  ...Bunu soran ilk kişisin.'][c]);
  io.learn('gri'); io.learn('cemal'); io.name('cemal');
}

/* ---- DÜKKÂN ---- */
async function aksamSekiz(io) {
  const { S } = io; if (S.L.defne) return; S.L.defneGeldi = 1; await io.tell('20.00\nKapı üç kez çalındı.\nÇocukken de hep üç kez çalardı.');
  if (await io.choose(['Kapıyı aç', 'Açma']) === 1) { await io.tell('Ayak sesleri yokuştan aşağı uzaklaştı.'); S.L.kapali = 1; await io.say('aras', 'Neden açmadım ki?'); return; }
  await io.enter('defne'); await io.say('defne', 'Açtın.');
  if (S.K.kapi) { await io.say('aras', 'Çay koydum. Üç şekerli, karıştırmadan.'); await io.say('defne', 'Nereden bildin karıştırmadığımı?'); await io.say('aras', 'Dün söyledin. Yani... boş ver. İyi ki geldin.'); S.L.defne = 1; await io.adv(40); await io.say('defne', 'Son tramvaya bu akşam binmesem olur mu? Biraz daha oturalım.'); return; }
  await io.say('aras', S.K.mesaj ? 'Mesajını dinledim. Geç kaldım. İki yıl geç.' : 'Defne... Gir. Üşüme.');
  await io.say('defne', 'Annemin cenazesinde "keşke sen olsaydın" demiştin.'); await io.say('aras', 'Keşke yanında sen olsaydın, demek istedim. Hastanede. Seni sayıklıyordu. Cümleyi bitiremedim.');
  await io.tell('Uzun bir sessizlik.\nSonra dükkândaki bütün saatler sekizi çeyrek geçeyi çaldı.\nHiçbiri aynı anda değil.'); await io.say('defne', 'Şu saatleri hâlâ ayarlayamıyorsun.');
  await io.say('defne', 'Annemin melodisini hatırlıyor musun? Sonunu bir türlü çıkaramıyorum.'); await io.mini('melodi', {});
  await io.say('defne', '...Evet. Oydu.'); S.L.defne = 1; io.learn('kapi'); await io.adv(60); await io.say('defne', 'Son tramvayı boş ver. Bu gece burada kalayım mı abi?'); await io.say('aras', 'Kal.');
}

async function neriman(io) {
  const { S } = io; S.L._ner = 1; S.K.nerimanBilgi = 1;
  await io.tell('10.00\nKapının zili inceden çaldı.'); await io.enter('neriman');
  if (S.K.saatler) {
    await io.say('neriman', 'Saatim hazır mı evladım?'); await io.say('aras', 'Hazır. Eşiniz Halit Bey onu size bir gece vapurda vermiş. Diğerini denize düşürdüm deyip satmış.');
    await io.say('neriman', 'Düşürdüm demişti... Yalancı. Kira parası içindi, bilirdim. Sen kimsin evladım?'); await io.say('aras', 'Zamanı kalmamış biri. Kulenin anahtarına ihtiyacım var.');
    await io.say('neriman', 'Halit kulenin bekçisiydi. Al. O da olsa verirdi.'); S.L.anahtar = 1; await io.item('Kule anahtarı'); await io.adv(15); return;
  }
  await io.say('neriman', 'Rahmetlinin saatini almaya geldim. Çalıştırabildin mi?');
  if (!S.K.cemal) {
    const c = await io.choose(['Bu saatte bir tuhaflık var.', 'Hazır, buyurun.']);
    if (c === 0) { await io.say('neriman', 'Olmaz mı? Halit yaptı. O adamın yaptığı ne düz çalıştı ki.'); await io.say('neriman', 'Sende kalsın biraz daha. Eşi bulununca getirirsin.'); await io.say('aras', 'Eşi mi? Bir tane daha mı var?'); await io.say('neriman', 'Vardı. Kim bilir kimin cebinde.'); }
    else { await io.say('neriman', 'Yok yok. Sende dursun. Bana bakma öyle, yaşlıyım ben, canım ne isterse.'); await io.tell('Saati tezgâha geri bıraktı.\nSanki ona dokunmaktan korkuyordu.'); }
    await io.adv(20); return;
  }
  await io.say('aras', 'Diğer saati gördüm. Gri paltolu bir adamda. Neriman Hanım, biz ikimiz... bu günden çıkamıyoruz.');
  await io.say('neriman', 'Ah Halit... Demek doğruymuş.'); await io.say('neriman', 'Derdi ki: "Neriman, bunlar çift. Biri giderse öteki onu bekler. İki kişi aynı anda vazgeçmedikçe gün bitmez."');
  await io.say('aras', 'Vazgeçmek mi?'); await io.say('neriman', 'Zamanı tutmaktan evladım. Gece yarısı, ikisini birlikte durduracaksınız. Ama önce yarına razı olmanız lazım.');
  io.learn('saatler'); await io.say('neriman', 'Halit saat kulesinin bekçisiydi. Anahtarı hâlâ çantamda taşırım. Al, belki lazım olur.'); S.L.anahtar = 1; await io.item('Kule anahtarı'); await io.adv(30);
}

async function telefon(io) {
  const { S } = io;
  if (S.K.mesaj) { await io.voice('Bu akşam sekizde dükkâna geleceğim abi. Kapı kapalıysa anlarım.'); await io.say('aras', 'Kapı bu sefer kapalı olmayacak.'); return io.adv(5); }
  if (!S.K.defne) { await io.voice('Abi, benim. Defne. Şey diyecektim...'); await io.say('aras', 'Kapattım. Sesini duyunca nefesim kesildi. Önce onu görmem lazım. Sağ olduğunu görmem lazım.'); io.learn('mesajYarim'); S.K.defneBilgi = 1; return io.adv(5); }
  await io.voice('Abi, benim. Defne. İki yıl oldu.'); await io.voice('Annemin evini boşaltıyordum, senin yaptığın guguklu saati buldum. Hâlâ yanlış ötüyor.');
  await io.voice('Ben çok yoruldum küs olmaktan. Bu akşam sekizde dükkâna geleceğim. Kapı kapalıysa anlarım. Son tramvayla giderim.'); await io.voice('Neyse. Kapatıyorum. Üstüne kalın bir şey giy, lodos var.');
  await io.say('aras', 'Kapı kapalıydı.'); await io.say('aras', 'O tramvaya... kapı kapalı olduğu için bindi.'); io.learn('mesaj'); await io.adv(10);
}

/* ---- MEYDAN ---- */
async function riza(io) {
  const { S } = io;
  if (first(S, 'riza')) {
    met(S, 'riza'); await io.say('riza', 'Taze simit! Müdür, sana değil, çek gaganı!');
    await io.say('aras', nth(S, 'riza', ['Müdür kim?', 'Dur söyleme: "Martı. Kadrolu."', 'Martı. Kadrolu. Sigortası da var.', 'Günaydın Müdür. Günaydın Rıza Abi.']));
    await io.say('riza', nth(S, 'riza', ['Martı. Kadrolu. Üç senedir burada, benden kıdemli.', 'Allah Allah... Ağzımdan aldın lafı.', 'Sen bu şakayı nereden biliyorsun? Ben onu daha bugün uydurdum!', 'Aaa! Müdür sana selam verdi! Bana üç yıldır vermiyor!']));
  }
  const haber = async () => { await io.say('riza', 'Saat birde tören var. Vural Kont yeni hattı açacak. Dörtte keman çalan kız gelir, içini ezer insanın. Gece de lodos.'); S.K.vuralBilgi = S.K.defneBilgi = 1; await io.say('riza', 'Son tramvaya kalma derim. O 24 numara bu ara yokuşta bir garip inliyor.'); };
  if (!S.K.riza) { await io.say('aras', 'Bugün meydanda ne var, Rıza Abi?'); await haber(); S.K.riza = 1; return io.adv(15); }
  const o = [['Meydanda bugün ne var?', haber]];
  if (S.K.donus && !S.K.griGoruldu) o.push(['Gri paltolu birini gördün mü?', async () => { await io.say('riza', 'Gördüm! Her sabah yedide iskelede dikilir. Simit verdim, yedi, ağladı. O kadar da kötü değildi be.'); S.K.griGoruldu = 1; }]);
  if (!S.K.kodBilgi) o.push(['Kule saati neden çalışmıyor?', async () => { await io.say('riza', 'Bekçisi Halit Usta öldüğü sabah durdu. O gün bugündür aynı dakikada. Yakından bakarsan görürsün.'); }]);
  if (S.K.raylar || S.K.fren) o.push(['Kimseyi o tramvaya bindirme.', async () => { await io.say('riza', 'Tamam, dedim mi derim.'); await io.tell('Akşama kadar on dört kişiye söyledi.\nOn dördü de "Rıza Abi yine başladı" dedi.'); }]);
  o.push(['Bir simit ver.', async () => { await io.say('riza', S.n > 6 ? 'Al, bu da benden. Yüzün bin yıllık yorgun.' : 'Afiyet olsun. Yarısı Müdür’ün, haberin olsun.'); }]);
  const c = await io.choose(o.map((x) => x[0])); await o[c][1](); await io.adv(15);
}
async function kuleBak(io) {
  const { S } = io; await io.focus('kule'); await io.say('aras', 'Kule saati yıllardır aynı anda duruyor. Akrep dördü geçmiş, yelkovan otuz sekizde.'); if (S.K.selim && !S.K.kodBilgi) await io.say('aras', 'Halit Usta’nın öldüğü dakika. Dolabın şifresi bu.'); if (S.K.selim || S.K.kodBilgi) io.learn('kodBilgi'); else S.K.kodGoruldu = 1; await io.adv(5);
}
async function defneMeydan(io) {
  const { S } = io; S.K.defneBilgi = 1;
  if (S.L._def) { await io.say('defne', 'Çalıyorum abi. Dinleyeceksen dinle, konuşacaksan sus.'); return io.adv(10); } S.L._def = 1;
  await io.tell('İki yıl sonra ilk kez, on adım ötemde.\nYaşıyor.');
  if (!S.K.defne) {
    await io.say('defne', 'Bozuk para at, geç. Tanışıyormuşuz gibi bakma.'); await io.say('aras', 'Defne...');
    const c = await io.choose(['Bu gece tramvaya binme.', 'Çok özledim.', 'Hâlâ si bemolü kaçırıyorsun.']);
    await io.say('defne', ['İki yıl sonra ilk cümlen bu mu? Ulaşım tavsiyesi mi veriyorsun?', '...Şimdi mi aklına geldi?', 'Hâlâ kulağın yok senin. O la diyezdi.'][c]);
    await io.say('defne', 'Mesajımı dinlemedin, değil mi?'); await io.say('aras', '...'); await io.say('defne', 'Tahmin ettim. Git dinle abi. Sonra konuşalım.'); io.learn('defne'); return io.adv(20);
  }
  if (!S.K.mesaj) { await io.say('defne', 'Mesajımı dinledin mi?'); await io.say('aras', 'Dinleyeceğim. Telefon dükkânda.'); return io.adv(10); }
  await io.say('aras', 'Mesajını dinledim. Sekizde dükkândayım. Kapı açık.'); await io.say('defne', 'Sahi mi?'); await io.say('defne', 'O zaman... çayı demle. Geç kalırsam kızma.'); await io.say('aras', 'Kızmam. Zamanım bol.'); await io.adv(15);
}
async function vural(io) {
  const { S } = io; S.K.vuralBilgi = 1; await io.say('vural', 'Sevgili hemşerilerim! Bu hat, şehrimizin kalbidir! Ve o kalp, benim şirketim sayesinde atıyor!');
  if (met(S, 'vural') > 1 && first(S, 'vur')) { await io.say('aras', '(Şimdi kurdele makası kesmeyecek.)'); await io.tell('Kurdele makası kesmedi.'); await io.say('aras', '(Şimdi Müdür gelecek.)'); await io.tell('Bir martı, Vural Kont’un omzuna tam isabet kaydetti.'); }
  const o = ['Sessizce izle']; const son = reached(S, 'rapor2'); if (S.K.fren && !son) o.push('24 numaranın freni boş!'); if (S.L.rapor && !son) o.push('Raporu herkesin önünde oku');
  const c = await io.choose(o);
  if (c === 0) { await io.say('aras', 'Gülümsemesi hiç gözlerine çıkmıyor.'); return io.adv(20); }
  if (o[c].startsWith('24')) { await io.say('vural', 'Bu arkadaş hasta. Yardımcı olun lütfen.'); await io.tell('İki görevli beni karakola "yardımcı oldu".\nÇıktığımda hava kararıyordu.'); await io.scene('meydan', hm(19, 10)); return; }
  await io.say('aras', '"24 numara sefere çıkamaz." İmza: Selim Arda. Altında sizin el yazınız.'); await io.say('vural', 'O kâğıt sahte. Alın şunu.'); await io.tell('Kâğıt elimden gitti. Ama meydan duymuştu.\nTelefonlar kalkmıştı.'); S.L.duyuldu = 1; S.L.rapor = 0; await io.adv(60);
  await io.say('aras', 'Tramvay yine de çıkacak. "Soruşturma başlatıldı" demek, "yarın bakarız" demek.');
}
async function raylar(io) {
  const { S } = io; await io.say('aras', 'Durduracağım onu. Kendi ellerimle.');
  if (await io.choose(['Raylara çık', 'Geri çekil']) === 1) return;
  S.t = hm(22, 39); await io.cut('ray'); await io.tell('Vatmanın yüzünü gördüm.\nİki ayağıyla frene basıyordu.'); io.learn('raylar'); await io.cut('gece'); await newDay(io); await io.say('aras', 'Bu... acıdı. Ama artık biliyorum: Fren hiç tutmadı.');
}
async function kule(io) {
  const { S } = io;
  if (!S.L.anahtar) { await io.say('aras', 'Kapı kilitli. Eski, ağır bir kilit. Anahtarı bir yerde olmalı.'); return io.adv(5); }
  if (!S.K.salter) { await io.say('aras', 'Kapı açılıyor. Ama yukarıda ne arayacağım? Tramvayı bir kuleden nasıl durdururum?'); await io.say('aras', 'Bunu o tramvayı bilen birine sormalıyım.'); return io.adv(10); }
  if (S.t < hm(21, 40)) { await io.say('aras', 'Şalteri erken indirirsem hattı yarım saatte onarırlar. Tam zamanında, son sefer yokuştayken kesmeliyim.'); return io.adv(5); }
  if (!S.L.cemal) {
    await io.say('cemal', S.K.cemal ? 'Yapamam Aras. O şalter inerse Ela ölür.' : 'Yukarı çıkamazsın Aras.'); await io.say('aras', 'İçeride on iki kişi var!'); await io.say('cemal', 'Biliyorum. Hepsinin adını biliyorum.');
    await io.tell('Kapının önünde durdu. İtmedim.\nBir babayı itemedim.'); io.learn('gri'); S.K.griGoruldu = 1; await io.advTo(hm(22, 40)); return;
  }
  await io.say('cemal2', 'Ben kapıyı tutarım. Lodos menteşeleri söküyor. Koş Aras!');
  let ok = await io.mini('kule', {}); while (!ok) { await io.say('cemal2', 'Aras! Kalk! Daha vakit var!'); ok = await io.mini('kule', { easy: 1 }); }
  S.t = hm(22, 38); await io.cut('durdu'); S.L.durdu = 1; await io.tell('Şehir bir an karardı.\n24 numara, meydandaki ilk taşa bir karış kala durdu.'); await io.say('riza', 'DURDU! Durdu ulan! Müdür, gördün mü!');
  if (S.L.defne) await io.say('defne', 'Abi, kulenin tepesinde ne işin var senin?!');
  else { await io.enter('defne'); await io.say('defne', 'Abi? Sen... ne zamandır oradasın?'); await io.say('aras', S.K.mesaj ? 'Mesajını dinledim. Kapı bu gece açık. Her gece açık.' : 'Çok uzun zamandır, Defne.'); S.L.defne = 1; }
  await io.say('cemal2', 'Gece yarısına az kaldı. Saatin yanında mı?'); await io.advTo(1439);
}

/* ---- DEPO ---- */
async function sukru(io) {
  const { S } = io;
  if (S.L.icerde) { await io.say('sukru', 'Beş harfli, "geri gelmeyen". Hâlâ bulamadım.'); return io.adv(5); }
  met(S, 'sukru'); await io.say('sukru', nth(S, 'sukru', ['Kimdir o? Depo kapalı birader.', 'Kimdir... Sen bana hiç yabancı gelmiyorsun.']));
  const o = [['Karanlıktan süzül', async () => {
    if (await io.mini('gizlen', {})) { S.L.icerde = 1; await io.say('aras', 'İçerideyim.'); return io.adv(20); }
    await io.say('sukru', 'Hop hop hop! Nereye? Kedi bile benden izinsiz geçemez.'); await io.say('sukru', 'Geçti gerçi. Üç tane.'); S.K.bulmaca = 1; await io.say('sukru', 'Hadi git de bulmacamı bitireyim. Beş harfli, "geri gelmeyen"...'); await io.adv(30);
  }]];
  o.push([S.K.bulmaca2 ? 'Beş harfli, "geri gelmeyen"?' : 'Ne çözüyorsun?', async () => {
    if (!S.K.bulmaca2) await io.say('sukru', 'Bulmaca. Beş harfli, "geri gelmeyen". "Kayıp" yazdım, uymadı.');
    const c = await io.choose(['Zaman', 'Tren', 'Maaş']);
    if (c === 0) { S.K.bulmaca2 = 1; await io.say('sukru', 'Z-A-M-A-N... Oturdu be! Vallahi oturdu!'); await io.say('sukru', 'Sen gel, çay koyayım. Dolaş istersen, ben şunun aşağısını bitireyim.'); S.L.icerde = 1; await io.adv(20); }
    else { await io.say('sukru', c === 1 ? 'Dört harf o. Hem tren geri gelir, işi o.' : 'Dört harf ama içime oturdu.'); await io.adv(10); }
  }]);
  const c = await io.choose(o.map((x) => x[0])); await o[c][1]();
}
async function tram24(io) {
  const { S } = io;
  if (S.K.fren) { await io.say('aras', 'Fren kabı hâlâ kuru. Bunu burada tek başıma onaramam. Parçası bile yok.'); return io.adv(10); }
  await io.focus('tram'); await io.say('aras', '24 numara. Şu an öyle masum duruyor ki.'); await io.tell('Fenerimi alta tuttum. Fren kabı boştu.\nYağ, raylar boyunca incecik bir çizgi bırakmıştı.\nTa sahil yoluna kadar.');
  await io.say('aras', 'Camda bakım kartı var: "Sağlam." Dünün tarihi. İmza: Selim Arda.'); await io.say('sukru', 'Selim Bey mi? İyi çocuktur. Dün istifa etti. Öğlen vapuruyla gidiyormuş.'); io.learn('fren'); await io.adv(20);
}
async function dolap(io) {
  const { S } = io; if (S.L.rapor) { await io.say('aras', 'Rapor cebimde.'); return; }
  if (!S.K.selim && !S.K.rapor) { await io.say('aras', '24 numaralı dolap. Dört haneli şifre. Rastgele denersem sabahı bulurum. Şu sabahı da çok buldum zaten.'); return io.adv(5); }
  if (S.K.rapor || await io.mini('sifre', { code: '0438' })) {
    S.L.rapor = 1; if (!S.K.rapor) { await io.tell('"24 numara sefere çıkamaz. Fren hidroliği boş."\nAltında kırmızı kalemle:\n"Törenden sonra bakarız. V.K."'); await io.say('aras', 'Törenden sonra. On iki kişi, bir kurdele için.'); io.learn('rapor'); }
    await io.item('Gerçek rapor'); await io.adv(15);
  } else { await io.say('aras', 'Olmadı. Selim ne demişti? "Kule saatinin durduğu an."'); await io.adv(10); }
}

/* ---- İSKELE ---- */
async function selim(io) {
  const { S } = io;
  if (!S.K.fren) { await io.tell('Elinde tek bir bavul, gözü vapur tarifesinde.\nHer korna sesinde irkiliyor.'); await io.say('selim', 'Bir şey mi istediniz? Hayır mı? İyi günler o zaman.'); return io.adv(10); }
  if (S.L.selim) { await io.say('selim', 'Vapuru kaçırdım. İlk defa bir şey kaçırdığıma seviniyorum.'); return io.adv(5); }
  if (S.L.rapor && S.K.salter) {
    await io.say('aras', 'Bu senin raporun. Gerçek olanı. Kuledeki şalteri de biliyorum.'); await io.say('selim', 'Bunu... bana kim anlattı ki sana anlatsın?'); await io.say('aras', 'Sen. Ama önemli değil. Gitme Selim, bunu mahkemede anlatacak biri lazım.'); await io.tell('Vapur düdüğünü çaldı.\nSelim bavulunu yere bıraktı.'); await io.say('selim', 'Raporu bana ver. Savcılık öğleden sonra açık.'); S.L.selim = 1; S.L.rapor = 0; return io.adv(20);
  }
  if (S.L.rapor) {
    await io.say('aras', 'Dolabındaki rapor. Gerçek olanı.'); await io.say('selim', 'Bunu... nasıl açtın?'); await io.say('aras', '04.38. Halit Usta’nın öldüğü dakika.'); await io.say('selim', 'O benim dedemdi.');
    await io.say('selim', 'Dinle. O tramvay yokuşta frenle durmaz artık. Ama kulede ana şalter var. Hattın elektriğini kesersen ray mıknatısları kendiliğinden kapanır. En geç 22.38!');
    io.learn('salter'); await io.say('aras', 'Gitme Selim. Bunu mahkemede anlatacak biri lazım.'); await io.tell('Vapur düdüğünü çaldı.\nSelim bavulunu yere bıraktı.'); await io.say('selim', 'Raporu bana ver. Savcılık öğleden sonra açık.'); S.L.selim = 1; S.L.rapor = 0; return io.adv(30);
  }
  await io.say('aras', '24 numaranın freni boş. "Sağlam" diye sen imzaladın.'); await io.say('selim', 'Sus! Burada olmaz.');
  const c = await io.choose(['On iki kişi ölecek.', 'Seni zorladılar, değil mi?', 'Vapura binersen hep bu iskelede kalırsın.']);
  await io.say('selim', ['Sayıyı... nereden biliyorsun?', 'Kızımın okulunun önünde bir araba bekliyordu. Üç gün.', '...Üç gecedir uyumuyorum zaten.'][c]);
  await io.say('selim', 'Gerçek rapor depoda. 24 numaralı dolap. Şifresi kule saatinin durduğu an. Onu getirirsen... o zaman konuşurum.'); io.learn('selim'); await io.adv(20);
}
async function griKovala(io) {
  const { S } = io; S.K.griGoruldu = 1; await io.say('cemal', 'Yine mi sen? Bu sefer biraz erken geldin Aras.'); await io.say('aras', 'Dur! Kimsin sen?'); await io.tell('Koştu.');
  if (await io.mini('kos', {})) { await io.tell('Köşeyi dönerken cebinden bir fotoğraf düştü.'); await io.say('aras', '"Ela, 8 yaş. Kalbim." Arkada hastanenin çınarı var.'); io.learn('gri'); io.learn('foto'); }
  else { io.learn('gri'); await io.say('aras', 'Kaybediyorum onu!'); if (await io.choose(['Yeniden dene', 'Bırak gitsin']) === 0) return griKovala2(io); S.L._gri = 0; return io.adv(10); }
  await io.adv(25);
}
async function griKovala2(io) {
  let ok = false; while (!ok) { ok = await io.mini('kos', {}); if (!ok && await io.choose(['Yeniden dene', 'Bırak gitsin']) === 1) { io.S.L._gri = 0; return io.adv(10); } }
  await io.tell('Köşeyi dönerken cebinden bir fotoğraf düştü.'); await io.say('aras', '"Ela, 8 yaş. Kalbim." Arkada hastanenin çınarı var.'); io.learn('foto'); await io.adv(25);
}
async function marti(io) { const { S } = io; const k = met(S, 'marti') % 2; await io.say('aras', k ? 'Müdür buraya da bakıyormuş. İki şube birden.' : 'Müdür, sen de mi hatırlıyorsun?'); await io.tell(k ? 'Martı başını çevirdi. Mesaisi bitmişti.' : 'Martı uzun uzun baktı.\nSonra simidimi kaptı.'); await io.adv(5); }
async function yag(io) {
  const { S } = io; await io.say('aras', '24 numaranın yağı. Tayfun tam burada kayacak. Şu kum kovası işimi görür.');
  if (!await io.mini('kum', {})) { await io.say('aras', 'Yetmedi, hâlâ kaygan. Acele etmeliyim!'); if (!await io.mini('kum', { easy: 1 })) return; }
  S.L.kum = 1; await io.say('aras', 'Tamam. Gel bakalım Tayfun.'); await io.advTo(hm(17, 20));
}
async function kuryeOlay(io) {
  const { S } = io;
  if (S.L.kum) {
    await io.cut('motor'); await io.say('tayfun', 'Oooo kaydım kaydım kay... madım! Abi kum mu döktün sen? Allah razı olsun!'); await io.say('aras', 'Kutu sağlam mı?'); await io.say('tayfun', 'Sağlam da içinde ne var bilmiyorum. "Yumurta gibi taşı" dediler. Yumurta herhâlde.');
    await io.say('aras', 'Tayfun. O bir kalp.'); await io.say('tayfun', '...'); await io.say('tayfun', 'Abi ben otuz kilometredir ona şarkı söylüyorum.'); await io.say('aras', 'İyi yapmışsın. Hadi. Yavaş git ama çabuk git.'); S.L.kalp = 1; S.K.kalpOldu = 1; await io.adv(15); return;
  }
  await io.cut('motor'); await io.cut('dusus'); await io.say('tayfun', 'İyiyim, iyiyim! Bacak biraz... O yöne bakmaması lazım, değil mi?'); await io.say('tayfun', 'Kutu! Abi kutu kırıldı mı? Yumurta gibi taşı dediler!');
  await io.tell('Kutunun üstünde küçük bir etiket vardı:\nORGAN NAKLİ · E. KARACA · 8 YAŞ'); await io.say('aras', 'Yağ... 24 numaranın yağı. İkisi aynı şeyden.'); io.learn('kurye'); io.learn('nakil'); await io.adv(20);
}

/* ---- HASTANE ---- */
async function sevgi(io) {
  const { S } = io;
  if (S.L.kalp && S.t > hm(17, 50)) { await io.say('sevgi', 'Kalp geldi! Kutunun üstünde yağ lekesi, kuryenin ağzında türkü... Ama geldi. Ameliyat başladı.'); return io.adv(5); }
  if (reached(S, 'nakil') && S.t >= hm(17, 45)) { await io.say('aras', 'Ela Karaca için bir kalp bekliyor muydunuz?'); await io.say('sevgi', 'Bunu size söylememem lazım... 17.45’te burada olacaktı. Helikopter lodostan inemedi, motorla yola çıkardılar. Sahil yolunda kayboldu.'); io.learn('nakil'); await io.say('aras', 'Demek başka bir kalp vardı. En başından beri.'); return io.adv(10); }
  if (S.K.foto && !S.K.cemal) { await io.say('sevgi', 'Bu fotoğraf... Ela bu. Üç ila beş arası bahçeye iner. Babası gri paltolu, sessiz bir adam. Üçe kadar bekleyin isterseniz.'); return io.adv(10); }
  await io.say('sevgi', S.K.cemal ? 'Ela için dua ediyoruz. Haber akşama doğru gelir.' : 'Ziyaret saati değil beyefendi. Birini mi aramıştınız?'); if (!S.K.cemal) await io.say('aras', 'Henüz değil. Umarım hiç aramam.'); await io.adv(5);
}
async function ela(io) {
  const { S } = io;
  if (first(S, 'ela')) {
    await io.say('ela', 'Sen saatçisin.'); await io.say('aras', 'Nereden bildin?'); await io.say('ela', 'Cebinden tık tık geliyor. Benimkinden de geliyor ama benimki bozuk.');
    const c = await io.choose(['Ben bozuk şeyleri onarırım.', 'Kim söyledi bozuk olduğunu?', 'Bir sır ister misin?']);
    await io.say('ela', ['Kalbi de mi? Doktorlar yenisini takacak dedi. Garantisi var mı acaba?', 'Doktor. Ama yüzünü bir görsen, sanki onunki bozulmuş.', 'İsterim! Babamın da sırrı var. Her sabah bana "bugün son" diyor.'][c]);
    if (!S.K.cemal) { await io.say('ela', 'Babam bu gece bir kalp geleceğini biliyor. Nereden bildiğini söylemiyor. Söylerken hep ağlıyor.'); await io.say('aras', 'Bu gece... 22.40’tan sonra. Bir kalbin geleceğini nereden bilir ki insan?'); io.learn('gri'); io.learn('ela'); }
    else await io.say('ela', 'Dün rüyamda seni gördüm. Koşuyordun. Yetişiyordun ama.');
    return io.adv(25);
  }
  await io.say('ela', 'Kâğıttan vapur yapmayı biliyor musun? Babam yapınca hep batıyor.'); await io.adv(15);
}
async function cemal(io) {
  const { S } = io;
  if (S.L.cemal) { await io.say('cemal2', 'Saat onda kulede olacağım. Söz verdim.'); return io.adv(5); }
  if (S.L.kalp) {
    await io.tell('Ameliyathanenin kapısında duruyordu.\nİlk kez ayaktaydı.'); await io.say('cemal2', 'Kurye... geldi. Kırk bir gündür ilk kez geldi. Sen yaptın.');
    await io.say('aras', 'Artık kimsenin ölmesi gerekmiyor Cemal.'); await io.tell('Bir şey söyleyecek oldu. Söyleyemedi.\nAlnını duvara dayadı ve bir çocuk gibi ağladı.');
    await io.say('cemal2', 'O tramvaydakilerin adlarını ezberledim. Her gece tek tek özür diledim. Ne istersen yaparım.'); await io.say('aras', 'Bu gece onda, kulede. Ve saatini getir.'); S.L.cemal = 1; return io.adv(20);
  }
  if (!S.K.cemal) { await io.say('cemal', 'Burada olmaman lazım Aras. Sen bu saatte hep başka yerdesin.'); await io.say('aras', '"Hep" mi?'); io.learn('gri'); return io.adv(10); }
  await io.say('cemal2', 'Bana yalvarma Aras. Ben de sana yalvarmıyorum.'); const c = await io.choose(['Bir yolunu bulacağım.', 'Saatin hikâyesini biliyor musun?']);
  await io.say('cemal2', c ? 'Bir eskiciden aldım. Ela tık tıkını sevdi diye.' : 'Bul. O gün önünden çekilirim.'); await io.adv(15);
}

/* ---- kim, nerede, ne zaman ---- */
export function hotspots(S) {
  const h = [], add = (id, x, label, run, o = {}) => h.push({ id, x, label, run, ...o }), t = S.t;
  if (S.loc === 'dukkan') {
    add('telefon', 610, S.K.mesaj ? 'Mesaj' : 'Sesli mesaj', telefon, { y: 590, fresh: !S.K.mesaj && (!S.K.mesajYarim || S.K.defne) });
    add('saat', 330, 'Cep saati', async (io) => { await io.say('aras', S.K.saatler ? 'İki saat, tek gece yarısı. Cemal’e ihtiyacım var.' : S.K.cemal ? 'Cemal’de de aynısı var. Bunun sırrını yapan bilir. Ya da karısı.' : 'Akrep ileri gidiyor. Ben gidemiyorum.'); if (await io.choose(['Bırak', 'Bu günü bitir, başa dön']) === 1) { await io.cut('gece'); await newDay(io); } }, { y: 590 });
    if (t < hm(9)) add('uyu', 800, 'Biraz uyu', async (io) => { const o = [['Altıya kadar', hm(6)], ['Dokuza kadar', hm(9)]].filter((x) => x[1] > t + 20); const c = await io.choose([...o.map((x) => x[0]), 'Vazgeç']); if (o[c]) await io.advTo(o[c][1]); }, { y: 640 });
    if (S.L.defne && !S.L.durdu && t > hm(20)) add('defne', 520, 'Defne', async (io) => { await io.say('defne', t > hm(22, 40) ? 'Ellerim hâlâ titriyor abi.' : 'Guguklu saati sana geri getirdim. Yanlış ötmesini seviyorum aslında.'); await io.adv(15); }, { who: 'defne' });
    if (T(S, hm(20), hm(21)) && !S.L.defne && !S.L.defneGeldi && reached(S, 'kapi')) add('defne', 700, 'Kapı çalıyor', aksamSekiz, { y: 560, fresh: 1 });
    if (T(S, hm(10), hm(11)) && nerGelir(S)) add('neriman', 560, 'Neriman Hanım', neriman, { who: 'neriman', fresh: 1 });
  }
  if (S.loc === 'meydan') {
    const son = T(S, hm(21, 40), hm(22, 38)) && !S.L.durdu;
    if (son || (S.L.anahtar && !S.L.durdu)) add('kule', 760, 'Kule kapısı', kule, { y: 620, fresh: S.L.anahtar && S.K.salter && S.L.cemal && son }); else add('kuleBak', 760, 'Saat kulesi', kuleBak, { y: 420, fresh: S.K.selim && !S.K.kodBilgi });
    if (T(S, hm(6), hm(20))) add('riza', 480, 'Simitçi Rıza', riza, { who: 'riza', fresh: !S.L._riza && (!S.K.vuralBilgi || !S.K.griGoruldu) });
    if (T(S, hm(13), hm(14)) && !S.L.duyuldu) add('vural', 1010, 'Vural Kont', vural, { who: 'vural' });
    if (T(S, hm(16), hm(19))) add('defne', 1160, 'Defne', defneMeydan, { who: 'defne', act: 'keman', fresh: !S.K.defne });
    if (son && !S.K.raylar) add('raylar', 1080, 'Raylar', raylar, { y: 740, fresh: !S.K.raylar && !S.K.fren });
    if (son && !S.L.cemal) add('cemal', 850, S.K.cemal ? 'Cemal' : 'Gri paltolu adam', async (io) => { await io.say('cemal', 'Bazı şeylere bakmamayı öğreniyorsun. Sonra o da yetmiyor, Aras.'); io.learn('gri'); S.K.griGoruldu = 1; await io.adv(5); }, { who: 'cemal' });
    if (S.L.cemal && t > hm(21, 40)) add('cemal', 850, 'Cemal', async (io) => { await io.say('cemal2', S.L.durdu ? 'Bak. Hepsi iniyor. Hepsi... yürüyor.' : 'Hazırım. Sen yukarı, ben kapıya.'); }, { who: 'cemal' });
  }
  if (S.loc === 'depo') {
    if (t < hm(5, 30)) {
      add('sukru', 420, 'Bekçi Şükrü', sukru, { who: 'sukru', fresh: !S.L.icerde });
      if (S.L.icerde) { add('tram', 800, '24 numara', tram24, { y: 640, fresh: !S.K.fren }); add('dolap', 1130, 'Dolaplar', dolap, { y: 600, fresh: S.K.selim && !S.L.rapor && !S.K.salter }); }
    } else add('kapi', 500, 'Kapalı kapı', async (io) => { await io.say('aras', 'Gündüz burası işçi dolu. İçeri ancak gece girebilirim. Bir sonraki gece... yani aynı gece.'); await io.adv(5); }, { y: 600 });
  }
  if (S.loc === 'iskele') {
    if (T(S, hm(7), hm(9)) && !S.L._gri) add('cemal', 1180, S.K.cemal ? 'Cemal' : 'Gri paltolu adam', async (io) => { S.L._gri = 1; if (S.K.foto || S.K.cemal) { await io.say(S.K.cemal ? 'cemal2' : 'cemal', 'Denize bakıyorum. Her gün aynı dalga. Sadece biz değişiyoruz.'); return io.adv(10); } await griKovala(io); }, { who: 'cemal', fresh: !S.K.foto && !S.K.cemal });
    if (T(S, hm(8), hm(12)) || (S.L.selim && t < hm(13))) add('selim', 820, S.K.fren ? 'Selim' : 'Bavullu adam', selim, { who: 'selim', fresh: S.K.fren && !S.L.selim && (!S.K.selim || S.L.rapor) });
    if (T(S, hm(6), hm(19))) add('marti', 560, 'Müdür', marti, { y: 610 });
    if (S.K.kurye && T(S, hm(15, 30), hm(17, 20)) && !S.L.kum) add('yag', 380, 'Yoldaki yağ', yag, { y: 780, fresh: 1 });
  }
  if (S.loc === 'hastane') {
    add('sevgi', 330, 'Hemşire Sevgi', sevgi, { who: 'sevgi', fresh: (S.K.cemal && !S.K.nakil && t >= hm(17, 45)) || (S.K.foto && !S.K.cemal && t < hm(15)) });
    if (T(S, hm(15), hm(17)) && (S.K.foto || S.K.cemal)) add('ela', 700, 'Ela', ela, { who: 'ela', fresh: !S.K.cemal });
    if (T(S, hm(18), hm(21, 30))) add('cemal', 940, S.K.cemal ? 'Cemal' : 'Gri paltolu adam', cemal, { who: 'cemal', fresh: S.L.kalp && !S.L.cemal });
  }
  const m = mission(S); for (const x of h) x.fresh = x.id === m.hot && S.loc === m.loc; // yalnız sıradaki görev parlar
  return h;
}

// saatin fısıltısı: sıradaki görevin nasıl yapılacağı
export const hint = (S) => mission(S).tip;
export const travel = (a, b) => (a === b ? 0 : 25);

async function finalTrue(io) {
  const { S } = io; await io.scene('meydan', 1437); await io.tell('23.57\nLodos dindi.'); await io.say('cemal2', 'Ela uyandı. "Yeni kalbim şarkı biliyor" dedi. Nereden öğrendiyse.');
  await io.say('defne', 'Biri bana ne olduğunu anlatacak mı?'); await io.say('aras', 'Yarın anlatırım.'); await io.tell('Bu cümleyi kaç gündür kuramıyordum.');
  await io.say('cemal2', 'Korkuyorum Aras. Yarının ne getireceğini bilmiyorum.'); await io.say('aras', 'Ben de. Ne güzel, değil mi?'); await io.choose(['Saatleri birlikte durdur']);
  await io.cut('dur'); await io.ending('yarin');
}
export const ENDINGS = {
  yarin: { title: 'Yarın', lines: (S) => ['00.01', 'Şehir ilk kez yeni bir dakikaya girdi.', S.L.selim ? 'Selim ifadesini verdi. Vural Kont törene bu kez kendisi için katıldı. Adliyede.' : 'Selim’in vapuru uzaklaştı. Rapor hâlâ o dolapta, birini bekliyor.', 'Tayfun kask taktı. Artık her pakete şarkı söylüyor, ne olur ne olmaz.', 'Ela dokuz yaşına bastı. Pastanın mumlarını tek nefeste söndürdü.', 'Neriman Hanım iki saati yan yana koydu. İkisi de çalışmıyor. İkisi de hiç bu kadar doğru olmamıştı.', 'Müdür terfi etti.', 'Defne artık kapıyı çalmıyor. Anahtarı var.'] },
  eksik: { title: 'Eksik Sabah', lines: () => ['00.01', 'Yarın geldi.', 'Defne yaşıyor. Ela yaşıyor.', 'Meydanda on bir mum yanıyor.', 'Cemal hepsinin adını biliyor. Artık ben de.', 'Bazı geceler saatin başında oturup düşünüyorum: Bir gün daha...'] },
};
