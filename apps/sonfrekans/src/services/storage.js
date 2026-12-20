// Cihazda kayıt (sunucu yok): oyun durumu ve ayarlar
import AsyncStorage from '@react-native-async-storage/async-storage';

const GAME = 'sonfrekans:game:v1';
const SETTINGS = 'sonfrekans:settings:v1';

export async function loadGame() {
  try { const s = await AsyncStorage.getItem(GAME); return s ? JSON.parse(s) : null; } catch { return null; }
}
export async function saveGame(state) {
  try { await AsyncStorage.setItem(GAME, JSON.stringify(state)); } catch { /* kayıt başarısız: oyun devam eder */ }
}
export async function clearGame() { try { await AsyncStorage.removeItem(GAME); } catch { /* yok */ } }
export async function loadSettings() {
  try { const s = await AsyncStorage.getItem(SETTINGS); return s ? JSON.parse(s) : {}; } catch { return {}; }
}
export async function saveSettings(v) { try { await AsyncStorage.setItem(SETTINGS, JSON.stringify(v)); } catch { /* yok */ } }
