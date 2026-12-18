// Ödüllü reklam: sadece oyuncu düğmeye basınca. Şimdilik deneme sürümü (gerçek reklam yok).
// Play Store sürümünde burası AdMob ödüllü reklamına bağlanacak.
export function showRewarded(onReward) {
  const w = document.createElement('div');
  w.className = 'adfake';
  w.innerHTML = '<div><b>Reklam</b><small>Deneme sürümü: gerçek reklam yok</small><i id="adn">2</i></div>';
  document.body.appendChild(w);
  let n = 2;
  const id = setInterval(() => {
    n--; const el = w.querySelector('#adn'); if (el) el.textContent = String(n);
    if (n <= 0) { clearInterval(id); w.remove(); onReward(); }
  }, 700);
}
