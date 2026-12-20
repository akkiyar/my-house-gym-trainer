import crypto from 'node:crypto';

export const config = {
  api: {
    bodyParser: false,
  },
};

export interface WebhookServerlessRequest {
  method?: string;
  body?: unknown;
  rawBody?: Buffer | string;
  headers?: Record<string, string | string[] | undefined>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
}

export interface WebhookServerlessResponse {
  status: (code: number) => WebhookServerlessResponse;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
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

type PlanTierAlias = 'vip' | 'yoga' | 'gym';

const KV_PRO_PASSES_KEY = 'mhgt:pro_passes_v1';
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const SUPPORTED_EVENTS = new Set(['payment.captured', 'payment_link.paid', 'order.paid']);
const PREAUTHORIZED_PHONE = '9823825947';
const PREAUTHORIZED_EXPIRY_ISO = '2030-12-31T23:59:59.999Z';

const globalForVip = globalThis as unknown as {
  __mhgtProPassMemoryStore?: CloudProPassRecord[];
};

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

function normalizeEmail(raw: unknown): { contactKey: string; contactDisplay: string; contactType: 'email' } | null {
  const normalized = normalizeContact(raw);
  if (!normalized || normalized.contactType !== 'email') return null;
  return {
    contactKey: normalized.contactKey,
    contactDisplay: normalized.contactDisplay,
    contactType: 'email',
  };
}

function normalizePhone(raw: unknown): { contactKey: string; contactDisplay: string; contactType: 'phone' } | null {
  const normalized = normalizeContact(raw);
  if (!normalized || normalized.contactType !== 'phone') return null;
  return {
    contactKey: normalized.contactKey,
    contactDisplay: normalized.contactDisplay,
    contactType: 'phone',
  };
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
  const hasPreauth = passes.some((p) => p.contactKey === PREAUTHORIZED_PHONE);
  if (hasPreauth) return passes;
  return [...passes, buildPreauthorizedPass()];
}

function normalizeTier(raw: unknown): 'gym_pro' | 'yoga_premium' | 'vip_bundle' {
  if (raw === 'yoga_premium' || raw === 'vip_bundle') return raw;
  return 'gym_pro';
}

function normalizeBillingCycle(raw: unknown): 'monthly' | 'yearly' {
  return raw === 'yearly' ? 'yearly' : 'monthly';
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
    const rawDeviceId = typeof rec.deviceId === 'string' ? rec.deviceId.trim() : '';
    const deviceId = /^[a-zA-Z0-9_-]{6,80}$/.test(rawDeviceId) ? rawDeviceId : 'dev_cloud';
    const rawVip =
      typeof rec.vipCode === 'string'
        ? rec.vipCode.trim().toUpperCase().replace(/\s+/g, '')
        : '';
    list.push({
      id: typeof rec.id === 'string' && rec.id ? rec.id : `pass_${i}_${contact.contactKey}`,
      contactKey: contact.contactKey,
      contactDisplay: contact.contactDisplay,
      contactType: contact.contactType,
      tier: normalizeTier(rec.tier),
      billingCycle: normalizeBillingCycle(rec.billingCycle),
      paymentId:
        typeof rec.paymentId === 'string' && rec.paymentId ? rec.paymentId.slice(0, 100) : null,
      vipCode: /^[A-Z0-9_-]{4,40}$/.test(rawVip) ? rawVip : null,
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

// Seed pre-authorized phone into the shared in-memory store on module load.
getProPassMemoryStore();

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

function getHeader(
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string,
): string {
  if (!headers) return '';
  const target = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === target) {
      if (Array.isArray(value)) return value[0] ?? '';
      return typeof value === 'string' ? value : '';
    }
  }
  return '';
}

async function readRawBody(
  req: WebhookServerlessRequest,
): Promise<{ raw: Buffer | null; tooLarge: boolean }> {
  if (Buffer.isBuffer(req.rawBody)) {
    return req.rawBody.length > MAX_BODY_BYTES
      ? { raw: null, tooLarge: true }
      : { raw: req.rawBody, tooLarge: false };
  }
  if (typeof req.rawBody === 'string') {
    const buf = Buffer.from(req.rawBody, 'utf8');
    return buf.length > MAX_BODY_BYTES
      ? { raw: null, tooLarge: true }
      : { raw: buf, tooLarge: false };
  }
  if (Buffer.isBuffer(req.body)) {
    return req.body.length > MAX_BODY_BYTES
      ? { raw: null, tooLarge: true }
      : { raw: req.body, tooLarge: false };
  }
  if (typeof req.body === 'string') {
    const buf = Buffer.from(req.body, 'utf8');
    return buf.length > MAX_BODY_BYTES
      ? { raw: null, tooLarge: true }
      : { raw: buf, tooLarge: false };
  }
  if (req.body && typeof req.body === 'object') {
    const buf = Buffer.from(JSON.stringify(req.body), 'utf8');
    return buf.length > MAX_BODY_BYTES
      ? { raw: null, tooLarge: true }
      : { raw: buf, tooLarge: false };
  }
  if (typeof req.on === 'function') {
    return new Promise((resolve) => {
      const chunks: Buffer[] = [];
      let total = 0;
      let settled = false;
      req.on?.('data', (chunk: unknown) => {
        if (settled) return;
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
        total += buf.length;
        if (total > MAX_BODY_BYTES) {
          settled = true;
          resolve({ raw: null, tooLarge: true });
          return;
        }
        chunks.push(buf);
      });
      req.on?.('end', () => {
        if (settled) return;
        settled = true;
        resolve({ raw: Buffer.concat(chunks), tooLarge: false });
      });
      req.on?.('error', () => {
        if (settled) return;
        settled = true;
        resolve({ raw: null, tooLarge: false });
      });
    });
  }
  return { raw: null, tooLarge: false };
}

function verifySignature(rawBody: Buffer, signatureHeader: string, secret: string): boolean {
  const sig = signatureHeader.trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(sig)) return false;
  const expectedHex = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(sig, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function parsePlanTier(
  notesCandidates: Record<string, unknown>[],
  descriptionCandidates: unknown[],
  amountPaise: number,
): { planTier: PlanTierAlias; tier: CloudProPassRecord['tier'] } {
  const tokens: string[] = [];
  for (const notes of notesCandidates) {
    for (const key of ['tier', 'plan', 'plan_tier', 'planTier', 'package', 'product']) {
      const value = notes[key];
      if (typeof value === 'string' && value.trim()) {
        tokens.push(value.trim().toLowerCase());
      }
    }
  }
  for (const desc of descriptionCandidates) {
    if (typeof desc === 'string' && desc.trim()) {
      tokens.push(desc.trim().toLowerCase());
    }
  }

  for (const token of tokens) {
    if (token.includes('vip') || token.includes('bundle') || token.includes('all-access') || token.includes('all access') || token.includes('combo') || token.includes('express') || token.includes('women')) {
      return { planTier: 'vip', tier: 'vip_bundle' };
    }
    if (token.includes('yoga')) {
      return { planTier: 'yoga', tier: 'yoga_premium' };
    }
    if (token.includes('gym') || token.includes('workout') || token.includes('pro')) {
      return { planTier: 'gym', tier: 'gym_pro' };
    }
  }

  // Fallback inference from Razorpay INR pricing (in paise)
  if (amountPaise >= 250000) return { planTier: 'vip', tier: 'vip_bundle' };
  if (amountPaise >= 190000) return { planTier: 'yoga', tier: 'yoga_premium' };
  if (amountPaise >= 150000) return { planTier: 'gym', tier: 'gym_pro' };
  if (amountPaise >= 30000) return { planTier: 'vip', tier: 'vip_bundle' };
  if (amountPaise >= 22000) return { planTier: 'yoga', tier: 'yoga_premium' };
  return { planTier: 'gym', tier: 'gym_pro' };
}

function getNotes(entity: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!entity || !isPlainObject(entity.notes)) return null;
  return entity.notes;
}

export default async function handler(
  req: WebhookServerlessRequest,
  res: WebhookServerlessResponse,
) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const { raw: rawBody, tooLarge } = await readRawBody(req);
  if (tooLarge) {
    res.status(413).json({ ok: false, error: 'Payload too large' });
    return;
  }
  if (!rawBody || rawBody.length === 0) {
    res.status(400).json({ ok: false, error: 'Empty webhook payload' });
    return;
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || '';
  if (webhookSecret) {
    const signatureHeader = getHeader(req.headers, 'x-razorpay-signature');
    if (!verifySignature(rawBody, signatureHeader, webhookSecret)) {
      res.status(401).json({ ok: false, error: 'Invalid webhook signature' });
      return;
    }
  }

  let payloadRoot: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(rawBody.toString('utf8'));
    if (!isPlainObject(parsed)) {
      res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
      return;
    }
    payloadRoot = parsed;
  } catch {
    res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
    return;
  }

  const event = typeof payloadRoot.event === 'string' ? payloadRoot.event.trim().toLowerCase() : '';
  if (!SUPPORTED_EVENTS.has(event)) {
    res.status(200).json({ ok: true, ignored: true, event: event || 'unknown' });
    return;
  }

  const payload = isPlainObject(payloadRoot.payload) ? payloadRoot.payload : {};
  const paymentWrapper = isPlainObject(payload.payment) ? payload.payment : null;
  const paymentEntity =
    paymentWrapper && isPlainObject(paymentWrapper.entity) ? paymentWrapper.entity : null;
  const paymentLinkWrapper = isPlainObject(payload.payment_link) ? payload.payment_link : null;
  const paymentLinkEntity =
    paymentLinkWrapper && isPlainObject(paymentLinkWrapper.entity)
      ? paymentLinkWrapper.entity
      : null;
  const orderWrapper = isPlainObject(payload.order) ? payload.order : null;
  const orderEntity =
    orderWrapper && isPlainObject(orderWrapper.entity) ? orderWrapper.entity : null;

  const paymentStatus =
    typeof paymentEntity?.status === 'string' ? paymentEntity.status.trim().toLowerCase() : '';
  const orderStatus =
    typeof orderEntity?.status === 'string' ? orderEntity.status.trim().toLowerCase() : '';
  const paymentLinkStatus =
    typeof paymentLinkEntity?.status === 'string'
      ? paymentLinkEntity.status.trim().toLowerCase()
      : '';

  if (event === 'payment.captured' && paymentStatus && paymentStatus !== 'captured') {
    res.status(200).json({ ok: true, ignored: true, reason: 'Payment not captured' });
    return;
  }
  if (
    event === 'payment_link.paid' &&
    paymentLinkStatus &&
    paymentLinkStatus !== 'paid' &&
    paymentStatus !== 'captured'
  ) {
    res.status(200).json({ ok: true, ignored: true, reason: 'Payment link not paid' });
    return;
  }
  if (
    event === 'order.paid' &&
    orderStatus &&
    orderStatus !== 'paid' &&
    paymentStatus !== 'captured'
  ) {
    res.status(200).json({ ok: true, ignored: true, reason: 'Order not paid' });
    return;
  }

  const rawAmount =
    paymentEntity?.amount ??
    orderEntity?.amount_paid ??
    orderEntity?.amount ??
    paymentLinkEntity?.amount_paid ??
    paymentLinkEntity?.amount;
  const amountPaise =
    typeof rawAmount === 'number'
      ? rawAmount
      : typeof rawAmount === 'string'
        ? Number(rawAmount)
        : NaN;

  if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
    res.status(400).json({ ok: false, error: 'Missing or invalid payment amount' });
    return;
  }

  const notesCandidates = [
    getNotes(paymentEntity),
    getNotes(paymentLinkEntity),
    getNotes(orderEntity),
  ].filter((n): n is Record<string, unknown> => n !== null);

  const linkCustomer =
    paymentLinkEntity && isPlainObject(paymentLinkEntity.customer)
      ? paymentLinkEntity.customer
      : null;

  const emailCandidates: unknown[] = [
    paymentEntity?.email,
    linkCustomer?.email,
    ...notesCandidates.flatMap((n) => [n.email, n.user_email, n.userEmail, n.customer_email]),
  ];
  const phoneCandidates: unknown[] = [
    paymentEntity?.contact,
    linkCustomer?.contact,
    ...notesCandidates.flatMap((n) => [
      n.contact,
      n.phone,
      n.mobile,
      n.phone_number,
      n.phoneNumber,
      n.customer_phone,
    ]),
  ];

  let emailContact: { contactKey: string; contactDisplay: string; contactType: 'email' } | null =
    null;
  for (const candidate of emailCandidates) {
    const parsed = normalizeEmail(candidate);
    if (parsed) {
      emailContact = parsed;
      break;
    }
  }

  let phoneContact: { contactKey: string; contactDisplay: string; contactType: 'phone' } | null =
    null;
  for (const candidate of phoneCandidates) {
    const parsed = normalizePhone(candidate);
    if (parsed) {
      phoneContact = parsed;
      break;
    }
  }

  const contactsToSave = [emailContact, phoneContact].filter(
    (c): c is NonNullable<typeof c> => c !== null,
  );

  if (contactsToSave.length === 0) {
    res.status(400).json({
      ok: false,
      error: 'No valid email or 10-digit phone number found in Razorpay webhook payload',
    });
    return;
  }

  const paymentIdRaw = paymentEntity?.id ?? orderEntity?.id ?? paymentLinkEntity?.id;
  const paymentId =
    typeof paymentIdRaw === 'string' && paymentIdRaw.trim()
      ? paymentIdRaw.trim().slice(0, 100)
      : `rzp_${Date.now()}`;

  const durationDays = amountPaise >= 150000 ? 365 : 30;
  const billingCycle: 'monthly' | 'yearly' = amountPaise >= 150000 ? 'yearly' : 'monthly';
  const { planTier, tier } = parsePlanTier(
    notesCandidates,
    [paymentEntity?.description, paymentLinkEntity?.description, orderEntity?.receipt],
    amountPaise,
  );

  const nowIso = new Date().toISOString();
  const computedExpiryIso = new Date(Date.now() + durationDays * 86400000).toISOString();

  const existingPasses = await loadProPasses();
  const keysToReplace = new Set(contactsToSave.map((c) => c.contactKey));
  const newPasses: CloudProPassRecord[] = contactsToSave.map((contact) => {
    const prior = existingPasses.find((p) => p.contactKey === contact.contactKey);
    const priorExpiryMs = prior ? Date.parse(prior.expiresAt) : NaN;
    const isPriorExpired = Boolean(prior && Number.isFinite(priorExpiryMs) && priorExpiryMs <= Date.now());
    const isPriorVip = Boolean(prior && (prior.vipCode !== null || !prior.paymentId));
    const isDuplicatePayment = Boolean(
      prior &&
        !isPriorExpired &&
        !isPriorVip &&
        prior.paymentId === paymentId &&
        prior.status === 'active',
    );
    return {
      id:
        isDuplicatePayment && prior
          ? prior.id
          : `pass_rzp_${Date.now()}_${contact.contactType}_${Math.random().toString(36).slice(2, 6)}`,
      contactKey: contact.contactKey,
      contactDisplay: contact.contactDisplay,
      contactType: contact.contactType,
      tier,
      billingCycle,
      paymentId,
      vipCode: null,
      deviceId: isDuplicatePayment && prior ? prior.deviceId : 'dev_razorpay',
      activatedAt: isDuplicatePayment && prior ? prior.activatedAt : nowIso,
      expiresAt: isDuplicatePayment && prior ? prior.expiresAt : computedExpiryIso,
      status: 'active',
    };
  });

  const updatedPasses = [
    ...newPasses,
    ...existingPasses.filter((item) => !keysToReplace.has(item.contactKey)),
  ];
  const storageMode = await saveProPasses(updatedPasses);

  res.status(200).json({
    ok: true,
    event,
    paymentId,
    planTier,
    tier,
    billingCycle,
    durationDays,
    expiresAt: newPasses[0].expiresAt,
    savedContactTypes: contactsToSave.map((c) => c.contactType),
    savedCount: contactsToSave.length,
    storageMode,
  });
}
