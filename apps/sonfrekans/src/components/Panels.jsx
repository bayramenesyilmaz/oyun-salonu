// Araç, Envanter ve Radyo panelleri (haritanın üstünde açılır)
import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import Animated, { SlideInDown, useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { t, tx } from '../i18n';
import { VEHICLES } from '../game/engine';

function Sheet({ title, children }) {
  return (
    <Animated.View entering={SlideInDown.duration(260)} style={st.sheet}>
      <Text style={st.h}>{title}</Text>
      <ScrollView style={{ maxHeight: 300 }} contentContainerStyle={{ gap: 8 }}>{children}</ScrollView>
    </Animated.View>
  );
}

export function VehiclePanel({ s, onSwitch }) {
  const list = ['foot', 'car', 'raft', 'boat'];
  return (
    <Sheet title={t('tabVehicle')}>
      {list.map((v) => {
        const has = v === 'foot' || s.owned[v] > 0, V = VEHICLES[v], cur = s.vehicle === v;
        return (
          <Pressable key={v} disabled={!has || cur} onPress={() => onSwitch(v)} style={[st.row, cur && st.cur, !has && st.off]}>
            <Text style={st.big}>{V.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.name}>{t(v)} {cur ? '✓' : ''}</Text>
              <Text style={st.sub}>{V.km} km/{t('day').toLowerCase()} · {V.fuelPerKm ? `⛽ ${Math.round(V.fuelPerKm * 100)}/100km` : '⛽ 0'} · {V.terrain === 'sea' ? '🌊' : '⛰️'}</Text>
            </View>
            {v !== 'foot' && has && <Text style={st.hp}>{Math.round(s.owned[v])}%</Text>}
            {!has && <Text style={st.sub}>🔒</Text>}
          </Pressable>
        );
      })}
    </Sheet>
  );
}

export function InventoryPanel({ s, onUse }) {
  const items = [['medkit', '🩹'], ['tools', '🧰'], ['map', '🗺️']];
  return (
    <Sheet title={t('tabInv')}>
      {items.map(([k, icon]) => (
        <View key={k} style={st.row}>
          <Text style={st.big}>{icon}</Text>
          <Text style={[st.name, { flex: 1 }]}>{t(k)} ×{s.items[k] || 0}</Text>
          {k === 'medkit' && s.items.medkit > 0 && <Pressable style={st.use} onPress={() => onUse('medkit')}><Text style={st.ut}>{t('use')} +40❤️</Text></Pressable>}
        </View>
      ))}
      <Text style={st.h2}>{t('clues')}: {s.clues}</Text>
      <Text style={st.h2}>{t('diary')}</Text>
      {s.log.length === 0 && <Text style={st.sub}>—</Text>}
      {s.log.slice(0, 12).map((l, i) => <Text key={i} style={st.log}>{t('day')} {l.day} {l.icon} {tx(l.text)}</Text>)}
    </Sheet>
  );
}

function Static({ level }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: 300 }), -1, true); }, [p]);
  const bars = Array.from({ length: 28 }, (_, i) => i);
  return (
    <View style={st.wave}>
      {bars.map((i) => <WaveBar key={i} i={i} p={p} level={level} />)}
    </View>
  );
}
function WaveBar({ i, p, level }) {
  const seed = Math.sin(i * 12.9898) * 43758.5453 % 1;
  const a = useAnimatedStyle(() => {
    const clean = Math.sin(i * 0.45 + p.value * 3) * 0.5 + 0.5, noise = Math.abs(Math.sin(i * 7.1 + p.value * 40 + seed * 9));
    const v = (level / 100) * clean + (1 - level / 100) * noise;
    return { height: 6 + v * 46, opacity: 0.4 + v * 0.6 };
  }, [level]);
  return <Animated.View style={[st.wb, a, { backgroundColor: level > 50 ? '#7dffb0' : level > 20 ? '#ffd27a' : '#ff6b6b' }]} />;
}

const MSG = {
  tr: ['...ksşşş... beni duyan var mı...', 'Ben Ela... kuzeye gidiyorum...', '...soğuk... buz... kasa açık kalmalı...', 'Duyuyorsan... işaretleri takip et... kuş çizimleri...'],
  en: ['...kshhh... can anyone hear me...', 'This is Ela... heading north...', '...cold... ice... the vault must stay open...', 'If you hear me... follow the bird drawings...'],
};
export function RadioPanel({ s, lang, onClear, onFast, busy }) {
  const lines = MSG[lang === 'en' ? 'en' : 'tr'];
  const line = lines[Math.min(lines.length - 1, Math.floor(s.clues / 1.5) + (s.signal > 60 ? 1 : 0))];
  const garble = (txt) => txt.split('').map((c, i) => (c !== ' ' && Math.sin(i * 9.7 + s.day) * 50 + 50 > s.signal + 25 ? '░' : c)).join('');
  return (
    <Sheet title={`${t('tabRadio')} · 147.${String(320 + s.day * 7).slice(-3)} MHz`}>
      <Static level={s.signal} />
      <Text style={st.radio}>“{garble(line)}”</Text>
      <Text style={st.sub}>{t('signal')}: {s.signal}% · {s.est ? `${Math.round(s.est.bearing)}° ${s.est.exact ? t('exact') : '±' + Math.round((100 - s.signal) * 0.35) + '°'}` : ''}</Text>
      <Pressable disabled={busy} style={[st.adb]} onPress={onClear}><Text style={st.name}>📡 {t('clearFreq')}</Text><Text style={st.adsub}>▶ {t('clearFreqSub')}</Text></Pressable>
      <Pressable disabled={busy} style={[st.adb]} onPress={onFast}><Text style={st.name}>⏩ {t('fast')}</Text><Text style={st.adsub}>▶ {t('fastSub')}</Text></Pressable>
    </Sheet>
  );
}

const st = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(6,13,12,0.97)', borderTopLeftRadius: 18, borderTopRightRadius: 18, borderWidth: 1, borderColor: '#1f4a3e', padding: 14 },
  h: { color: '#7fe3ff', fontWeight: '900', letterSpacing: 2, marginBottom: 10, fontSize: 13 },
  h2: { color: '#7fe3ff', fontWeight: '800', marginTop: 6, fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#0b1a17', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#163a31' },
  cur: { borderColor: '#7fe3ff' },
  off: { opacity: 0.4 },
  big: { fontSize: 26 },
  name: { color: '#e9fbff', fontWeight: '800', fontSize: 15 },
  sub: { color: '#7fa79a', fontSize: 12 },
  hp: { color: '#ffd27a', fontWeight: '800' },
  use: { backgroundColor: '#1f6b55', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  ut: { color: '#fff', fontWeight: '800', fontSize: 12 },
  log: { color: '#a9c9bf', fontSize: 12, lineHeight: 17 },
  wave: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 58, gap: 3, backgroundColor: '#030807', borderRadius: 10 },
  wb: { width: 5, borderRadius: 2 },
  radio: { color: '#d9ffe9', fontFamily: 'monospace', fontSize: 14, lineHeight: 20 },
  adb: { backgroundColor: '#2a1410', borderColor: '#ff6b3b', borderWidth: 1, borderRadius: 10, padding: 12 },
  adsub: { color: '#ffb08a', fontSize: 11, marginTop: 2 },
});
