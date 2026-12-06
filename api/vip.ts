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

interface StoredVipRecord {
  id: string;
  friendName: string;
  code: string;
  lockedDeviceId: string | null;
  status: 'active';
  createdAt: string;
}

interface VipRequestBody {
  action?: unknown;
  code?: unknown;
  deviceId?: unknown;
  ownerCode?: unknown;
  friendName?: unknown;
}

const KV_STORAGE_KEY = 'mhgt:vip_registry_v1';
const OWNER_MASTER_CODE = process.env.OWNER_MASTER_CODE?.trim().toUpperCase() || 'OWNER2255';

const INITIAL_VIP_RECORDS: StoredVipRecord[] = [
  {
    id: 'vip_default_1',
    friendName: 'Friend VIP #1',
    code: 'AKGVIP2288',
    lockedDeviceId: null,
    status: 'active',
    createdAt: '2026-01-01',
  },
  {
    id: 'vip_default_2',
    friendName: 'Friend VIP #2',
    code: 'GYM2288_VIP99',
    lockedDeviceId: null,
    status: 'active',
    createdAt: '2026-01-01',
  },
];

const globalForVip = globalThis as unknown as {
  __mhgtVipMemoryStore?: StoredVipRecord[];
};

function getMemoryStore(): StoredVipRecord[] {
  if (!globalForVip.__mhgtVipMemoryStore) {
    globalForVip.__mhgtVipMemoryStore = INITIAL_VIP_RECORDS.map((item) => ({ ...item }));
  }
  return globalForVip.__mhgtVipMemoryStore;
}

function setMemoryStore(entries: StoredVipRecord[]) {
  globalForVip.__mhgtVipMemoryStore = entries.map((item) => ({ ...item }));
}

function normalizeCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

function normalizeDeviceId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim();
  return /^[a-zA-Z0-9_-]{6,80}$/.test(cleaned) ? cleaned : '';
}

function isValidVipCodeFormat(code: string): boolean {
  return /^[A-Z0-9_-]{4,40}$/.test(code) && code !== OWNER_MASTER_CODE;
}

function isOwnerAuthorized(rawOwnerCode: unknown): boolean {
  const candidate = normalizeCode(rawOwnerCode);
  if (!candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(OWNER_MASTER_CODE);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function parseBody(raw: unknown): VipRequestBody {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as VipRequestBody) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? (raw as VipRequestBody) : {};
}

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL?.trim() || process.env.UPSTASH_REDIS_REST_URL?.trim() || '';
  const token =
    process.env.KV_REST_API_TOKEN?.trim() || process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || '';
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function sanitizeRecords(raw: unknown): StoredVipRecord[] {
  if (!Array.isArray(raw)) {
    return INITIAL_VIP_RECORDS.map((item) => ({ ...item }));
  }
  const seen = new Set<string>();
  const list: StoredVipRecord[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<StoredVipRecord>;
    const code = normalizeCode(rec.code);
    if (!isValidVipCodeFormat(code) || seen.has(code)) continue;
    seen.add(code);
    list.push({
      id: typeof rec.id === 'string' && rec.id ? rec.id : `vip_${i}_${code}`,
      friendName:
        typeof rec.friendName === 'string' && rec.friendName.trim()
          ? rec.friendName.trim().slice(0, 60)
          : `VIP #${i + 1}`,
      code,
      lockedDeviceId:
        typeof rec.lockedDeviceId === 'string' && normalizeDeviceId(rec.lockedDeviceId)
          ? normalizeDeviceId(rec.lockedDeviceId)
          : null,
      status: 'active',
      createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : '',
    });
  }
  return list;
}

async function loadRegistry(): Promise<StoredVipRecord[]> {
  const kv = getKvConfig();
  if (!kv) {
    return getMemoryStore();
  }
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_STORAGE_KEY)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${kv.token}`,
      },
      cache: 'no-store',
    });
    if (!res.ok) {
      return getMemoryStore();
    }
    const data = (await res.json()) as { result?: unknown };
    if (data.result === null || data.result === undefined) {
      const seeded = INITIAL_VIP_RECORDS.map((item) => ({ ...item }));
      await saveRegistry(seeded);
      return seeded;
    }
    const parsed: unknown =
      typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
    const records = sanitizeRecords(parsed);
    setMemoryStore(records);
    return records;
  } catch {
    return getMemoryStore();
  }
}

async function saveRegistry(records: StoredVipRecord[]): Promise<void> {
  const clean = sanitizeRecords(records);
  setMemoryStore(clean);
  const kv = getKvConfig();
  if (!kv) return;

  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_STORAGE_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(JSON.stringify(clean)),
    });
  } catch {
    // fallback already saved in memory store
  }
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = parseBody(req.body);
  const action = typeof body.action === 'string' ? body.action.trim().toLowerCase() : '';

  if (action === 'activate' || action === 'verify') {
    const code = normalizeCode(body.code);
    const deviceId = normalizeDeviceId(body.deviceId);
    if (!isValidVipCodeFormat(code) || !deviceId) {
      res.status(200).json({ allowed: false, reason: 'INVALID_OR_REVOKED' });
      return;
    }

    const entries = await loadRegistry();
    const targetIdx = entries.findIndex((entry) => entry.code === code);
    if (targetIdx === -1) {
      res.status(200).json({ allowed: false, reason: 'REVOKED' });
      return;
    }

    const entry = entries[targetIdx];
    if (entry.lockedDeviceId && entry.lockedDeviceId !== deviceId) {
      res.status(200).json({ allowed: false, reason: 'DEVICE_LOCKED' });
      return;
    }

    if (!entry.lockedDeviceId) {
      const updated = entries.map((item, idx) =>
        idx === targetIdx ? { ...item, lockedDeviceId: deviceId } : item,
      );
      await saveRegistry(updated);
    }

    res.status(200).json({
      allowed: true,
      code,
      lockedDeviceId: deviceId,
    });
    return;
  }

  if (action === 'list') {
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const entries = await loadRegistry();
    res.status(200).json({
      entries,
      storageMode: getKvConfig() ? 'kv' : 'memory',
    });
    return;
  }

  if (action === 'add') {
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const friendName = typeof body.friendName === 'string' ? body.friendName.trim().slice(0, 60) : '';
    const code = normalizeCode(body.code);
    if (!friendName || !isValidVipCodeFormat(code)) {
      res.status(400).json({ ok: false, error: 'Invalid friend name or VIP code' });
      return;
    }

    const entries = await loadRegistry();
    if (entries.some((e) => e.code === code)) {
      res.status(409).json({ ok: false, error: 'VIP code already exists' });
      return;
    }

    const newEntry: StoredVipRecord = {
      id: `vip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      friendName,
      code,
      lockedDeviceId: null,
      status: 'active',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [newEntry, ...entries];
    await saveRegistry(updated);
    res.status(200).json({ ok: true, entry: newEntry, entries: updated });
    return;
  }

  if (action === 'remove') {
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const code = normalizeCode(body.code);
    if (!code) {
      res.status(400).json({ ok: false, error: 'Code is required' });
      return;
    }
    const entries = await loadRegistry();
    const updated = entries.filter((entry) => entry.code !== code && entry.id !== code);
    await saveRegistry(updated);
    res.status(200).json({ ok: true, entries: updated });
    return;
  }

  res.status(400).json({ error: 'Unsupported action' });
}
