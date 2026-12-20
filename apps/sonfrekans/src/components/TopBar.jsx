// Üst durum barı: gün, hava, mesafe, sinyal, kaynaklar, pusula
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Polygon, G } from 'react-native-svg';
import { t } from '../i18n';
import { compassLabel } from '../utils/geoMath';
import { MAX } from '../game/engine';
import { getLang } from '../i18n';

const WICON = { clear: '☀️', cloud: '☁️', rain: '🌧️', storm: '⛈️', snow: '❄️', fog: '🌫️' };

function Bar({ icon, label, v, max, color }) {
  const pct = Math.max(0, Math.min(1, v / max)), low = pct < 0.2;
  return (
    <View style={st.bar}>
      <Text style={[st.bl, low && st.low]}>{icon} {label} <Text style={st.bv}>{Math.round(v)}</Text></Text>
      <View style={st.track}><View style={[st.fill, { width: `${pct * 100}%`, backgroundColor: low ? '#ff4a4a' : color }]} /></View>
    </View>
  );
}

export function Compass({ heading, est, size = 46 }) {
  const r = size / 2;
  return (
    <Svg width={size} height={size} viewBox={`${-r} ${-r} ${size} ${size}`}>
      <Circle r={r - 2} fill="#071311" stroke="#2c6e58" strokeWidth={1.5} />
      {[0, 90, 180, 270].map((a) => <Line key={a} x1={0} y1={-(r - 3)} x2={0} y2={-(r - 8)} stroke="#3f8c74" strokeWidth={2} transform={`rotate(${a})`} />)}
      {est != null && <G transform={`rotate(${est})`}><Polygon points={`0,${-(r - 2)} 4,${-(r - 10)} -4,${-(r - 10)}`} fill="#ff3b3b" /></G>}
      <G transform={`rotate(${heading})`}><Polygon points={`0,${-(r - 9)} 5,4 0,1 -5,4`} fill="#e9fbff" /></G>
    </Svg>
  );
}

export default function TopBar({ s, dist }) {
  const lang = getLang();
  return (
    <View style={st.wrap}>
      <View style={st.row}>
        <Text style={st.day}>{t('day')} {s.day}</Text>
        <Text style={st.chip}>{WICON[s.weather]} {t(s.weather)}</Text>
        <Text style={st.chip}>📍 {s.est && s.est.exact ? Math.round(dist) : '~' + Math.round((s.est ? s.est.km : dist) / 10) * 10} km</Text>
        <Text style={[st.chip, { color: s.signal < 20 ? '#ff6b6b' : s.signal < 50 ? '#ffd27a' : '#7dffb0' }]}>📶 {s.signal}%</Text>
        <View style={st.comp}><Compass heading={s.heading} est={s.est ? s.est.bearing : null} size={40} /><Text style={st.cl}>{Math.round(s.heading)}° {compassLabel(s.heading, lang)}</Text></View>
      </View>
      <View style={st.row}>
        <Bar icon="💧" label={t('water')} v={s.res.water} max={MAX.water} color="#4ab8ff" />
        <Bar icon="🥫" label={t('food')} v={s.res.food} max={MAX.food} color="#ffb14a" />
        <Bar icon="⛽" label={t('fuel')} v={s.res.fuel} max={MAX.fuel} color="#d6d65a" />
        <Bar icon="❤️" label={t('hp')} v={s.res.hp} max={MAX.hp} color="#ff5a7a" />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { backgroundColor: '#060d0c', borderBottomWidth: 1, borderColor: '#163a31', paddingHorizontal: 10, paddingBottom: 6, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  day: { color: '#e9fbff', fontWeight: '900', fontSize: 15, letterSpacing: 1 },
  chip: { color: '#bfeee0', fontSize: 12, backgroundColor: '#0b1a17', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, overflow: 'hidden', fontFamily: 'monospace' },
  comp: { marginLeft: 'auto', alignItems: 'center' },
  cl: { color: '#7fe3ff', fontSize: 9, fontFamily: 'monospace' },
  bar: { flex: 1 },
  bl: { color: '#9cc9bb', fontSize: 10 },
  bv: { color: '#fff', fontWeight: '800' },
  low: { color: '#ff6b6b' },
  track: { height: 4, backgroundColor: '#12221f', borderRadius: 2, marginTop: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
});
