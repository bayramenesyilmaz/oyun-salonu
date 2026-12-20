// Reklam katmanı: sadece ödüllü reklam (oyuncu kendi isteğiyle izler).
// Geliştirmede Google'ın resmi TEST kimlikleri kullanılır. Yayına çıkarken
// AD_UNITS.rewarded'ı kendi AdMob kimliğinle, app.json'daki androidAppId'yi de kendi uygulama kimliğinle değiştir.
import { Platform } from 'react-native';
import * as Native from './admob';

export const TEST_IDS = {
  androidAppId: 'ca-app-pub-3940256099942544~3347511713',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
};
export const AD_UNITS = { rewarded: __DEV__ ? TEST_IDS.rewarded : TEST_IDS.rewarded };

let ready = false;
export async function initAds() {
  if (Platform.OS === 'web') return;
  try { await Native.init(); ready = true; Native.preload(AD_UNITS.rewarded); } catch (e) { console.warn('reklam başlatılamadı', e); }
}

// Ödüllü reklam göster. onReward sadece reklam sonuna kadar izlenirse çağrılır.
// Dönen değer: 'rewarded' | 'closed' | 'unavailable'
export function showRewarded(onReward) {
  if (Platform.OS === 'web' || !ready) {
    // web/önizleme: sahte reklam (anında ödül)
    return new Promise((res) => setTimeout(() => { onReward && onReward(); res('rewarded'); }, 600));
  }
  return Native.showRewarded(AD_UNITS.rewarded, onReward);
}
