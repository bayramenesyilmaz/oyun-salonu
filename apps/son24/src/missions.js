// Görev sırası: 5 bölüm, 23 görev. Mekânlar ve kişiler hikâye oraya gelince açılır, açılan açık kalır.
const hm = (h, m = 0) => h * 60 + m;
export const CHAPTERS = ['Aynı Gün', '24 Numara', 'Gri Paltolu Adam', 'Yoldaki Kalp', 'Son Gün'];
// t-end: görevin yapılabildiği saatler. hot: parlayan işaret. tip: reklamlı ipucu (nasıl yapılır)
export const MISSIONS = [
  { id: 'riza', ch: 0, loc: 'meydan', t: hm(6), end: hm(19, 30), hot: 'riza', title: 'Simitçi Rıza ile konuş', why: 'Meydanda olan biteni o bilir.', tip: 'Rıza altıdan sonra arabasının başında. Saatçi dükkânında uyuyarak sabahı bekleyebilirsin.', done: (S) => S.K.riza },
  { id: 'defne', ch: 0, loc: 'meydan', t: hm(16), end: hm(18, 45), hot: 'defne', title: 'Defne’yi bul', why: 'Saat dörtte meydanda keman çalıyor.', tip: 'Defne durağın yanında. Sağa doğru yürü.', done: (S) => S.K.defne },
  { id: 'raylar', ch: 0, loc: 'meydan', t: hm(21, 45), end: hm(22, 36), hot: 'raylar', title: 'Son tramvayı durdur', why: '22.40’tan önce meydanda ol.', tip: 'Raylara çık. Korkma, bu gün zaten bitmiyor.', done: (S) => S.K.raylar },
  { id: 'fren', ch: 1, loc: 'depo', t: hm(0, 30), end: hm(5), hot: (S) => (S.L.icerde ? 'tram' : 'sukru'), title: '24 numarayı incele', why: 'Fren neden tutmadı? Tramvay gece depoda.', tip: 'Bekçinin bulmacasında aradığı kelime: ZAMAN. Bilirsen seni içeri alır.', done: (S) => S.K.fren },
  { id: 'selim', ch: 1, loc: 'iskele', t: hm(9), end: hm(11, 45), hot: 'selim', title: 'Selim’i bul', why: 'Sahte raporu o imzaladı. Öğlen vapuruyla kaçıyor.', tip: 'Selim iskele binasının önünde, elinde bavul var.', done: (S) => S.K.selim },
  { id: 'kod', ch: 1, loc: 'meydan', t: 0, end: hm(21, 30), hot: 'kuleBak', title: 'Kule saatine bak', why: 'Dolabın şifresi, saatin durduğu an.', tip: 'Akrep dördü geçmiş, yelkovan otuz sekizde: 04.38. Şifre 0438.', done: (S) => S.K.kodBilgi },
  { id: 'rapor', ch: 1, loc: 'depo', t: hm(0, 30), end: hm(5), hot: (S) => (S.L.icerde ? 'dolap' : 'sukru'), title: 'Dolaptaki raporu al', why: 'Depo yalnız gece boş. 24 numaralı dolap.', tip: 'Şifre 0438. Bekçinin aradığı kelime: ZAMAN.', done: (S) => S.K.salter || S.L.rapor },
  { id: 'foto', ch: 2, loc: 'iskele', t: hm(7), end: hm(8, 50), hot: 'cemal', title: 'Gri paltolu adamı yakala', why: 'Her sabah yedide iskelede duruyor.', tip: 'Koşarken engele az kala dokun. Kaçırırsan yeniden deneyebilirsin.', done: (S) => S.K.foto },
  { id: 'salter', ch: 2, loc: 'iskele', t: hm(9), end: hm(11, 45), hot: 'selim', title: 'Raporu Selim’e göster', why: 'Dokuzda aynı iskelede olacak.', tip: 'Rapor yanında olmalı. Selim iskele binasının önünde.', done: (S) => S.K.salter },
  { id: 'ela', ch: 2, loc: 'hastane', t: hm(15), end: hm(16, 45), hot: 'ela', title: 'Fotoğraftaki kızı bul', why: 'Arkada hastanenin çınarı var. Üçte bahçeye iniyor.', tip: 'Ela büyük çınarın altında, bankın yanında.', done: (S) => S.K.ela },
  { id: 'mesaj', ch: 2, loc: 'dukkan', t: 0, end: hm(19, 45), hot: 'telefon', title: 'Defne’nin mesajını dinle', why: 'Artık kaçamazsın. Telefon tezgâhta.', tip: 'Telefon tezgâhın sağ ucunda.', done: (S) => S.K.mesaj },
  { id: 'kapi', ch: 2, loc: 'dukkan', t: (S) => (S.L.defne ? hm(23, 20) : hm(20)), end: (S) => (S.L.defne ? 1439 : hm(20, 50)), hot: 'defne', title: (S) => (S.L.defne ? 'Defne’nin yanında kal' : 'Sekizde kapıyı aç'), why: (S) => (S.L.defne ? 'Bu gece dükkândan ayrılma.' : 'Defne bu kez kapıyı açık bulsun.'), tip: 'Kapıyı aç, melodiyi tamamla. Sonra gecenin ilerlemesini bekle.', done: (S) => S.K.cemal },
  { id: 'saatler', ch: 3, loc: 'dukkan', t: hm(10), end: hm(10, 50), hot: 'neriman', title: 'Neriman Hanım’ı bekle', why: 'Saatin sırrını o biliyor. Onda dükkâna geliyor.', tip: 'Saat onda dükkânda olman yeter, kendisi gelir.', done: (S) => S.K.saatler },
  { id: 'nakil', ch: 3, loc: 'hastane', t: hm(17, 45), end: hm(22), hot: 'sevgi', title: 'Hemşireye Ela’yı sor', why: 'Başka bir kalp olmalı.', tip: 'Hemşire Sevgi hastane kapısında. 17.45’ten sonra konuş.', done: (S) => S.K.nakil },
  { id: 'kurye', ch: 3, loc: 'iskele', t: hm(17, 20), end: hm(17, 20), title: 'Kuryeye ne olduğunu gör', why: 'Kalp, sahil yolunda saat 17.20’de kayboldu.', tip: 'Tam 17.20’de iskelede ol. Bu kez sadece izle.', done: (S) => S.K.kurye },
  { id: 'rapor2', ch: 4, loc: 'depo', t: hm(0, 30), end: hm(5), hot: (S) => (S.L.icerde ? 'dolap' : 'sukru'), title: 'Raporu yeniden al', why: 'Bugün her şeyi tek seferde yapmalısın.', tip: 'Bulmacanın cevabı ZAMAN. Dolabı artık hemen açabilirsin.', done: (S) => S.L.rapor || S.L.selim || S.t >= hm(5, 10) },
  { id: 'selim2', ch: 4, loc: 'iskele', t: hm(9), end: hm(11, 45), hot: 'selim', title: 'Selim’i şehirde tut', why: 'Rapor savcıya ulaşmalı.', tip: 'Raporu Selim’e göster, vapura binmesin.', done: (S) => S.L.selim || !S.L.rapor },
  { id: 'anahtar', ch: 4, loc: 'dukkan', t: hm(10), end: hm(10, 50), hot: 'neriman', title: 'Kule anahtarını al', why: 'Neriman Hanım onda dükkâna geliyor.', tip: 'Onda dükkânda ol, gerisini konuşma halleder.', done: (S) => S.L.anahtar },
  { id: 'kalp', ch: 4, loc: 'iskele', t: hm(16), end: hm(17, 10), hot: 'yag', title: 'Kuryeyi kurtar', why: 'Tayfun gelmeden yağın üstüne kum dök.', tip: 'Parmağını kaldırmadan lekenin her yerinde gezdir.', done: (S) => S.L.kalp },
  { id: 'ikna', ch: 4, loc: 'hastane', t: hm(18, 30), end: hm(21, 20), hot: 'cemal', title: 'Cemal’le konuş', why: 'Kalp yerine ulaştı. Artık dinleyecek.', tip: 'Cemal bahçede, çınarın yanında.', done: (S) => S.L.cemal },
  { id: 'defne2', ch: 4, loc: 'dukkan', t: hm(20), end: hm(20, 50), hot: 'defne', title: 'Defne’ye kapıyı aç', why: 'Sekizde kapı çalacak.', tip: 'Sekizde dükkânda ol ve kapıyı aç.', done: (S) => S.L.defne || S.t >= hm(20, 55) },
  { id: 'kule', ch: 4, loc: 'meydan', t: hm(21, 45), end: hm(22, 37), hot: 'kule', title: 'Tramvayı kuleden durdur', why: 'Cemal kapıda bekliyor. Son an 22.38.', tip: 'Sarkaç öbür uca giderken dokun. Tepede şaltere basılı tut.', done: (S) => S.L.durdu },
  { id: 'gece', ch: 4, loc: 'meydan', t: 1439, end: 1440, title: 'Gece yarısını bekle', why: 'İki saat, tek gece yarısı.', tip: 'Cemal’le birlikte gece yarısını bekle.', done: () => false },
];
const val = (S, v) => (typeof v === 'function' ? v(S) : v), IX = Object.fromEntries(MISSIONS.map((m, i) => [m.id, i]));
// ilk bitmemiş görev; ulaşılan en ileri nokta kayıtta tutulur
export function mission(S) {
  const i = MISSIONS.findIndex((m) => !m.done(S)), m = MISSIONS[i]; S.prog = Math.max(S.prog || 0, i);
  return { ...m, i, t: val(S, m.t), end: val(S, m.end), hot: val(S, m.hot), title: val(S, m.title), why: val(S, m.why) };
}
export const reached = (S, id) => { mission(S); return S.prog >= IX[id]; };
export const late = (S, m = mission(S)) => { const at = S.t + (S.loc === m.loc ? 0 : 25); return m.id === 'kurye' ? at >= m.end : at > m.end || (m.id === 'kapi' && S.L.defneGeldi && !S.L.defne) || (m.id === 'defne2' && S.L.defneGeldi && !S.L.defne); };
const OPEN = { depo: 'fren', iskele: 'selim', hastane: 'ela' };
export const isOpen = (S, loc) => !OPEN[loc] || reached(S, OPEN[loc]);
const HOT = { 'dukkan:telefon': 'mesaj', 'meydan:defne': 'defne', 'meydan:raylar': 'raylar', 'meydan:cemal': 'raylar', 'meydan:vural': 'defne', 'meydan:kuleBak': 'defne', 'meydan:kule': 'raylar', 'depo:dolap': 'rapor', 'iskele:cemal': 'foto', 'iskele:yag': 'kalp', 'hastane:cemal': 'saatler' };
export const canUse = (S, id) => { const q = HOT[S.loc + ':' + id]; return !q || reached(S, q); };
