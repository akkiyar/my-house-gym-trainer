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

export interface CloudProPassRecord {
  id: string;
  contactKey: string;
  contactDisplay: string;
  contactType: 'email' | 'phone';
  tier: 'gym_pro' | 'yoga_premium' | 'vip_bundle';
  billingCycle: 'monthly' | 'yearly';
  paymentId: string | null;
  vipCode: string | null;
  deviceId: string;
  activatedAt: string;
  expiresAt: string;
  status: 'active' | 'revoked';
}

interface VipRequestBody {
  action?: unknown;
  code?: unknown;
  vipCode?: unknown;
  deviceId?: unknown;
  ownerCode?: unknown;
  friendName?: unknown;
  contact?: unknown;
  tier?: unknown;
  billingCycle?: unknown;
  paymentId?: unknown;
  entries?: unknown;
}

const KV_STORAGE_KEY = 'mhgt:vip_registry_v1';
const KV_PRO_PASSES_KEY = 'mhgt:pro_passes_v1';
const PREAUTHORIZED_PHONE = '9823825947';
const PREAUTHORIZED_EXPIRY_ISO = '2030-12-31T23:59:59.999Z';
const OWNER_MASTER_CODE = process.env.OWNER_MASTER_CODE?.trim().toUpperCase() || 'OWNER2255';
const VIP_EXPIRED_ERROR =
  'Your 30-day VIP pass has expired. Please subscribe via Razorpay to continue full Pro access.';
const VIP_CONTACT_REQUIRED_ERROR =
  'Please enter your 10-digit Mobile Number or Email above before activating your VIP Code';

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
  __mhgtProPassMemoryStore?: CloudProPassRecord[];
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

function buildPreauthorizedPass(): CloudProPassRecord {
  return {
    id: `pass_preauth_${PREAUTHORIZED_PHONE}`,
    contactKey: PREAUTHORIZED_PHONE,
    contactDisplay: PREAUTHORIZED_PHONE,
    contactType: 'phone',
    tier: 'vip_bundle',
    billingCycle: 'yearly',
    paymentId: `preauthorized_${PREAUTHORIZED_PHONE}`,
    vipCode: null,
    deviceId: 'dev_preauth',
    activatedAt: '2026-01-01T00:00:00.000Z',
    expiresAt: PREAUTHORIZED_EXPIRY_ISO,
    status: 'active',
  };
}

function ensurePreauthorizedPass(passes: CloudProPassRecord[]): CloudProPassRecord[] {
  if (passes.some((p) => p.contactKey === PREAUTHORIZED_PHONE)) {
    return passes;
  }
  return [...passes, buildPreauthorizedPass()];
}

function getProPassMemoryStore(): CloudProPassRecord[] {
  if (!globalForVip.__mhgtProPassMemoryStore) {
    globalForVip.__mhgtProPassMemoryStore = ensurePreauthorizedPass([]);
  } else {
    globalForVip.__mhgtProPassMemoryStore = ensurePreauthorizedPass(
      globalForVip.__mhgtProPassMemoryStore,
    );
  }
  return globalForVip.__mhgtProPassMemoryStore;
}

function setProPassMemoryStore(passes: CloudProPassRecord[]) {
  globalForVip.__mhgtProPassMemoryStore = ensurePreauthorizedPass(
    passes.map((item) => ({ ...item })),
  );
}

// Seed pre-authorized phone pass into shared memory store on module load
getProPassMemoryStore();

function normalizeCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

function normalizeDeviceId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim();
  return /^[a-zA-Z0-9_-]{6,80}$/.test(cleaned) ? cleaned : '';
}

function normalizeContact(
  raw: unknown,
): { contactKey: string; contactDisplay: string; contactType: 'email' | 'phone' } | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().slice(0, 120);
  if (!trimmed) return null;

  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { contactKey: email, contactDisplay: email, contactType: 'email' };
    }
    return null;
  }

  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 14 && digits.startsWith('0091')) {
    digits = digits.slice(4);
  }
  if (digits.length === 13 && digits.startsWith('910')) {
    digits = digits.slice(3);
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (/^\d{10}$/.test(digits)) {
    return { contactKey: digits, contactDisplay: digits, contactType: 'phone' };
  }
  return null;
}

function normalizeTier(raw: unknown): 'gym_pro' | 'yoga_premium' | 'vip_bundle' {
  if (raw === 'yoga_premium' || raw === 'vip_bundle') return raw;
  return 'gym_pro';
}

function normalizeBillingCycle(raw: unknown): 'monthly' | 'yearly' {
  return raw === 'yearly' ? 'yearly' : 'monthly';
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

function isHttpUrl(val: string): boolean {
  return /^https?:\/\/.+/i.test(val);
}

function parseRedisJsonResult(raw: unknown): unknown {
  let current: unknown = raw;
  for (let i = 0; i < 2 && typeof current === 'string'; i += 1) {
    current = JSON.parse(current);
  }
  return current;
}

function getKvConfig(): { url: string; token: string } | null {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim() || '';
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || '';
  if (isHttpUrl(upstashUrl) && upstashToken) {
    return { url: upstashUrl.replace(/\/+$/, ''), token: upstashToken };
  }

  const kvUrl = process.env.KV_REST_API_URL?.trim() || '';
  const kvToken = process.env.KV_REST_API_TOKEN?.trim() || '';
  if (isHttpUrl(kvUrl) && kvToken) {
    return { url: kvUrl.replace(/\/+$/, ''), token: kvToken };
  }

  // Gracefully ignore non-REST REDIS_URL (redis:// / rediss://) so fetch never crashes
  if (process.env.REDIS_URL?.trim()) {
    return null;
  }
  return null;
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

function sanitizeProPasses(raw: unknown): CloudProPassRecord[] {
  if (!Array.isArray(raw)) return ensurePreauthorizedPass([]);
  const seen = new Set<string>();
  const list: CloudProPassRecord[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<CloudProPassRecord>;
    const contact = normalizeContact(rec.contactKey ?? rec.contactDisplay);
    if (!contact || seen.has(contact.contactKey)) continue;
    seen.add(contact.contactKey);
    const deviceId = normalizeDeviceId(rec.deviceId) || 'dev_cloud';
    list.push({
      id: typeof rec.id === 'string' && rec.id ? rec.id : `pass_${i}_${contact.contactKey}`,
      contactKey: contact.contactKey,
      contactDisplay: contact.contactDisplay,
      contactType: contact.contactType,
      tier: normalizeTier(rec.tier),
      billingCycle: normalizeBillingCycle(rec.billingCycle),
      paymentId: typeof rec.paymentId === 'string' && rec.paymentId ? rec.paymentId.slice(0, 100) : null,
      vipCode:
        typeof rec.vipCode === 'string' && isValidVipCodeFormat(normalizeCode(rec.vipCode))
          ? normalizeCode(rec.vipCode)
          : null,
      deviceId,
      activatedAt:
        typeof rec.activatedAt === 'string' && rec.activatedAt
          ? rec.activatedAt
          : new Date().toISOString(),
      expiresAt:
        typeof rec.expiresAt === 'string' && rec.expiresAt
          ? rec.expiresAt
          : new Date(Date.now() + 30 * 86400000).toISOString(),
      status: rec.status === 'revoked' ? 'revoked' : 'active',
    });
  }
  return ensurePreauthorizedPass(list);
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
    const parsed = parseRedisJsonResult(data.result);
    const records = sanitizeRecords(parsed);
    setMemoryStore(records);
    return records;
  } catch {
    return getMemoryStore();
  }
}

async function saveRegistry(records: StoredVipRecord[]): Promise<'kv' | 'memory'> {
  const clean = sanitizeRecords(records);
  setMemoryStore(clean);
  const kv = getKvConfig();
  if (!kv) return 'memory';

  try {
    const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_STORAGE_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(clean),
    });
    return res.ok ? 'kv' : 'memory';
  } catch {
    return 'memory';
  }
}

async function loadProPasses(): Promise<CloudProPassRecord[]> {
  const kv = getKvConfig();
  if (!kv) {
    return getProPassMemoryStore();
  }
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_PRO_PASSES_KEY)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${kv.token}`,
      },
      cache: 'no-store',
    });
    if (!res.ok) {
      return getProPassMemoryStore();
    }
    const data = (await res.json()) as { result?: unknown };
    if (data.result === null || data.result === undefined) {
      return getProPassMemoryStore();
    }
    const parsed = parseRedisJsonResult(data.result);
    const passes = sanitizeProPasses(parsed);
    setProPassMemoryStore(passes);
    return passes;
  } catch {
    return getProPassMemoryStore();
  }
}

async function saveProPasses(passes: CloudProPassRecord[]): Promise<'kv' | 'memory'> {
  const clean = sanitizeProPasses(passes);
  setProPassMemoryStore(clean);
  const kv = getKvConfig();
  if (!kv) return 'memory';

  try {
    const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_PRO_PASSES_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(clean),
    });
    return res.ok ? 'kv' : 'memory';
  } catch {
    return 'memory';
  }
}

function computeExpiryIso(billingCycle: 'monthly' | 'yearly'): string {
  const days = billingCycle === 'yearly' ? 365 : 30;
  return new Date(Date.now() + days * 86400000).toISOString();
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

  if (action === 'register_pro') {
    const contact = normalizeContact(body.contact);
    const deviceId = normalizeDeviceId(body.deviceId);
    if (!contact || !deviceId) {
      res.status(400).json({ ok: false, error: 'Valid email or 10-digit mobile and deviceId required' });
      return;
    }

    const tier = normalizeTier(body.tier);
    const billingCycle = normalizeBillingCycle(body.billingCycle);
    const paymentId =
      typeof body.paymentId === 'string' && body.paymentId.trim()
        ? body.paymentId.trim().slice(0, 100)
        : null;
    const rawVipCode = normalizeCode(body.vipCode);
    let verifiedVipCode: string | null = null;

    if (rawVipCode && isValidVipCodeFormat(rawVipCode)) {
      const entries = await loadRegistry();
      const vipMatch = entries.find((e) => e.code === rawVipCode);
      if (vipMatch && (!vipMatch.lockedDeviceId || vipMatch.lockedDeviceId === deviceId)) {
        verifiedVipCode = rawVipCode;
      }
    }

    if (!isOwnerAuthorized(body.ownerCode) && !verifiedVipCode) {
      res.status(403).json({ ok: false, error: 'Owner authorization or verified VIP code is required' });
      return;
    }

    const nowIso = new Date().toISOString();
    const expiresAt = computeExpiryIso(billingCycle);
    const passes = await loadProPasses();
    const nextPass: CloudProPassRecord = {
      id: `pass_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      contactKey: contact.contactKey,
      contactDisplay: contact.contactDisplay,
      contactType: contact.contactType,
      tier,
      billingCycle,
      paymentId,
      vipCode: verifiedVipCode,
      deviceId,
      activatedAt: nowIso,
      expiresAt,
      status: 'active',
    };

    const updatedPasses = [
      nextPass,
      ...passes.filter((item) => item.contactKey !== contact.contactKey),
    ];
    const storageMode = await saveProPasses(updatedPasses);

    res.status(200).json({
      ok: true,
      pass: nextPass,
      storageMode,
    });
    return;
  }

  if (action === 'restore_pro') {
    const contact = normalizeContact(body.contact);
    const deviceId = normalizeDeviceId(body.deviceId);
    if (!contact || !deviceId) {
      res.status(400).json({
        restored: false,
        reason: 'INVALID_CONTACT',
        error: 'Valid email or 10-digit mobile required',
      });
      return;
    }

    const passes = await loadProPasses();
    const matchIdx = passes.findIndex(
      (item) => item.contactKey === contact.contactKey && item.status === 'active',
    );
    if (matchIdx === -1) {
      res.status(200).json({ restored: false, reason: 'NOT_FOUND' });
      return;
    }

    const matched = passes[matchIdx];
    const expiryMs = Date.parse(matched.expiresAt);
    if (Number.isFinite(expiryMs) && expiryMs <= Date.now()) {
      res.status(200).json({
        restored: false,
        reason: 'EXPIRED',
        expiresAt: matched.expiresAt,
        error: VIP_EXPIRED_ERROR,
      });
      return;
    }

    // Transfer 1-device lock on both Pro pass and any linked VIP registry entry
    const updatedPass: CloudProPassRecord = {
      ...matched,
      deviceId,
    };
    const nextPasses = passes.map((item, idx) => (idx === matchIdx ? updatedPass : item));
    const storageMode = await saveProPasses(nextPasses);

    if (updatedPass.vipCode) {
      const entries = await loadRegistry();
      const vipIdx = entries.findIndex((e) => e.code === updatedPass.vipCode);
      if (vipIdx !== -1) {
        const nextEntries = entries.map((e, idx) =>
          idx === vipIdx ? { ...e, lockedDeviceId: deviceId } : e,
        );
        await saveRegistry(nextEntries);
      }
    }

    res.status(200).json({
      restored: true,
      pass: updatedPass,
      storageMode,
    });
    return;
  }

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

    const contact = normalizeContact(body.contact);
    const passes = await loadProPasses();
    const matchingContactPass = contact
      ? passes.find((item) => item.contactKey === contact.contactKey && item.status === 'active')
      : undefined;
    const matchingVipPass = passes.find((item) => item.vipCode === code && item.status === 'active');

    if (action === 'verify') {
      const relevantPass =
        matchingContactPass && matchingContactPass.paymentId
          ? matchingContactPass
          : matchingVipPass ?? matchingContactPass;
      if (relevantPass) {
        const expiryMs = Date.parse(relevantPass.expiresAt);
        if (Number.isFinite(expiryMs) && expiryMs <= Date.now()) {
          res.status(200).json({
            allowed: false,
            reason: 'EXPIRED',
            expiresAt: relevantPass.expiresAt,
            error: VIP_EXPIRED_ERROR,
          });
          return;
        }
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
        billingCycle: relevantPass?.billingCycle ?? 'monthly',
        expiresAt: relevantPass?.expiresAt ?? null,
      });
      return;
    }

    // action === 'activate': require valid email or 10-digit mobile
    if (!contact) {
      res.status(400).json({
        allowed: false,
        reason: 'CONTACT_REQUIRED',
        error: VIP_CONTACT_REQUIRED_ERROR,
      });
      return;
    }

    const existingVipExpiryMs = matchingVipPass ? Date.parse(matchingVipPass.expiresAt) : NaN;
    if (
      matchingVipPass &&
      !matchingVipPass.paymentId &&
      Number.isFinite(existingVipExpiryMs) &&
      existingVipExpiryMs <= Date.now()
    ) {
      res.status(200).json({
        allowed: false,
        reason: 'EXPIRED',
        expiresAt: matchingVipPass.expiresAt,
        error: VIP_EXPIRED_ERROR,
      });
      return;
    }

    if (!entry.lockedDeviceId) {
      const updated = entries.map((item, idx) =>
        idx === targetIdx ? { ...item, lockedDeviceId: deviceId } : item,
      );
      await saveRegistry(updated);
    }

    // Preserve active paid Razorpay pass if this contact already has one
    const hasActivePaidPass = Boolean(
      matchingContactPass &&
        matchingContactPass.paymentId &&
        Number.isFinite(Date.parse(matchingContactPass.expiresAt)) &&
        Date.parse(matchingContactPass.expiresAt) > Date.now(),
    );

    // Strict 30-day (monthly) validity from first activation of this VIP code
    const strictThirtyDayExpiry =
      matchingVipPass &&
      !matchingVipPass.paymentId &&
      Number.isFinite(existingVipExpiryMs) &&
      existingVipExpiryMs > Date.now()
        ? matchingVipPass.expiresAt
        : computeExpiryIso('monthly');

    let storageMode: 'kv' | 'memory' = getKvConfig() ? 'kv' : 'memory';
    if (!hasActivePaidPass) {
      const linkedPass: CloudProPassRecord = {
        id: matchingVipPass?.id || `pass_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        contactKey: contact.contactKey,
        contactDisplay: contact.contactDisplay,
        contactType: contact.contactType,
        tier: 'vip_bundle',
        billingCycle: 'monthly',
        paymentId: null,
        vipCode: code,
        deviceId,
        activatedAt: matchingVipPass?.activatedAt ?? new Date().toISOString(),
        expiresAt: strictThirtyDayExpiry,
        status: 'active',
      };
      storageMode = await saveProPasses([
        linkedPass,
        ...passes.filter((item) => item.contactKey !== contact.contactKey),
      ]);
    }

    res.status(200).json({
      allowed: true,
      code,
      lockedDeviceId: deviceId,
      billingCycle: hasActivePaidPass && matchingContactPass ? matchingContactPass.billingCycle : 'monthly',
      expiresAt: hasActivePaidPass && matchingContactPass ? matchingContactPass.expiresAt : strictThirtyDayExpiry,
      contactDisplay: contact.contactDisplay,
      storageMode,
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
    const storageMode = await saveRegistry(updated);
    res.status(200).json({ ok: true, entry: newEntry, entries: updated, storageMode });
    return;
  }

  if (action === 'save_vip_codes') {
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ ok: false, error: 'Unauthorized' });
      return;
    }
    if (!Array.isArray(body.entries)) {
      res.status(400).json({ ok: false, error: 'Valid entries array is required' });
      return;
    }
    const existingEntries = await loadRegistry();
    const existingByCode = new Map(existingEntries.map((item) => [item.code, item]));
    const sanitizedIncoming = sanitizeRecords(body.entries);
    const mergedEntries = sanitizedIncoming.map((item) => {
      const prior = existingByCode.get(item.code);
      return {
        ...item,
        lockedDeviceId: item.lockedDeviceId ?? prior?.lockedDeviceId ?? null,
      };
    });
    const storageMode = await saveRegistry(mergedEntries);
    res.status(200).json({ ok: true, entries: mergedEntries, storageMode });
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
    const storageMode = await saveRegistry(updated);
    res.status(200).json({ ok: true, entries: updated, storageMode });
    return;
  }

  if (action === 'unlink_device') {
    const deviceId = normalizeDeviceId(body.deviceId);
    if (!deviceId) {
      res.status(400).json({ ok: false, error: 'Valid deviceId is required' });
      return;
    }

    const optionalCode = normalizeCode(body.code);
    const entries = await loadRegistry();
    let unlinkedVipCount = 0;
    const nextEntries = entries.map((entry) => {
      const matchesDevice = entry.lockedDeviceId === deviceId;
      const matchesOptionalCode = !optionalCode || entry.code === optionalCode;
      if (matchesDevice && matchesOptionalCode) {
        unlinkedVipCount += 1;
        return { ...entry, lockedDeviceId: null };
      }
      return entry;
    });
    if (unlinkedVipCount > 0) {
      await saveRegistry(nextEntries);
    }

    const passes = await loadProPasses();
    let unlinkedPassCount = 0;
    const nextPasses = passes.map((pass) => {
      if (pass.deviceId === deviceId) {
        unlinkedPassCount += 1;
        return { ...pass, deviceId: 'dev_unlinked' };
      }
      return pass;
    });
    if (unlinkedPassCount > 0) {
      await saveProPasses(nextPasses);
    }

    res.status(200).json({
      ok: true,
      unlinkedVipCount,
      unlinkedPassCount,
    });
    return;
  }

  res.status(400).json({ error: 'Unsupported action' });
}
