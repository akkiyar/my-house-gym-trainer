import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Hand, Pause, Play, RotateCcw, Smartphone, Volume2, VolumeX, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

interface TouchPushupModalProps {
  isOpen: boolean;
  language: LanguageCode;
  onClose: () => void;
}

export function TouchPushupModal({ isOpen, language, onClose }: TouchPushupModalProps) {
  const [count, setCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [voiceVibEnabled, setVoiceVibEnabled] = useState(true);
  const [pulseKey, setPulseKey] = useState(0);
  const handledPointerRef = useRef(false);

  const pack = LANGUAGE_PACKS[language];

  const speakRepNumber = useCallback(
    (repNum: number) => {
      if (typeof window === 'undefined') return;
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(String(repNum));
          utterance.lang = pack.locale;
          utterance.rate = 1.08;
          utterance.pitch = 1.04;
          const voices = window.speechSynthesis.getVoices();
          const prefix = pack.locale.split('-')[0].toLowerCase();
          const matched =
            voices.find((v) => v.lang.toLowerCase() === pack.locale.toLowerCase()) ||
            voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
          if (matched) utterance.voice = matched;
          window.speechSynthesis.speak(utterance);
        } catch {
          // ignore Web Speech issues
        }
      }
    },
    [pack.locale],
  );

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) {
      setIsRunning((prev) => (prev ? false : prev));
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  const registerRep = useCallback(() => {
    if (!isRunning) return;
    setCount((prev) => {
      const next = prev + 1;
      if (voiceVibEnabled) {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(50);
          } catch {
            // ignore vibration API errors
          }
        }
        speakRepNumber(next);
      }
      return next;
    });
    setPulseKey((prev) => prev + 1);
  }, [isRunning, voiceVibEnabled, speakRepNumber]);

  const handlePadPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (!isRunning) return;
    e.preventDefault();
    handledPointerRef.current = true;
    registerRep();
  };

  const handlePadClick = () => {
    if (handledPointerRef.current) {
      handledPointerRef.current = false;
      return;
    }
    registerRep();
  };

  const handleReset = () => {
    setCount(0);
    setPulseKey(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="touch-pushup-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00]/15 text-[#C6FF00]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 id="touch-pushup-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.touchPushupModalTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.touchPushupModalSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#9CA3AF] hover:text-[#F2F5F8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Explicit Start/Pause (ON/OFF) & Reset Controls + Voice/Vibrate Toggle */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            aria-pressed={isRunning}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
              isRunning
                ? 'border border-amber-400/50 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25'
                : 'bg-[#C6FF00] text-[#090B0F] hover:bg-[#D5FF3D]'
            }`}
          >
            {isRunning ? (
              <Pause className="h-4 w-4 shrink-0 fill-current" />
            ) : (
              <Play className="h-4 w-4 shrink-0 fill-current" />
            )}
            <span>
              {isRunning ? pack.ui.touchPushupPauseAction : pack.ui.touchPushupStartAction}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#171C26] px-3.5 py-2 text-sm font-semibold text-[#E2E8F0] transition-colors hover:bg-[#1E2533] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>{pack.ui.touchPushupResetAction}</span>
          </button>
        </div>

        {/* Voice Count & Vibration Toggle */}
        <button
          type="button"
          onClick={() => setVoiceVibEnabled((prev) => !prev)}
          aria-pressed={voiceVibEnabled}
          className={`mt-2.5 flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
            voiceVibEnabled
              ? 'border-[#22D3EE]/50 bg-[#22D3EE]/12 text-[#22D3EE]'
              : 'border-white/10 bg-[#090B0F] text-[#9CA3AF] hover:text-[#F2F5F8]'
          }`}
        >
          <span className="flex items-center gap-2">
            {voiceVibEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0" />
            )}
            <span>{pack.ui.touchPushupVoiceVibLabel}</span>
          </span>
          <span
            className={`rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold ${
              voiceVibEnabled
                ? 'bg-[#22D3EE] text-[#090B0F]'
                : 'bg-[#1B212E] text-[#9CA3AF]'
            }`}
          >
            {voiceVibEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Large Floor-Pad Tap Area */}
        <button
          type="button"
          onPointerDown={handlePadPointerDown}
          onClick={handlePadClick}
          aria-disabled={!isRunning}
          className={`relative mt-4 flex min-h-[230px] w-full select-none touch-manipulation flex-col items-center justify-center rounded-3xl border-2 px-5 py-6 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
            isRunning
              ? 'border-[#C6FF00] bg-[#131B12] active:scale-[0.985] cursor-pointer shadow-[0_0_32px_rgba(198,255,0,0.12)]'
              : 'border-dashed border-white/15 bg-[#090B0F] opacity-80 cursor-not-allowed'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-extrabold ${
              isRunning
                ? 'bg-[#C6FF00] text-[#090B0F]'
                : 'bg-[#1B212E] text-[#9CA3AF]'
            }`}
          >
            {isRunning ? pack.ui.touchPushupStatusOn : pack.ui.touchPushupStatusOff}
          </span>

          <span
            key={pulseKey}
            className={`mt-3 font-mono text-7xl font-black tabular-nums leading-none ${
              isRunning ? 'text-[#C6FF00]' : 'text-[#64748B]'
            }`}
          >
            {count}
          </span>

          <span className="mt-2 text-xs font-bold uppercase tracking-wider text-[#CBD5E1]">
            {pack.ui.touchPushupRepsLabel}
          </span>

          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF]">
            <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isRunning ? pack.ui.touchPushupPadActiveHint : pack.ui.touchPushupPadPausedHint}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B212E] text-sm font-semibold text-[#F2F5F8] hover:bg-[#242C3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
        >
          {pack.ui.closeLabel}
        </button>
      </div>
    </div>
  );
}
