import React, { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, Text, View } from 'react-native';
import { AudioModule, setAudioModeAsync, useAudioStream } from 'expo-audio';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Copy, ErrorMessage, Page, Panel, colors, styles } from '@/components/ui';
import Road from '@/components/road';
import { Game, NOTES, applySample, pause, points, resume, shuffle, startGame, tick } from '@/lib/game';
import { detectPitch, frequencyToMidi, pitchPosition, pitchScore } from '@/lib/pitch';
import { SONG_LYRICS, SONG_NOTES, SONG_TITLE, SONG_TOLERANCE_CENTS } from '@/lib/song';
import { useSession } from '@/lib/session';

export default function Voice() {
  if (Platform.OS === 'web') return <Page><Copy title>Sing on your phone</Copy><Copy>Open Voice Road in Expo Go to use live microphone pitch matching.</Copy><Button title="Back to roads" onPress={() => router.replace('/')} /></Page>;
  return <NativeVoice />;
}
function NativeVoice() {
  const { finish } = useSession();
  const [activity, setActivity] = useState<'practice' | 'song' | null>(null);
  const isSong = activity === 'song';
  const tolerance = isSong ? SONG_TOLERANCE_CENTS : 50;
  const [game, setGame] = useState<Game | null>(null);
  const [octave, setOctave] = useState(3);
  const [now, setNow] = useState(() => Date.now());
  const [heard, setHeard] = useState<{ hz: number | null; at: number }>({ hz: null, at: 0 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);
  const active = useRef(true);
  const mounted = useRef(true);
  const pendingStart = useRef(false);
  const samples = useRef<number[]>([]);
  const sampleRate = useRef(0);
  const lastAnalysis = useRef(0);
  const lastBuffer = useRef(0);
  const target = NOTES.find(n => n.id === game?.deck[game.round]);
  const midi = (target?.midi ?? 60) + (octave - 4) * 12;
  const phase = game?.phase;
  const { stream } = useAudioStream({ sampleRate: 16000, channels: 1, encoding: 'float32', onBuffer: buffer => {
    lastBuffer.current = Date.now();
    if (!active.current || game?.phase !== 'running') return;
    const raw = new Float32Array(buffer.data);
    // Native devices may deliver a different sample rate. Downsample for bounded CPU work.
    const stride = Math.max(1, Math.floor(buffer.sampleRate / 12000));
    const rate = buffer.sampleRate / stride;
    if (sampleRate.current !== rate) { samples.current = []; sampleRate.current = rate; }
    for (let i = 0; i < raw.length; i += buffer.channels * stride) samples.current.push(raw[i]);
    if (samples.current.length > 2048) samples.current = samples.current.slice(-2048);
    const time = Date.now();
    if (samples.current.length < 2048 || time - lastAnalysis.current < 120) return;
    lastAnalysis.current = time;
    const hz = detectPitch(samples.current, rate);
    const score = pitchScore(hz, midi, tolerance);
    setHeard({ hz, at: time });
    setGame(current => current ? applySample(current, {
      score, faceCount: hz ? 1 : 0, round: game.round,
      capturedAt: time - 2048 / rate * 1000, receivedAt: time,
    }) : current);
  } });
  useEffect(() => { samples.current = []; lastAnalysis.current = 0; }, [game?.round, game?.startedAt]);
  useEffect(() => {
    mounted.current = true;
    active.current = AppState.currentState === 'active';
    const subscription = AppState.addEventListener('change', state => {
      active.current = state === 'active';
      if (!active.current) { stream.stop(); setGame(current => current ? pause(current.phase === 'feedback' ? tick(current, current.deadline) : current) : current); }
    });
    return () => { mounted.current = false; active.current = false; subscription.remove(); stream.stop(); };
  }, [stream]);
  useEffect(() => {
    if (!game || !['running', 'feedback'].includes(phase!)) return;
    const timer = setInterval(() => {
      if (!active.current) return;
      const time = Date.now(); setNow(time);
      if (time - lastBuffer.current > 3000) {
        stream.stop(); setError('The microphone stopped responding. Retry this note.');
        setGame(current => current ? pause(current) : current); return;
      }
      setGame(current => current ? tick(current, time) : current);
    }, 50);
    return () => clearInterval(timer);
  }, [game, phase, stream]);
  useEffect(() => {
    if (game?.phase === 'finished') { stream.stop(); if (!isSong) { finish(game.results, 'voice'); router.replace('/results'); } }
  }, [game, finish, stream, isSong]);
  async function begin() {
    if (pendingStart.current) return;
    pendingStart.current = true; setBusy(true); setError('');
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) { setDenied(!permission.canAskAgain); throw new Error('Allow microphone access to play Voice Road.'); }
      if (!active.current) return;
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true, allowsBackgroundRecording: false });
      if (!active.current) return;
      await stream.start();
      if (!active.current) { stream.stop(); return; }
      samples.current = []; lastBuffer.current = Date.now();
      setHeard({ hz: null, at: 0 });
      setGame(current => current ? resume(current, Date.now()) : startGame(Date.now(), isSong ? [...SONG_NOTES] : shuffle(NOTES.map(n => n.id)), isSong));
    } catch (e) { if (active.current) setError(e instanceof Error ? e.message : 'Could not start the microphone.'); }
    finally { pendingStart.current = false; if (mounted.current) setBusy(false); }
  }
  function pauseRun() { stream.stop(); setGame(current => current ? pause(current.phase === 'feedback' ? tick(current, current.deadline) : current) : current); }
  if (!activity) return <Page><Text style={{ fontSize: 65, color: colors.mint }}>♫ ✦ ♪</Text><Copy title>Voice Road</Copy><Copy muted>Find your pitch. Then find your song.</Copy>
    <Panel><Copy title>Pitch Practice</Copy><Copy>The original seven-note road. Match each note before time runs out.</Copy><Button title="Pitch Practice →" onPress={() => setActivity('practice')} /></Panel>
    <Panel><Copy title>Song Challenge</Copy><Copy>🔔 {SONG_TITLE}</Copy><Copy>Sing the chorus one note at a time. No countdown, no crashes, and a more forgiving target.</Copy><Button title="Song Challenge →" onPress={() => setActivity('song')} /></Panel>
    <Button title="← Choose another road" secondary onPress={() => router.back()} />
  </Page>;
  if (isSong && phase === 'finished') return <Page><Text style={{ fontSize: 65 }}>🔔 ✨</Text><Copy title>Song complete!</Copy><Copy>{SONG_TITLE} · chorus</Copy><Copy>You matched all {game!.deck.length} notes. Nicely sung!</Copy><Copy muted>Song Challenge is untimed practice. Your Pitch Practice high score stays separate.</Copy><Button title="Sing it again →" onPress={() => { setGame(null); setError(''); }} /><Button title="Back to Voice Road" secondary onPress={() => { setGame(null); setActivity(null); setError(''); }} /></Page>;
  if (!game) return <Page><Text style={{ fontSize: 65, color: colors.mint }}>♫ ✦ ♪</Text><Copy title>{isSong ? SONG_TITLE : 'Pitch Practice'}</Copy>
    <Copy>Hum or sing the approaching note. The dot follows your pitch: lower goes left, higher goes right. Aim for the star!</Copy>
    <Copy muted>{isSong ? 'Sing the Jingle Bells chorus in order, at your own pace. Each note waits until you match it. A generous ±85-cent target gives you room to explore. For repeated notes, take a tiny breath between them.' : 'Seven unique notes · 8.5 seconds each. Hold within half a semitone for two checks to earn a point. Try a steady “oo” in a quiet room.'}</Copy>
    <Copy>Choose a comfortable octave</Copy><View style={{ gap: 10 }}><Button title={`${octave === 3 ? '✓ ' : ''}Lower · C3–B3`} secondary onPress={() => setOctave(3)} /><Button title={`${octave === 4 ? '✓ ' : ''}Higher · C4–B4`} secondary onPress={() => setOctave(4)} /></View>
    <Copy muted>Microphone audio is analyzed on your phone. It is never saved or sent to the server. No camera or pairing is needed.</Copy>
    <ErrorMessage message={error} />{denied && <Button title="Open microphone settings" secondary onPress={() => { void Linking.openSettings(); }} />}
    <Button title={busy ? 'Opening microphone…' : 'Start singing →'} disabled={busy} onPress={() => { void begin(); }} /><Button title="← Voice Road options" secondary disabled={busy} onPress={() => { setActivity(null); setError(''); }} />
  </Page>;
  const hz = phase === 'running' && now - heard.at < 400 ? heard.hz : null;
  const currentMidi = hz ? frequencyToMidi(hz) : null;
  const difference = currentMidi === null ? null : (currentMidi - midi) * 100;
  const inTune = difference !== null && Math.abs(difference) < tolerance;
  const base = octave === 3 ? 48 : 60;
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}><View style={{ flex: 1, padding: 20, gap: 14 }}>
    <View style={styles.row}><Copy>{isSong ? 'Jingle Bells 🔔' : 'Pitch Practice ♫'}</Copy><Copy>★ {points(game)}</Copy><Button title="Exit" compact secondary onPress={() => { stream.stop(); router.replace('/'); }} /></View>
    <View style={styles.row}><Copy title>{target?.name}{octave}</Copy><Copy>{game.round + 1}/{game.deck.length}</Copy><Copy>{phase === 'running' ? (isSong ? 'Your pace' : `${Math.max(0, (game.deadline - now) / 1000).toFixed(1)}s`) : phase === 'feedback' ? 'Next up…' : 'Paused'}</Copy></View>
    <Road game={game} lyric={isSong ? SONG_LYRICS[game.round] : undefined} />
    <View style={{ padding: 18, gap: 12, backgroundColor: colors.panel, borderRadius: 24 }}>
      <Text style={{ color: colors.mint, textAlign: 'center', fontSize: 21, fontWeight: '800', minHeight: 52 }}>{game.releaseRequired ? 'Tiny breath, then sing it again ♪' : difference === null ? 'Sing a steady note…' : inTune ? 'Right on the star! ✦' : difference < 0 ? 'A little higher ↗' : 'A little lower ↙'}</Text>
      <View accessibilityLabel={`Pitch meter. Target ${target?.name}${octave}. ${hz ? `Current frequency ${Math.round(hz)} hertz` : 'No clear pitch detected'}`} style={{ height: 65, marginHorizontal: 12 }}>
        <View style={{ top: 32, height: 9, borderRadius: 5, backgroundColor: colors.line }} />
        {NOTES.map(n => <Text key={n.id} style={{ position: 'absolute', top: 46, left: `${pitchPosition(n.midi + (octave - 4) * 12, base) * 100}%`, marginLeft: -5, fontSize: 12, color: colors.muted }}>{n.name}</Text>)}
        <Text style={{ position: 'absolute', top: 0, left: `${pitchPosition(midi, base) * 100}%`, marginLeft: -12, color: colors.yellow, fontSize: 25 }}>★</Text>
        {currentMidi !== null && <View style={{ position: 'absolute', top: 27, left: `${pitchPosition(currentMidi, base) * 100}%`, marginLeft: -9, height: 18, width: 18, borderRadius: 9, backgroundColor: inTune ? colors.mint : colors.pink }} />}
      </View>
      <View style={styles.row}><Text style={{ color: colors.muted }}>LOWER</Text><Text style={{ color: colors.muted }}>{hz ? `${hz.toFixed(0)} Hz` : 'Listening…'}</Text><Text style={{ color: colors.muted }}>HIGHER</Text></View>
    </View>
    <ErrorMessage message={error} />
    <Button title={phase === 'paused' ? (busy ? 'Opening microphone…' : 'Retry this note →') : 'Pause'} secondary disabled={busy || phase === 'finished'} onPress={() => { if (phase === 'paused') void begin(); else pauseRun(); }} />
  </View></SafeAreaView>;
}
