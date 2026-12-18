import { RemoteAppConfig } from '../types/workout';
import { OWNER_MASTER_CODE } from './proSecurity';

const REMOTE_CONFIG_STORAGE_KEY = 'mhgt_remote_config';

export const DEFAULT_PAYMENT_CHECKOUT_URL = 'https://rzp.io/rzp/scBY2Ll';

export const DEFAULT_REMOTE_CONFIG: RemoteAppConfig = {
  announcementBanner: '',
  freeCoachDailyLimit: 3,
  proCoachDailyLimit: 30,
  freeAdsEnabled: true,
  paymentCheckoutUrl: DEFAULT_PAYMENT_CHECKOUT_URL,
  blockedDevices: [],
};

export function normalizeDeviceIdInput(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if (!/^[a-z0-9_-]{6,80}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function sanitizeBlockedDevices(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < raw.length && out.length < 200; i += 1) {
    const item = raw[i];
    if (typeof item !== 'string') continue;
    const normalized = normalizeDeviceIdInput(item);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      out.push(normalized);
    }
  }
  return out;
}

export function isDeviceBlocked(
  deviceId: string | null | undefined,
  blockedDevices: string[] | null | undefined,
): boolean {
  if (!deviceId || !Array.isArray(blockedDevices) || blockedDevices.length === 0) {
    return false;
  }
  const normalizedDevice = deviceId.trim().toLowerCase();
  if (!normalizedDevice) return false;
  return blockedDevices.some((entry) => {
    const cleanEntry = normalizeDeviceIdInput(entry);
    if (!cleanEntry) return false;
    return normalizedDevice === cleanEntry || normalizedDevice.startsWith(cleanEntry);
  });
}

export function getSafeCheckoutUrl(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return null;
  if (trimmed === DEFAULT_PAYMENT_CHECKOUT_URL) {
    return DEFAULT_PAYMENT_CHECKOUT_URL;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidCheckoutUrlInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return getSafeCheckoutUrl(trimmed) !== null;
}

function clampLimit(val: unknown, fallback: number, min: number, max: number): number {
  const num = typeof val === 'number' ? val : typeof val === 'string' ? Number(val) : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function sanitizeRemoteConfig(raw: unknown): RemoteAppConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_REMOTE_CONFIG, blockedDevices: [] };
  }
  const src = raw as Partial<RemoteAppConfig>;
  return {
    announcementBanner:
      typeof src.announcementBanner === 'string'
        ? src.announcementBanner.trim().slice(0, 220)
        : '',
    freeCoachDailyLimit: clampLimit(
      src.freeCoachDailyLimit,
      DEFAULT_REMOTE_CONFIG.freeCoachDailyLimit,
      1,
      100,
    ),
    proCoachDailyLimit: clampLimit(
      src.proCoachDailyLimit,
      DEFAULT_REMOTE_CONFIG.proCoachDailyLimit,
      1,
      500,
    ),
    freeAdsEnabled:
      typeof src.freeAdsEnabled === 'boolean'
        ? src.freeAdsEnabled
        : DEFAULT_REMOTE_CONFIG.freeAdsEnabled,
    paymentCheckoutUrl:
      getSafeCheckoutUrl(src.paymentCheckoutUrl) ?? DEFAULT_REMOTE_CONFIG.paymentCheckoutUrl,
    blockedDevices: sanitizeBlockedDevices(src.blockedDevices),
  };
}

export function loadRemoteConfig(): RemoteAppConfig {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_REMOTE_CONFIG, blockedDevices: [] };
  }
  try {
    const raw = window.localStorage.getItem(REMOTE_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_REMOTE_CONFIG, blockedDevices: [] };
    const parsed: unknown = JSON.parse(raw);
    return sanitizeRemoteConfig(parsed);
  } catch {
    return { ...DEFAULT_REMOTE_CONFIG, blockedDevices: [] };
  }
}

export function saveRemoteConfigLocally(config: RemoteAppConfig): RemoteAppConfig {
  const clean = sanitizeRemoteConfig(config);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(REMOTE_CONFIG_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // ignore storage quota errors
    }
  }
  return clean;
}

export async function fetchRemoteConfigFromServer(): Promise<RemoteAppConfig | null> {
  if (typeof fetch !== 'function') return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const controller = new AbortController();
  const timer =
    typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), 5000) : null;

  try {
    const res = await fetch('/api/config', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { config?: unknown };
    if (!data || typeof data !== 'object' || !data.config) return null;
    return saveRemoteConfigLocally(sanitizeRemoteConfig(data.config));
  } catch {
    return null;
  } finally {
    if (timer !== null && typeof window !== 'undefined') {
      window.clearTimeout(timer);
    }
  }
}

export type SaveRemoteConfigResult =
  | { ok: true; config: RemoteAppConfig; mode: 'kv' | 'memory' | 'local' }
  | { ok: false; error: 'INVALID_PAYMENT_URL' };

export async function saveRemoteConfigToServer(
  draft: RemoteAppConfig,
): Promise<SaveRemoteConfigResult> {
  if (!isValidCheckoutUrlInput(draft.paymentCheckoutUrl)) {
    return { ok: false, error: 'INVALID_PAYMENT_URL' };
  }

  const clean = saveRemoteConfigLocally(draft);
  if (typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return { ok: true, config: clean, mode: 'local' };
  }

  const controller = new AbortController();
  const timer =
    typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), 6000) : null;

  try {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        ownerCode: OWNER_MASTER_CODE,
        config: clean,
      }),
    });

    if (res.status === 400) {
      return { ok: false, error: 'INVALID_PAYMENT_URL' };
    }
    if (!res.ok) {
      return { ok: true, config: clean, mode: 'local' };
    }

    const data = (await res.json()) as { config?: unknown; storageMode?: unknown };
    const saved = data?.config ? saveRemoteConfigLocally(sanitizeRemoteConfig(data.config)) : clean;
    const mode = data?.storageMode === 'kv' ? 'kv' : 'memory';
    return { ok: true, config: saved, mode };
  } catch {
    return { ok: true, config: clean, mode: 'local' };
  } finally {
    if (timer !== null && typeof window !== 'undefined') {
      window.clearTimeout(timer);
    }
  }
}
