// Web önizlemesi: reklam yok (ads.js sahte reklamla devam eder)
export async function init() {}
export function preload() {}
export function showRewarded(_unit, onReward) { if (onReward) onReward(); return Promise.resolve('rewarded'); }
