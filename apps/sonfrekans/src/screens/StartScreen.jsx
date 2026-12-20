// Giriş: hikâye, başlangıç şehri seçimi, devam et
import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import Animated, { FadeIn, FadeInDown, useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { STARTS } from '../data/places';
import { t, tx, getLang, setLang } from '../i18n';

const INTRO = {
  tr: 'Bir gün bütün şebekeler sustu. Telefonlar, internet, televizyon... hepsi.\n\n40 gün sonra, bodrumda bulduğun eski bir radyo cızırdadı:\n\n"Beni duyan varsa... ben Ela. Kuzeye gidiyorum."\n\nKız kardeşinin sesi. Ve sinyal her gün biraz daha uzaklaşıyor.',
  en: 'One day every network went silent. Phones, internet, TV... all of it.\n\n40 days later, an old radio in the basement crackled:\n\n"If anyone can hear me... this is Ela. I\'m heading north."\n\nYour sister\'s voice. And the signal drifts further every day.',
};

function Blink({ children, style }) {
  const o = useSharedValue(1);
  useEffect(() => { o.value = withRepeat(withTiming(0.25, { duration: 900 }), -1, true); }, [o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.Text style={[style, a]}>{children}</Animated.Text>;
}

export default function StartScreen({ hasSave, onContinue, onNew }) {
  const [, re] = useState(0);
  const [pick, setPick] = useState(false);
  const lang = getLang();
  return (
    <ScrollView style={st.root} contentContainerStyle={st.c}>
      <Pressable style={st.lang} onPress={() => { setLang(lang === 'tr' ? 'en' : 'tr'); re((v) => v + 1); }}><Text style={st.lt}>{lang === 'tr' ? 'EN' : 'TR'}</Text></Pressable>
      <Blink style={st.freq}>● 147.320 MHz</Blink>
      <Animated.Text entering={FadeIn.duration(1200)} style={st.title}>SON{'\n'}FREKANS</Animated.Text>
      <Animated.Text entering={FadeIn.delay(500).duration(1400)} style={st.intro}>{INTRO[lang]}</Animated.Text>
      {!pick ? (
        <Animated.View entering={FadeInDown.delay(1200)} style={{ gap: 10, width: '100%' }}>
          {hasSave && <Pressable style={st.main} onPress={onContinue}><Text style={st.mt}>{t('cont')}</Text></Pressable>}
          <Pressable style={hasSave ? st.sec : st.main} onPress={() => setPick(true)}><Text style={st.mt}>{t('newGame')}</Text></Pressable>
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInDown} style={{ gap: 8, width: '100%' }}>
          <Text style={st.q}>{t('pickStart')}</Text>
          {STARTS.map((c) => (
            <Pressable key={c.id} style={st.city} onPress={() => onNew(c.id)}>
              <Text style={st.ct}>{tx(c.name)}</Text>
              <Text style={st.cc}>{c.lat.toFixed(2)}°, {c.lon.toFixed(2)}°</Text>
            </Pressable>
          ))}
        </Animated.View>
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#05090d' },
  c: { padding: 26, paddingTop: 60, alignItems: 'center', gap: 18 },
  lang: { position: 'absolute', right: 16, top: 16, borderWidth: 1, borderColor: '#2c6e58', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  lt: { color: '#7fe3ff', fontWeight: '800' },
  freq: { color: '#ff4a4a', fontFamily: 'monospace', letterSpacing: 3 },
  title: { color: '#e9fbff', fontSize: 54, fontWeight: '900', letterSpacing: 6, textAlign: 'center', lineHeight: 58, textShadowColor: '#2c6e58', textShadowRadius: 18 },
  intro: { color: '#a9c9bf', fontSize: 15, lineHeight: 23, textAlign: 'left', width: '100%' },
  main: { backgroundColor: '#1f6b55', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  sec: { backgroundColor: '#0b1a17', borderRadius: 12, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: '#2c6e58' },
  mt: { color: '#fff', fontWeight: '900', letterSpacing: 3, fontSize: 16 },
  q: { color: '#7fe3ff', fontWeight: '800', marginBottom: 4 },
  city: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0b1a17', borderRadius: 10, padding: 14, borderWidth: 1, borderColor: '#163a31' },
  ct: { color: '#e9fbff', fontWeight: '800', fontSize: 15 },
  cc: { color: '#3f8c74', fontFamily: 'monospace', fontSize: 12 },
});
