// En alttaki 4'lü navigasyon: Araç, Envanter, Radyo, Harita
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { t } from '../i18n';

const TABS = [['vehicle', '🚙', 'tabVehicle'], ['inv', '🎒', 'tabInv'], ['radio', '📻', 'tabRadio'], ['map', '🗺️', 'tabMap']];

export default function BottomNav({ tab, onTab, radioAlert }) {
  return (
    <View style={st.wrap}>
      {TABS.map(([id, icon, label]) => (
        <Pressable key={id} style={st.tab} onPress={() => onTab(id)}>
          <Text style={[st.icon, tab === id && st.on]}>{icon}</Text>
          <Text style={[st.label, tab === id && st.onl]}>{t(label)}</Text>
          {id === 'radio' && radioAlert && <View style={st.dot} />}
        </Pressable>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: '#060d0c', borderTopWidth: 1, borderColor: '#163a31', paddingBottom: 6 },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8 },
  icon: { fontSize: 20, opacity: 0.5 },
  on: { opacity: 1 },
  label: { color: '#5d8a7c', fontSize: 11, marginTop: 2 },
  onl: { color: '#7fe3ff', fontWeight: '800' },
  dot: { position: 'absolute', top: 6, right: '30%', width: 8, height: 8, borderRadius: 4, backgroundColor: '#ff3b3b' },
});
