import React, { useEffect, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { Game, ROUND_MS, ALL_TARGETS } from '@/lib/game';
import { colors } from './ui';
export default function Road({ game, lyric }: { game: Game; lyric?: string }) {
  const [progress] = useState(() => new Animated.Value(0));
  const [burst] = useState(() => new Animated.Value(1));
  const [arrival] = useState(() => new Animated.Value(1));
  const [stripes] = useState(() => new Animated.Value(0));
  const [width, setWidth] = useState(320); const [height, setHeight] = useState(300);
  useEffect(() => {
    if (game.phase !== 'running') return;
    progress.setValue(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: game.waitForMatch ? 3000 : ROUND_MS, easing: Easing.linear, useNativeDriver: true });
    animation.start(); return () => animation.stop();
  }, [game.round, game.startedAt, game.phase, game.waitForMatch, progress]);
  useEffect(() => {
    if (game.phase !== 'running') return;
    const animation = Animated.loop(Animated.timing(stripes, { toValue: 1, duration: 700, easing: Easing.linear, useNativeDriver: true }));
    animation.start(); return () => { animation.stop(); stripes.setValue(0); };
  }, [game.phase, stripes]);
  useEffect(() => {
    if (!game.waitForMatch || !game.results.length) return;
    burst.setValue(0);
    const animation = Animated.timing(burst, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true });
    animation.start(); return () => animation.stop();
  }, [game.waitForMatch, game.results.length, burst]);
  useEffect(() => {
    if (!game.waitForMatch) return;
    arrival.setValue(0);
    const animation = Animated.timing(arrival, { toValue: 1, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true });
    animation.start(); return () => animation.stop();
  }, [game.waitForMatch, game.round, arrival]);
  const target = ALL_TARGETS.find(t => t.id === game.deck[game.round])!;
  return <View onLayout={e => { setWidth(e.nativeEvent.layout.width); setHeight(e.nativeEvent.layout.height); }} style={{ flex: 1, minHeight: 180, overflow: 'hidden', borderRadius: 26, backgroundColor: '#201735', borderWidth: 1, borderColor: colors.line }}>
    <Text style={{ color: colors.yellow, position: 'absolute', top: 16, left: 18 }}>✦</Text><Text style={{ color: colors.pink, position: 'absolute', top: 48, right: 25 }}>✧</Text>
    <View style={{ position: 'absolute', top: 38, left: 0, width: 0, height: 0, borderLeftWidth: width / 2, borderRightWidth: width / 2, borderBottomWidth: height + 20, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#3a2f51' }} />
    {[0, 1, 2, 3].map(i => <Animated.View key={i} style={{ position: 'absolute', width: 4 + i * 2, height: 15 + i * 7, backgroundColor: '#f6d7a2', left: width / 2 - 3, top: 50 + i * height / 4, opacity: .65, transform: [{ translateY: stripes.interpolate({ inputRange: [0, 1], outputRange: [0, height / 4] }) }] }} />)}
    <View style={{ position: 'absolute', bottom: 29, left: 22, right: 22, height: 3, backgroundColor: colors.pink }} />
    <Text style={{ position: 'absolute', bottom: 7, alignSelf: 'center', color: colors.pink, fontSize: 11, letterSpacing: 2 }}>FINISH LINE</Text>
    {(game.phase !== 'feedback' || game.waitForMatch) && <Animated.View style={{ position: 'absolute', opacity: game.waitForMatch ? arrival.interpolate({ inputRange: [0, 1], outputRange: [.25, 1] }) : 1, top: lyric ? 0 : 32, left: width / 2 - 60, width: 120, height: lyric ? 116 : 84, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: lyric ? [-25, Math.max(25, height - 158)] : [0, Math.max(0, height - 155)] }) }, { scale: progress.interpolate({ inputRange: [0, 1], outputRange: lyric ? [.35, 1.1] : [.35, 1.65] }) }] }}><Text style={{ fontSize: 70, fontWeight: '900', color: colors.mint }}>{target.emoji}</Text>{lyric && <Text style={{ color: colors.text, fontSize: 19, fontWeight: '700', textAlign: 'center' }}>{lyric}</Text>}</Animated.View>}
    {game.phase === 'feedback' && !game.waitForMatch && <View style={{ position: 'absolute', inset: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: game.matched ? '#17382fea' : '#492139ea', gap: 8 }}><Text style={{ fontSize: 60 }}>{game.matched ? '⭐' : '💥'}</Text><Text style={{ fontSize: 29, fontWeight: '900', color: colors.text }}>{game.matched ? 'Nailed it! +1' : 'Bonk! Next up.'}</Text></View>}
    {game.waitForMatch && <Animated.View pointerEvents="none" accessibilityLabel="Note matched" accessible={false} style={{ opacity: burst.interpolate({ inputRange: [0, .15, .65, 1], outputRange: [0, 1, 1, 0] }), position: 'absolute', top: 4, left: width / 2 - 42, width: 84, height: 44, alignItems: 'center', justifyContent: 'center', transform: [{ scale: burst.interpolate({ inputRange: [0, .3, 1], outputRange: [.8, 1.12, 1] }) }, { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, height - (lyric ? 220 : 155))] }) }] }}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => <View key={angle} style={{ position: 'absolute', left: 38 + Math.cos(angle * Math.PI / 180) * 33, top: 20 + Math.sin(angle * Math.PI / 180) * 19, width: 8, height: 4, borderRadius: 4, transform: [{ rotate: `${angle}deg` }], backgroundColor: angle % 90 === 0 ? '#70ef9a' : '#c5ffb5' }} />)}
      <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#215d42', borderWidth: 2, borderColor: '#70ef9a', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#a0ffb8', fontSize: 28, lineHeight: 32, fontWeight: '900' }}>✓</Text></View>
    </Animated.View>}
  </View>;
}
