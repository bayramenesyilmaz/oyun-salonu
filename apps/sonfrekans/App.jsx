import React, { useEffect, useState } from 'react';
import { View, StatusBar, StyleSheet, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import StartScreen from './src/screens/StartScreen';
import GameScreen from './src/screens/GameScreen';
import { loadGame, clearGame } from './src/services/storage';
import { initAds } from './src/services/ads';
import { newGame } from './src/game/engine';
import { getLang } from './src/i18n';

export default function App() {
  const [save, setSave] = useState(undefined);
  const [game, setGame] = useState(null);
  useEffect(() => { loadGame().then((g) => setSave(g && g.status === 'play' ? g : null)); initAds(); }, []);
  if (save === undefined) return <View style={st.root} />;
  return (
    <GestureHandlerRootView style={st.root}>
      <StatusBar barStyle="light-content" backgroundColor="#060d0c" />
      <View style={[st.root, Platform.OS === 'android' && { paddingTop: StatusBar.currentHeight || 0 }]}>
        {game ? (
          <GameScreen key={game.seed} initial={game} onExit={() => { clearGame(); setSave(null); setGame(null); }} />
        ) : (
          <StartScreen hasSave={!!save} onContinue={() => setGame(save)} onNew={(id) => setGame(newGame(id, getLang()))} />
        )}
      </View>
    </GestureHandlerRootView>
  );
}

const st = StyleSheet.create({ root: { flex: 1, backgroundColor: '#05090d' } });
