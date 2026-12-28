// Sesli anlatım: okuma bilmeyen çocuklar için yazıları telefonun kendi Türkçe sesi okur. Ses yoksa sessizce geçer.
import { TextToSpeech } from '@capacitor-community/text-to-speech';
export const anlat = { acik: true, var: null }; let no = 0;
const temiz = (s) => s.replace(/[…]/g, '.').replace(/(\d+) \/ (\d+)/g, '$2 taneden $1').replace(/SEVMEDİM/g, 'Sevmedim').replace(/\s+/g, ' ').trim();
// konuşma bitince true, okunamadıysa false döner
export async function oku(s, tiz = 1.25) { const b = ++no; if (!anlat.acik || !s || anlat.var === false) return false; try { await TextToSpeech.stop().catch(() => {}); if (b !== no) return true; if (anlat.var === null) { const { supported } = await TextToSpeech.isLanguageSupported({ lang: 'tr-TR' }); anlat.var = !!supported; if (!supported) return false; if (b !== no) return true; } await TextToSpeech.speak({ text: temiz(s), lang: 'tr-TR', rate: 0.95, pitch: tiz, volume: 1, category: 'ambient' }); return true; } catch { return false; } }
export const sus = () => { no++; if (anlat.var) TextToSpeech.stop().catch(() => {}); };
