import { User } from '@/types/user.types';

const TOKEN_KEY = 'scanms_token';
const USER_KEY = 'scanms_user';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
}

export function setAuth(token: string, user: User): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function isAdmin(): boolean {
  return getUser()?.role === 'ADMIN';
}

export function isTeacher(): boolean {
  return getUser()?.role === 'TEACHER';
}

export function isStudent(): boolean {
  return getUser()?.role === 'STUDENT';
}

export function canCreateAnnouncement(): boolean {
  const role = getUser()?.role;
  return role === 'ADMIN' || role === 'TEACHER';
}
