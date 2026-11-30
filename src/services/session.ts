import { Role } from '../types';

/**
 * Sessao do usuario autenticado (token JWT + dados do profissional).
 * Guardada no sessionStorage: expira ao fechar a aba e nunca persiste dados clinicos.
 * Exposta como "external store" para ser lida via useSyncExternalStore.
 */
export interface Session {
  token: string;
  expiraEm: string; // ISO-8601 (UTC)
  user: {
    id: number;
    nomeCompleto: string;
    email: string;
    role: Role;
    registroProfissional: string | null;
    especialidade: string | null;
  };
}

const STORAGE_KEY = 'saudefem.session';

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: Session | null = null;

function storage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function isExpired(session: Session): boolean {
  const exp = Date.parse(session.expiraEm);
  return Number.isNaN(exp) || exp <= Date.now();
}

export function getSession(): Session | null {
  const store = storage();
  if (!store) return null;
  const raw = store.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedSession = raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      cachedSession = null;
    }
  }
  if (cachedSession && isExpired(cachedSession)) {
    store.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedSession = null;
  }
  return cachedSession;
}

/** Snapshot usado durante o prerender no servidor: nunca ha sessao. */
export function getServerSession(): Session | null {
  return null;
}

export function saveSession(session: Session): void {
  storage()?.setItem(STORAGE_KEY, JSON.stringify(session));
  notify();
}

export function clearSession(): void {
  storage()?.removeItem(STORAGE_KEY);
  notify();
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

export function getAuthToken(): string | null {
  return getSession()?.token ?? null;
}
