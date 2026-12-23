// Ödüllü reklam: yalnızca oyuncu isterse. Deneme sürümünde gerçek reklam yok; mağaza sürümünde AdMob'a bağlanacak.
export function showRewarded(onReward) {
  const w = document.createElement('div'); w.className = 'adfake'; w.innerHTML = '<div><small>REKLAM</small><b>Deneme sürümü</b><p>Burada gerçek reklam çıkacak</p><i>2</i></div>'; document.body.appendChild(w); let n = 2;
  const id = setInterval(() => { n--; w.querySelector('i').textContent = n; if (n <= 0) { clearInterval(id); w.remove(); onReward(); } }, 700);
}
