// Macera: her oyunun kendi rakip sırası, kazandıkça açılan eşyaları ve altınla alınan güçleri. Yalnız bu telefonda saklanır.
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok */ } };
export const altin = () => oku('kapis-altin', 0), altinEkle = (n) => yaz('kapis-altin', Math.max(0, altin() + n));
export const LIG = {
  okculuk: { ad: ['Çırak Selo', 'Kuzgun', 'Demirci', 'Sisli Ece', 'Kale Beyi', 'Avcı Naz', 'Çöl Rüzgârı', 'İkiz Yay', 'Buz Kraliçesi', 'Kara Şövalye', 'Fırtına', 'Son Okçu'], tur: 'Başlangıç silahın', yer: 2,
    esya: [{ k: 'guc', t: 'Sivri uç', a: 'Oklar daha çok can götürür', n: 0 }, { k: 'uclu', t: 'Üçlü ok', a: 'Her atışta fazladan ok', n: 1 }, { k: 'ates', t: 'Ateşli ok', a: 'Vurduğunu yakar', n: 2 }, { k: 'hiz', t: 'Çevik el', a: 'Daha sık atarsın', n: 3 }, { k: 'buz', t: 'Buz oku', a: 'Rakibi yavaşlatır', n: 4 }, { k: 'seker', t: 'Seken ok', a: 'Yerden ve taştan seker', n: 5 }, { k: 'kalkan', t: 'Kalkan', a: 'Arada bir oku karşılar', n: 6 }, { k: 'bomba', t: 'Barut oku', a: 'Her dört atışta bir patlar', n: 8 }, { k: 'dev', t: 'Dev ok', a: 'Kocaman, zor ıskalar', n: 10 }],
    guc: [{ k: 'can', t: 'Can', a: '+12 can' }, { k: 'guc', t: 'Güç', a: '+%6 hasar' }, { k: 'hiz', t: 'Hız', a: '%4 daha sık atış' }] },
  kostebek: { ad: ['Bostan Bekçisi', 'Solucanlar', 'Çit Çetesi', 'Turp Takımı', 'Kürek Kardeşler', 'Gece Kazıcıları', 'Patates Paşa', 'Kar Köstebekleri', 'Tünel Ustaları', 'Barut Bıyık', 'Sel Çetesi', 'Köstebek Kral'], tur: 'Silah sandığın', yer: 0,
    esya: [{ k: 'roket', t: 'Havuç roketi', a: 'Sınırsız', n: 0 }, { k: 'patates', t: 'Patates bombası', a: 'Seker, değdiği köstebekte patlar', n: 0 }, { k: 'tufek', t: 'Çekirdek tüfeği', a: 'Dümdüz ve hızlı', n: 1 }, { k: 'dinamit', t: 'Dinamit', a: 'Kocaman çukur açar', n: 2 }, { k: 'isin', t: 'Yer değiştir', a: 'İstediğin yere geç', n: 4 }, { k: 'yagmur', t: 'Tohum yağmuru', a: 'Gökten beş bomba', n: 6 }],
    guc: [{ k: 'can', t: 'Can', a: '+8 can, bütün takıma' }, { k: 'guc', t: 'Güç', a: '+%6 hasar' }, { k: 'cep', t: 'Cephane', a: 'Sayılı silahlara +1' }] },
  kafa: { ad: ['Mahalle Çocuğu', 'Kaleci Rıza', 'Sol Bek', 'Beton Kafa', 'Forvet Can', 'Plajın Kralı', 'Kaptan', 'Çelik Kafa', 'Golcü', 'Sambacı', 'Yılın Futbolcusu', 'Efsane'], tur: 'Tarzın', yer: 1,
    esya: [{ k: 'bant', t: 'Saç bandı', a: 'Klasik', n: 0 }, { k: 'sapka', t: 'Ters şapka', a: 'Mahalle usulü', n: 2 }, { k: 'gozluk', t: 'Güneş gözlüğü', a: 'Havalı', n: 4 }, { k: 'mohawk', t: 'Horoz saç', a: 'Rakip korkar', n: 6 }, { k: 'migfer', t: 'Miğfer', a: 'Beton kafa', n: 8 }, { k: 'tac', t: 'Taç', a: 'Şampiyonun', n: 11 }],
    guc: [{ k: 'hiz', t: 'Hız', a: '+%3 koşu' }, { k: 'sut', t: 'Şut', a: '+%4 şut' }, { k: 'zip', t: 'Zıplama', a: '+%3 zıplama' }] },
  hokey: { ad: ['Acemi', 'Ağır Abi', 'Köşeci', 'Duvarcı', 'Refleks', 'Buz Adam', 'Şimşek', 'Keskin Açı', 'Kasırga', 'Makine', 'Usta', 'Şampiyon'], tur: 'Raketin', yer: 1,
    esya: [{ k: 'duz', t: 'Klasik', a: 'Sade', n: 0 }, { k: 'halka', t: 'Halka', a: 'Çift renk', n: 1 }, { k: 'yildiz', t: 'Yıldız', a: 'Işıltılı', n: 3 }, { k: 'kavun', t: 'Karpuz', a: 'Yaz havası', n: 5 }, { k: 'altin', t: 'Altın', a: 'Parlak', n: 7 }, { k: 'galaksi', t: 'Gece göğü', a: 'Son rakibin ödülü', n: 11 }],
    guc: [{ k: 'boy', t: 'Raket boyu', a: '+%3 büyüklük' }, { k: 'guc', t: 'Vuruş', a: '+%5 hız' }] },
};
export const lig = (id) => { const L = LIG[id], v = oku('lig-' + id, null) || { k: 0, sec: [], guc: {} }; if (!v.sec.length && L.yer) v.sec = [L.esya[0].k]; return v; };
export const ligYaz = (id, v) => yaz('lig-' + id, v), FIYAT = (n) => 60 + n * 45, ENCOK = 8;
export const donanim = (id) => { const v = lig(id), L = LIG[id]; return { sec: v.sec, guc: v.guc, acik: L.esya.filter((e) => e.n <= v.k).map((e) => e.k) }; };
// maç bitti: ödülü yazar ve sonuç ekranında göstermek için döner
export function odul(id, { n, kazandi, online }) { const L = LIG[id]; if (!L) return null; const o = { altin: online ? (kazandi ? 40 : 20) : kazandi ? 40 + n * 12 : 12, esya: null }; if (!online && kazandi) { const v = lig(id); if (n === v.k && v.k < L.ad.length) { v.k++; o.esya = L.esya.find((e) => e.n === v.k) || null; ligYaz(id, v); } else o.altin = Math.round(o.altin * 0.4); } altinEkle(o.altin); return o; }
