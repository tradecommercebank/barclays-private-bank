import { useSyncExternalStore } from 'react';
import { ensureSession, getUsers, useBank } from './bankStore';

/* ============================================================
   Frontend-only session handling.
   Sign-in checks the account number and password held in the
   local bank store and keeps the signed-in user id in
   localStorage for the visit.
   ============================================================ */

const SESSION_KEY = 'pb.session.v1';

let currentUserId: string | null = (() => {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
})();

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setSession(userId: string | null): void {
  currentUserId = userId;
  try {
    if (userId) localStorage.setItem(SESSION_KEY, userId);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore unavailable storage */
  }
  listeners.forEach((listener) => listener());
}

function normalise(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

export function login(accountNumber: string, password: string) {
  const wanted = normalise(accountNumber);
  const user = getUsers().find((u) => normalise(u.loginId) === wanted && u.password === password);
  if (!user) return null;
  ensureSession(user.id);
  setSession(user.id);
  return user;
}

export function logout(): void {
  setSession(null);
}

export function homeForRole(role: 'CLIENT' | 'ADMIN'): string {
  return role === 'ADMIN' ? '/admin' : '/dashboard';
}

/** The signed-in user, or null. Re-renders when the session or the user's record changes. */
export function useCurrentUser() {
  const userId = useSyncExternalStore(subscribe, () => currentUserId, () => currentUserId);
  const bank = useBank();
  return userId ? bank.users.find((u) => u.id === userId) ?? null : null;
}
