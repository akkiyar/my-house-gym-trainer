import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Crown, Flame, Menu, Scale, Shield, TrendingUp } from 'lucide-react';
import { LANGUAGE_ORDER, LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

interface TopBarProps {
  language: LanguageCode;
  userName: string | null;
  streak: number;
  shieldsRemaining: number;
  isPro: boolean;
  onSelectLanguage: (lang: LanguageCode) => void;
  onSaveUserName: (name: string) => void;
  onOpenMenu: () => void;
  onOpenBadges: () => void;
  onOpenProgress: () => void;
  onOpenBmi: () => void;
  onOpenProModal: () => void;
}

export function TopBar({
  language,
  userName,
  streak,
  shieldsRemaining,
  isPro,
  onSelectLanguage,
  onSaveUserName,
  onOpenMenu,
  onOpenBadges,
  onOpenProgress,
  onOpenBmi,
  onOpenProModal,
}: TopBarProps) {
  const pack = LANGUAGE_PACKS[language];
  const [now, setNow] = useState<Date>(() => new Date());
  const [isNameOpen, setIsNameOpen] = useState(false);
  const [draftName, setDraftName] = useState(userName ?? '');
  const namePopoverRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isNameOpen) return;
    nameInputRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsNameOpen(false);
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (namePopoverRef.current && !namePopoverRef.current.contains(e.target as Node)) {
        setIsNameOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isNameOpen]);

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    onSaveUserName(draftName);
    setIsNameOpen(false);
  };

  const pillLabel = userName
    ? pack.ui.userNameGreetingFormat.replace('{name}', userName)
    : pack.ui.userNameAddLabel;

  const formattedClock = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090B0F]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-1.5 px-3 py-2 sm:h-14 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-0">
        {/* Row 1 on <640px: Menu + Brand + 4-Language Selector (sm:contents merges into single desktop row) */}
        <div className="flex min-w-0 items-center justify-between gap-2 sm:contents">
          <div className="flex min-w-0 items-center gap-2 sm:mr-auto">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label={pack.ui.menuOpenLabel}
              title={pack.ui.menuOpenLabel}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#131720] text-[#F2F5F8] transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C6FF00] text-[#090B0F]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 7v10M17.5 7v10M3 9.5v5M21 9.5v5M6.5 12h11" />
              </svg>
            </div>
            <h1 className="truncate font-display text-base font-bold tracking-wide text-[#F2F5F8] sm:text-xl lg:text-2xl">
              {pack.brandName}
            </h1>
          </div>

          {/* 4-Language Selector */}
          <nav
            aria-label="Language selector"
            className="flex shrink-0 items-center rounded-xl bg-[#131720] p-0.5 sm:p-1 border border-white/10 sm:order-last"
          >
            {LANGUAGE_ORDER.map((code) => {
              const item = LANGUAGE_PACKS[code];
              const isActive = code === language;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectLanguage(code)}
                  aria-pressed={isActive}
                  title={item.nativeLabel}
                  className={`min-h-[32px] min-w-[26px] sm:min-w-[34px] px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                    isActive
                      ? 'bg-[#C6FF00] text-[#090B0F]'
                      : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                  }`}
                >
                  <span className="xl:hidden">{item.shortCode}</span>
                  <span className="hidden xl:inline">{item.nativeLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Row 2 on <640px: Greeting Pill, Progress, BMI Tool, Streak & Subscription */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:flex-nowrap sm:justify-end sm:gap-2">
          {/* Optional User Name Greeting Pill + Tiny Inline Editor */}
          <div ref={namePopoverRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setDraftName(userName ?? '');
                setIsNameOpen((prev) => !prev);
              }}
              aria-expanded={isNameOpen}
              aria-haspopup="dialog"
              className="flex min-h-[34px] sm:min-h-[36px] max-w-[144px] sm:max-w-[172px] items-center rounded-xl border border-white/15 bg-[#131720] px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              <span className="truncate">{pillLabel}</span>
            </button>

            {isNameOpen && (
              <form
                onSubmit={handleSaveName}
                className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 flex w-60 max-w-[calc(100vw-1.5rem)] items-center gap-1.5 rounded-xl border border-white/15 bg-[#10141D] p-2 shadow-2xl"
              >
                <input
                  ref={nameInputRef}
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={24}
                  placeholder={pack.ui.userNameInputPlaceholder}
                  aria-label={pack.ui.userNameInputPlaceholder}
                  className="min-h-[34px] flex-1 min-w-0 rounded-lg border border-white/15 bg-[#090B0F] px-2.5 text-xs font-medium text-[#F2F5F8] placeholder:text-[#64748B] focus:border-[#C6FF00] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[34px] shrink-0 rounded-lg bg-[#C6FF00] px-2.5 text-xs font-bold text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
                >
                  {pack.ui.userNameSaveAction}
                </button>
              </form>
            )}
          </div>

          {/* Progress Tracker Button */}
          <button
            type="button"
            onClick={onOpenProgress}
            title={pack.ui.progressTitle}
            className="flex min-h-[34px] sm:min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-[#131720] px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#C6FF00]/40 hover:text-[#F2F5F8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#C6FF00]" />
            <span className="sm:hidden md:inline">{pack.ui.progressNavLabel}</span>
          </button>

          {/* BMI Tool Button */}
          <button
            type="button"
            onClick={onOpenBmi}
            title={pack.ui.bmiModalTitle}
            aria-label={pack.ui.bmiNavLabel}
            className="flex min-h-[34px] sm:min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-[#131720] px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#22D3EE]/45 hover:text-[#F2F5F8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Scale className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
            <span className="sm:hidden lg:inline">{pack.ui.bmiNavLabel}</span>
          </button>

          {/* Daily Streak + Shield Counter Button */}
          <button
            type="button"
            onClick={onOpenBadges}
            title={pack.ui.badgesTitle}
            className="flex min-h-[34px] sm:min-h-[36px] items-center gap-1 rounded-xl border border-orange-500/30 bg-orange-500/10 px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold text-orange-300 transition-colors hover:bg-orange-500/20 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Flame className="h-3.5 w-3.5 shrink-0 fill-orange-400 text-orange-400" />
            <span className="font-mono tabular-nums">{streak}</span>
            {isPro && shieldsRemaining > 0 && (
              <Shield className="h-3 w-3 shrink-0 text-cyan-300" aria-hidden="true" />
            )}
          </button>

          {/* Go Pro / My Subscription Crown Button */}
          <button
            type="button"
            onClick={onOpenProModal}
            aria-label={isPro ? pack.ui.mySubscriptionLabel : pack.ui.goPro}
            title={isPro ? pack.ui.mySubscriptionLabel : pack.ui.goPro}
            className="flex min-h-[34px] sm:min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/15 px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/25 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Crown className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400/35" />
            <span>{isPro ? pack.ui.mySubscriptionLabel : pack.ui.goPro}</span>
          </button>

          {/* Compact Live Digital Clock Pill */}
          <div
            aria-label={`Current time ${formattedClock}`}
            className="flex min-h-[34px] sm:min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-[#131720] px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold text-[#CBD5E1] whitespace-nowrap shrink-0"
          >
            <span aria-hidden="true">🕒</span>
            <span className="font-mono tabular-nums">{formattedClock}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
