import { GoogleGenAI } from '@google/genai';

type SupportedLanguage = 'en' | 'hi' | 'zh' | 'ru';

interface UserProfilePayload {
  name?: string | null;
  weight?: number | null;
  bmi?: number | null;
  streak?: number;
  injuryFilter?: 'none' | 'knee' | 'back';
  isPro?: boolean;
}

interface ChatMessageInput {
  role?: unknown;
  content?: unknown;
  text?: unknown;
}

interface ChatRequestBody {
  question?: unknown;
  message?: unknown;
  prompt?: unknown;
  messages?: unknown;
  language?: unknown;
  userProfile?: UserProfilePayload | null;
}

export interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

export interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

const LANGUAGE_INSTRUCTIONS: Record<SupportedLanguage, string> = {
  en: 'Respond in clear, natural English.',
  hi: 'Respond in clear, conversational Hindi (use simple Hinglish only if the user wrote in Hinglish, otherwise clear Devanagari Hindi).',
  zh: 'Respond strictly in clear, natural Simplified Chinese (简体中文).',
  ru: 'Respond strictly in clear, natural Russian (Русский язык).',
};

function normalizeLanguage(lang: unknown): SupportedLanguage {
  if (lang === 'hi' || lang === 'zh' || lang === 'ru') return lang;
  return 'en';
}

function parseBody(raw: unknown): ChatRequestBody {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as ChatRequestBody) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? (raw as ChatRequestBody) : {};
}

function extractUserPrompt(body: ChatRequestBody): string {
  const direct =
    typeof body.question === 'string'
      ? body.question
      : typeof body.message === 'string'
        ? body.message
        : typeof body.prompt === 'string'
          ? body.prompt
          : '';
  if (direct.trim()) {
    return direct.trim();
  }

  if (Array.isArray(body.messages)) {
    const parts = body.messages
      .map((item) => {
        if (!item || typeof item !== 'object') return '';
        const msg = item as ChatMessageInput;
        const text =
          typeof msg.content === 'string'
            ? msg.content
            : typeof msg.text === 'string'
              ? msg.text
              : '';
        if (!text.trim()) return '';
        const role = typeof msg.role === 'string' && msg.role.trim() ? msg.role.trim() : 'user';
        return `${role}: ${text.trim()}`;
      })
      .filter(Boolean);
    if (parts.length > 0) {
      return parts.join('\n');
    }
  }

  return '';
}

function buildTrainerSystemPrompt(
  language: SupportedLanguage,
  profile: UserProfilePayload | null | undefined,
): string {
  const safeName = typeof profile?.name === 'string' && profile.name.trim() ? profile.name.trim() : null;
  const weight =
    typeof profile?.weight === 'number' && Number.isFinite(profile.weight) ? profile.weight : null;
  const bmi =
    typeof profile?.bmi === 'number' && Number.isFinite(profile.bmi) ? profile.bmi : null;
  const streak =
    typeof profile?.streak === 'number' && Number.isFinite(profile.streak) ? profile.streak : 0;
  const injuryFilter =
    profile?.injuryFilter === 'knee' || profile?.injuryFilter === 'back'
      ? profile.injuryFilter
      : 'none';
  const isPro = Boolean(profile?.isPro);

  const profileLines = [
    safeName ? `User first name: ${safeName}` : 'User first name: not provided',
    weight !== null ? `Body weight: ${weight} kg` : 'Body weight: not logged',
    bmi !== null ? `BMI: ${bmi}` : 'BMI: not calculated',
    `Current workout streak: ${streak} days`,
    `Active injury safety filter: ${injuryFilter}`,
    `Membership tier: ${isPro ? 'Pro' : 'Free'}`,
  ].join('\n- ');

  return [
    'You are a knowledgeable, supportive certified personal fitness trainer inside a mobile home & gym workout app.',
    LANGUAGE_INSTRUCTIONS[language],
    `User context:\n- ${profileLines}`,
    'Coaching rules:',
    '1. Answer the exact question directly in 2 to 4 concise, practical sentences (plain text only, no markdown asterisks or hashtags so it reads cleanly and speaks smoothly aloud).',
    '2. Personalize advice using the user context (e.g., address them by name if provided, calculate hydration/protein from body weight if available, recommend lower-impact 3-4 alternate days/week if BMI >= 25 or streak < 7, and avoid aggravating knee/back issues if an injury filter is active).',
    '3. If the user asks about pain, injury, or a medical condition, give safe low-impact modifications and briefly remind them to consult a doctor for medical issues.',
  ].join('\n\n');
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: 'GEMINI_API_KEY is not configured' });
    return;
  }

  const body = parseBody(req.body);
  const promptText = extractUserPrompt(body);
  if (!promptText) {
    res.status(400).json({ error: 'Message or question is required' });
    return;
  }

  const language = normalizeLanguage(body.language);
  const systemInstruction = buildTrainerSystemPrompt(language, body.userProfile);

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        systemInstruction,
      },
    });

    const reply = (response.text ?? '').trim();
    if (!reply) {
      res.status(502).json({ error: 'Empty response from Gemini' });
      return;
    }

    res.status(200).json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate AI chat reply';
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    console.error('Gemini /api/chat error:', err);
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: message || 'Failed to generate AI chat reply',
    });
  }
}
