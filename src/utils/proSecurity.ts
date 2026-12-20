import {
  CloudProPassRecord,
  SupportTicketRecord,
  VipFriendEntry,
} from '../types/workout';
import {
  clearSubscriptionStorage,
  loadSubscriptionState,
  saveRegisteredContact,
  saveSubscriptionState,
} from './storage';

const PRO_ACTIVATION_PARAM = 'pro_key';
const VIP_REGISTRY_STORAGE_KEY = 'mhgt_vip_registry';
const DEVICE_ID_STORAGE_KEY = 'mhgt_device_id';

export const OWNER_MASTER_CODE = 'OWNER2255';
export const ACTIVE_VIP_CODES = ['AKGVIP2288', 'GYM2288_VIP99'] as const;

const LEGACY_URL_CODES = new Set([['GYM2026', 'VIP99'].join('_')]);

const DEFAULT_VIP_ENTRIES: VipFriendEntry[] = [
  {
    id: 'vip_default_1',
    friendName: 'Friend VIP #1',
    code: ACTIVE_VIP_CODES[0],
    lockedDeviceId: null,
    status: 'active',
    createdAt: '2026-01-01',
  },
  {
    id: 'vip_default_2',
    friendName: 'Friend VIP #2',
    code: ACTIVE_VIP_CODES[1],
    lockedDeviceId: null,
    status: 'active',
    createdAt: '2026-01-01',
  },
];

export function normalizeVipCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function isOwnerMasterCode(raw: string): boolean {
  return normalizeVipCode(raw) === OWNER_MASTER_CODE;
}

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') {
    return 'dev_server';
  }
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && /^dev_[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    let randomPart = '';
    if (typeof window.crypto?.randomUUID === 'function') {
      randomPart = window.crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    } else if (typeof window.crypto?.getRandomValues === 'function') {
      const bytes = new Uint8Array(8);
      window.crypto.getRandomValues(bytes);
      randomPart = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    } else {
      randomPart = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    }
    const generated = `dev_${randomPart}`;
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `dev_ephemeral_${Date.now().toString(36)}`;
  }
}

export function formatShortDeviceId(deviceId: string | null | undefined): string {
  if (!deviceId) return '';
  const cleaned = deviceId.trim();
  return cleaned.length > 12 ? cleaned.slice(0, 12) : cleaned;
}

export function getActiveVipEntries(): VipFriendEntry[] {
  if (typeof window === 'undefined') {
    return [...DEFAULT_VIP_ENTRIES];
  }
  try {
    const raw = window.localStorage.getItem(VIP_REGISTRY_STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(VIP_REGISTRY_STORAGE_KEY, JSON.stringify(DEFAULT_VIP_ENTRIES));
      return [...DEFAULT_VIP_ENTRIES];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...DEFAULT_VIP_ENTRIES];
    }
    return parsed
      .filter(
        (item): item is VipFriendEntry =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as VipFriendEntry).code === 'string' &&
          typeof (item as VipFriendEntry).friendName === 'string',
      )
      .map((item, idx) => ({
        id: typeof item.id === 'string' && item.id ? item.id : `vip_${idx}_${item.code}`,
        friendName: item.friendName.trim() || `VIP #${idx + 1}`,
        code: normalizeVipCode(item.code),
        lockedDeviceId:
          typeof item.lockedDeviceId === 'string' && item.lockedDeviceId.trim()
            ? item.lockedDeviceId.trim()
            : null,
        status: 'active' as const,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
      }))
      .filter((item) => item.code.length > 0 && item.code !== OWNER_MASTER_CODE);
  } catch {
    return [...DEFAULT_VIP_ENTRIES];
  }
}

export function saveActiveVipEntries(entries: VipFriendEntry[]): VipFriendEntry[] {
  const seen = new Set<string>();
  const sanitized = entries
    .map((entry, idx) => ({
      id: entry.id || `vip_${Date.now()}_${idx}`,
      friendName: entry.friendName.trim() || `VIP #${idx + 1}`,
      code: normalizeVipCode(entry.code),
      lockedDeviceId:
        typeof entry.lockedDeviceId === 'string' && entry.lockedDeviceId.trim()
          ? entry.lockedDeviceId.trim()
          : null,
      status: 'active' as const,
      createdAt: entry.createdAt || new Date().toISOString().slice(0, 10),
    }))
    .filter((entry) => {
      if (!entry.code || entry.code === OWNER_MASTER_CODE || seen.has(entry.code)) {
        return false;
      }
      seen.add(entry.code);
      return true;
    });

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VIP_REGISTRY_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // ignore storage errors
    }
  }
  return sanitized;
}

async function postVipApi(payload: Record<string, unknown>, timeoutMs = 6000): Promise<unknown | null> {
  if (typeof fetch !== 'function') return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const controller = new AbortController();
  const timer = typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch('/api/vip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      if (res.status === 400) {
        try {
          return (await res.json()) as unknown;
        } catch {
          return null;
        }
      }
      return null;
    }
    return (await res.json()) as unknown;
  } catch {
    return null;
  } finally {
    if (timer !== null && typeof window !== 'undefined') {
      window.clearTimeout(timer);
    }
  }
}

export async function saveVipCodesToServer(
  entries: VipFriendEntry[],
): Promise<{ ok: boolean; entries?: VipFriendEntry[]; storageMode?: 'kv' | 'memory' }> {
  const sanitized = saveActiveVipEntries(entries);
  const data = await postVipApi({
    action: 'save_vip_codes',
    ownerCode: OWNER_MASTER_CODE,
    entries: sanitized,
  });
  if (!data || typeof data !== 'object') {
    return { ok: false };
  }
  const payload = data as {
    ok?: unknown;
    entries?: unknown;
    storageMode?: unknown;
  };
  if (payload.ok === true) {
    const syncedEntries = Array.isArray(payload.entries)
      ? saveActiveVipEntries(payload.entries as VipFriendEntry[])
      : sanitized;
    return {
      ok: true,
      entries: syncedEntries,
      storageMode: payload.storageMode === 'kv' ? 'kv' : 'memory',
    };
  }
  return { ok: false };
}

export async function grantOwner30DayProViaApi(
  rawContact: string,
): Promise<
  | { ok: true; pass: CloudProPassRecord; storageMode: 'kv' | 'memory' }
  | { ok: false; error: string }
> {
  const parsed = normalizeContactInput(rawContact);
  if (!parsed) {
    return {
      ok: false,
      error: 'Please enter a valid 10-digit Mobile Number or Email address.',
    };
  }
  const data = await postVipApi({
    action: 'register_pro',
    ownerCode: OWNER_MASTER_CODE,
    contact: parsed.normalized,
    tier: 'vip_bundle',
    billingCycle: 'monthly',
    deviceId: 'dev_owner_grant',
  });
  if (!data || typeof data !== 'object') {
    return {
      ok: false,
      error: 'Could not reach cloud server. Please check connection and try again.',
    };
  }
  const payload = data as {
    ok?: unknown;
    pass?: CloudProPassRecord;
    storageMode?: unknown;
    error?: unknown;
  };
  if (payload.ok === true && payload.pass) {
    return {
      ok: true,
      pass: payload.pass,
      storageMode: payload.storageMode === 'kv' ? 'kv' : 'memory',
    };
  }
  return {
    ok: false,
    error:
      typeof payload.error === 'string' && payload.error
        ? payload.error
        : 'Unable to grant 30-day Pro access.',
  };
}

export async function fetchOwnerVipListFromServer(): Promise<VipFriendEntry[] | null> {
  const data = await postVipApi({
    ownerCode: OWNER_MASTER_CODE,
    action: 'list',
  });
  if (!data || typeof data !== 'object') return null;
  const payload = data as { entries?: unknown };
  if (!Array.isArray(payload.entries)) return null;
  const remoteEntries = saveActiveVipEntries(payload.entries as VipFriendEntry[]);
  return remoteEntries;
}

export function addFriendVipEntry(
  friendName: string,
  customCode: string,
): { ok: true; entry: VipFriendEntry; entries: VipFriendEntry[] } | { ok: false } {
  const cleanName = friendName.trim();
  const cleanCode = normalizeVipCode(customCode);
  if (!cleanName || cleanCode.length < 4 || cleanCode === OWNER_MASTER_CODE) {
    return { ok: false };
  }
  if (!/^[A-Z0-9_-]+$/.test(cleanCode)) {
    return { ok: false };
  }
  const current = getActiveVipEntries();
  if (current.some((e) => e.code === cleanCode)) {
    return { ok: false };
  }
  const entry: VipFriendEntry = {
    id: `vip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    friendName: cleanName,
    code: cleanCode,
    lockedDeviceId: null,
    status: 'active',
    createdAt: new Date().toISOString().slice(0, 10),
  };
  const updated = saveActiveVipEntries([entry, ...current]);
  void postVipApi({
    ownerCode: OWNER_MASTER_CODE,
    friendName: cleanName,
    code: cleanCode,
    action: 'add',
  });
  void pushVipRegistryToRemote(updated);
  return { ok: true, entry, entries: updated };
}

export function removeFriendVipEntry(codeOrId: string): VipFriendEntry[] {
  const current = getActiveVipEntries();
  const normalizedTarget = normalizeVipCode(codeOrId);
  const removed = current.find(
    (entry) => entry.id === codeOrId || entry.code === normalizedTarget,
  );
  const next = current.filter(
    (entry) => entry.id !== codeOrId && entry.code !== normalizedTarget,
  );
  const saved = saveActiveVipEntries(next);
  verifyStartupVipAccess();
  void postVipApi({
    ownerCode: OWNER_MASTER_CODE,
    code: removed?.code ?? normalizedTarget,
    action: 'remove',
  });
  void pushVipRegistryToRemote(saved);
  return saved;
}

export function isValidVipCode(raw: string): boolean {
  const normalized = normalizeVipCode(raw);
  if (!normalized) return false;
  return getActiveVipEntries().some((entry) => entry.code === normalized);
}

export type VipActivationResult =
  | { allowed: true; code: string; expiresAt: string; billingCycle: 'monthly' | 'yearly' }
  | {
      allowed: false;
      reason: 'CONTACT_REQUIRED' | 'EXPIRED' | 'DEVICE_LOCKED' | 'INVALID_OR_REVOKED' | 'NETWORK_ERROR';
    };

export function normalizeContactInput(
  raw: string,
): { normalized: string; type: 'email' | 'phone' } | null {
  const trimmed = raw.trim().slice(0, 120);
  if (!trimmed) return null;
  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
      ? { normalized: email, type: 'email' }
      : null;
  }
  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 14 && digits.startsWith('0091')) digits = digits.slice(4);
  if (digits.length === 13 && digits.startsWith('910')) digits = digits.slice(3);
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^\d{10}$/.test(digits) ? { normalized: digits, type: 'phone' } : null;
}

export async function activateFriendVipViaApi(
  rawCode: string,
  rawContact?: string,
): Promise<VipActivationResult> {
  const rawNormalized = normalizeVipCode(rawCode);
  const code = LEGACY_URL_CODES.has(rawNormalized) ? ACTIVE_VIP_CODES[1] : rawNormalized;
  if (!code || code === OWNER_MASTER_CODE || !/^[A-Z0-9_-]{4,40}$/.test(code)) {
    return { allowed: false, reason: 'INVALID_OR_REVOKED' };
  }

  const parsedContact = rawContact ? normalizeContactInput(rawContact) : null;
  if (!parsedContact) {
    return { allowed: false, reason: 'CONTACT_REQUIRED' };
  }

  const deviceId = getOrCreateDeviceId();
  const serverData = await postVipApi({
    code,
    deviceId,
    action: 'activate',
    contact: parsedContact.normalized,
  });

  if (serverData && typeof serverData === 'object') {
    const result = serverData as {
      allowed?: unknown;
      reason?: unknown;
      expiresAt?: unknown;
      billingCycle?: unknown;
    };
    if (result.allowed === true) {
      saveRegisteredContact(parsedContact.normalized);
      const fallbackExpiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
      const expiresAt =
        typeof result.expiresAt === 'string' && Number.isFinite(Date.parse(result.expiresAt))
          ? result.expiresAt
          : fallbackExpiresAt;
      const billingCycle: 'monthly' | 'yearly' =
        result.billingCycle === 'yearly' ? 'yearly' : 'monthly';

      const currentEntries = getActiveVipEntries();
      const existingIdx = currentEntries.findIndex((e) => e.code === code);
      if (existingIdx === -1) {
        saveActiveVipEntries([
          {
            id: `vip_activated_${code}`,
            friendName: 'VIP Member',
            code,
            lockedDeviceId: deviceId,
            status: 'active',
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...currentEntries,
        ]);
      } else {
        saveActiveVipEntries(
          currentEntries.map((entry, idx) =>
            idx === existingIdx ? { ...entry, lockedDeviceId: deviceId } : entry,
          ),
        );
      }

      const sub = loadSubscriptionState();
      saveSubscriptionState({
        ...sub,
        isPro: true,
        tier: 'vip_bundle',
        billingCycle,
        activatedVipCode: code,
        ownerFreePreview: false,
        registeredContact: parsedContact.normalized,
        expiresAt,
      });
      return { allowed: true, code, expiresAt, billingCycle };
    }

    if (result.reason === 'CONTACT_REQUIRED') {
      return { allowed: false, reason: 'CONTACT_REQUIRED' };
    }
    if (result.reason === 'EXPIRED') {
      return { allowed: false, reason: 'EXPIRED' };
    }
    return {
      allowed: false,
      reason: result.reason === 'DEVICE_LOCKED' ? 'DEVICE_LOCKED' : 'INVALID_OR_REVOKED',
    };
  }

  // Strictly require /api/vip verification; never unlock VIP codes offline from client-side defaults
  return { allowed: false, reason: 'NETWORK_ERROR' };
}

export type RestoreProResult =
  | { restored: true; pass: CloudProPassRecord }
  | { restored: false; reason: 'INVALID_CONTACT' | 'NOT_FOUND' | 'EXPIRED' | 'NETWORK_ERROR' };

export async function restoreProPassViaApi(rawContact: string): Promise<RestoreProResult> {
  const parsedContact = normalizeContactInput(rawContact);
  if (!parsedContact) {
    return { restored: false, reason: 'INVALID_CONTACT' };
  }

  const deviceId = getOrCreateDeviceId();
  const data = await postVipApi({
    action: 'restore_pro',
    contact: parsedContact.normalized,
    deviceId,
  });

  if (!data || typeof data !== 'object') {
    return { restored: false, reason: 'NETWORK_ERROR' };
  }

  const payload = data as {
    restored?: unknown;
    reason?: unknown;
    pass?: CloudProPassRecord;
  };

  if (payload.restored === true && payload.pass) {
    const pass = payload.pass;
    saveRegisteredContact(pass.contactDisplay);
    if (pass.vipCode) {
      const currentEntries = getActiveVipEntries();
      const idx = currentEntries.findIndex((e) => e.code === pass.vipCode);
      if (idx === -1) {
        saveActiveVipEntries([
          {
            id: `vip_restored_${pass.vipCode}`,
            friendName: pass.contactDisplay,
            code: pass.vipCode,
            lockedDeviceId: deviceId,
            status: 'active',
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...currentEntries,
        ]);
      } else {
        saveActiveVipEntries(
          currentEntries.map((e, i) => (i === idx ? { ...e, lockedDeviceId: deviceId } : e)),
        );
      }
    }

    const currentSub = loadSubscriptionState();
    saveSubscriptionState({
      ...currentSub,
      isPro: true,
      tier: pass.tier,
      billingCycle: pass.billingCycle,
      activatedVipCode: pass.vipCode ?? null,
      ownerFreePreview: false,
      registeredContact: pass.contactDisplay,
      expiresAt: pass.expiresAt,
    });
    return { restored: true, pass };
  }

  if (payload.reason === 'EXPIRED') {
    return { restored: false, reason: 'EXPIRED' };
  }
  if (payload.reason === 'INVALID_CONTACT') {
    return { restored: false, reason: 'INVALID_CONTACT' };
  }
  return { restored: false, reason: 'NOT_FOUND' };
}

export async function unlinkCurrentDeviceFromVipApi(
  vipCode?: string | null,
  contact?: string | null,
): Promise<boolean> {
  const deviceId = getOrCreateDeviceId();
  clearSubscriptionStorage();
  const normalizedCode = vipCode ? normalizeVipCode(vipCode) : '';
  const data = await postVipApi({
    action: 'unlink_device',
    deviceId,
    ...(normalizedCode ? { code: normalizedCode } : {}),
    ...(contact ? { contact: contact.trim() } : {}),
  });
  return Boolean(data && typeof data === 'object' && (data as { ok?: unknown }).ok === true);
}

async function postSupportOwnerApi(payload: Record<string, unknown>): Promise<unknown | null> {
  if (typeof fetch !== 'function') return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  try {
    const res = await fetch('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

export async function fetchSupportTicketsFromServer(): Promise<SupportTicketRecord[] | null> {
  const data = await postSupportOwnerApi({
    action: 'list_tickets',
    ownerCode: OWNER_MASTER_CODE,
  });
  if (!data || typeof data !== 'object') return null;
  const tickets = (data as { tickets?: unknown }).tickets;
  return Array.isArray(tickets) ? (tickets as SupportTicketRecord[]) : null;
}

export async function approveSupportTicketFromServer(
  ticketId: string,
  customCode?: string,
): Promise<{
  ok: boolean;
  ticket?: SupportTicketRecord;
  vipEntry?: VipFriendEntry;
  tickets?: SupportTicketRecord[];
}> {
  const data = await postSupportOwnerApi({
    action: 'approve_ticket',
    ownerCode: OWNER_MASTER_CODE,
    ticketId,
    ...(customCode ? { customCode } : {}),
  });
  if (!data || typeof data !== 'object') return { ok: false };
  const payload = data as {
    ok?: unknown;
    ticket?: SupportTicketRecord;
    vipEntry?: VipFriendEntry;
    tickets?: SupportTicketRecord[];
  };
  if (payload.ok === true) {
    if (payload.vipEntry) {
      const existing = getActiveVipEntries();
      if (!existing.some((e) => e.code === payload.vipEntry?.code)) {
        saveActiveVipEntries([payload.vipEntry, ...existing]);
      }
    }
    return {
      ok: true,
      ticket: payload.ticket,
      vipEntry: payload.vipEntry,
      tickets: payload.tickets,
    };
  }
  return { ok: false };
}

export async function resolveSupportTicketFromServer(
  ticketId: string,
): Promise<SupportTicketRecord[] | null> {
  const data = await postSupportOwnerApi({
    action: 'resolve_ticket',
    ownerCode: OWNER_MASTER_CODE,
    ticketId,
  });
  if (!data || typeof data !== 'object') return null;
  const tickets = (data as { tickets?: unknown }).tickets;
  return Array.isArray(tickets) ? (tickets as SupportTicketRecord[]) : null;
}

export async function verifyVipWithServerOnStartup(): Promise<{
  checked: boolean;
  revoked: boolean;
  reason?: string;
}> {
  if (typeof window === 'undefined') {
    return { checked: false, revoked: false };
  }
  const deviceId = getOrCreateDeviceId();
  const sub = loadSubscriptionState();
  if (sub.isOwner) {
    return { checked: false, revoked: false };
  }
  if (sub.expiresAt && Number.isFinite(Date.parse(sub.expiresAt)) && Date.parse(sub.expiresAt) <= Date.now()) {
    saveSubscriptionState({
      ...sub,
      isPro: false,
      tier: 'free',
      activatedVipCode: null,
      ownerFreePreview: false,
      expiresAt: null,
    });
    return { checked: true, revoked: true, reason: 'EXPIRED' };
  }
  if (!sub.activatedVipCode) {
    return { checked: false, revoked: false };
  }

  const code = normalizeVipCode(sub.activatedVipCode);
  const serverData = await postVipApi({
    code,
    deviceId,
    action: 'verify',
    ...(sub.registeredContact ? { contact: sub.registeredContact } : {}),
  });

  if (!serverData || typeof serverData !== 'object') {
    return { checked: false, revoked: false };
  }

  const result = serverData as {
    allowed?: unknown;
    reason?: unknown;
    expiresAt?: unknown;
    billingCycle?: unknown;
  };
  if (result.allowed === false) {
    const reason = typeof result.reason === 'string' ? result.reason : 'REVOKED';
    saveSubscriptionState({
      ...sub,
      isPro: false,
      tier: 'free',
      activatedVipCode: null,
      ownerFreePreview: false,
      expiresAt: null,
    });
    if (reason === 'REVOKED' || reason === 'INVALID_OR_REVOKED') {
      saveActiveVipEntries(getActiveVipEntries().filter((e) => e.code !== code));
    }
    return { checked: true, revoked: true, reason };
  }

  if (typeof result.expiresAt === 'string' && Number.isFinite(Date.parse(result.expiresAt))) {
    saveSubscriptionState({
      ...sub,
      billingCycle: result.billingCycle === 'yearly' ? 'yearly' : sub.billingCycle,
      expiresAt: result.expiresAt,
    });
  }

  return { checked: true, revoked: false };
}

export function buildVipInviteUrl(code: string): string {
  const cleanCode = normalizeVipCode(code);
  if (typeof window === 'undefined') {
    return `?${PRO_ACTIVATION_PARAM}=${encodeURIComponent(cleanCode)}`;
  }
  try {
    const url = new URL(window.location.href);
    url.searchParams.set(PRO_ACTIVATION_PARAM, cleanCode);
    return url.toString();
  } catch {
    return `${window.location.origin}${window.location.pathname}?${PRO_ACTIVATION_PARAM}=${encodeURIComponent(cleanCode)}`;
  }
}

export function buildWhatsappInviteText(friendName: string, code: string): string {
  const link = buildVipInviteUrl(code);
  return `Hey ${friendName}! Here is your VIP Pro access link: ${link} (VIP Code: ${normalizeVipCode(code)})`;
}

/**
 * Verifies on app startup whether an activatedVipCode is still present in the active VIP list,
 * not expired (strict 30-day VIP validity), and matches the local deviceId.
 * Never revokes permanent Owner Pro or non-expired checkout subscribers.
 * Returns true if access was revoked.
 */
export function verifyStartupVipAccess(): boolean {
  if (typeof window === 'undefined') return false;
  const deviceId = getOrCreateDeviceId();
  const sub = loadSubscriptionState();
  if (sub.isOwner) {
    return false;
  }
  if (
    sub.expiresAt &&
    Number.isFinite(Date.parse(sub.expiresAt)) &&
    Date.parse(sub.expiresAt) <= Date.now()
  ) {
    saveSubscriptionState({
      ...sub,
      isPro: false,
      tier: 'free',
      activatedVipCode: null,
      ownerFreePreview: false,
      expiresAt: null,
    });
    return true;
  }
  if (!sub.activatedVipCode) {
    return false;
  }
  const normalizedCode = normalizeVipCode(sub.activatedVipCode);
  const entry = getActiveVipEntries().find((e) => e.code === normalizedCode);
  if (!entry || (entry.lockedDeviceId && entry.lockedDeviceId !== deviceId)) {
    saveSubscriptionState({
      ...sub,
      isPro: false,
      tier: 'free',
      activatedVipCode: null,
      ownerFreePreview: false,
    });
    return true;
  }
  return false;
}

export function getVipSyncEndpoint(): string | null {
  try {
    const raw = import.meta.env?.VITE_VIP_SYNC_URL;
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return raw.trim();
    }
  } catch {
    // ignore missing env
  }
  return null;
}

export async function pushVipRegistryToRemote(entries: VipFriendEntry[]): Promise<boolean> {
  const endpoint = getVipSyncEndpoint();
  if (!endpoint || typeof fetch !== 'function') return false;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        activeCodes: entries,
        updatedAt: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncVipRegistryFromRemote(): Promise<{
  synced: boolean;
  revoked: boolean;
  entries?: VipFriendEntry[];
}> {
  const endpoint = getVipSyncEndpoint();
  if (!endpoint || typeof fetch !== 'function') {
    return { synced: false, revoked: false };
  }
  try {
    const res = await fetch(endpoint, { cache: 'no-store' });
    if (!res.ok) return { synced: false, revoked: false };
    const data: unknown = await res.json();
    if (!data || typeof data !== 'object') {
      return { synced: false, revoked: false };
    }
    const payload = data as {
      activeCodes?: Array<string | Partial<VipFriendEntry>>;
      revokedCodes?: string[];
    };

    let entries = getActiveVipEntries();
    if (Array.isArray(payload.activeCodes)) {
      const normalizedEntries: VipFriendEntry[] = payload.activeCodes
        .map((item, idx): VipFriendEntry | null => {
          if (typeof item === 'string') {
            return {
              id: `remote_${idx}_${normalizeVipCode(item)}`,
              friendName: `VIP #${idx + 1}`,
              code: normalizeVipCode(item),
              lockedDeviceId: null,
              status: 'active' as const,
              createdAt: '',
            };
          }
          if (item && typeof item.code === 'string') {
            return {
              id: typeof item.id === 'string' && item.id ? item.id : `remote_${idx}`,
              friendName:
                typeof item.friendName === 'string' && item.friendName.trim()
                  ? item.friendName.trim()
                  : `VIP #${idx + 1}`,
              code: normalizeVipCode(item.code),
              lockedDeviceId:
                typeof item.lockedDeviceId === 'string' ? item.lockedDeviceId : null,
              status: 'active' as const,
              createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
            };
          }
          return null;
        })
        .filter((e): e is VipFriendEntry => Boolean(e && e.code));
      entries = saveActiveVipEntries(normalizedEntries);
    }

    if (Array.isArray(payload.revokedCodes) && payload.revokedCodes.length > 0) {
      const revokedSet = new Set(payload.revokedCodes.map(normalizeVipCode));
      entries = saveActiveVipEntries(entries.filter((e) => !revokedSet.has(e.code)));
    }

    const revoked = verifyStartupVipAccess();
    return { synced: true, revoked, entries };
  } catch {
    return { synced: false, revoked: false };
  }
}

export type UrlActivationToken =
  | { type: 'owner' }
  | { type: 'pending_vip'; code: string }
  | null;

/**
 * Checks for the secret activation token (?pro_key=...) in the URL.
 * Strips ?pro_key from the URL cleanly; OWNER2255 unlocks immediately while friend codes
 * are verified via /api/vip (1-device lock) on mount.
 */
export function consumeProActivationUrlToken(): UrlActivationToken {
  if (typeof window === 'undefined') return null;

  try {
    getOrCreateDeviceId();
    const url = new URL(window.location.href);
    const providedKey = url.searchParams.get(PRO_ACTIVATION_PARAM);
    const normalized = providedKey ? normalizeVipCode(providedKey) : '';
    if (!normalized) {
      return null;
    }

    const current = loadSubscriptionState();
    url.searchParams.delete(PRO_ACTIVATION_PARAM);
    const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, '', cleanUrl || '/');

    if (isOwnerMasterCode(normalized)) {
      saveSubscriptionState({
        isPro: true,
        tier: 'vip_bundle',
        billingCycle: current.billingCycle,
        autoDebit: current.autoDebit,
        isOwner: true,
        activatedVipCode: OWNER_MASTER_CODE,
        ownerFreePreview: false,
      });
      return { type: 'owner' };
    }

    return {
      type: 'pending_vip',
      code: LEGACY_URL_CODES.has(normalized) ? ACTIVE_VIP_CODES[1] : normalized,
    };
  } catch {
    return null;
  }
}

/**
 * Attaches basic right-click & DevTools shortcut protection in production builds
 * without interfering with mobile touch interactions or form controls.
 */
export function attachProductionProtection(onProtectedAction: () => void): () => void {
  if (typeof window === 'undefined' || !import.meta.env?.PROD) {
    return () => {};
  }

  try {
    console.warn(
      '%cProtected App Notice:%c Developer tools and unauthorized inspection are restricted.',
      'color:#C6FF00;font-weight:bold;font-size:13px;',
      'color:#CBD5E1;font-size:12px;',
    );
  } catch {
    // ignore console errors
  }

  const isTouchEnvironment = (event?: Event): boolean => {
    const pointerType =
      event && 'pointerType' in event ? (event as PointerEvent).pointerType : undefined;
    if (pointerType === 'touch' || pointerType === 'pen') return true;
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(pointer: coarse)').matches;
    }
    return false;
  };

  const handleContextMenu = (e: MouseEvent) => {
    if (isTouchEnvironment(e)) return;
    if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) {
      return;
    }
    e.preventDefault();
    onProtectedAction();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    const isF12 = e.key === 'F12';
    const isCtrlShiftDevtools =
      (e.ctrlKey || e.metaKey) && e.shiftKey && (key === 'i' || key === 'j' || key === 'c');
    const isMacOptionDevtools =
      e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c');
    const isViewSource = (e.ctrlKey || e.metaKey) && !e.shiftKey && key === 'u';

    if (isF12 || isCtrlShiftDevtools || isMacOptionDevtools || isViewSource) {
      e.preventDefault();
      onProtectedAction();
    }
  };

  document.addEventListener('contextmenu', handleContextMenu);
  window.addEventListener('keydown', handleKeyDown);

  return () => {
    document.removeEventListener('contextmenu', handleContextMenu);
    window.removeEventListener('keydown', handleKeyDown);
  };
}
