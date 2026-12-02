import React, { useEffect, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { Game, ROUND_MS, TARGETS } from '@/lib/game';
import { colors } from './ui';
export default function Road({ game }: { game: Game }) {
  const [progress] = useState(() => new Animated.Value(0));
  const [stripes] = useState(() => new Animated.Value(0));
  const [width, setWidth] = useState(320); const [height, setHeight] = useState(300);
  useEffect(() => {
    if (game.phase !== 'running') return;
    progress.setValue(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: ROUND_MS, easing: Easing.linear, useNativeDriver: true });
    animation.start(); return () => animation.stop();
  }, [game.round, game.startedAt, game.phase, progress]);
  useEffect(() => {
    if (game.phase !== 'running') return;
    const animation = Animated.loop(Animated.timing(stripes, { toValue: 1, duration: 700, easing: Easing.linear, useNativeDriver: true }));
    animation.start(); return () => { animation.stop(); stripes.setValue(0); };
  }, [game.phase, stripes]);
  const target = TARGETS.find(t => t.id === game.deck[game.round])!;
  return <View onLayout={e => { setWidth(e.nativeEvent.layout.width); setHeight(e.nativeEvent.layout.height); }} style={{ flex: 1, minHeight: 180, overflow: 'hidden', borderRadius: 26, backgroundColor: '#201735', borderWidth: 1, borderColor: colors.line }}>
    <Text style={{ color: colors.yellow, position: 'absolute', top: 16, left: 18 }}>✦</Text><Text style={{ color: colors.pink, position: 'absolute', top: 48, right: 25 }}>✧</Text>
    <View style={{ position: 'absolute', top: 38, left: 0, width: 0, height: 0, borderLeftWidth: width / 2, borderRightWidth: width / 2, borderBottomWidth: height + 20, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#3a2f51' }} />
    {[0, 1, 2, 3].map(i => <Animated.View key={i} style={{ position: 'absolute', width: 4 + i * 2, height: 15 + i * 7, backgroundColor: '#f6d7a2', left: width / 2 - 3, top: 50 + i * height / 4, opacity: .65, transform: [{ translateY: stripes.interpolate({ inputRange: [0, 1], outputRange: [0, height / 4] }) }] }} />)}
    <View style={{ position: 'absolute', bottom: 29, left: 22, right: 22, height: 3, backgroundColor: colors.pink }} />
    <Text style={{ position: 'absolute', bottom: 7, alignSelf: 'center', color: colors.pink, fontSize: 11, letterSpacing: 2 }}>FINISH LINE</Text>
    {game.phase !== 'feedback' && <Animated.View style={{ position: 'absolute', top: 32, left: width / 2 - 42, width: 84, height: 84, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, height - 155] }) }, { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [.35, 1.65] }) }] }}><Text style={{ fontSize: 70 }}>{target.emoji}</Text></Animated.View>}
    {game.phase === 'feedback' && <View style={{ position: 'absolute', inset: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: game.matched ? '#17382fea' : '#492139ea', gap: 8 }}><Text style={{ fontSize: 60 }}>{game.matched ? '⭐' : '💥'}</Text><Text style={{ fontSize: 29, fontWeight: '900', color: colors.text }}>{game.matched ? 'Nailed it! +1' : 'Bonk! Next face.'}</Text></View>}
  </View>;
}
