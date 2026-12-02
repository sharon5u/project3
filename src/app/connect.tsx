import React, { useState } from 'react';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Copy, ErrorMessage, Input, Page, Panel, colors } from '@/components/ui';
import { normalizeUrl, request } from '@/lib/api';
import { useSession } from '@/lib/session';
export default function Home() {
  const { connection, connect } = useSession();
  const [url, setUrl] = useState(connection?.url || '');
  const [token, setToken] = useState(connection?.token || '');
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const [consented, setConsented] = useState(false);
  async function play() {
    setBusy(true); setError('');
    try {
      if (!token.trim()) throw new Error('Enter the pairing code printed by your computer.');
      const next = { url: normalizeUrl(url), token: token.trim() };
      const response = await request(next, '/ready');
      if (response.service !== 'emoji-road' || response.version !== 1) throw new Error('That address is not the Emoji Road service.');
      connect(next); router.replace('/play');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not connect.'); }
    finally { setBusy(false); }
  }
  return <Page><View style={{ gap: 6 }}><Text style={{ color: colors.pink, fontWeight: '700', letterSpacing: 3 }}>MAKE A FACE. MAKE IT THROUGH.</Text><Text style={{ fontSize: 53, fontWeight: '900', color: colors.text }}>Emoji Road</Text></View>
    <View accessibilityElementsHidden style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 15 }}>{['😄', '😮', '😉'].map((e, i) => <Text key={e} style={{ fontSize: 57, transform: [{ rotate: `${(i - 1) * 13}deg` }] }}>{e}</Text>)}</View>
    <Panel><Copy title>Your face is the controller.</Copy><Copy>Match each emoji before it reaches you. Get above 60% on two camera checks to earn a point. Miss it? Crash, laugh, keep going.</Copy><Copy muted>5 unique faces · 8.5 seconds each · no perfect faces required</Copy></Panel>
    <Button title="← Choose another road" secondary onPress={() => router.replace('/')} />
    <Panel><Copy>Connect your computer</Copy><Input label="Server URL" value={url} onChangeText={setUrl} placeholder="http://192.168.1.20:8000" /><Input label="Pairing code" value={token} onChangeText={setToken} placeholder="Printed in your server Terminal" secret /><Copy muted>Start the included Python server on your Mac first. Your phone and Mac need to be able to reach each other.</Copy></Panel>
    <Copy muted>When you play, small camera snapshots go to the computer you enter above. The server processes them in memory; it does not save photos or identify you. The app removes temporary snapshots after processing. HTTP on local Wi-Fi is not encrypted—use your own trusted network.</Copy>
    <Button title={consented ? '✓ I understand the camera setup' : 'I agree to send frames to my computer'} secondary onPress={() => setConsented(!consented)} />
    <ErrorMessage message={error} /><Button title={busy ? 'Connecting…' : 'Play →'} disabled={busy || !consented} onPress={() => { void play(); }} />
    <Copy muted>The match score is a game rule based on facial movements, not an emotion diagnosis or a scientific similarity percentage.</Copy>
  </Page>;
}
