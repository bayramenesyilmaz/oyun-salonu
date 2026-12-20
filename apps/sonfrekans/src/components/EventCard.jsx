// Alttan açılan olay kartı: 2-3 seçenek + kritik anda ödüllü reklam seçeneği
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { SlideInDown, FadeIn } from 'react-native-reanimated';
import { t, tx } from '../i18n';
import { eventDef, canChoose } from '../game/engine';

const NEED = { water: '💧', food: '🥫', fuel: '⛽' };

export default function EventCard({ s, critical, onChoose, onEmergency, result, onClose }) {
  const [busy, setBusy] = useState(false);
  if (result) {
    return (
      <Animated.View entering={FadeIn.duration(250)} style={st.card}>
        <Text style={st.res}>{tx(result.text)}</Text>
        <Pressable style={[st.btn, st.primary]} onPress={onClose}><Text style={st.bt}>{t('ok')}</Text></Pressable>
      </Animated.View>
    );
  }
  const ev = eventDef(s.event.id);
  return (
    <Animated.View entering={SlideInDown.springify().damping(16)} style={st.card}>
      <View style={st.head}><Text style={st.icon}>{ev.icon}</Text><Text style={st.title}>{tx(ev.title)}</Text></View>
      <Text style={st.text}>{tx(ev.text)}</Text>
      {ev.choices.map((c, i) => {
        const ok = canChoose(s, c), need = c.need ? Object.entries(c.need).map(([k, v]) => (k === 'item' ? '🧰' : `${NEED[k]}${v}`)).join(' ') : '';
        return (
          <Pressable key={i} disabled={!ok || busy} style={({ pressed }) => [st.btn, !ok && st.off, pressed && st.pr]} onPress={() => onChoose(i)}>
            <Text style={st.bt}>{tx(c.label)}</Text>{!!need && <Text style={st.need}>{need}</Text>}
          </Pressable>
        );
      })}
      {critical && (
        <Pressable disabled={busy} style={[st.btn, st.ad]} onPress={async () => { setBusy(true); await onEmergency(); setBusy(false); }}>
          <Text style={st.bt}>📡 {t('emergency')}</Text><Text style={st.adsub}>▶ {t('emergencySub')}</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const st = StyleSheet.create({
  card: { position: 'absolute', left: 10, right: 10, bottom: 10, backgroundColor: '#0a1412', borderRadius: 16, borderWidth: 1, borderColor: '#2c6e58', padding: 14, gap: 8, shadowColor: '#000', shadowOpacity: 0.6, shadowRadius: 20, elevation: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { fontSize: 30 },
  title: { color: '#fff', fontSize: 18, fontWeight: '900', flex: 1 },
  text: { color: '#bcd8cf', fontSize: 14, lineHeight: 20, marginBottom: 4 },
  btn: { backgroundColor: '#11241f', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: '#1f4a3e' },
  pr: { backgroundColor: '#1a3a31' },
  off: { opacity: 0.35 },
  bt: { color: '#e9fbff', fontSize: 15, fontWeight: '700' },
  need: { color: '#ffd27a', fontSize: 11, marginTop: 2 },
  ad: { backgroundColor: '#2a1410', borderColor: '#ff6b3b' },
  adsub: { color: '#ffb08a', fontSize: 11, marginTop: 2 },
  res: { color: '#e9fbff', fontSize: 15, lineHeight: 22 },
  primary: { backgroundColor: '#1f6b55', alignItems: 'center' },
});
