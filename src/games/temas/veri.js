// Sıcak Temas: silahlar, modlar, madalyalar, kayıt
import { kayit } from '../aksiyon/kabuk.jsx';
const K = kayit('temas'), v0 = { snd: 1, sil: 0, har: 0, mod: 'takim', z: 1, oto: 1, has: 1, od: 0, mac: 0, gal: 0, enk: 0, oda: { m: 'takim', h: 0, z: 1, t: 'ayni' } };
export const oku = () => { const o = K.oku() || {}; return { ...structuredClone(v0), ...o, oda: { ...v0.oda, ...o.oda } }; }, yaz = (v) => K.yaz(v);
// h: hasar, r: atış aralığı, s: şarjör, d: doldurma, y/n: belden ve nişanda yayılma, m: etkili menzil, z: nişan yakınlığı, k: tepme, v: hız çarpanı, o: tam otomatik, p: saçma sayısı
export const SILAH = [
  { id: 'sahin', ad: 'Şahin', tur: 'Piyade tüfeği', a: 'Her mesafede güvenilir', h: 27, bas: 1.6, r: 0.094, s: 30, d: 1.7, y: 0.026, n: 0.005, m: 38, z: 1.4, k: 1, v: 1, o: 1, p: 1, g: [62, 70, 74, 68] },
  { id: 'ari', ad: 'Arı', tur: 'Hafif makineli', a: 'Yakında kimse sana yetişemez', h: 20, bas: 1.4, r: 0.067, s: 36, d: 1.45, y: 0.034, n: 0.013, m: 20, z: 1.22, k: 0.7, v: 1.1, o: 1, p: 1, g: [46, 96, 40, 92] },
  { id: 'kaya', ad: 'Kaya', tur: 'Pompalı tüfek', a: 'Kapı önünde tek atış yeter', h: 15, bas: 1.2, r: 0.72, s: 7, d: 2, y: 0.055, n: 0.042, m: 9, z: 1.15, k: 3, v: 1.03, o: 0, p: 8, g: [98, 26, 18, 80] },
  { id: 'sis', ad: 'Sis', tur: 'Keskin nişancı', a: 'Dürbünü aç, nefesini tut', h: 100, bas: 2, r: 1.15, s: 5, d: 2.3, y: 0.085, n: 0, m: 120, z: 4, k: 4, v: 0.95, o: 0, p: 1, g: [100, 16, 100, 52] },
  { id: 'cep', ad: 'Cep', tur: 'Tabanca', a: 'Son çare', h: 32, bas: 1.7, r: 0.17, s: 12, d: 1.1, y: 0.022, n: 0.008, m: 22, z: 1.2, k: 1.1, v: 1.12, o: 0, p: 1, g: [54, 50, 44, 98] },
];
export const OZ = ['Hasar', 'Atış hızı', 'Menzil', 'Çeviklik'], MOD = { takim: { ad: 'Takım Çatışması', a: 'Önce 40 düşüren kazanır', hedef: 40, sure: 270 }, bolge: { ad: 'Bölge Kontrolü', a: 'Üç bölgeyi tut, 100 puana ulaş', hedef: 100, sure: 300 } }, ZOR = [[0, 'Acemi'], [1, 'Kıdemli'], [2, 'Seçkin']];
export const TAKIM = [{ ad: 'Bozkurt', c: '#49b6ff' }, { ad: 'Akrep', c: '#ff6a3c' }];
const BOT = ['Çınar', 'Demir', 'Poyraz', 'Tuna', 'Kartal', 'Yaman', 'Bora', 'Kaya']; export const botAdi = (i) => BOT[i % 8];
export const SAYI = 8, CAN = 100, DOG = 2.6;
