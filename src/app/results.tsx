import React from 'react';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Copy, Page, Panel, colors, styles } from '@/components/ui';
import { useSession } from '@/lib/session';
import { TARGETS } from '@/lib/game';
export default function Results() {
  const { results, connection } = useSession();
  const score = results.filter(r => r.passed).length;
  return <Page><Text style={{ fontSize: 62, textAlign: 'center' }}>{score >= 7 ? '🏆' : '🌟'}</Text><Copy title>That’s a wrap!</Copy><Panel><Text style={{ fontSize: 70, color: colors.yellow, fontWeight: '900', textAlign: 'center' }}>{score}<Text style={{ fontSize: 28, color: colors.muted }}>/{results.length}</Text></Text><Copy>Some faces landed. Some went bonk.</Copy></Panel>
    {results.map((r, i) => { const target = TARGETS.find(t => t.id === r.target)!; return <View key={i} style={styles.row}><Copy>{target.emoji} {target.name}</Copy><Text style={{ color: r.passed ? colors.mint : colors.muted }}>{r.passed ? '+1' : 'Miss'} · best {Math.round(r.best)}%</Text></View>; })}
    <Button title="One more run →" disabled={!connection} onPress={() => router.replace('/play')} /><Button title="Back to start" secondary onPress={() => router.replace('/')} /><Copy muted>Scores are just for this session. No photos or face measurements are saved with your results.</Copy>
  </Page>;
}
