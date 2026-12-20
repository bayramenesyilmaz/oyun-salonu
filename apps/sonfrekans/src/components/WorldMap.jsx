// Taktik radar haritası: SVG kara şekilleri + rota + titreyen sinyal halkası
import React, { memo, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Path, Rect, Circle, Polyline, G, Polygon, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedProps, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LAND_PATH } from '../data/worldPath';
import { destination, toXY } from '../utils/geoMath';
import { VAULT } from '../data/places';
import { VEHICLES } from '../game/engine';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const ZOOMS = [4, 9, 20, 45, 110, 300];

// Dünya katmanı hiç değişmez: bir kez çizilir
const Land = memo(function Land({ sw }) {
  return <Path d={LAND_PATH} fill="#0d1916" stroke="#2c6e58" strokeWidth={sw} />;
});
const Grid = memo(function Grid({ step, sw }) {
  const lines = [];
  for (let x = 0; x <= 360; x += step) lines.push(<Line key={'x' + x} x1={x} y1={0} x2={x} y2={180} stroke="#12302a" strokeWidth={sw} />);
  for (let y = 0; y <= 180; y += step) lines.push(<Line key={'y' + y} x1={0} y1={y} x2={360} y2={y} stroke="#12302a" strokeWidth={sw} />);
  return <G>{lines}</G>;
});

function Pulse({ x, y, r, sw, color = '#ff3b3b' }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false); }, [p]);
  const ap = useAnimatedProps(() => ({ r: r * (0.3 + p.value * 1.7), strokeOpacity: 1 - p.value }), [r]);
  const ap2 = useAnimatedProps(() => ({ r: r * (0.3 + ((p.value + 0.5) % 1) * 1.7), strokeOpacity: 1 - ((p.value + 0.5) % 1) }), [r]);
  return (
    <G>
      <AnimatedCircle cx={x} cy={y} fill="none" stroke={color} strokeWidth={sw * 2} animatedProps={ap} />
      <AnimatedCircle cx={x} cy={y} fill="none" stroke={color} strokeWidth={sw * 1.4} animatedProps={ap2} />
      <Circle cx={x} cy={y} r={r * 0.18} fill={color} />
    </G>
  );
}

export default function WorldMap({ s, pos, onZoomText }) {
  const [size, setSize] = useState({ w: 360, h: 500 });
  const [zi, setZi] = useState(2);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [pinch0, setPinch0] = useState(null);
  const [tilt, setTilt] = useState(true);
  const span = ZOOMS[zi], k = span / size.w, vh = span * (size.h / size.w);
  const me = toXY(pos.lat, pos.lon);
  const cx = me.x + off.x, cy = me.y + off.y;
  const vb = `${cx - span / 2} ${cy - vh / 2} ${span} ${vh}`;

  const pan = Gesture.Pan().runOnJS(true).minDistance(8)
    .onChange((e) => setOff((o) => ({ x: o.x - e.changeX * k, y: o.y - e.changeY * k })));
  const pinch = Gesture.Pinch().runOnJS(true)
    .onStart(() => setPinch0(zi))
    .onUpdate((e) => { const z0 = pinch0 == null ? zi : pinch0; const nz = Math.max(0, Math.min(ZOOMS.length - 1, Math.round(z0 - Math.log2(e.scale) * 1.3))); if (nz !== zi) setZi(nz); });
  const dbl = Gesture.Tap().runOnJS(true).numberOfTaps(2).onEnd(() => setOff({ x: 0, y: 0 }));
  const g = Gesture.Simultaneous(pan, pinch, dbl);

  // bugünkü planlanan rota (kesikli)
  const plan = useMemo(() => {
    const km = VEHICLES[s.vehicle].km, pts = [];
    for (let d = 0; d <= km; d += km / 12) { const p = destination(pos.lat, pos.lon, s.heading, d), q = toXY(p.lat, p.lon); pts.push(`${q.x},${q.y}`); }
    return pts.join(' ');
  }, [pos.lat, pos.lon, s.heading, s.vehicle]);
  const trail = useMemo(() => s.trail.map((p) => { const q = toXY(p.lat, p.lon); return `${q.x},${q.y}`; }).join(' ') + ` ${me.x},${me.y}`, [s.trail, me.x, me.y]);
  const est = s.est ? destination(pos.lat, pos.lon, s.est.bearing, s.est.km) : null;
  const ep = est ? toXY(est.lat, est.lon) : null;
  const uncert = s.est ? Math.max(span * 0.03, (s.est.km * s.est.spread * 0.5) / 111) : 1;
  const vault = toXY(VAULT.lat, VAULT.lon);

  return (
    <GestureDetector gesture={g}>
      <View style={st.wrap}>
        <View style={tilt ? st.tilt : st.flat} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <Svg width="100%" height="100%" viewBox={vb} preserveAspectRatio="xMidYMid slice">
          <Rect x={-360} y={-90} width={1080} height={360} fill="#05090d" />
          <Grid step={span > 60 ? 15 : span > 15 ? 5 : 1} sw={k * 0.6} />
          <Land sw={k * 1.1} />
          {s.marks.map((m, i) => { const q = toXY(m.lat, m.lon); return <Circle key={i} cx={q.x} cy={q.y} r={k * 3} fill="#c8a24a" opacity={0.7} />; })}
          <Polyline points={trail} fill="none" stroke="#e0a84a" strokeWidth={k * 2} strokeOpacity={0.8} />
          {ep && <Line x1={me.x} y1={me.y} x2={ep.x} y2={ep.y} stroke="#ff3b3b" strokeOpacity={0.35} strokeWidth={k * 1.2} strokeDasharray={`${k * 3} ${k * 6}`} />}
          <Polyline points={plan} fill="none" stroke="#7fe3ff" strokeWidth={k * 2} strokeDasharray={`${k * 8} ${k * 6}`} />
          {ep && <Circle cx={ep.x} cy={ep.y} r={uncert} fill="#ff3b3b" fillOpacity={0.06} stroke="#ff3b3b" strokeOpacity={0.3} strokeWidth={k} />}
          {ep && <Pulse x={ep.x} y={ep.y} r={Math.max(k * 16, Math.min(uncert, k * 60))} sw={k} />}
          {s.clues >= 3 && <G><Circle cx={vault.x} cy={vault.y} r={k * 7} fill="none" stroke="#9fe6ff" strokeWidth={k * 1.5} /><Line x1={vault.x - k * 10} y1={vault.y} x2={vault.x + k * 10} y2={vault.y} stroke="#9fe6ff" strokeWidth={k} /><Line x1={vault.x} y1={vault.y - k * 10} x2={vault.x} y2={vault.y + k * 10} stroke="#9fe6ff" strokeWidth={k} /></G>}
          <G transform={`translate(${me.x} ${me.y}) rotate(${s.heading}) scale(${k})`}>
            <Circle r={16} fill="#7fe3ff" fillOpacity={0.12} />
            <Polygon points="0,-13 8,9 0,4 -8,9" fill="#e9fbff" stroke="#0a2a33" strokeWidth={1.5} />
          </G>
        </Svg>
        </View>
        {tilt && (
          <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs><LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#05090d" stopOpacity="1" /><Stop offset="0.28" stopColor="#05090d" stopOpacity="0.85" /><Stop offset="0.5" stopColor="#05090d" stopOpacity="0" /></LinearGradient></Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#sky)" />
          </Svg>
        )}
        {tilt && <View pointerEvents="none" style={st.beacon} />}
        <View style={st.zoom} pointerEvents="box-none">
          <Text style={[st.zb, { fontSize: 12 }]} onPress={() => setTilt(!tilt)}>{tilt ? '2D' : '3D'}</Text>
          <Text style={st.zb} onPress={() => setZi(Math.max(0, zi - 1))}>＋</Text>
          <Text style={st.zb} onPress={() => setZi(Math.min(ZOOMS.length - 1, zi + 1))}>－</Text>
          {(off.x !== 0 || off.y !== 0) && <Text style={st.zb} onPress={() => setOff({ x: 0, y: 0 })}>◎</Text>}
        </View>
        <Text style={st.scale}>{Math.round(span * 111 * Math.cos((pos.lat * Math.PI) / 180))} km</Text>
        {off.x === 0 && off.y === 0 && <Text style={st.veh}>{VEHICLES[s.vehicle].icon}</Text>}
      </View>
    </GestureDetector>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#05090d', overflow: 'hidden' },
  flat: { ...StyleSheet.absoluteFillObject },
  tilt: { position: 'absolute', left: '-45%', right: '-45%', top: '-30%', bottom: '-30%', transform: [{ perspective: 700 }, { rotateX: '58deg' }] },
  beacon: { position: 'absolute', left: '50%', top: '50%', width: 2, height: 46, marginLeft: -1, marginTop: -46, backgroundColor: 'rgba(127,227,255,0.55)' },
  zoom: { position: 'absolute', right: 10, top: 10, gap: 8 },
  zb: { width: 38, height: 38, lineHeight: 36, textAlign: 'center', color: '#bfeee0', fontSize: 20, backgroundColor: 'rgba(8,20,18,0.85)', borderRadius: 19, borderWidth: 1, borderColor: '#1f4a3e', overflow: 'hidden' },
  scale: { position: 'absolute', left: 10, bottom: 8, color: '#3f8c74', fontSize: 11, fontFamily: 'monospace' },
  veh: { position: 'absolute', left: '50%', top: '50%', marginLeft: 14, marginTop: -30, fontSize: 18 },
});
