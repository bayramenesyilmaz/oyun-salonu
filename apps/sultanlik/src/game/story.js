// Hikâye: karakterler ve olaylar. Tüm kişiler kurgusaldır.
export const CAST = {
  bey: { n: 'Bey', c: '#b23a3a' },
  hatun: { n: 'Gülbahar Hatun', c: '#1f8f80' },
  bilge: { n: 'Korkut Ata', c: '#2f7a46' },
  alp: { n: 'Alper Alp', c: '#8a5a2b' },
  elci: { n: 'Elçi İnci', c: '#7c4dbe' },
  casus: { n: 'Gölge', c: '#27366e' },
  dusman: { n: 'Kara Han', c: '#7a1f1f' },
  tuccar: { n: 'Tüccar Yakup', c: '#b7791f' },
};
// Eski diyaloglardaki kişiler
export const AS = { alper: 'alp', sevda: 'elci', karahan: 'dusman', narr: 'bilge' };

// fx: a altın, o odun, y yemek, g elmas, army {tür: adet}, tro kupa. flag: hatırlanan seçim
export const EVENTS = [
  { id: 'ogut', who: 'bilge', title: 'Atanın öğüdü', text: 'Beylik kılıçla kurulur, sofrayla yaşar evlat. Obanın ilk kazancını neye ayıracaksın?', opts: [
    { t: 'Halka şölen ver', fx: { y: -150, army: { piyade: 5 } }, reply: 'Sofran duyuldu. Beş yiğit obana katıldı.' },
    { t: 'Ambarda sakla', fx: { y: 250, o: 100 }, reply: 'Tedbirli davrandın. Ambarların doluyor.' }] },
  { id: 'tuccar', who: 'tuccar', title: 'Kervan kapıda', text: 'Beyim, uzak yoldan geldim. Keresteyi altınla takas edelim, ikimiz de gülelim.', opts: [
    { t: '300 odun ver, 400 altın al', fx: { o: -300, a: 400 }, reply: 'Bereket versin! Yolum yine buraya düşecek.' },
    { t: '300 altın ver, 4 okçu tut', fx: { a: -300, army: { okcu: 4 } }, reply: 'Kervanın okçuları artık senin.' }] },
  { id: 'elci', who: 'elci', title: 'Mühürlü mektup', text: 'Komşu beyden mektup getirdim: "Sınırımız bir, düşmanımız bir. Dost olalım mı?"', opts: [
    { t: 'Dostluk hediyesi yolla', fx: { a: -200, tro: 15, g: 3 }, flag: 'dost', reply: 'Beyim memnun kalacak. Dostluğunuz dillere destan olsun.' },
    { t: 'Kimseye borçlanmam', fx: { o: 150 }, flag: 'yalniz', reply: 'Sözünüzü ileteceğim. Yollar uzun, beyim...' }] },
  { id: 'casus', who: 'casus', title: 'Gece gelen not', text: 'Kara Han’ın adamları ambarlarını gözlüyor. Bedelini ödersen yollarını söylerim.', opts: [
    { t: '150 altın öde', fx: { a: -150, y: 500 }, flag: 'casus', reply: 'Pusu yollarını değiştir. Erzağını onlardan aldım bile.' },
    { t: 'Defol, casus!', fx: { army: { piyade: 2 } }, reply: 'Nöbetçileri iki katına çıkardın. Gölge karanlıkta kayboldu.' }] },
  { id: 'esir', who: 'alp', title: 'Bir esir', text: 'Sınırda Kara Han’ın bir ulağını yakaladık beyim. Fidye mi isteyelim, yoksa salalım mı?', opts: [
    { t: 'Fidye iste', fx: { a: 450 }, flag: 'fidye', reply: 'Fidye geldi. Ama Kara Han bunu unutmaz.' },
    { t: 'Azat et', fx: { tro: 25 }, flag: 'merhamet', reply: 'Merhametin anlatılıyor. Adın saygıyla anılır oldu.' }] },
  { id: 'evlilik', who: 'hatun', title: 'Nikâh teklifi', text: 'İki obanın ocağı bir olsun derler. Ben süs olmaya gelmem bey; divanında söz isterim.', opts: [
    { t: 'Sözün sözümdür', fx: { g: 10, army: { okcu: 6 }, tro: 20 }, flag: 'evli', reply: 'O halde obamın okçuları artık obanındır.' },
    { t: 'Şimdi zamanı değil', fx: {}, flag: 'bekar', reply: 'Kapım bir süre daha açık. Fazla bekletme.' }] },
  { id: 'tehdit', who: 'dusman', title: 'Kara Han’dan ferman', text: 'Toprağında gözüm var küçük bey. Haracını öde, yoksa ocağını söndürürüm!', opts: [
    { t: 'Kılıcım burada!', fx: { tro: 20, army: { piyade: 6 } }, flag: 'savas', reply: 'Güldürme beni... Askerlerini say da karşıma öyle çık!' },
    { t: 'Harç öde, zaman kazan', fx: { a: -300, o: -200 }, flag: 'harac', reply: 'Akıllıca. Ama bir dahaki sefere iki katını isterim.' }] },
  { id: 'hatunogut', who: 'hatun', need: 'evli', title: 'Hatunun tedbiri', text: 'Kışa girmeden değirmeni ve pazarı elden geçirdim. Hangisine ağırlık verelim?', opts: [
    { t: 'Değirmene', fx: { y: 600 }, reply: 'Kimse aç uyumayacak.' },
    { t: 'Pazara', fx: { a: 600 }, reply: 'Kesen dolacak, sözüm söz.' }] },
];

export const EVENT_GAP = 3 * 60 * 1000; // iki olay arası
export function nextEvent(s) {
  const st = s.story || { i: 0, flags: {} };
  const list = EVENTS.filter((e) => !e.need || st.flags[e.need]);
  return list[st.i % list.length];
}
export const affordable = (s, fx) => ['a', 'o', 'y'].every((k) => !fx[k] || fx[k] > 0 || s.res[k] >= -fx[k]);
