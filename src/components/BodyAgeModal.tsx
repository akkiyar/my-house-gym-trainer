import { FormEvent, useEffect, useRef, useState } from 'react';
import { Check, Dna, Share2, Sparkles, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { BodyAgeProfile, LanguageCode } from '../types/workout';

interface BodyAgeModalProps {
  isOpen: boolean;
  language: LanguageCode;
  savedProfile: BodyAgeProfile | null;
  onSaveProfile: (profile: BodyAgeProfile) => void;
  onClose: () => void;
}

function calculateFitnessBodyAge(
  actualAge: number,
  weeklyWorkoutDays: number,
  maxPushups: number,
): number {
  const daysDeltaMap: Record<number, number> = {
    0: 5,
    1: 2,
    2: 0,
    3: -2,
    4: -4,
    5: -6,
    6: -7,
    7: -7,
  };
  const clampedDays = Math.max(0, Math.min(7, Math.round(weeklyWorkoutDays)));
  const workoutDelta = daysDeltaMap[clampedDays] ?? 0;

  let pushupsDelta = 0;
  if (maxPushups < 5) {
    pushupsDelta = 4;
  } else if (maxPushups < 15) {
    pushupsDelta = 1;
  } else if (maxPushups < 25) {
    pushupsDelta = -2;
  } else if (maxPushups < 40) {
    pushupsDelta = -4;
  } else if (maxPushups < 60) {
    pushupsDelta = -6;
  } else {
    pushupsDelta = -8;
  }

  return Math.max(15, Math.min(95, Math.round(actualAge + workoutDelta + pushupsDelta)));
}

export function BodyAgeModal({
  isOpen,
  language,
  savedProfile,
  onSaveProfile,
  onClose,
}: BodyAgeModalProps) {
  const [actualAgeInput, setActualAgeInput] = useState(() =>
    String(savedProfile?.actualAge ?? 28),
  );
  const [weeklyDays, setWeeklyDays] = useState<number>(() =>
    savedProfile?.weeklyWorkoutDays ?? 3,
  );
  const [maxPushupsInput, setMaxPushupsInput] = useState(() =>
    String(savedProfile?.maxPushups ?? 20),
  );
  const [submittedResult, setSubmittedResult] = useState<BodyAgeProfile | null>(
    () => savedProfile,
  );
  const [shareFeedback, setShareFeedback] = useState<'shared' | 'copied' | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (isOpen) {
      setActualAgeInput(String(savedProfile?.actualAge ?? 28));
      setWeeklyDays(savedProfile?.weeklyWorkoutDays ?? 3);
      setMaxPushupsInput(String(savedProfile?.maxPushups ?? 20));
      setSubmittedResult(savedProfile);
      setShareFeedback(null);
    }
  }, [isOpen, savedProfile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const parsedAge = parseInt(actualAgeInput, 10);
  const parsedPushups = parseInt(maxPushupsInput, 10);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedAge) || parsedAge < 12 || parsedAge > 100) return;
    if (!Number.isFinite(parsedPushups) || parsedPushups < 0 || parsedPushups > 300) return;

    const bodyAge = calculateFitnessBodyAge(parsedAge, weeklyDays, parsedPushups);
    const nextProfile: BodyAgeProfile = {
      actualAge: parsedAge,
      weeklyWorkoutDays: weeklyDays,
      maxPushups: parsedPushups,
      bodyAge,
      updatedAt: new Date().toISOString(),
    };
    setSubmittedResult(nextProfile);
    setShareFeedback(null);
    onSaveProfile(nextProfile);
  };

  const activeResult = submittedResult;
  const ageDiff = activeResult ? activeResult.actualAge - activeResult.bodyAge : 0;

  const tierMeta = activeResult
    ? ageDiff >= 4
      ? {
          label: pack.ui.bodyAgeTierPeak,
          badgeClass: 'border-[#C6FF00]/45 bg-[#C6FF00]/15 text-[#C6FF00]',
          scoreClass: 'text-[#C6FF00]',
        }
      : ageDiff >= 1
        ? {
            label: pack.ui.bodyAgeTierFit,
            badgeClass: 'border-[#22D3EE]/45 bg-[#22D3EE]/15 text-[#22D3EE]',
            scoreClass: 'text-[#22D3EE]',
          }
        : ageDiff === 0
          ? {
              label: pack.ui.bodyAgeTierBalanced,
              badgeClass: 'border-white/20 bg-white/10 text-[#E2E8F0]',
              scoreClass: 'text-[#F2F5F8]',
            }
          : {
              label: pack.ui.bodyAgeTierBoost,
              badgeClass: 'border-amber-400/45 bg-amber-400/15 text-amber-300',
              scoreClass: 'text-amber-300',
            }
    : null;

  const diffMessage = activeResult
    ? ageDiff > 0
      ? pack.ui.bodyAgeYoungerNote.replace('{diff}', String(ageDiff))
      : ageDiff === 0
        ? pack.ui.bodyAgeEqualNote
        : pack.ui.bodyAgeOlderNote.replace('{diff}', String(Math.abs(ageDiff)))
    : '';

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
      // ignore clipboard errors
    }
  };

  const handleShareBodyAge = async () => {
    if (!activeResult) return;
    const shareText = pack.ui.bodyAgeShareTemplate
      .replace('{brand}', pack.brandName)
      .replace('{bodyAge}', String(activeResult.bodyAge))
      .replace('{actualAge}', String(activeResult.actualAge))
      .replace('{days}', String(activeResult.weeklyWorkoutDays))
      .replace('{pushups}', String(activeResult.maxPushups));

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${pack.brandName} · ${pack.ui.bodyAgeModalTitle}`,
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
      aria-labelledby="body-age-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00]/15 text-[#C6FF00]">
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <h2 id="body-age-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.bodyAgeModalTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.bodyAgeModalSubtitle}</p>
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

        {/* 3-Question Assessment Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="body-age-actual-input" className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]">
                {pack.ui.bodyAgeActualAgeLabel}
              </label>
              <input
                id="body-age-actual-input"
                type="number"
                min="12"
                max="100"
                required
                value={actualAgeInput}
                onChange={(e) => setActualAgeInput(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#090B0F] px-3.5 font-mono text-base font-bold tabular-nums text-[#F2F5F8] focus:border-[#C6FF00] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="body-age-pushups-input" className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]">
                {pack.ui.bodyAgeMaxPushupsLabel}
              </label>
              <input
                id="body-age-pushups-input"
                type="number"
                min="0"
                max="300"
                required
                value={maxPushupsInput}
                onChange={(e) => setMaxPushupsInput(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#090B0F] px-3.5 font-mono text-base font-bold tabular-nums text-[#F2F5F8] focus:border-[#C6FF00] focus:outline-none"
              />
            </div>
          </div>

          {/* Question 2: Weekly Workout Days (0-7) */}
          <div>
            <p className="mb-1.5 text-xs font-semibold text-[#CBD5E1]">
              {pack.ui.bodyAgeWeeklyDaysLabel}
            </p>
            <div className="grid grid-cols-8 gap-1.5" role="group" aria-label={pack.ui.bodyAgeWeeklyDaysLabel}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((dayCount) => {
                const selected = weeklyDays === dayCount;
                return (
                  <button
                    key={dayCount}
                    type="button"
                    onClick={() => setWeeklyDays(dayCount)}
                    aria-pressed={selected}
                    className={`min-h-[40px] rounded-xl font-mono text-sm font-bold tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                      selected
                        ? 'bg-[#C6FF00] text-[#090B0F]'
                        : 'border border-white/15 bg-[#090B0F] text-[#CBD5E1] hover:border-white/30 hover:text-[#F2F5F8]'
                    }`}
                  >
                    {dayCount}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-colors hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{pack.ui.bodyAgeCalculateAction}</span>
          </button>
        </form>

        {/* Clean Result Card & Share My Body Age */}
        {activeResult && tierMeta && (
          <div className="mt-5 rounded-2xl border border-[#C6FF00]/25 bg-[#090B0F] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex min-h-[30px] items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${tierMeta.badgeClass}`}
              >
                {tierMeta.label}
              </span>

              <span className="text-xs font-medium text-[#9CA3AF]">
                {activeResult.weeklyWorkoutDays}/7 · {activeResult.maxPushups} reps
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-white/10 bg-[#121722] p-3">
                <p className="text-[11px] font-medium text-[#9CA3AF]">{pack.ui.bodyAgeResultLabel}</p>
                <p className={`mt-1 font-mono text-3xl font-extrabold tabular-nums ${tierMeta.scoreClass}`}>
                  {activeResult.bodyAge}
                  <span className="ml-1 font-sans text-xs font-semibold">{pack.ui.bodyAgeYearsUnit}</span>
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#121722] p-3">
                <p className="text-[11px] font-medium text-[#9CA3AF]">{pack.ui.bodyAgeRealAgeLabel}</p>
                <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-[#F2F5F8]">
                  {activeResult.actualAge}
                  <span className="ml-1 font-sans text-xs font-semibold text-[#9CA3AF]">
                    {pack.ui.bodyAgeYearsUnit}
                  </span>
                </p>
              </div>
            </div>

            <p className="mt-3 text-center text-xs font-semibold text-[#E2E8F0]">
              {diffMessage}
            </p>

            <button
              type="button"
              onClick={handleShareBodyAge}
              className="mt-3.5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#22D3EE]/50 bg-[#22D3EE]/15 px-4 py-2 text-center text-sm font-bold leading-snug text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/25 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              {shareFeedback ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <Share2 className="h-4 w-4 shrink-0" />
              )}
              <span>{pack.ui.bodyAgeShareAction}</span>
            </button>

            {shareFeedback && (
              <p className="mt-2 text-center text-xs font-semibold text-[#C6FF00]" role="status">
                {shareFeedback === 'shared' ? pack.ui.bodyAgeShareSuccess : pack.ui.bodyAgeShareCopied}
              </p>
            )}
          </div>
        )}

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
