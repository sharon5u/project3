import React from 'react';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Copy, ErrorMessage, Page, Panel, colors, styles } from '@/components/ui';
import { useSession } from '@/lib/session';
import { ALL_TARGETS } from '@/lib/game';
export default function Results() {
  const { results, connection, mode, highScores, storageError } = useSession();
  const score = results.filter(r => r.passed).length;
  return <Page><Text style={{ fontSize: 62, textAlign: 'center' }}>{score === results.length && score > 0 ? '🏆' : '🌟'}</Text><Copy title>That’s a wrap!</Copy><Panel><Text style={{ fontSize: 70, color: colors.yellow, fontWeight: '900', textAlign: 'center' }}>{score}<Text style={{ fontSize: 28, color: colors.muted }}>/{results.length}</Text></Text><Copy>{mode === 'voice' ? 'Your voice took the scenic route.' : 'Some faces landed. Some went bonk.'}</Copy><Copy>★ Personal best: {highScores[mode]}/{mode === 'emoji' ? 5 : 7}</Copy></Panel>
    {results.map((r, i) => { const target = ALL_TARGETS.find(t => t.id === r.target)!; return <View key={i} style={styles.row}><Copy>{target.emoji} {target.name}</Copy><Text style={{ color: r.passed ? colors.mint : colors.muted }}>{r.passed ? '+1' : 'Miss'} · best {Math.round(r.best)}%</Text></View>; })}
    <ErrorMessage message={storageError} /><Button title="One more run →" disabled={mode === 'emoji' && !connection} onPress={() => router.replace(mode === 'voice' ? '/voice' : '/play')} /><Button title="Back to start" secondary onPress={() => router.replace('/')} /><Copy muted>Only your highest scores are saved. No photos or audio are saved with them.</Copy>
  </Page>;
}
