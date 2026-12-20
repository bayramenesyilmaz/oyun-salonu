// Başlangıç noktaları ve hikâyenin varış yeri (gerçek koordinatlar)
export const STARTS = [
  { id: 'ist', name: { tr: 'İstanbul', en: 'Istanbul' }, lat: 41.01, lon: 28.97 },
  { id: 'lis', name: { tr: 'Lizbon', en: 'Lisbon' }, lat: 38.72, lon: -9.14 },
  { id: 'cai', name: { tr: 'Kahire', en: 'Cairo' }, lat: 30.04, lon: 31.24 },
  { id: 'nyc', name: { tr: 'New York', en: 'New York' }, lat: 40.71, lon: -74.0 },
  { id: 'rio', name: { tr: 'Rio de Janeiro', en: 'Rio de Janeiro' }, lat: -22.91, lon: -43.17 },
  { id: 'mum', name: { tr: 'Mumbai', en: 'Mumbai' }, lat: 19.08, lon: 72.88 },
  { id: 'tok', name: { tr: 'Tokyo', en: 'Tokyo' }, lat: 35.68, lon: 139.69 },
  { id: 'cpt', name: { tr: 'Cape Town', en: 'Cape Town' }, lat: -33.92, lon: 18.42 },
];
// Ela'nın sinyalinin başladığı yerler (oyuncudan uzak olan seçilir)
export const ELA_STARTS = [
  { lat: 59.33, lon: 18.07 }, // Stockholm
  { lat: 55.75, lon: 37.62 }, // Moskova
  { lat: 52.52, lon: 13.4 }, // Berlin
  { lat: 53.35, lon: -6.26 }, // Dublin
  { lat: 60.17, lon: 24.94 }, // Helsinki
  { lat: 64.15, lon: -21.94 }, // Reykjavik
];
// Kuzeydeki "kasa": Ela'nın gittiği yer
export const VAULT = { lat: 78.24, lon: 15.49 };
export const ELA_SPEED_KM = 22; // günlük
