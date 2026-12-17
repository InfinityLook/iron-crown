let lastAdAt = 0;

export function canShowRewardedAd(cooldownMs = 15 * 60 * 1000) {
  return navigator.onLine && (Date.now() - lastAdAt >= cooldownMs);
}

export async function showRewardedAd() {
  if (!navigator.onLine) return false;
  lastAdAt = Date.now();
  return true; // Hook for AdMob / native bridge
}
