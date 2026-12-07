/**
 * Shared API Base URL & Backend-Validated Session Token Helper
 * - Uses same-origin `/api/...` by default (Vite dev proxy in local dev, Vercel rewrites in production).
 * - Optionally supports `VITE_API_BASE_URL` (HTTPS-only when served over HTTPS).
 * - Stores server-issued HMAC Bearer tokens in sessionStorage (never exposes DB or Twilio secrets).
 */

const DRIVER_TOKEN_KEY = 'vp_api_driver_token';
const ADMIN_TOKEN_KEY = 'vp_api_admin_token';

export interface BackendAdminProfile {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'facility_manager' | 'security_officer' | 'operator';
  employeeId: string;
  status: 'approved';
}

function isBackendAdminProfile(value: unknown): value is BackendAdminProfile {
  if (!value || typeof value !== 'object') return false;
  const admin = value as Record<string, unknown>;
  return (
    typeof admin.id === 'string' &&
    typeof admin.name === 'string' &&
    typeof admin.email === 'string' &&
    (admin.role === 'super_admin' ||
      admin.role === 'facility_manager' ||
      admin.role === 'security_officer' ||
      admin.role === 'operator') &&
    typeof admin.employeeId === 'string' &&
    admin.status === 'approved'
  );
}

function isHttpsPage(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'https:';
}

export function isInsecureUrlForHttps(url: string): boolean {
  if (!isHttpsPage()) return false;
  return url.trim().toLowerCase().startsWith('http://');
}

export function getApiBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!envUrl) return '';
  if (isInsecureUrlForHttps(envUrl)) {
    return '';
  }
  return envUrl;
}

export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

export function setDriverToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    sessionStorage.setItem(DRIVER_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(DRIVER_TOKEN_KEY);
  }
}

export function setAdminToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export function getDriverToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(DRIVER_TOKEN_KEY);
}

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(ADMIN_TOKEN_KEY);
}

export function getAuthHeaders(preferAdmin = false): Record<string, string> {
  const token = preferAdmin
    ? getAdminToken()
    : getDriverToken() || getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function requestDriverOtp(phone: string): Promise<{
  success: boolean;
  delivery?: 'sms' | 'server_log';
  message?: string;
  error?: string;
}> {
  try {
    const res = await fetch(buildApiUrl('/api/auth/driver-request-otp'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ phone }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.success) {
      return { success: true, delivery: data.delivery, message: data.message };
    }
    return { success: false, error: data?.error || `Failed to send OTP (${res.status})` };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Backend authentication server unreachable.' };
  }
}

export async function verifyDriverOtp(
  phone: string,
  otp: string
): Promise<{ success: boolean; token?: string; phone?: string; error?: string }> {
  try {
    const res = await fetch(buildApiUrl('/api/auth/driver-verify-otp'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ phone, otp }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.success && data?.token) {
      setDriverToken(data.token);
      return { success: true, token: data.token, phone: data.phone };
    }
    return { success: false, error: data?.error || `OTP verification failed (${res.status})` };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Backend authentication server unreachable.' };
  }
}

export async function requestAdminChallenge(
  email: string,
  password: string
): Promise<{ success: boolean; challengeId?: string; message?: string; error?: string }> {
  try {
    const res = await fetch(buildApiUrl('/api/auth/admin-challenge'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.success && data?.challengeId) {
      return { success: true, challengeId: data.challengeId, message: data.message };
    }
    return { success: false, error: data?.error || `Authentication failed (${res.status})` };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Backend authentication server unreachable.' };
  }
}

export async function verifyAdmin2FA(
  challengeId: string,
  email: string,
  code: string
): Promise<{ success: boolean; token?: string; admin?: BackendAdminProfile; error?: string }> {
  try {
    const res = await fetch(buildApiUrl('/api/auth/admin-verify-2fa'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ challengeId, email, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.success && data?.token && isBackendAdminProfile(data.admin)) {
      setAdminToken(data.token);
      return { success: true, token: data.token, admin: data.admin };
    }
    return { success: false, error: data?.error || `2FA verification failed (${res.status})` };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Backend authentication server unreachable.' };
  }
}

export async function verifyBackendSession(preferAdmin = false): Promise<{
  authenticated: boolean;
  isAdmin?: boolean;
  sub?: string;
  role?: string;
  phone?: string;
}> {
  const token = preferAdmin ? getAdminToken() : getDriverToken();
  if (!token) return { authenticated: false };
  try {
    const res = await fetch(buildApiUrl('/api/auth/session'), {
      method: 'GET',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return { authenticated: false };
    const data = await res.json().catch(() => null);
    if (
      !data?.authenticated ||
      typeof data.sub !== 'string' ||
      typeof data.role !== 'string' ||
      data.isAdmin !== preferAdmin
    ) {
      return { authenticated: false };
    }
    if (!preferAdmin && (data.role !== 'driver' || typeof data.phone !== 'string')) {
      return { authenticated: false };
    }
    return {
      authenticated: true,
      isAdmin: data.isAdmin,
      sub: data.sub,
      role: data.role,
      phone: typeof data.phone === 'string' ? data.phone : undefined,
    };
  } catch {
    return { authenticated: false };
  }
}

export function clearDriverSession(): void {
  setDriverToken(null);
}

export function clearAdminSession(): void {
  setAdminToken(null);
}
