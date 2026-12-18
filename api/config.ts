import crypto from 'node:crypto';

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

export interface RemoteAppConfigPayload {
  announcementBanner: string;
  freeCoachDailyLimit: number;
  proCoachDailyLimit: number;
  freeAdsEnabled: boolean;
  paymentCheckoutUrl: string;
  blockedDevices: string[];
}

interface ConfigPostBody {
  ownerCode?: unknown;
  config?: unknown;
  announcementBanner?: unknown;
  freeCoachDailyLimit?: unknown;
  proCoachDailyLimit?: unknown;
  freeAdsEnabled?: unknown;
  paymentCheckoutUrl?: unknown;
  blockedDevices?: unknown;
}

const KV_CONFIG_KEY = 'mhgt:remote_app_config_v1';
const OWNER_MASTER_CODE = process.env.OWNER_MASTER_CODE?.trim().toUpperCase() || 'OWNER2255';
const DEFAULT_PAYMENT_CHECKOUT_URL = 'https://rzp.io/rzp/scBY2Ll';

const DEFAULT_REMOTE_CONFIG: RemoteAppConfigPayload = {
  announcementBanner: '',
  freeCoachDailyLimit: 3,
  proCoachDailyLimit: 30,
  freeAdsEnabled: true,
  paymentCheckoutUrl: DEFAULT_PAYMENT_CHECKOUT_URL,
  blockedDevices: [],
};

const globalForConfig = globalThis as unknown as {
  __mhgtRemoteConfigStore?: RemoteAppConfigPayload;
};

function getMemoryConfig(): RemoteAppConfigPayload {
  if (!globalForConfig.__mhgtRemoteConfigStore) {
    globalForConfig.__mhgtRemoteConfigStore = { ...DEFAULT_REMOTE_CONFIG };
  }
  return { ...globalForConfig.__mhgtRemoteConfigStore };
}

function setMemoryConfig(config: RemoteAppConfigPayload): void {
  globalForConfig.__mhgtRemoteConfigStore = { ...config };
}

function normalizeCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

function isOwnerAuthorized(rawOwnerCode: unknown): boolean {
  const candidate = normalizeCode(rawOwnerCode);
  if (!candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(OWNER_MASTER_CODE);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function parseBody(raw: unknown): ConfigPostBody {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as ConfigPostBody) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? (raw as ConfigPostBody) : {};
}

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL?.trim() || process.env.UPSTASH_REDIS_REST_URL?.trim() || '';
  const token =
    process.env.KV_REST_API_TOKEN?.trim() || process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || '';
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function sanitizeLimit(raw: unknown, fallback: number, min: number, max: number): number {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function validateCheckoutUrl(raw: unknown): { valid: true; value: string } | { valid: false } {
  if (raw === undefined || raw === null) {
    return { valid: true, value: DEFAULT_PAYMENT_CHECKOUT_URL };
  }
  if (typeof raw !== 'string') {
    return { valid: false };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, value: DEFAULT_PAYMENT_CHECKOUT_URL };
  }
  if (trimmed.length > 500) {
    return { valid: false };
  }
  if (trimmed === DEFAULT_PAYMENT_CHECKOUT_URL) {
    return { valid: true, value: DEFAULT_PAYMENT_CHECKOUT_URL };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false };
  }
}

function normalizeBlockedDeviceId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  if (!/^[a-z0-9_-]{6,80}$/.test(cleaned)) return null;
  return cleaned;
}

function sanitizeBlockedDevices(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < raw.length && out.length < 200; i += 1) {
    const normalized = normalizeBlockedDeviceId(raw[i]);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      out.push(normalized);
    }
  }
  return out;
}

function sanitizeConfig(raw: unknown): RemoteAppConfigPayload {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_REMOTE_CONFIG, blockedDevices: [] };
  }
  const src = raw as Partial<RemoteAppConfigPayload>;
  const urlCheck = validateCheckoutUrl(src.paymentCheckoutUrl);
  return {
    announcementBanner:
      typeof src.announcementBanner === 'string'
        ? src.announcementBanner.trim().slice(0, 220)
        : '',
    freeCoachDailyLimit: sanitizeLimit(
      src.freeCoachDailyLimit,
      DEFAULT_REMOTE_CONFIG.freeCoachDailyLimit,
      1,
      100,
    ),
    proCoachDailyLimit: sanitizeLimit(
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
      urlCheck.valid && urlCheck.value
        ? urlCheck.value
        : DEFAULT_REMOTE_CONFIG.paymentCheckoutUrl,
    blockedDevices: sanitizeBlockedDevices(src.blockedDevices),
  };
}

async function loadRemoteConfigFromKv(): Promise<{
  config: RemoteAppConfigPayload;
  storageMode: 'kv' | 'memory';
}> {
  const kv = getKvConfig();
  if (!kv) {
    return { config: getMemoryConfig(), storageMode: 'memory' };
  }
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_CONFIG_KEY)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${kv.token}`,
      },
      cache: 'no-store',
    });
    if (!res.ok) {
      return { config: getMemoryConfig(), storageMode: 'memory' };
    }
    const data = (await res.json()) as { result?: unknown };
    if (data.result === null || data.result === undefined) {
      return { config: { ...DEFAULT_REMOTE_CONFIG }, storageMode: 'kv' };
    }
    const parsed: unknown =
      typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
    const clean = sanitizeConfig(parsed);
    setMemoryConfig(clean);
    return { config: clean, storageMode: 'kv' };
  } catch {
    return { config: getMemoryConfig(), storageMode: 'memory' };
  }
}

async function saveRemoteConfigToKv(config: RemoteAppConfigPayload): Promise<'kv' | 'memory'> {
  const clean = sanitizeConfig(config);
  setMemoryConfig(clean);
  const kv = getKvConfig();
  if (!kv) return 'memory';

  try {
    const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_CONFIG_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(JSON.stringify(clean)),
    });
    return res.ok ? 'kv' : 'memory';
  } catch {
    return 'memory';
  }
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const { config, storageMode } = await loadRemoteConfigFromKv();
    res.status(200).json({ config, storageMode });
    return;
  }

  if (req.method === 'POST') {
    const body = parseBody(req.body);
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ ok: false, error: 'Unauthorized' });
      return;
    }

    const candidate =
      body.config && typeof body.config === 'object'
        ? (body.config as Partial<RemoteAppConfigPayload>)
        : body;

    const urlCheck = validateCheckoutUrl(candidate.paymentCheckoutUrl);
    if (!urlCheck.valid) {
      res.status(400).json({ ok: false, error: 'INVALID_PAYMENT_URL' });
      return;
    }

    if (candidate.blockedDevices !== undefined && !Array.isArray(candidate.blockedDevices)) {
      res.status(400).json({ ok: false, error: 'INVALID_BLOCKED_DEVICES' });
      return;
    }

    const existing = await loadRemoteConfigFromKv();
    const sanitized = sanitizeConfig({
      announcementBanner: candidate.announcementBanner,
      freeCoachDailyLimit: candidate.freeCoachDailyLimit,
      proCoachDailyLimit: candidate.proCoachDailyLimit,
      freeAdsEnabled: candidate.freeAdsEnabled,
      paymentCheckoutUrl: urlCheck.value,
      blockedDevices:
        candidate.blockedDevices !== undefined
          ? candidate.blockedDevices
          : existing.config.blockedDevices,
    });

    const storageMode = await saveRemoteConfigToKv(sanitized);
    res.status(200).json({ ok: true, config: sanitized, storageMode });
    return;
  }

  res.setHeader?.('Allow', 'GET, POST');
  res.status(405).json({ error: 'Method not allowed' });
}
