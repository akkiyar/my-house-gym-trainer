import { useEffect, useRef, useState } from 'react';
import { Crown, Dumbbell, Sparkles } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

interface SponsoredAdModalProps {
  isOpen: boolean;
  isPro: boolean;
  variant?: 'halftime' | 'complete';
  language: LanguageCode;
  onCompleteOrSkip: () => void;
  onUpgradeToPro: () => void;
}

const AD_TOTAL_SECONDS = 10;
const SKIP_UNLOCK_AFTER_SECONDS = 5;

export function SponsoredAdModal({
  isOpen,
  isPro,
  variant = 'complete',
  language,
  onCompleteOrSkip,
  onUpgradeToPro,
}: SponsoredAdModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(AD_TOTAL_SECONDS);
  const completedRef = useRef(false);
  const onCompleteOrSkipRef = useRef(onCompleteOrSkip);
  onCompleteOrSkipRef.current = onCompleteOrSkip;

  const active = isOpen && !isPro;

  useEffect(() => {
    if (!active) {
      completedRef.current = false;
      setSecondsLeft((prev) => (prev !== AD_TOTAL_SECONDS ? AD_TOTAL_SECONDS : prev));
      return;
    }

    completedRef.current = false;
    setSecondsLeft(AD_TOTAL_SECONDS);

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [active]);

  useEffect(() => {
    if (!active || secondsLeft > 0 || completedRef.current) return;
    completedRef.current = true;
    onCompleteOrSkipRef.current();
  }, [active, secondsLeft]);

  if (!active) return null;

  const pack = LANGUAGE_PACKS[language];
  const skipCountdown = Math.max(0, secondsLeft - (AD_TOTAL_SECONDS - SKIP_UNLOCK_AFTER_SECONDS));
  const canSkip = secondsLeft <= AD_TOTAL_SECONDS - SKIP_UNLOCK_AFTER_SECONDS;
  const elapsedSeconds = AD_TOTAL_SECONDS - secondsLeft;
  const progressRatio = Math.min(1, Math.max(0, elapsedSeconds / AD_TOTAL_SECONDS));

  const handleManualSkip = () => {
    if (!canSkip || completedRef.current) return;
    completedRef.current = true;
    onCompleteOrSkip();
  };

  const handleUpgradeClick = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onUpgradeToPro();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sponsored-ad-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Top Bar with 10s Timer + 5s Skip Countdown / Skip Ad Button */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              id="sponsored-ad-modal-title"
              className="truncate text-xs font-semibold tracking-wide text-[#CBD5E1]"
            >
              {variant === 'halftime' ? pack.ui.adHalfTimeTitle : pack.ui.adBreakTitle}
            </span>
            <span aria-hidden="true" className="text-[#64748B]">
              ·
            </span>
            <span className="font-mono text-xs font-bold tabular-nums text-[#C6FF00] shrink-0">
              {secondsLeft}
              {pack.ui.secondsUnit}
            </span>
          </div>

          {canSkip ? (
            <button
              type="button"
              onClick={handleManualSkip}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#1B212E] px-4 py-2 text-xs font-bold text-[#F2F5F8] transition-colors hover:bg-[#273043] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              {pack.ui.adSkipNowButton}
            </button>
          ) : (
            <div
              aria-live="polite"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#090B0F] px-3.5 py-2 font-mono text-xs font-semibold tabular-nums text-[#9CA3AF] whitespace-nowrap"
            >
              {pack.ui.adSkipInTemplate.replace('{s}', String(skipCountdown))}
            </div>
          )}
        </div>

        {/* 10-second Smooth Progress Track */}
        <div
          aria-hidden="true"
          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-[#C6FF00] transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        {/* Dedicated Google AdSense / AdMob Integration Slot */}
        <div id="google-ad-slot" className="mt-4">
          {/* Paste Google AdSense (<ins class="adsbygoogle">) or AdMob banner snippet here to replace fallback promo */}
          <div className="rounded-2xl border border-amber-400/25 bg-[#090B0F] p-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C6FF00]/30 bg-[#C6FF00]/10 text-[#C6FF00]">
              <Dumbbell className="h-6 w-6" />
            </div>

            <p className="mt-3 text-xs font-medium text-[#9CA3AF]">
              {pack.ui.adSponsoredLabel}
              <span aria-hidden="true"> · </span>
              {pack.brandName}
            </p>

            <h3 className="mt-1.5 font-display text-xl font-bold leading-snug text-[#F2F5F8] text-balance">
              {pack.ui.adPlaceholderTitle}
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
              {pack.ui.adPlaceholderBody}
            </p>

            <p className="mt-4 border-t border-white/10 pt-3 text-xs font-medium text-[#C6FF00]">
              {pack.ui.adPlaceholderPerks}
            </p>
          </div>
        </div>

        {/* Prominent Upgrade CTA */}
        <button
          type="button"
          onClick={handleUpgradeClick}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C6FF00] to-[#A3E635] px-4 py-3 text-center text-sm font-bold leading-snug text-[#090B0F] shadow-lg transition-colors hover:from-[#D5FF3D] hover:to-[#BEF264] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
        >
          <Crown className="h-4 w-4 shrink-0" />
          <span>{pack.ui.adUpgradeCtaButton}</span>
          <Sparkles className="h-4 w-4 shrink-0" />
        </button>

        {/* Auto-advance Footer Note */}
        <p className="mt-3 text-center text-xs tabular-nums text-[#9CA3AF]">
          {(variant === 'halftime'
            ? pack.ui.adHalfTimeAutoCloseHintTemplate
            : pack.ui.adAutoCloseHintTemplate
          ).replace('{s}', String(secondsLeft))}
        </p>
      </div>
    </div>
  );
}
