import { apiClient, unwrap } from './client';
import type { LinkedShop, User } from '@/types/api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface LoginSession {
  id: string;
  userName: string;
  userEmail: string;
  role: 'ADMIN' | 'STAFF';
  method: 'PASSWORD' | 'POS' | 'SWITCH' | 'LEGACY';
  deviceName: string;
  appVersion: string | null;
  ip: string | null;
  createdAt: string;
  lastSeenAt: string;
  status: 'ACTIVE' | 'EXPIRED' | 'LOGGED_OUT' | 'REVOKED';
  isCurrent: boolean;
}

export const authApi = {
  sessions: () => unwrap<LoginSession[]>(apiClient.get('/auth/sessions')),
  revokeSession: (id: string) => apiClient.delete(`/auth/sessions/${id}`),
  logout: () => apiClient.post('/auth/logout', undefined, { timeout: 5000 }),
  login: (payload: LoginPayload) =>
    unwrap<LoginResponse>(apiClient.post('/auth/login', payload)),
  me: () => unwrap<User>(apiClient.get('/auth/me')),
  linkedShops: () => unwrap<LinkedShop[]>(apiClient.get('/auth/linked-shops')),
  linkShop: (payload: LoginPayload) =>
    unwrap<LinkedShop[]>(apiClient.post('/auth/linked-shops', payload)),
  unlinkShop: (shopId: string) =>
    unwrap<LinkedShop[]>(apiClient.delete(`/auth/linked-shops/${shopId}`)),
  switchShop: (shopId: string) =>
    unwrap<LoginResponse>(apiClient.post('/auth/switch-shop', { shopId })),
};
