'use client';

import { useSyncExternalStore } from 'react';
import {
  Session,
  getServerSession,
  getSession,
  subscribeSession,
} from './session';

/** Sessao atual (null quando deslogado ou durante o prerender no servidor). */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribeSession, getSession, getServerSession);
}

const noopSubscribe = () => () => {};

/** true somente apos a hidratacao no navegador (evita redirecionar durante o prerender). */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}
