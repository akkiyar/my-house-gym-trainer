import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Crown, Mic, MicOff, Send, Sparkles, Square, Trash2, X } from 'lucide-react';
import { LANGUAGE_ORDER, LANGUAGE_PACKS } from '../data/translations';
import {
  BmiProfile,
  CoachCustomization,
  InjuryMode,
  LanguageCode,
  ProgressiveOverloadLevel,
} from '../types/workout';
import {
  CoachDailyQuotaStatus,
  consumeCoachDailyQuestion,
  loadCoachDailyQuota,
} from '../utils/storage';
import { SpeechTelemetry, voiceCoach } from '../utils/voiceCoach';
import { CoachAvatarContext, HairCap } from './CoachHeadOverlay';

interface SpeechRecognitionResultAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionResultAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface AskVoiceCoachModalProps {
  isOpen: boolean;
  isPro: boolean;
  language: LanguageCode;
  userName?: string | null;
  freeCoachDailyLimit?: number;
  proCoachDailyLimit?: number;
  weightKg: number | null;
  bmiProfile: BmiProfile | null;
  injuryMode: InjuryMode;
  streak: number;
  totalWorkouts: number;
  overloadLevel: ProgressiveOverloadLevel;
  customization: CoachCustomization;
  onSelectLanguage: (lang: LanguageCode) => void;
  onOpenProModal: () => void;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  topicTag?: string;
  isConnectionError?: boolean;
}

const IDLE_TELEMETRY: SpeechTelemetry = {
  active: false,
  level: 0,
  viseme: 'rest',
  charRatio: 0,
};

const OUTFIT_ACCENT_MAP: Record<CoachCustomization['outfitColor'], string> = {
  neon_green: '#C6FF00',
  electric_blue: '#22D3EE',
  crimson_red: '#FB7185',
};

const MODAL_WAVE_WEIGHTS = [0.45, 0.72, 0.96, 0.62, 1.0, 0.84, 0.58, 0.92, 0.68, 0.42];

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function AskVoiceCoachModal({
  isOpen,
  isPro,
  language,
  userName = null,
  freeCoachDailyLimit,
  proCoachDailyLimit,
  weightKg,
  bmiProfile,
  injuryMode,
  streak,
  customization,
  onSelectLanguage,
  onOpenProModal,
  onClose,
}: AskVoiceCoachModalProps) {
  const pack = LANGUAGE_PACKS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<SpeechTelemetry>(IDLE_TELEMETRY);
  const [quota, setQuota] = useState<CoachDailyQuotaStatus>(() =>
    loadCoachDailyQuota(isPro, new Date(), {
      freeLimit: freeCoachDailyLimit,
      proLimit: proCoachDailyLimit,
    }),
  );

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const isRequestInFlightRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setQuota(
      loadCoachDailyQuota(isPro, new Date(), {
        freeLimit: freeCoachDailyLimit,
        proLimit: proCoachDailyLimit,
      }),
    );
  }, [isOpen, isPro, freeCoachDailyLimit, proCoachDailyLimit]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore abort errors
      }
      recognitionRef.current = null;
    }
    setIsListening((prev) => (prev ? false : prev));
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopListening();
      setVoiceError((prev) => (prev !== null ? null : prev));
      return;
    }

    const unsubscribe = voiceCoach.subscribe((next) => {
      setTelemetry((prev) =>
        !next.active &&
        !prev.active &&
        prev.level === 0 &&
        prev.viseme === 'rest' &&
        prev.charRatio === 0
          ? prev
          : next,
      );
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        voiceCoach.stop();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      unsubscribe();
      window.removeEventListener('keydown', handleKey);
      stopListening();
    };
  }, [isOpen, stopListening]);

  useEffect(() => {
    if (isOpen && messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages.length]);

  const prevLanguageRef = useRef<LanguageCode>(language);
  useEffect(() => {
    if (prevLanguageRef.current === language) return;
    prevLanguageRef.current = language;
    stopListening();
    setMessages((prev) => {
      if (!prev.some((m) => m.isConnectionError)) return prev;
      return prev.map((m) =>
        m.isConnectionError ? { ...m, text: LANGUAGE_PACKS[language].ui.askCoachConnectionError } : m,
      );
    });
  }, [language, stopListening]);

  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  const askCoachQuestion = useCallback(
    async (questionText: string) => {
      const cleaned = questionText.trim();
      if (!cleaned || isRequestInFlightRef.current) return;

      const currentQuota = loadCoachDailyQuota(isPro, new Date(), {
        freeLimit: freeCoachDailyLimit,
        proLimit: proCoachDailyLimit,
      });
      setQuota(currentQuota);
      if (currentQuota.remaining <= 0) {
        stopListening();
        return;
      }

      setVoiceError(null);
      const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setMessages((prev) => [
        ...prev,
        { id: `u-${stamp}`, sender: 'user', text: cleaned },
      ]);

      const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
      if (!isOnline) {
        setMessages((prev) => [
          ...prev,
          {
            id: `c-${stamp}`,
            sender: 'coach',
            text: pack.ui.askCoachConnectionError,
            isConnectionError: true,
          },
        ]);
        return;
      }

      const currentBmi =
        bmiProfile && bmiProfile.heightCm > 0
          ? Number((bmiProfile.weightKg / Math.pow(bmiProfile.heightCm / 100, 2)).toFixed(1))
          : null;

      isRequestInFlightRef.current = true;
      setIsLoading(true);
      let remoteReply: string | null = null;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            question: cleaned,
            language,
            userProfile: {
              name: userName ?? null,
              weight: weightKg,
              bmi: currentBmi,
              streak,
              injuryFilter: injuryMode,
              isPro,
            },
          }),
        });
        const contentType = response.headers.get('content-type') ?? '';
        if (response.ok && contentType.includes('application/json')) {
          const data = (await response.json()) as { reply?: unknown };
          if (typeof data?.reply === 'string' && data.reply.trim().length > 0) {
            remoteReply = data.reply.trim();
          }
        }
      } catch {
        // Handled below with friendly localized connection error (no quota deducted)
      } finally {
        window.clearTimeout(timeoutId);
        isRequestInFlightRef.current = false;
        setIsLoading(false);
      }

      if (remoteReply) {
        const updatedQuota = consumeCoachDailyQuestion(isPro, new Date(), {
          freeLimit: freeCoachDailyLimit,
          proLimit: proCoachDailyLimit,
        });
        setQuota(updatedQuota);

        const spokenText = remoteReply
          .replace(/[*_`#]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        setMessages((prev) => [
          ...prev,
          {
            id: `c-${stamp}`,
            sender: 'coach',
            text: remoteReply,
            topicTag: pack.ui.askCoachCoachLabel,
          },
        ]);

        if (isOpenRef.current) {
          voiceCoach.speak({
            text: spokenText,
            lang: language,
            locale: pack.locale,
            driveLipSync: true,
            forceSpeak: true,
          });
        }
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `c-${stamp}`,
          sender: 'coach',
          text: pack.ui.askCoachConnectionError,
          isConnectionError: true,
        },
      ]);
    },
    [
      isPro,
      freeCoachDailyLimit,
      proCoachDailyLimit,
      language,
      userName,
      weightKg,
      bmiProfile,
      injuryMode,
      streak,
      pack.locale,
      pack.ui.askCoachCoachLabel,
      pack.ui.askCoachConnectionError,
      stopListening,
    ],
  );

  const handleToggleMic = () => {
    if (isListening) {
      stopListening();
      return;
    }
    if (isLoading) return;

    const freshQuota = loadCoachDailyQuota(isPro, new Date(), {
      freeLimit: freeCoachDailyLimit,
      proLimit: proCoachDailyLimit,
    });
    setQuota(freshQuota);
    if (freshQuota.remaining <= 0) {
      return;
    }

    setVoiceError(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(pack.ui.askCoachVoiceUnsupported);
      return;
    }

    voiceCoach.stop();

    try {
      const recognition = new Ctor();
      recognition.lang = pack.locale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        recognitionRef.current = null;
        setIsListening(false);
        if (transcript) {
          askCoachQuestion(transcript);
        } else {
          setVoiceError(pack.ui.askCoachVoiceError);
        }
      };

      recognition.onerror = (ev) => {
        recognitionRef.current = null;
        setIsListening(false);
        if (ev?.error !== 'aborted') {
          setVoiceError(pack.ui.askCoachVoiceError);
        }
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setVoiceError(pack.ui.askCoachVoiceError);
    }
  };

  const handleSubmitText = (e: FormEvent) => {
    e.preventDefault();
    if (isLoading || !inputText.trim()) return;
    const freshQuota = loadCoachDailyQuota(isPro, new Date(), {
      freeLimit: freeCoachDailyLimit,
      proLimit: proCoachDailyLimit,
    });
    setQuota(freshQuota);
    if (freshQuota.remaining <= 0) return;
    const text = inputText;
    setInputText('');
    askCoachQuestion(text);
  };

  const handleSwitchModalLanguage = (nextLang: LanguageCode) => {
    if (nextLang === language) return;
    stopListening();
    voiceCoach.stop();
    onSelectLanguage(nextLang);
  };

  const handleUpgradeFromCoach = () => {
    stopListening();
    voiceCoach.stop();
    onClose();
    onOpenProModal();
  };

  const handleClose = () => {
    stopListening();
    voiceCoach.stop();
    onClose();
  };

  if (!isOpen) return null;

  const outfitHex = OUTFIT_ACCENT_MAP[customization.outfitColor];
  const bmiScore =
    bmiProfile && bmiProfile.heightCm > 0
      ? Number(
          (bmiProfile.weightKg / Math.pow(bmiProfile.heightCm / 100, 2)).toFixed(1),
        )
      : null;

  const safetyLabel =
    injuryMode === 'knee'
      ? pack.ui.injuryKnee
      : injuryMode === 'back'
        ? pack.ui.injuryBack
        : pack.ui.injuryNone;

  const isLimitReached = quota.remaining <= 0;
  const quotaBadgeLabel = (isPro ? pack.ui.askCoachQuotaProTemplate : pack.ui.askCoachQuotaFreeTemplate)
    .replace('{left}', String(quota.remaining))
    .replace('{limit}', String(quota.limit));

  const mouthHeight = telemetry.active ? 2 + telemetry.level * 5.2 : 1.2;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-voice-coach-title"
    >
      <div className="flex w-full max-w-lg flex-col rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] shadow-2xl max-h-[92vh] overflow-hidden">
        {/* Header with Animated Coach Portrait & Voice Wave */}
        <div className="border-b border-white/10 bg-[#0C1018] px-4 py-3.5 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {/* Animated SVG Coach Head Portrait */}
              <div className="relative h-14 w-14 shrink-0 rounded-2xl border border-[#C6FF00]/35 bg-[#151C28] p-1">
                <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
                  <CoachAvatarContext.Provider
                    value={{
                      selfieAvatar: customization.selfieAvatar ?? null,
                      selfieZoom: customization.selfieZoom ?? 1,
                      isSpeaking: telemetry.active,
                      voiceLevel: telemetry.level,
                      gender: customization.gender,
                    }}
                  >
                    {/* Shoulders */}
                    <path
                      d="M 12 62 Q 16 46 32 46 Q 48 46 52 62 Z"
                      fill="#1E293B"
                      stroke={outfitHex}
                      strokeWidth="1.5"
                    />
                    {/* Head Base */}
                    <circle cx="32" cy="29" r="16" fill={customization.gender === 'female' ? '#E2A47A' : '#DC9C70'} />
                    {/* Eyes */}
                    <circle cx="26.5" cy="28" r="1.7" fill="#0F172A" />
                    <circle cx="37.5" cy="28" r="1.7" fill="#0F172A" />
                    {/* Lip-Synced Animated Mouth */}
                    <ellipse
                      cx="32"
                      cy="36"
                      rx={telemetry.active ? 4.2 : 3.2}
                      ry={mouthHeight}
                      fill={telemetry.active ? '#991B1B' : '#7C2D12'}
                    />
                    {/* Sweatband, Selfie or Hair & Headset Overlay */}
                    <HairCap
                      cx={32}
                      cy={29}
                      r={16}
                      hairstyle={customization.hairstyle}
                      outfitHex={outfitHex}
                      dir={0}
                      renderFace={false}
                    />
                  </CoachAvatarContext.Provider>
                </svg>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
                  <h2
                    id="ask-voice-coach-title"
                    className="truncate font-display text-lg font-bold text-[#F2F5F8] sm:text-xl"
                  >
                    {pack.ui.askCoachModalTitle}
                  </h2>
                </div>
                <p className="truncate text-[11px] font-medium text-[#9CA3AF]">
                  {pack.ui.askCoachModalSubtitle}
                </p>

                {/* Real-time Voice Wave + Stop Voice button */}
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex h-4 items-center gap-0.5" aria-hidden="true">
                    {MODAL_WAVE_WEIGHTS.map((w, idx) => (
                      <span
                        key={idx}
                        className="w-1 rounded-full transition-[height,background-color] duration-75"
                        style={{
                          height: `${telemetry.active ? Math.max(4, Math.round((0.25 + telemetry.level * w) * 16)) : 4}px`,
                          backgroundColor: telemetry.active ? '#C6FF00' : 'rgba(148,163,184,0.3)',
                        }}
                      />
                    ))}
                  </div>

                  {telemetry.active && (
                    <button
                      type="button"
                      onClick={() => voiceCoach.stop()}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-400/50 bg-rose-500/15 px-2 py-0.5 text-[11px] font-bold text-rose-200 transition-colors hover:bg-rose-500/25 cursor-pointer"
                    >
                      <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      <span>{pack.ui.askCoachStopVoice}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label={pack.ui.closeLabel}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#161C28] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/40 hover:text-[#F2F5F8] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Saved Context Summary Bar + Compact 4-Language Switcher Pill */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="rounded-lg border border-white/10 bg-[#141A26] px-2 py-0.5 text-[#CBD5E1]">
                {pack.ui.askCoachContextWeight}:{' '}
                <strong className="text-[#C6FF00]">
                  {weightKg !== null ? `${weightKg} ${pack.ui.weightUnit}` : pack.ui.askCoachContextNoWeight}
                </strong>
              </span>
              {bmiScore !== null && (
                <span className="rounded-lg border border-white/10 bg-[#141A26] px-2 py-0.5 text-[#CBD5E1]">
                  {pack.ui.askCoachContextBmi}:{' '}
                  <strong className="text-[#22D3EE]">{bmiScore}</strong>
                </span>
              )}
              <span className="rounded-lg border border-white/10 bg-[#141A26] px-2 py-0.5 text-[#CBD5E1]">
                {pack.ui.askCoachContextStreak}:{' '}
                <strong className="text-orange-300">
                  {streak} {pack.ui.daysUnit}
                </strong>
              </span>
              <span className="rounded-lg border border-white/10 bg-[#141A26] px-2 py-0.5 text-[#CBD5E1]">
                {pack.ui.askCoachContextInjury}:{' '}
                <strong className={injuryMode === 'none' ? 'text-[#94A3B8]' : 'text-[#22D3EE]'}>
                  {safetyLabel}
                </strong>
              </span>
              <span
                data-testid="coach-daily-quota-badge"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-bold ${
                  isLimitReached
                    ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                    : isPro
                      ? 'border-amber-400/35 bg-amber-400/10 text-amber-300'
                      : 'border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#22D3EE]'
                }`}
              >
                {isPro && <Crown className="h-3 w-3 shrink-0" aria-hidden="true" />}
                <span>{quotaBadgeLabel}</span>
              </span>
            </div>

            {/* Compact EN | HI | ZH | RU Language Switcher Pill */}
            <div
              role="group"
              aria-label={pack.ui.menuLanguageItem}
              className="inline-flex shrink-0 items-center rounded-xl border border-white/10 bg-[#141A26] p-0.5"
            >
              {LANGUAGE_ORDER.map((code) => {
                const item = LANGUAGE_PACKS[code];
                const active = code === language;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSwitchModalLanguage(code)}
                    aria-pressed={active}
                    title={item.nativeLabel}
                    className={`min-h-[26px] min-w-[28px] rounded-lg px-1.5 text-[10px] font-bold tracking-wide transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C6FF00] text-[#090B0F]'
                        : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                    }`}
                  >
                    {item.shortCode}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scrollable Answer / Conversation Display */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 sm:px-5">
          {/* Welcome Coach Card */}
          <div className="rounded-2xl border border-[#C6FF00]/25 bg-[#151C28] p-3.5 text-sm leading-relaxed text-[#E2E8F0]">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C6FF00]">
                {pack.ui.askCoachCoachLabel}
              </span>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    voiceCoach.stop();
                    setMessages([]);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0D1119] px-2 py-0.5 text-[11px] font-semibold text-[#9CA3AF] hover:text-[#F2F5F8] cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>{pack.ui.askCoachClearChat}</span>
                </button>
              )}
            </div>
            <p>
              {userName
                ? pack.ui.askCoachWelcomeNamedText.replace('{name}', userName)
                : pack.ui.askCoachWelcomeText}
            </p>
          </div>

          {messages.map((msg) =>
            msg.sender === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-[#22D3EE]/35 bg-[#22D3EE]/15 px-3.5 py-2.5 text-sm font-medium text-[#F2F5F8]">
                  <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
                    {pack.ui.askCoachYouLabel}
                  </div>
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div
                  className={`max-w-[94%] rounded-2xl rounded-tl-sm border px-3.5 py-3 text-sm leading-relaxed ${
                    msg.isConnectionError
                      ? 'border-amber-400/35 bg-amber-400/10 text-amber-100'
                      : 'border-white/10 bg-[#151C28] text-[#E2E8F0]'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C6FF00]">
                      {pack.ui.askCoachCoachLabel}
                    </span>
                    {msg.topicTag && (
                      <span className="rounded-md border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#C6FF00]">
                        {msg.topicTag}
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
              </div>
            ),
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-[#151C28] px-3.5 py-2.5 text-sm text-[#9CA3AF]">
                <span className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-[#C6FF00]">
                  {pack.ui.askCoachCoachLabel}
                </span>
                <span className="inline-flex items-center gap-1" aria-label="Loading">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00] animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00] animate-bounce [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00] animate-bounce [animation-delay:240ms]" />
                </span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Footer Controls: Daily Limit Notice + Mic Button + Text Input */}
        <div className="border-t border-white/10 bg-[#0C1018] px-4 py-3 sm:px-5 space-y-2.5">
          {isLimitReached && (
            <div
              role="status"
              className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3 space-y-2.5"
            >
              <p className="text-xs font-semibold leading-relaxed text-amber-100">
                {isPro ? pack.ui.askCoachProLimitReached : pack.ui.askCoachFreeLimitReached}
              </p>
              {!isPro && (
                <button
                  type="button"
                  onClick={handleUpgradeFromCoach}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C6FF00] to-[#22D3EE] px-4 text-xs font-extrabold text-[#090B0F] shadow-lg transition-transform hover:brightness-105 cursor-pointer"
                >
                  <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{pack.ui.askCoachUpgradeCta}</span>
                </button>
              )}
            </div>
          )}

          {voiceError && (
            <div
              role="alert"
              className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200"
            >
              {voiceError}
            </div>
          )}

          {/* Large Tap-to-Speak Microphone Button + Stop Voice */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={(isLimitReached || isLoading) && !isListening}
              className={`flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold transition-all ${
                (isLimitReached || isLoading) && !isListening
                  ? 'bg-[#1A2232] text-[#64748B] cursor-not-allowed'
                  : isListening
                    ? 'border border-rose-400 bg-rose-500 text-white animate-pulse cursor-pointer'
                    : 'bg-[#C6FF00] text-[#090B0F] hover:bg-[#d8ff4d] cursor-pointer'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{pack.ui.askCoachListening} · {pack.ui.askCoachStopListening}</span>
                </>
              ) : (
                <>
                  <Mic className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{pack.ui.askCoachTapToSpeak}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => voiceCoach.stop()}
              disabled={!telemetry.active}
              className={`inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold transition-colors ${
                telemetry.active
                  ? 'border-rose-400/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 cursor-pointer'
                  : 'border-white/10 bg-[#141A26] text-[#64748B] cursor-not-allowed'
              }`}
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{pack.ui.askCoachStopVoice}</span>
            </button>
          </div>

          {/* Text Input Bar */}
          <form onSubmit={handleSubmitText} className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              disabled={isLimitReached}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={pack.ui.askCoachInputPlaceholder}
              className="min-h-[44px] flex-1 rounded-xl border border-white/10 bg-[#141A26] px-3.5 text-sm text-[#F2F5F8] placeholder-[#64748B] focus:border-[#22D3EE] focus:outline-none disabled:opacity-45 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={isLimitReached || isLoading || !inputText.trim()}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 text-xs font-extrabold text-[#090B0F] transition-colors hover:bg-[#4ee0f6] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pack.ui.askCoachSendAction}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
