// Sitenin tek başına ve hikâyeli oyunları (telefon uygulamasında yoktur). tur: a arkadaşla, t tek başına, h hikâyeli
export const TEKLI = [
  { id: 'operasyon', t: 'Operasyon Kurtarma', a: 'Rehineleri al, helikoptere yetiş', c: '#5b3f7a', tur: 'th' },
  { id: 'samanyolu', t: 'Samanyolu', a: 'Gemiyi al, kayıp ışığı bul', c: '#22305e', tur: 'th' },
  { id: 'keci', t: 'Keçi Kaçtı!', a: 'Düğün var, keçi yok', c: '#a9c78a', tur: 'th' },
  { id: 'evsahibi', t: 'Ev Sahibi', a: 'Sen cinsin, kiracıyı kaçır', c: '#c98f4a', tur: 'th' },
  { id: 'hamal', t: 'Hamal', a: 'Buzdolabını düşürme', c: '#7a6a4a', tur: 'th' },
  { id: 'kizilag', t: 'Kızıl Ağ', a: 'Mermiyi sektir, örgütü çöz', c: '#1a1016', tur: 'th' },
  { id: 'radyo', t: 'Dedemin Radyosu', a: 'Geçmişle konuş, bugünü değiştir', c: '#4a2c16', tur: 'th' },
  { id: 'cayocagi', t: 'Çay Ocağı', a: 'Sipariş yetiştir, abiyi kızdırma', c: '#d03a2a', tur: 'th' },
  { id: 'sultan', t: 'Sultanlık Yolu', a: 'Köyünü kur, sultan ol', c: '#6fb552', tur: 'tha' },
  { id: 'lig', t: 'Lig Efsanesi', a: 'Takımını kur, ligi salla', c: '#5a3fd0', tur: 'ta' },
  { id: 'bulutyaris', t: 'Bulut Üstü Yarış', a: 'Rampadan uç, roketi yolla', c: '#8fc3ea', tur: 'ta' },
  { id: 'boya', t: 'Boya Savaşı', a: 'İkiye iki, her isabet puan', c: '#a5dca8', tur: 'ta' },
  { id: 'boyabaskin', t: 'Boya Baskını', a: 'Ördek Bey’i kap, üsse kaç', c: '#7fb2e8', tur: 'ta' },
  { id: 'survivor', t: 'Survivor', a: 'Beş parkur, tek kazanan', c: '#2d9bdb', tur: 'ta' },
  { id: 'zirve', t: 'Zirve', a: 'Tırman, taş at, ipi kes', c: '#5aa05a', tur: 'ta' },
  { id: 'golgedovus', t: 'Gölge Dövüş', a: 'Kombo yap, ölçeri doldur', c: '#3a2d58', tur: 'ta' },
  { id: 'cigkacis', t: 'Çığ Kaçışı', a: 'Arkana bakma, çığ geliyor', c: '#a8cdea', tur: 't' },
  { id: 'kanat', t: 'Kanat Yarışı', a: '22 halka, tek nefes', c: '#4aa8e6', tur: 't' },
  { id: 'corba', t: 'Çorba Savaşı', a: 'Ye, büyü, yutulma', c: '#e08a2a', tur: 't' },
  { id: 'banka', t: 'Banka Baskını', a: 'Sessiz gir, üç rehineyi çıkar', c: '#1b2a5a', tur: 'ta' },
  { id: 'hapishane', t: 'Cezaevi İsyanı', a: 'Avluyu geç, gardiyanları kurtar', c: '#1a2348', tur: 'ta' },
];
const KAPAK = 'boya bulutyaris cigkacis corba kanat operasyon sultan survivor zirve hapishane boyabaskin'.split(' '), SIMGE = { hamal: 'hamal', keci: 'keci' };
export const resim = (id) => (KAPAK.includes(id) || !TEKLI.some((o) => o.id === id) ? `/icons-${id}/kapak.webp` : `/icons-${SIMGE[id] || id}/icon-512.png`);
