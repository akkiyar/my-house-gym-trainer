import crypto from 'node:crypto';
import { GoogleGenAI, Type } from '@google/genai';

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

type SupportedLanguage = 'en' | 'hi' | 'zh' | 'ru';

interface StoredVipRecord {
  id: string;
  friendName: string;
  code: string;
  lockedDeviceId: string | null;
  status: 'active';
  createdAt: string;
}

interface CloudProPassRecord {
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

export interface SupportTicketRecord {
  id: string;
  contactKey: string | null;
  contactDisplay: string | null;
  deviceId: string | null;
  language: SupportedLanguage;
  category: 'payment' | 'glitch' | 'account' | 'general';
  message: string;
  hasScreenshot: boolean;
  utrOrTransactionId: string | null;
  paymentAmount: string | null;
  paymentDate: string | null;
  aiSummary: string;
  status: 'pending' | 'approved' | 'resolved';
  issuedVipCode: string | null;
  createdAt: string;
}

interface SupportRequestBody {
  action?: unknown;
  ownerCode?: unknown;
  ticketId?: unknown;
  customCode?: unknown;
  friendName?: unknown;
  message?: unknown;
  contact?: unknown;
  language?: unknown;
  screenshotDataUrl?: unknown;
  imageBase64?: unknown;
  imageMimeType?: unknown;
  deviceId?: unknown;
}

const KV_VIP_KEY = 'mhgt:vip_registry_v1';
const KV_PRO_PASSES_KEY = 'mhgt:pro_passes_v1';
const KV_TICKETS_KEY = 'mhgt:support_tickets_v1';
const OWNER_MASTER_CODE = process.env.OWNER_MASTER_CODE?.trim().toUpperCase() || 'OWNER2255';

const globalForSupport = globalThis as unknown as {
  __mhgtVipMemoryStore?: StoredVipRecord[];
  __mhgtProPassMemoryStore?: CloudProPassRecord[];
  __mhgtSupportTicketsMemoryStore?: SupportTicketRecord[];
};

function getVipMemory(): StoredVipRecord[] {
  if (!globalForSupport.__mhgtVipMemoryStore) {
    globalForSupport.__mhgtVipMemoryStore = [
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
  }
  return globalForSupport.__mhgtVipMemoryStore;
}

function getProPassMemory(): CloudProPassRecord[] {
  if (!globalForSupport.__mhgtProPassMemoryStore) {
    globalForSupport.__mhgtProPassMemoryStore = [];
  }
  return globalForSupport.__mhgtProPassMemoryStore;
}

function getTicketsMemory(): SupportTicketRecord[] {
  if (!globalForSupport.__mhgtSupportTicketsMemoryStore) {
    globalForSupport.__mhgtSupportTicketsMemoryStore = [];
  }
  return globalForSupport.__mhgtSupportTicketsMemoryStore;
}

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL?.trim() || process.env.UPSTASH_REDIS_REST_URL?.trim() || '';
  const token =
    process.env.KV_REST_API_TOKEN?.trim() || process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || '';
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function normalizeLanguage(lang: unknown): SupportedLanguage {
  if (lang === 'hi' || lang === 'zh' || lang === 'ru') return lang;
  return 'en';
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

function normalizeContact(
  raw: unknown,
): { contactKey: string; contactDisplay: string; contactType: 'email' | 'phone' } | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().slice(0, 120);
  if (!trimmed) return null;
  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
      ? { contactKey: email, contactDisplay: email, contactType: 'email' }
      : null;
  }
  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^\d{10}$/.test(digits)
    ? { contactKey: digits, contactDisplay: digits, contactType: 'phone' }
    : null;
}

function isOwnerAuthorized(rawOwnerCode: unknown): boolean {
  const candidate = normalizeCode(rawOwnerCode);
  if (!candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(OWNER_MASTER_CODE);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function parseBody(raw: unknown): SupportRequestBody {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as SupportRequestBody) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? (raw as SupportRequestBody) : {};
}

function parseScreenshotInput(
  body: SupportRequestBody,
): { mimeType: 'image/png' | 'image/jpeg' | 'image/webp'; data: string } | null {
  if (typeof body.screenshotDataUrl === 'string') {
    const trimmed = body.screenshotDataUrl.trim();
    if (trimmed && trimmed.length <= 4_500_000) {
      const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(trimmed);
      if (match) {
        return {
          mimeType: match[1] as 'image/png' | 'image/jpeg' | 'image/webp',
          data: match[2],
        };
      }
    }
  }

  if (typeof body.imageBase64 === 'string' && typeof body.imageMimeType === 'string') {
    const mime = body.imageMimeType.trim();
    const b64 = body.imageBase64.trim();
    if (
      (mime === 'image/png' || mime === 'image/jpeg' || mime === 'image/webp') &&
      b64.length > 0 &&
      b64.length <= 4_500_000 &&
      /^[A-Za-z0-9+/=]+$/.test(b64)
    ) {
      return {
        mimeType: mime,
        data: b64,
      };
    }
  }

  return null;
}

async function kvGetJson<T>(key: string, fallback: T): Promise<T> {
  const kv = getKvConfig();
  if (!kv) return fallback;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(key)}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store',
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as { result?: unknown };
    if (data.result === null || data.result === undefined) return fallback;
    const parsed: unknown =
      typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
    return parsed as T;
  } catch {
    return fallback;
  }
}

async function kvSetJson(key: string, value: unknown): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(JSON.stringify(value)),
    });
  } catch {
    // ignore KV write failures; memory store already updated
  }
}

async function loadProPasses(): Promise<CloudProPassRecord[]> {
  const raw = await kvGetJson<unknown>(KV_PRO_PASSES_KEY, getProPassMemory());
  if (!Array.isArray(raw)) return getProPassMemory();
  const list = raw.filter(
    (item): item is CloudProPassRecord => Boolean(item) && typeof item === 'object',
  );
  globalForSupport.__mhgtProPassMemoryStore = list;
  return list;
}

async function saveProPasses(passes: CloudProPassRecord[]): Promise<void> {
  globalForSupport.__mhgtProPassMemoryStore = passes;
  await kvSetJson(KV_PRO_PASSES_KEY, passes);
}

async function loadVipRegistry(): Promise<StoredVipRecord[]> {
  const raw = await kvGetJson<unknown>(KV_VIP_KEY, getVipMemory());
  if (!Array.isArray(raw)) return getVipMemory();
  const list = raw.filter(
    (item): item is StoredVipRecord => Boolean(item) && typeof item === 'object',
  );
  globalForSupport.__mhgtVipMemoryStore = list;
  return list;
}

async function saveVipRegistry(entries: StoredVipRecord[]): Promise<void> {
  globalForSupport.__mhgtVipMemoryStore = entries;
  await kvSetJson(KV_VIP_KEY, entries);
}

async function loadTickets(): Promise<SupportTicketRecord[]> {
  const raw = await kvGetJson<unknown>(KV_TICKETS_KEY, getTicketsMemory());
  if (!Array.isArray(raw)) return getTicketsMemory();
  const list = raw.filter(
    (item): item is SupportTicketRecord =>
      Boolean(item) && typeof item === 'object' && typeof (item as SupportTicketRecord).id === 'string',
  );
  globalForSupport.__mhgtSupportTicketsMemoryStore = list;
  return list;
}

async function saveTickets(tickets: SupportTicketRecord[]): Promise<void> {
  const capped = tickets.slice(0, 100);
  globalForSupport.__mhgtSupportTicketsMemoryStore = capped;
  await kvSetJson(KV_TICKETS_KEY, capped);
}

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari)',
  zh: 'Simplified Chinese (简体中文)',
  ru: 'Russian (Русский)',
};

interface GeminiSupportJson {
  reply: string;
  category: 'payment' | 'glitch' | 'account' | 'general';
  suggestAutoRepair: boolean;
  repairHint: string;
  utrOrTransactionId: string;
  paymentAmount: string;
  paymentDate: string;
  shouldCreateTicket: boolean;
  aiSummary: string;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = parseBody(req.body);
  const action = typeof body.action === 'string' ? body.action.trim().toLowerCase() : 'diagnose';

  // Owner Ticket Management Actions
  if (action === 'list_tickets') {
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const tickets = await loadTickets();
    res.status(200).json({
      ok: true,
      tickets,
      storageMode: getKvConfig() ? 'kv' : 'memory',
    });
    return;
  }

  if (action === 'approve_ticket') {
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const ticketId = typeof body.ticketId === 'string' ? body.ticketId.trim() : '';
    if (!ticketId) {
      res.status(400).json({ ok: false, error: 'ticketId is required' });
      return;
    }

    const tickets = await loadTickets();
    const tIdx = tickets.findIndex((t) => t.id === ticketId);
    if (tIdx === -1) {
      res.status(404).json({ ok: false, error: 'Ticket not found' });
      return;
    }

    const ticket = tickets[tIdx];
    const vipEntries = await loadVipRegistry();
    let code = normalizeCode(body.customCode);
    if (!code || !/^[A-Z0-9_-]{4,40}$/.test(code) || code === OWNER_MASTER_CODE) {
      const prefix = ticket.contactDisplay
        ? ticket.contactDisplay.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'SUP'
        : 'SUP';
      do {
        code = `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;
      } while (vipEntries.some((v) => v.code === code));
    }

    const friendName =
      typeof body.friendName === 'string' && body.friendName.trim()
        ? body.friendName.trim().slice(0, 60)
        : ticket.contactDisplay || `Ticket ${ticket.id.slice(-6)}`;

    let vipEntry = vipEntries.find((v) => v.code === code);
    if (!vipEntry) {
      vipEntry = {
        id: `vip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        friendName,
        code,
        lockedDeviceId: null,
        status: 'active',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      await saveVipRegistry([vipEntry, ...vipEntries]);
    }

    if (ticket.contactKey && ticket.contactDisplay) {
      const passes = await loadProPasses();
      const contactType = ticket.contactKey.includes('@') ? 'email' : 'phone';
      const newPass: CloudProPassRecord = {
        id: `pass_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        contactKey: ticket.contactKey,
        contactDisplay: ticket.contactDisplay,
        contactType,
        tier: 'vip_bundle',
        billingCycle: 'yearly',
        paymentId: ticket.utrOrTransactionId || `ticket_${ticket.id}`,
        vipCode: code,
        deviceId: ticket.deviceId || 'dev_pending',
        activatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
        status: 'active',
      };
      await saveProPasses([
        newPass,
        ...passes.filter((p) => p.contactKey !== ticket.contactKey),
      ]);
    }

    const updatedTicket: SupportTicketRecord = {
      ...ticket,
      status: 'approved',
      issuedVipCode: code,
    };
    const nextTickets = tickets.map((t, idx) => (idx === tIdx ? updatedTicket : t));
    await saveTickets(nextTickets);

    res.status(200).json({
      ok: true,
      ticket: updatedTicket,
      vipEntry,
      tickets: nextTickets,
    });
    return;
  }

  if (action === 'resolve_ticket') {
    if (!isOwnerAuthorized(body.ownerCode)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const ticketId = typeof body.ticketId === 'string' ? body.ticketId.trim() : '';
    const tickets = await loadTickets();
    const nextTickets = tickets.map((t) =>
      t.id === ticketId ? { ...t, status: 'resolved' as const } : t,
    );
    await saveTickets(nextTickets);
    res.status(200).json({ ok: true, tickets: nextTickets });
    return;
  }

  // User Help Desk Diagnosis (Text + Optional Screenshot + Cloud Pro Lookup)
  const rawMessage = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';
  const screenshot = parseScreenshotInput(body);
  if (!rawMessage && !screenshot) {
    res.status(400).json({ error: 'Please describe your issue or attach a screenshot' });
    return;
  }

  const language = normalizeLanguage(body.language);
  const contact = normalizeContact(body.contact);
  const deviceId = normalizeDeviceId(body.deviceId) || null;

  // (a) Check Upstash Redis / Cloud Pro Passes for matching Email or Mobile
  let canRestorePro = false;
  let matchedContact: string | null = null;
  let matchedExpiresAt: string | null = null;
  if (contact) {
    const passes = await loadProPasses();
    const activePass = passes.find((p) => {
      if (p.contactKey !== contact.contactKey || p.status !== 'active') return false;
      const exp = Date.parse(p.expiresAt);
      return !Number.isFinite(exp) || exp > Date.now();
    });
    if (activePass) {
      canRestorePro = true;
      matchedContact = activePass.contactDisplay;
      matchedExpiresAt = activePass.expiresAt;
    }
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const lowerMsg = rawMessage.toLowerCase();
    const glitchKeywords = /(audio|tts|voice|sound|timer|freeze|frozen|stuck|cache|lag|glitch|refresh|bug|आवाज़|टाइमर|रुक)/i;
    const suggestAutoRepair = glitchKeywords.test(lowerMsg);
    const fallbackReply = canRestorePro
      ? `Active Pro pass found for ${matchedContact}. Tap "Restore Pro Now" below to unlock Pro immediately.`
      : suggestAutoRepair
        ? 'You can use "Auto-Repair & Refresh App" below to clear stale cache safely without losing your workout progress or Pro access.'
        : 'Live AI Support is currently unconfigured on this server (missing GEMINI_API_KEY). Please email myhousegymtrainer.akg.help@gmail.com or try "Already Paid? Restore Pro".';
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured',
      reply: fallbackReply,
      canRestorePro,
      matchedContact,
      matchedExpiresAt,
      suggestAutoRepair,
    });
    return;
  }

  const systemInstruction = [
    'You are the Instant AI Help Desk engineer for the "My House Gym Trainer" fitness web app.',
    `Write your "reply", "repairHint", and "aiSummary" strictly in ${LANGUAGE_LABELS[language]}.`,
    `Cloud subscription lookup for user's contact: ${
      canRestorePro
        ? `ACTIVE PRO PASS FOUND (contact: ${matchedContact}, expires: ${matchedExpiresAt}). Mention that we found their active Pro pass and they can tap "Restore Pro Now" right below.`
        : 'No active cloud Pro pass matched yet.'
    }`,
    'Capabilities to evaluate:',
    '1. If the user describes an app glitch (voice/TTS audio stuck, timer frozen, stale cached UI, language switch glitch, button not responding), set suggestAutoRepair = true and briefly explain in repairHint that Auto-Repair refreshes stale cache safely without deleting workout streaks or progress.',
    '2. If a payment screenshot is attached OR the user mentions payment/UTR/UPI/Razorpay/transaction ID, set category = "payment", extract utrOrTransactionId, paymentAmount, and paymentDate carefully from the image/text (empty string if absent), and set shouldCreateTicket = true.',
    '3. If it is an unresolved bug/account issue not solved purely by Pro Restore or Auto-Repair, set shouldCreateTicket = true.',
    'Keep "reply" concise (2-4 clear sentences), empathetic, and practical.',
  ].join('\n\n');

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const userPrompt = rawMessage || 'Please inspect the attached screenshot and help resolve my issue.';
    const contents = screenshot
      ? {
          parts: [
            { inlineData: { mimeType: screenshot.mimeType, data: screenshot.data } },
            { text: userPrompt },
          ],
        }
      : userPrompt;

    const schemaConfig = {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          category: { type: Type.STRING },
          suggestAutoRepair: { type: Type.BOOLEAN },
          repairHint: { type: Type.STRING },
          utrOrTransactionId: { type: Type.STRING },
          paymentAmount: { type: Type.STRING },
          paymentDate: { type: Type.STRING },
          shouldCreateTicket: { type: Type.BOOLEAN },
          aiSummary: { type: Type.STRING },
        },
        required: [
          'reply',
          'category',
          'suggestAutoRepair',
          'repairHint',
          'utrOrTransactionId',
          'paymentAmount',
          'paymentDate',
          'shouldCreateTicket',
          'aiSummary',
        ],
      },
    };

    let response;
    let lastModelError: unknown = null;
    for (const model of ['gemini-4-hydrogen', 'gemini-3.5-flash-lite']) {
      try {
        response = await ai.models.generateContent({
          model,
          contents,
          config: schemaConfig,
        });
        if (response?.text) break;
      } catch (err: unknown) {
        lastModelError = err;
      }
    }

    if (!response) {
      throw lastModelError ?? new Error('Support AI model unavailable');
    }

    const rawJson = (response.text ?? '').trim();
    if (!rawJson) {
      res.status(502).json({
        error: 'Empty response from Gemini',
        canRestorePro,
        matchedContact,
      });
      return;
    }

    let parsed: Partial<GeminiSupportJson> = {};
    try {
      parsed = JSON.parse(rawJson) as Partial<GeminiSupportJson>;
    } catch {
      parsed = { reply: rawJson, category: 'general' };
    }

    const category: SupportTicketRecord['category'] =
      parsed.category === 'payment' ||
      parsed.category === 'glitch' ||
      parsed.category === 'account'
        ? parsed.category
        : screenshot
          ? 'payment'
          : 'general';

    const utr =
      typeof parsed.utrOrTransactionId === 'string' && parsed.utrOrTransactionId.trim()
        ? parsed.utrOrTransactionId.trim().slice(0, 80)
        : null;
    const paymentAmount =
      typeof parsed.paymentAmount === 'string' && parsed.paymentAmount.trim()
        ? parsed.paymentAmount.trim().slice(0, 40)
        : null;
    const paymentDate =
      typeof parsed.paymentDate === 'string' && parsed.paymentDate.trim()
        ? parsed.paymentDate.trim().slice(0, 40)
        : null;

    const shouldCreateTicket =
      Boolean(parsed.shouldCreateTicket) || Boolean(screenshot) || Boolean(utr) || category === 'payment';

    let savedTicket: SupportTicketRecord | null = null;
    if (shouldCreateTicket) {
      const existingTickets = await loadTickets();
      savedTicket = {
        id: `tkt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        contactKey: contact?.contactKey ?? null,
        contactDisplay: contact?.contactDisplay ?? null,
        deviceId,
        language,
        category,
        message: rawMessage || 'Payment / Screenshot review',
        hasScreenshot: Boolean(screenshot),
        utrOrTransactionId: utr,
        paymentAmount,
        paymentDate,
        aiSummary:
          typeof parsed.aiSummary === 'string' && parsed.aiSummary.trim()
            ? parsed.aiSummary.trim().slice(0, 260)
            : (typeof parsed.reply === 'string' ? parsed.reply.slice(0, 220) : ''),
        status: 'pending',
        issuedVipCode: null,
        createdAt: new Date().toISOString(),
      };
      await saveTickets([savedTicket, ...existingTickets]);
    }

    res.status(200).json({
      ok: true,
      reply:
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : 'Your request has been reviewed.',
      category,
      canRestorePro,
      matchedContact,
      matchedExpiresAt,
      suggestAutoRepair: Boolean(parsed.suggestAutoRepair),
      repairHint: typeof parsed.repairHint === 'string' ? parsed.repairHint.trim() : '',
      ticket: savedTicket,
      storageMode: getKvConfig() ? 'kv' : 'memory',
    });
  } catch (err: unknown) {
    console.error('Gemini /api/support error:', err);
    const lowerMsg = rawMessage.toLowerCase();
    const suggestAutoRepair = /(audio|tts|voice|sound|timer|freeze|frozen|stuck|cache|lag|glitch|refresh|bug|आवाज़|टाइमर|रुक)/i.test(lowerMsg);
    const isPaymentIntent = Boolean(screenshot) || /(pay|paid|upi|utr|receipt|razorpay|tx|transaction|vip|pro|पेमेंट|रसीद)/i.test(lowerMsg);
    let fallbackTicket: SupportTicketRecord | null = null;
    if (isPaymentIntent) {
      const existingTickets = await loadTickets();
      fallbackTicket = {
        id: `tkt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        contactKey: contact?.contactKey ?? null,
        contactDisplay: contact?.contactDisplay ?? null,
        deviceId,
        language,
        category: 'payment',
        message: rawMessage || 'Payment / Screenshot review',
        hasScreenshot: Boolean(screenshot),
        utrOrTransactionId: null,
        paymentAmount: null,
        paymentDate: null,
        aiSummary: 'Logged for manual owner review (AI unavailable)',
        status: 'pending',
        issuedVipCode: null,
        createdAt: new Date().toISOString(),
      };
      await saveTickets([fallbackTicket, ...existingTickets]);
    }
    res.status(502).json({
      error: 'Failed to process support request with AI',
      reply: canRestorePro
        ? `Active Pro pass found for ${matchedContact}. Tap "Restore Pro Now" below.`
        : fallbackTicket
          ? `Your support ticket (${fallbackTicket.id}) has been logged for Owner verification.`
          : 'Unable to reach Live AI Support right now. Please try Auto-Repair below or email myhousegymtrainer.akg.help@gmail.com.',
      canRestorePro,
      matchedContact,
      matchedExpiresAt,
      suggestAutoRepair,
      ticket: fallbackTicket,
    });
  }
}
