// Android/iOS: react-native-google-mobile-ads ile ödüllü reklam
import mobileAds, { RewardedAd, RewardedAdEventType, AdEventType } from 'react-native-google-mobile-ads';

let cached = null;
export async function init() { await mobileAds().initialize(); }

export function preload(unitId) {
  const ad = RewardedAd.createForAdRequest(unitId, { requestNonPersonalizedAdsOnly: true });
  cached = { ad, loaded: false };
  const off = ad.addAdEventListener(RewardedAdEventType.LOADED, () => { if (cached && cached.ad === ad) cached.loaded = true; off(); });
  ad.load();
}

export function showRewarded(unitId, onReward) {
  return new Promise((resolve) => {
    if (!cached || !cached.loaded) { preload(unitId); resolve('unavailable'); return; }
    const { ad } = cached; let earned = false;
    const offs = [
      ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { earned = true; }),
      ad.addAdEventListener(AdEventType.CLOSED, () => { offs.forEach((o) => o()); if (earned && onReward) onReward(); preload(unitId); resolve(earned ? 'rewarded' : 'closed'); }),
      ad.addAdEventListener(AdEventType.ERROR, () => { offs.forEach((o) => o()); preload(unitId); resolve('unavailable'); }),
    ];
    cached = null;
    ad.show().catch(() => { offs.forEach((o) => o()); preload(unitId); resolve('unavailable'); });
  });
}
