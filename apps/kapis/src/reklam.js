// Reklamlar. Şimdilik Google'ın herkese açık DENEME kimlikleri: gerçek para kazandırmaz, gerçek reklam gibi görünür.
// Yayına çıkarken: AdMob'da uygulama açılır, aşağıdaki iki kimlik ve AndroidManifest'teki uygulama kimliği değişir, TEST false yapılır.
import { reklamsiz } from '../../../src/parti/kasa.js';
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
const TEST = true, ID = { banner: 'ca-app-pub-3940256099942544/9214589741', gecis: 'ca-app-pub-3940256099942544/1033173712', odul: 'ca-app-pub-3940256099942544/5224354917' };
// Bant yerel bir görünümdür: sayfa değişse de ekranda kalır. Bu yüzden her sayfa açılışında durumu bilinmez (null) sayılır ve gerekmiyorsa kapatılır.
let ready = null, istek = false, acik = null; const KOK = document.documentElement, yer = (h) => { KOK.style.setProperty('--rkh', h + 'px'); KOK.classList.toggle('rk', h > 0); };
const init = () => (ready ||= (async () => { AdMob.addListener('bannerAdSizeChanged', (b) => { if (acik && b?.height > 0) yer(Math.ceil(b.height) + 6); }); AdMob.addListener('bannerAdFailedToLoad', () => { if (acik) yer(0); }); await AdMob.initialize({ initializeForTesting: TEST }); try { const c = await AdMob.requestConsentInfo(); if (c.isConsentFormAvailable && c.status === 'REQUIRED') await AdMob.showConsentForm(); } catch { /* izin formu yoksa sürer */ } })());
const mem = (k, v) => { try { if (v === undefined) return +(localStorage.getItem(k) || 0); localStorage.setItem(k, v); } catch { /* yok */ } return 0; };
// yan tutulan telefonda ekran çok alçak: orada bant hiç gösterilmez
async function uygula() {
  const on = istek && !reklamsiz() && innerHeight >= 480; if (on === acik) return; acik = on; yer(on ? 66 : 0);
  if (!on) { try { await AdMob.removeBanner(); } catch { /* açık bant yoktu */ } return; }
  try { await init(); if (!acik) return; await AdMob.showBanner({ adId: ID.banner, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0, isTesting: TEST }); if (!acik) await AdMob.removeBanner(); } catch { if (acik) yer(0); /* reklam gelmezse oyun etkilenmez */ }
}
export const ads = {
  banner(on) { istek = !!on; uygula(); },
  // ödüllü reklam: yalnız oyuncu düğmeye basarsa. Sonuna kadar izlendiyse true döner.
  async odul() { try { await init(); await AdMob.prepareRewardVideoAd({ adId: ID.odul, isTesting: TEST }); const r = await AdMob.showRewardVideoAd(); return !!r; } catch { return false; } },
  // yalnız maç aralarında: ilk maçtan sonra yok, sonra 2 maçta bir ve en az 3 dakika arayla. Elmasla ya da sıralama ödülüyle reklamsız süresi olanlarda banner ve ara reklam yok
  async between() { if (reklamsiz()) return; const n = mem('rk-n') + 1; mem('rk-n', n); if (n < 2 || n % 2 || Date.now() - mem('rk-t') < 180000) return; try { await init(); await AdMob.prepareInterstitial({ adId: ID.gecis, isTesting: TEST }); await AdMob.showInterstitial(); mem('rk-t', Date.now()); } catch { /* yok */ } },
};
// telefon dönünce bandın eni değişir: kaldırılıp yeni ene göre yeniden istenir
let en = innerWidth, zd = 0; addEventListener('resize', () => { if (Math.abs(innerWidth - en) < 60) return; en = innerWidth; clearTimeout(zd); zd = setTimeout(async () => { if (acik) { acik = null; yer(0); try { await AdMob.removeBanner(); } catch { /* yok */ } } uygula(); }, 350); });
