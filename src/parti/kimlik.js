// Oyuncunun kendisi: ad, renk, avatar, çerçeve, hakkında yazısı, ülke. Bu telefonda saklanır; değişince profil olarak veritabanına da yazılır.
// Kimseye ad sorulmaz: ilk açılışta avatarına uyan bir kullanıcı adı verilir, Profil'den değişir.
const rd = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
export const ULKE = [['TR', 'Türkiye'], ['AZ', 'Azerbaycan'], ['DE', 'Almanya'], ['KK', 'Kuzey Kıbrıs'], ['NL', 'Hollanda'], ['FR', 'Fransa'], ['AT', 'Avusturya'], ['BE', 'Belçika'], ['CH', 'İsviçre'], ['GB', 'Birleşik Krallık'], ['US', 'ABD'], ['KZ', 'Kazakistan'], ['UZ', 'Özbekistan'], ['TM', 'Türkmenistan'], ['KG', 'Kırgızistan'], ['BG', 'Bulgaristan'], ['MK', 'Kuzey Makedonya'], ['XX', 'Başka bir yer']];
export const ulkeAd = (k) => ULKE.find((u) => u[0] === k)?.[1] || '';
const ILK = [['kedi', 'Kedi'], ['tilki', 'Tilki'], ['ayi', 'Ayı'], ['tavsan', 'Tavşan']]; let ek = {}, ilk = 0, kt = 0;
const oku = () => { const k = { ...rd('kapis'), ...ek }; return { ad: (k.ad || rd('masa').nick || '').trim().slice(0, 12), renk: k.renk || 0, av: k.av || '', cr: k.cr || '', bio: (k.bio || '').slice(0, 160), ulke: k.ulke || (/^tr/i.test(navigator.language || '') ? 'TR' : '') }; };
export const kimim = () => { const k = oku(); if (k.ad) return k; const [a, t] = ILK[Math.floor(Math.random() * ILK.length)], b = ILK.find((x) => x[0] === k.av); ilk = 1; return kimlikYaz({ ad: (b ? b[1] : k.av ? 'Oyuncu' : t) + (1000 + Math.floor(Math.random() * 9000)), av: k.av || a, renk: k.renk || Math.floor(Math.random() * 7) }); };
export const ilkGelis = () => ilk;
export const kimlikYaz = (o) => { const y = { ...rd('kapis'), ...ek, ...o }; try { localStorage.setItem('kapis', JSON.stringify(y)); if (o.ad) localStorage.setItem('masa', JSON.stringify({ ...rd('masa'), nick: o.ad })); } catch { ek = { ...ek, ...o }; } profilKaydet(); return oku(); };
// art arda değişiklikler tek kayda toplanır; olmazsa bir sonraki açılışta yeniden denenir
export const profilKaydet = () => { clearTimeout(kt); kt = setTimeout(() => import('./bulut.js').then((m) => m.profilYaz()).catch(() => {}), 2500); };
export const engelli = (id) => (rd('engel')[id] ? 1 : 0), engelle = (id, v) => { const e = rd('engel'); if (v) e[id] = 1; else delete e[id]; try { localStorage.setItem('engel', JSON.stringify(e)); } catch { /* yok */ } };
