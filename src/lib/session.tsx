import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Connection } from './api';
import { Mode, RoundResult } from './game';
import { HighScores, emptyScores, mergeScores, parseScores } from './highscores';
type Session = { connection: Connection | null; connect: (value: Connection | null) => void; results: RoundResult[]; mode: Mode; finish: (value: RoundResult[], mode?: Mode) => void; highScores: HighScores; storageError: string };
const Context = createContext<Session | null>(null);
const KEY = 'emoji-road.high-scores.v1';
export function SessionProvider({ children }: React.PropsWithChildren) {
  const [connection, connect] = useState<Connection | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [mode, setMode] = useState<Mode>('emoji');
  const [highScores, setHighScores] = useState<HighScores>(emptyScores);
  const [storageError, setStorageError] = useState('');
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    queue.current = AsyncStorage.getItem(KEY).then(raw => setHighScores(current => mergeScores(current, parseScores(raw)))).catch(() => setStorageError('Could not load saved records. Your current scores still work.'));
  }, []);
  const finish = useCallback((value: RoundResult[], played: Mode = 'emoji') => {
    setResults(value); setMode(played);
    const earned = value.filter(r => r.passed).length;
    const incoming = { ...emptyScores, [played]: earned };
    setHighScores(current => mergeScores(current, incoming));
    queue.current = queue.current.catch(() => {}).then(async () => {
      const saved = parseScores(await AsyncStorage.getItem(KEY));
      const next = mergeScores(saved, incoming);
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
      setHighScores(current => mergeScores(current, next)); setStorageError('');
    }).catch(() => setStorageError('Your record is shown for this session, but could not be saved.'));
  }, []);
  return <Context.Provider value={{ connection, connect, results, mode, finish, highScores, storageError }}>{children}</Context.Provider>;
}
export function useSession() { const session = useContext(Context); if (!session) throw new Error('Missing session'); return session; }
