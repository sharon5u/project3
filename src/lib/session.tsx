import React, { createContext, useContext, useState } from 'react';
import { Connection } from './api';
import { RoundResult } from './game';
type Session = { connection: Connection | null; connect: (value: Connection | null) => void; results: RoundResult[]; finish: (value: RoundResult[]) => void };
const Context = createContext<Session | null>(null);
export function SessionProvider({ children }: React.PropsWithChildren) {
  const [connection, connect] = useState<Connection | null>(null);
  const [results, finish] = useState<RoundResult[]>([]);
  return <Context.Provider value={{ connection, connect, results, finish }}>{children}</Context.Provider>;
}
export function useSession() { const session = useContext(Context); if (!session) throw new Error('Missing session'); return session; }
