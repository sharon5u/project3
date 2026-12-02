import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Platform, Text, View, useWindowDimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as FS from 'expo-file-system/legacy';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Copy, ErrorMessage, Page, colors, styles } from '@/components/ui';
import Road from '@/components/road';
import { request } from '@/lib/api';
import { Game, TARGETS, applySample, pause, points, resume, startGame, tick } from '@/lib/game';
import { useSession } from '@/lib/session';
export default function Play() {
  const { connection, finish } = useSession();
  const compact = useWindowDimensions().height < 750;
  const [permission, askPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [game, setGame] = useState<Game | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [match, setMatch] = useState(0); const [hint, setHint] = useState('Look straight at the camera.');
  const [error, setError] = useState(''); const [retrying, setRetrying] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const phase = game?.phase; const round = game?.round; const startedAt = game?.startedAt;
  const targetId = game ? game.deck[game.round] : undefined;
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      setForeground(state === 'active');
      if (state !== 'active') { setCameraReady(false); setGame(current => current ? pause(current) : current); }
    }); return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!foreground || !game || !['running', 'feedback'].includes(phase!)) return;
    const interval = setInterval(() => { const time = Date.now(); setNow(time); setGame(current => current ? tick(current, time) : current); }, 50);
    return () => clearInterval(interval);
  }, [foreground, phase, game]);
  useEffect(() => {
    if (game?.phase === 'finished') { finish(game.results); router.replace('/results'); }
  }, [game, finish]);
  useEffect(() => {
    if (!connection || !cameraReady || !foreground || phase !== 'running' || round === undefined || !targetId) return;
    let disposed = false;
    const controller = new AbortController();
    let timeout: ReturnType<typeof setTimeout>;
    async function measure() {
      let original: string | undefined; let reduced: string | undefined;
      const capturedAt = Date.now();
      try {
        if (!camera.current) return;
        const photo = await camera.current.takePictureAsync({ quality: .25, skipProcessing: false, shutterSound: false });
        if (!photo) throw new Error('Camera could not capture a frame.');
        original = photo.uri;
        if (disposed) return;
        const context = ImageManipulator.manipulate(photo.uri);
        context.resize({ width: 320 });
        const rendered = await context.renderAsync();
        const image = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: .55, base64: true });
        reduced = image.uri;
        if (disposed) return;
        if (!image.base64) throw new Error('Could not prepare a camera frame.');
        const response = await request(connection!, '/score', { image: image.base64, target: targetId, roundId: round }, controller.signal);
        const receivedAt = Date.now();
        if (disposed) return;
        if (response.roundId !== round || response.target !== targetId || typeof response.score !== 'number' || !Number.isFinite(response.score) || response.score < 0 || response.score > 100 || !Number.isInteger(response.faceCount)) throw new Error('Invalid response from the face service.');
        if (receivedAt - capturedAt > 2500) throw new Error('This camera check arrived too late to count. Keep your Mac awake and retry this face.');
        setMatch(response.faceCount === 1 ? response.score : 0);
        setHint(typeof response.hint === 'string' && response.hint ? response.hint : response.score > 60 ? 'Hold it for one more check…' : 'Keep trying!');
        setGame(current => current ? applySample(current, { score: response.score, faceCount: response.faceCount, round: round!, capturedAt, receivedAt }) : current);
      } catch (e) {
        if (!disposed) { setError(e instanceof Error ? e.message : 'Camera connection failed.'); setGame(current => current ? pause(current) : current); }
      } finally {
        for (const uri of new Set([original, reduced])) if (uri) { try { await FS.deleteAsync(uri, { idempotent: true }); } catch { /* Device cache may already have removed the file. */ } }
        if (!disposed) timeout = setTimeout(() => { void measure(); }, 300);
      }
    }
    timeout = setTimeout(() => { setMatch(0); setHint('Make the face and hold it briefly.'); void measure(); }, 100);
    return () => { disposed = true; clearTimeout(timeout); controller.abort(); };
  }, [connection, cameraReady, foreground, phase, round, startedAt, targetId]);
  async function resumeRun() {
    if (!connection) return;
    setRetrying(true); setError('');
    try { await request(connection, '/ready'); setMatch(0); setHint('Try this face again.'); setGame(current => current ? resume(current, Date.now()) : current); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not reconnect.'); }
    finally { setRetrying(false); }
  }
  if (!connection) return <Page><Copy title>Connect first</Copy><Button title="Back to setup" onPress={() => router.replace('/connect')} /></Page>;
  if (Platform.OS === 'web') return <Page><Copy title>Play on your phone</Copy><Copy>This version uses native camera snapshots. Open the project in Expo Go on your iPhone or Android phone.</Copy><Button title="Back" onPress={() => router.replace('/')} /></Page>;
  if (!permission) return <Page><ActivityIndicator color={colors.pink} /><Copy>Checking camera permission…</Copy></Page>;
  if (!permission.granted) return <Page><Copy title>Your face is the controller 📸</Copy><Copy>Allow the front camera to play. Snapshots are sent only to your configured computer while a round is running.</Copy><Button title={permission.canAskAgain ? 'Allow camera' : 'Open camera settings'} onPress={() => { void (permission.canAskAgain ? askPermission() : Linking.openSettings()).catch(() => setCameraError('Open your phone Settings to allow the camera.')); }} /><ErrorMessage message={cameraError} /><Button title="Back" secondary onPress={() => router.replace('/')} /></Page>;
  const target = TARGETS.find(t => t.id === targetId);
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}><View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 6, paddingBottom: 10, gap: compact ? 6 : 10 }}>
    <View style={styles.row}><Text style={{ color: colors.text, fontWeight: '800', fontSize: 19 }}>Emoji Road</Text><Text style={{ color: colors.yellow, fontWeight: '800', fontSize: 19 }}>★ {game ? points(game) : 0}</Text><Button title="Exit" compact secondary onPress={() => router.replace('/')} /></View>
    <View style={{ height: game ? (compact ? 140 : 220) : 300, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.panel }}>
      {foreground && <CameraView ref={camera} facing="front" mirror mode="picture" animateShutter={false} style={{ flex: 1 }} onCameraReady={() => setCameraReady(true)} onMountError={() => { setCameraError('Camera unavailable. Close other camera apps, then reopen the game.'); setGame(current => current ? pause(current) : current); }} />}
      <View pointerEvents="none" style={{ position: 'absolute', top: 12, bottom: 12, width: 110, alignSelf: 'center', borderRadius: 60, borderWidth: 1, borderStyle: 'dashed', borderColor: '#ffffff88' }} />
    </View>
    <ErrorMessage message={cameraError} />
    {!game ? <><Copy title>Ready, face, go.</Copy><Copy>Good light, phone at eye level, one face in the frame. Two strong camera checks earn a point.</Copy><Copy muted>Closed-eyes target: close briefly then open them to see the next round. No need to hold an uncomfortable expression.</Copy><Button title={cameraReady ? 'Start my run →' : 'Opening camera…'} disabled={!cameraReady || !!cameraError} onPress={() => { setMatch(0); setGame(startGame(Date.now())); }} /></> : <>
      <View style={styles.row}><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: compact ? 20 : 23, fontWeight: '800' }}>{target?.emoji} {target?.name}</Text><Text numberOfLines={1} style={{ color: colors.muted, fontSize: 12 }}>{target?.hint}</Text></View><Text style={{ color: colors.yellow, fontSize: 16 }}>{game.round + 1}/{game.deck.length}</Text></View>
      <Road game={game} />
      <View style={styles.row}><Text style={{ color: colors.mint, fontSize: 18, fontWeight: '700' }}>{match.toFixed(1)}% match</Text><Text style={{ color: colors.text }}>{game.phase === 'running' ? `${Math.max(0, (game.deadline - now) / 1000).toFixed(1)}s` : game.phase === 'feedback' ? 'Next up…' : 'Paused'}</Text></View>
      <View style={{ height: 8, backgroundColor: colors.line, borderRadius: 4, overflow: 'hidden' }}><View style={{ height: 8, width: `${match}%`, backgroundColor: match > 60 ? colors.mint : colors.pink }} /></View>
      <Text accessibilityLiveRegion="polite" style={{ color: colors.muted, fontSize: 13 }}>{hint}</Text>
      {game.phase === 'running' && <Button title="Pause" compact={compact} secondary onPress={() => setGame(current => current ? pause(current) : current)} />}
      {game.phase === 'paused' && <><ErrorMessage message={error} /><Button title={retrying ? 'Reconnecting…' : 'Retry this face →'} disabled={retrying || !!cameraError || !cameraReady} onPress={() => { void resumeRun(); }} /></>}
    </>}
  </View></SafeAreaView>;
}
