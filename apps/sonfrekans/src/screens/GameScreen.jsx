// Ana oyun ekranı: üst bar, ortada harita, altta olay kartı / paneller, eylem çubuğu ve 4'lü navigasyon
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import TopBar from '../components/TopBar';
import WorldMap from '../components/WorldMap';
import EventCard from '../components/EventCard';
import BottomNav from '../components/BottomNav';
import { VehiclePanel, InventoryPanel, RadioPanel } from '../components/Panels';
import * as G from '../game/engine';
import { saveGame } from '../services/storage';
import { showRewarded } from '../services/ads';
import { t, getLang } from '../i18n';
import { norm360 } from '../utils/geoMath';

export default function GameScreen({ initial, onExit }) {
  const sRef = useRef(initial);
  const s = sRef.current;
  const [, setVer] = useState(0);
  const [tab, setTab] = useState('map');
  const [pos, setPos] = useState(initial.pos);
  const [moving, setMoving] = useState(false);
  const [result, setResult] = useState(null);
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);
  const toastT = useRef(0);

  const commit = useCallback(() => { setVer((v) => v + 1); saveGame(sRef.current); }, []);
  const say = (m) => { setToast(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(null), 2600); };

  // yolculuk animasyonu: ikon rota boyunca kayar
  const animate = (path, done) => {
    setMoving(true);
    const t0 = Date.now(), dur = 1100, n = path.length - 1;
    const step = () => {
      const u = Math.min(1, (Date.now() - t0) / dur), f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
      const a = path[i], b = path[Math.min(n, i + 1)];
      setPos({ lat: a.lat + (b.lat - a.lat) * k, lon: a.lon + (b.lon - a.lon) * k });
      if (u < 1) requestAnimationFrame(step); else { setPos({ ...sRef.current.pos }); setMoving(false); done && done(); }
    };
    requestAnimationFrame(step);
  };
  const afterTravel = (r) => {
    if (!r) return;
    const msg = r.stop === 'coast' ? t('coastMsg') : r.stop === 'shore' ? t('shoreMsg') : r.stop === 'nofuel' ? t('nofuelMsg') : r.stop === 'inland' ? t('inlandMsg') : null;
    say(`+${r.km} km${msg ? ' · ' + msg : ''}`);
  };

  const travel = () => {
    if (moving || s.event) return;
    setTab('map');
    const r = G.travel(s); commit();
    if (r && r.path.length > 1) animate(r.path, () => afterTravel(r)); else afterTravel(r);
  };
  const rest = () => { const rain = G.rest(s); commit(); say(rain ? '+12❤️ · +4💧' : '+12❤️'); };
  const search = () => { const g = G.scavenge(s); commit(); if (g) say(Object.entries(g).filter(([k, v]) => v && k !== 'gainCar').map(([k, v]) => `+${v} ${t(k)}`).join(' · ') + (g.gainCar ? ' · 🚙!' : '') || '—'); };
  const turn = (d) => { s.heading = norm360(Math.round((s.heading + d) / 5) * 5); commit(); };
  const toSignal = () => { if (s.est) { s.heading = Math.round(s.est.bearing); commit(); } };

  const choose = (i) => { const out = G.choose(s, i); commit(); if (out) setResult(out); };
  const ad = async (fn) => {
    setBusy(true);
    const r = await showRewarded(() => { fn(); commit(); });
    setBusy(false);
    if (r === 'unavailable') say('Reklam şu an hazır değil, birazdan tekrar dene.');
  };
  const emergency = () => ad(() => { G.rewardEmergency(s); say('📡 +20⛽ +8💧 +8🥫'); });
  const clearFreq = () => ad(() => { G.rewardClearFreq(s); say(`📡 ${t('exact')}: ${Math.round(s.est.bearing)}° · ${Math.round(s.est.km)} km`); });
  const fast = () => ad(() => {
    const rs = G.rewardFastTravel(s); const path = rs.filter(Boolean).flatMap((r) => r.path); setTab('map');
    if (path.length > 1) animate(path, () => say(`⏩ +${rs.reduce((a, r) => a + (r ? r.km : 0), 0)} km`));
  });
  const switchV = (v) => { if (G.switchVehicle(s, v)) { commit(); say(`${G.VEHICLES[v].icon} ${t(v)}`); } else say(t('cantSwitch')); };
  const use = (k) => { if (k === 'medkit' && G.useMedkit(s)) { commit(); say('+40❤️'); } };

  useEffect(() => { saveGame(s); }, []); // ilk kayıt

  const dist = G.elaDistance(s);
  const showEvent = !!s.event || !!result;
  const over = s.status !== 'play';

  return (
    <View style={st.root}>
      <TopBar s={s} dist={dist} />
      <View style={st.mid}>
        <WorldMap s={s} pos={pos} />
        {toast && <Animated.Text entering={FadeIn} exiting={FadeOut} style={st.toast}>{toast}</Animated.Text>}
        {!showEvent && tab === 'vehicle' && <VehiclePanel s={s} onSwitch={switchV} />}
        {!showEvent && tab === 'inv' && <InventoryPanel s={s} onUse={use} />}
        {!showEvent && tab === 'radio' && <RadioPanel s={s} lang={getLang()} onClear={clearFreq} onFast={fast} busy={busy} />}
        {showEvent && !moving && <EventCard s={s} result={result} critical={G.isCritical(s)} onChoose={choose} onEmergency={emergency} onClose={() => { setResult(null); commit(); }} />}
        {over && !showEvent && (
          <View style={st.over}>
            <Text style={st.ot}>{s.status === 'won' ? t('won') : t('dead')}</Text>
            <Text style={st.os}>{t('day')} {s.day} · {t('clues')} {s.clues}</Text>
            {s.status === 'won' && <Text style={st.story}>{getLang() === 'tr' ? 'Ela buzların ortasındaki kapının önünde, elinde telsizle bekliyordu. "Geleceğini biliyordum," dedi. Arkasındaki çelik kapı aralıktı... (Devamı: 2. Bölüm)' : 'Ela was waiting at the door in the ice, radio in hand. "I knew you would come," she said. The steel door behind her was ajar... (To be continued)'}</Text>}
            <Pressable style={st.ob} onPress={onExit}><Text style={st.obt}>{t('newGame')}</Text></Pressable>
          </View>
        )}
      </View>
      {!showEvent && !over && (
        <View style={st.actions}>
          <View style={st.arow}>
            <Pressable style={st.sm} onPress={() => turn(-15)}><Text style={st.smt}>⟲ 15°</Text></Pressable>
            <Pressable style={st.sm} onPress={() => turn(-5)}><Text style={st.smt}>◀</Text></Pressable>
            <Pressable style={[st.sm, st.sig]} onPress={toSignal}><Text style={[st.smt, { color: '#ff8a8a' }]}>📡 {t('toSignal')}</Text></Pressable>
            <Pressable style={st.sm} onPress={() => turn(5)}><Text style={st.smt}>▶</Text></Pressable>
            <Pressable style={st.sm} onPress={() => turn(15)}><Text style={st.smt}>15° ⟳</Text></Pressable>
          </View>
          <View style={st.arow}>
            <Pressable style={st.side} disabled={moving} onPress={search}><Text style={st.sidet}>🔦 {t('search')}</Text></Pressable>
            <Pressable style={[st.go, moving && { opacity: 0.5 }]} disabled={moving} onPress={travel}><Text style={st.got}>{t('go')}</Text><Text style={st.gos}>{G.VEHICLES[s.vehicle].icon} {t(s.vehicle)}</Text></Pressable>
            <Pressable style={st.side} disabled={moving} onPress={rest}><Text style={st.sidet}>⛺ {t('rest')}</Text></Pressable>
          </View>
        </View>
      )}
      <BottomNav tab={tab} onTab={(x) => setTab(tab === x && x !== 'map' ? 'map' : x)} radioAlert={s.signal < 15} />
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#05090d' },
  mid: { flex: 1 },
  toast: { position: 'absolute', top: 12, alignSelf: 'center', backgroundColor: 'rgba(6,13,12,0.92)', color: '#e9fbff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#2c6e58', fontSize: 13, fontWeight: '700', overflow: 'hidden', maxWidth: '92%', textAlign: 'center' },
  actions: { backgroundColor: '#060d0c', borderTopWidth: 1, borderColor: '#163a31', padding: 8, gap: 8 },
  arow: { flexDirection: 'row', gap: 6, alignItems: 'stretch' },
  sm: { flex: 1, backgroundColor: '#0b1a17', borderRadius: 8, paddingVertical: 8, alignItems: 'center', borderWidth: 1, borderColor: '#163a31' },
  sig: { flex: 2, borderColor: '#5a2a2a' },
  smt: { color: '#bfeee0', fontSize: 12, fontWeight: '700' },
  side: { flex: 1, backgroundColor: '#0b1a17', borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#163a31' },
  sidet: { color: '#bfeee0', fontWeight: '800', fontSize: 13 },
  go: { flex: 1.6, backgroundColor: '#1f6b55', borderRadius: 12, alignItems: 'center', paddingVertical: 10 },
  got: { color: '#fff', fontWeight: '900', fontSize: 17, letterSpacing: 2 },
  gos: { color: '#bfffe8', fontSize: 11 },
  over: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(3,6,8,0.9)', alignItems: 'center', justifyContent: 'center', padding: 30, gap: 12 },
  ot: { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  os: { color: '#7fe3ff' },
  story: { color: '#bcd8cf', textAlign: 'center', lineHeight: 21 },
  ob: { backgroundColor: '#1f6b55', paddingHorizontal: 26, paddingVertical: 14, borderRadius: 12, marginTop: 10 },
  obt: { color: '#fff', fontWeight: '900', letterSpacing: 2 },
});
