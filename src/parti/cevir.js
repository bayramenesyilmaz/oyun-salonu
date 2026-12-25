// Ekranı çevirme düğmesi. Uygulamada kilidi eklenti değiştirir; tarayıcıda tam ekrana geçip kilitler. iPhone tarayıcısı izin vermez, orada düğme çıkmaz.
const o = window.screen?.orientation, el = document.documentElement;
if (!window.__cevir && matchMedia('(pointer:coarse)').matches && o?.lock && el.requestFullscreen) window.__cevir = async () => { const y = innerWidth > innerHeight ? 'portrait' : 'landscape'; try { if (!document.fullscreenElement) await el.requestFullscreen(); await o.lock(y); } catch { /* desteklenmiyor */ } };
