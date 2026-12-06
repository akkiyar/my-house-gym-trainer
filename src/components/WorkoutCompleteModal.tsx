import { useEffect, useState } from 'react';
import { Check, Flame, Share2, Trophy, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

interface WorkoutCompleteModalProps {
  isOpen: boolean;
  language: LanguageCode;
  totalTimeLabel: string;
  totalCalories: number;
  dailyStreak: number;
  cycleCelebrationMessage?: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  onClose: () => void;
}

export function WorkoutCompleteModal({
  isOpen,
  language,
  totalTimeLabel,
  totalCalories,
  dailyStreak,
  cycleCelebrationMessage,
  primaryActionLabel,
  onPrimaryAction,
  onClose,
}: WorkoutCompleteModalProps) {
  const [shareFeedback, setShareFeedback] = useState<'shared' | 'copied' | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setShareFeedback((prev) => (prev !== null ? null : prev));
    }
  }, [isOpen]);

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const shareText = pack.ui.shareTemplateText
    .replace('{brand}', pack.brandName)
    .replace('{kcal}', String(totalCalories))
    .replace('{time}', totalTimeLabel)
    .replace('{streak}', String(dailyStreak));

  const copyFallback = (text: string) => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setShareFeedback('copied');
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleShareAchievement = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${pack.brandName} · ${pack.ui.completeModalTitle}`,
          text: shareText,
        });
        setShareFeedback('shared');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback('copied');
        return;
      } catch {
        // fallback below
      }
    }

    copyFallback(shareText);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workout-complete-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-[#C6FF00]/30 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C6FF00]/35 bg-[#C6FF00]/15 text-[#C6FF00]">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#C6FF00]">
                {pack.ui.completeModalBadge}
              </p>
              <h2 id="workout-complete-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.completeModalTitle}
              </h2>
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

        <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
          {cycleCelebrationMessage ?? pack.ui.completedSubtitle}
        </p>

        {/* Shareable Achievement Card Summary */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-3.5 sm:p-4">
          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
            <div className="min-w-0">
              <p className="font-mono text-base sm:text-xl font-bold tabular-nums text-[#F2F5F8] break-words">
                {totalTimeLabel}
              </p>
              <p className="mt-1 text-[11px] text-[#9CA3AF] break-words">{pack.ui.completedSummaryTime}</p>
            </div>

            <div className="min-w-0 border-x border-white/10 px-1">
              <p className="font-mono text-base sm:text-xl font-bold tabular-nums text-[#C6FF00] break-words">
                {totalCalories} <span className="font-sans text-xs font-medium">{pack.ui.kcalUnit}</span>
              </p>
              <p className="mt-1 text-[11px] text-[#9CA3AF] break-words">{pack.ui.completedSummaryBurn}</p>
            </div>

            <div className="min-w-0">
              <p className="flex items-center justify-center gap-1 font-mono text-base sm:text-xl font-bold tabular-nums text-orange-400">
                <Flame className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 fill-orange-400" />
                <span>{dailyStreak}</span>
              </p>
              <p className="mt-1 text-[11px] text-[#9CA3AF] break-words">
                {pack.ui.completedSummaryStreak} ({pack.ui.daysUnit})
              </p>
            </div>
          </div>
        </div>

        {/* Share Achievement Action + Feedback */}
        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={handleShareAchievement}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-colors hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            {shareFeedback ? (
              <Check className="h-4 w-4 shrink-0" />
            ) : (
              <Share2 className="h-4 w-4 shrink-0" />
            )}
            <span>{pack.ui.shareAchievementAction}</span>
          </button>

          {shareFeedback && (
            <p className="text-center text-xs font-semibold text-[#22D3EE]" role="status">
              {shareFeedback === 'shared' ? pack.ui.shareSuccessFeedback : pack.ui.shareCopiedFeedback}
            </p>
          )}
        </div>

        {/* Secondary Actions */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          {onPrimaryAction && primaryActionLabel && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onPrimaryAction();
              }}
              className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#C6FF00]/40 bg-[#C6FF00]/10 px-4 py-2 text-center text-xs font-bold leading-snug text-[#C6FF00] hover:bg-[#C6FF00]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              {primaryActionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#1B212E] px-4 py-2 text-center text-sm font-semibold leading-snug text-[#F2F5F8] hover:bg-[#242C3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            {pack.ui.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
