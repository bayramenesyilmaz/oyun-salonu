const S = {
  day: ['GÜN', 'DAY'], go: ['YOLA ÇIK!', 'HIT THE ROAD!'], rest: ['Dinlen', 'Rest'], search: ['Ara', 'Search'],
  toSignal: ['Sinyale dön', 'Face signal'], map: ['Harita', 'Map'], bag: ['Çanta', 'Bag'], quests: ['Görevler', 'Quests'], radio: ['Radyo', 'Radio'],
  water: ['Su', 'Water'], food: ['Yiyecek', 'Food'], fuel: ['Yakıt', 'Fuel'], hp: ['Can', 'Health'],
  clear: ['Açık', 'Clear'], cloud: ['Bulutlu', 'Cloudy'], rain: ['Yağmur', 'Rain'], storm: ['Fırtına', 'Storm'], snow: ['Kar', 'Snow'], fog: ['Sis', 'Fog'],
  foot: ['Yaya', 'On foot'], car: ['Araba', 'Car'], raft: ['Sal', 'Raft'], boat: ['Tekne', 'Boat'],
  mapTitle: ['HARİTA', 'MAP'], mapHint: ['Gitmek istediğin yere dokun', 'Tap where you want to go'],
  emergency: ['📡 Acil durum sinyali', '📡 Emergency signal'], emergencySub: ['Reklam izle → +20 yakıt, +8 su, +8 yiyecek', 'Watch ad → +20 fuel, +8 water, +8 food'],
  clearFreq: ['Frekansı temizle', 'Clear the frequency'], clearFreqSub: ['Reklam izle → 3 gün net yön', 'Watch ad → exact direction for 3 days'],
  fast: ['Hızlı yolculuk', 'Fast travel'], fastSub: ['Reklam izle → 2 gün erzaksız yol', 'Watch ad → 2 days travel, no supplies'],
  ok: ['Devam', 'Continue'], medkit: ['İlk yardım', 'Medkit'], tools: ['Alet çantası', 'Toolkit'], mapItem: ['Deniz haritası', 'Sea chart'], dog: ['Pusula (köpek)', 'Compass (dog)'],
  use: ['Kullan', 'Use'], clues: ['İpucu', 'Clues'], diary: ['Yol günlüğü', 'Travel log'], noQuest: ['Henüz görev yok. Yolda insanlara yardım et!', 'No quests yet. Help people on the road!'],
  newGame: ['YENİ YOLCULUK', 'NEW JOURNEY'], cont: ['DEVAM ET', 'CONTINUE'], pickStart: ['Nerede uyandın?', 'Where did you wake up?'],
  won: ['ELA\'YI BULDUN!', 'YOU FOUND ELA!'], dead: ['YOLCULUK BİTTİ', 'JOURNEY OVER'],
  coastMsg: ['Kara bitti!', 'Land ends!'], shoreMsg: ['KARA! Tekneyi bırakıp yürüyorsun.', 'LAND HO! You leave the boat behind.'], nofuelMsg: ['Yakıt bitti!', 'Out of fuel!'], inlandMsg: ['Tekneyle karaya gidilmez!', 'Boats can\'t go inland!'],
  vehicle: ['Araç', 'Vehicle'], cantSwitch: ['Burada olmaz!', 'Not here!'], questDone: ['GÖREV TAMAM!', 'QUEST COMPLETE!'], km: ['km', 'km'], away: ['uzakta', 'away'],
  adNA: ['Reklam şu an hazır değil', 'Ad not ready'], tapSkip: ['dokun ▸', 'tap ▸'],
};
let L = 0;
try { L = (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 0 : 1; } catch { L = 0; }
export const lang = () => (L ? 'en' : 'tr');
export const setLang = (l) => { L = l === 'en' ? 1 : 0; };
export const t = (k) => (S[k] ? S[k][L] : k);
export const tx = (o) => (o ? o[L ? 'en' : 'tr'] || o.tr : '');
