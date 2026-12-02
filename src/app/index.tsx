import React from 'react';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Copy, ErrorMessage, Page, Panel, colors, styles } from '@/components/ui';
import { useSession } from '@/lib/session';
export default function Home() {
  const { connection, highScores, storageError } = useSession();
  return <Page>
    <Text style={{ color: colors.pink, fontWeight: '800', letterSpacing: 3 }}>A LITTLE SILLY. A LITTLE SKILL.</Text>
    <Copy title>Pick your road ✦</Copy><Copy muted>Two ways to play. One finish line.</Copy>
    <Panel><View style={styles.row}><Text style={{ fontSize: 60 }}>😄</Text><Text style={{ color: colors.yellow, fontWeight: '800' }}>★ BEST {highScores.emoji}/5</Text></View>
      <Copy title>Emoji Road</Copy><Copy>Make the face before it reaches you. Five different expressions. No repeats.</Copy>
      <View style={styles.row}>{['😄','😮','😘','😉','😴'].map(e => <Text key={e} style={{ fontSize: 28 }}>{e}</Text>)}</View>
      <Button title="Play Emoji Road →" onPress={() => router.push(connection ? '/play' : '/connect')} /><Copy muted>Camera + your Mac’s face service</Copy>
    </Panel>
    <Panel><View style={styles.row}><Text style={{ fontSize: 60, color: colors.mint }}>♫</Text><Text style={{ color: colors.yellow, fontWeight: '800' }}>★ BEST {highScores.voice}/7</Text></View>
      <Copy title>Voice Road</Copy><Copy>Sing or hum each note. Move your pitch toward the star before the note reaches you.</Copy>
      <Text style={{ color: colors.mint, fontSize: 23, letterSpacing: 4, fontWeight: '800' }}>C D E F G A B</Text>
      <Button title="Play Voice Road →" onPress={() => router.push('/voice')} /><Copy muted>Microphone only · audio stays on your phone</Copy>
    </Panel>
    <ErrorMessage message={storageError} /><Copy muted>Your best score in each mode is saved on this device.</Copy>
  </Page>;
}
