import { useEffect, useRef } from 'react';
import {
  ChevronRight,
  Crown,
  Dna,
  Dumbbell,
  Flame,
  Footprints,
  Globe,
  Mic,
  Music,
  Palette,
  Pizza,
  Scale,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  X,
} from 'lucide-react';
import { LANGUAGE_ORDER, LANGUAGE_PACKS } from '../data/translations';
import {
  BeatTrackId,
  EquipmentCategory,
  InjuryMode,
  LanguageCode,
} from '../types/workout';

interface SideNavDrawerProps {
  isOpen: boolean;
  language: LanguageCode;
  equipmentCategory: EquipmentCategory;
  injuryMode: InjuryMode;
  isBeatsOn: boolean;
  beatTrack: BeatTrackId;
  streak: number;
  isPro: boolean;
  onClose: () => void;
  onSelectCategoryAndScroll: (cat: EquipmentCategory) => void;
  onSelectInjuryAndScroll: (mode: InjuryMode) => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenBmi: () => void;
  onOpenBodyAge: () => void;
  onOpenJunkFood: () => void;
  onOpenTouchPushup: () => void;
  onOpenDailySteps: () => void;
  onOpenAskCoach: () => void;
  onOpenProgress: () => void;
  onOpenBadges: () => void;
  onOpenCustomize: () => void;
  onToggleBeats: () => void;
  onSelectBeatTrack: (track: BeatTrackId) => void;
  onSelectLanguage: (lang: LanguageCode) => void;
  onOpenProModal: () => void;
}

export function SideNavDrawer({
  isOpen,
  language,
  equipmentCategory,
  injuryMode,
  isBeatsOn,
  beatTrack,
  streak,
  isPro,
  onClose,
  onSelectCategoryAndScroll,
  onSelectInjuryAndScroll,
  onScrollToSection,
  onOpenBmi,
  onOpenBodyAge,
  onOpenJunkFood,
  onOpenTouchPushup,
  onOpenDailySteps,
  onOpenAskCoach,
  onOpenProgress,
  onOpenBadges,
  onOpenCustomize,
  onToggleBeats,
  onSelectBeatTrack,
  onSelectLanguage,
  onOpenProModal,
}: SideNavDrawerProps) {
  const pack = LANGUAGE_PACKS[language];
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const categoryOptions: { key: EquipmentCategory; label: string }[] = [
    { key: 'all', label: pack.ui.filterAll },
    { key: 'warmup_routine', label: pack.ui.filterWarmupRoutine },
    { key: 'no_equipment', label: pack.ui.filterNoEquipment },
    { key: 'free_exercises', label: pack.ui.filterFreeExercises },
    { key: 'dumbbells', label: pack.ui.filterDumbbells },
    { key: 'plans_30d', label: pack.ui.filterPlans30 },
    { key: 'weekly_routine', label: pack.ui.filterWeeklyRoutine },
    { key: 'yoga_times', label: pack.ui.filterYogaTimes },
    { key: 'womens_special', label: pack.ui.filterWomensSpecial },
    { key: 'express_30m', label: pack.ui.filterExpress30m },
  ];

  const injuryOptions: { key: InjuryMode; label: string }[] = [
    { key: 'none', label: pack.ui.injuryNone },
    { key: 'knee', label: pack.ui.injuryKnee },
    { key: 'back', label: pack.ui.injuryBack },
  ];

  const trackOptions: { id: BeatTrackId; label: string; calm?: boolean }[] = [
    { id: 'underground_hiphop', label: pack.ui.trackUndergroundHiphop },
    { id: 'classic_hiphop', label: pack.ui.trackClassicHiphop },
    { id: 'street_gym_hiphop', label: pack.ui.trackStreetGymHiphop },
    { id: 'boombap_cardio_beat', label: pack.ui.trackBoomBapCardioBeat },
    { id: 'power_bass', label: pack.ui.trackPowerBass },
    { id: 'morning_wakeup', label: pack.ui.trackMorningWakeup, calm: true },
    { id: 'zen_flow', label: pack.ui.trackZenFlow, calm: true },
  ];

  const closeAndRun = (fn: () => void) => {
    onClose();
    window.setTimeout(fn, 140);
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-labelledby="side-nav-drawer-title"
    >
      {/* Dark Backdrop Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />

      {/* Slide-Out Dark Sidebar */}
      <aside
        className={`relative z-10 flex h-full w-[min(88vw,340px)] flex-col border-r border-white/10 bg-[#0D111A] shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C6FF00] text-[#090B0F]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 7v10M17.5 7v10M3 9.5v5M21 9.5v5M6.5 12h11" />
              </svg>
            </div>
            <div className="min-w-0">
              <h2
                id="side-nav-drawer-title"
                className="truncate font-display text-base font-bold tracking-wide text-[#F2F5F8]"
              >
                {pack.brandName}
              </h2>
              <p className="truncate text-[11px] font-medium text-[#9CA3AF]">
                {pack.ui.sideMenuTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#161C28] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/40 hover:text-[#F2F5F8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Menu Items */}
        <nav
          aria-label={pack.ui.sideMenuTitle}
          className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-4"
        >
          {/* 1. All Workouts & Yoga Categories */}
          <div className="rounded-2xl border border-white/10 bg-[#121722] p-3">
            <button
              type="button"
              onClick={() => closeAndRun(() => onScrollToSection('workouts-categories-section'))}
              className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold text-[#F2F5F8] hover:text-[#C6FF00] cursor-pointer"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Dumbbell className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
                <span className="leading-snug">{pack.ui.menuWorkoutsItem}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
            </button>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {categoryOptions.map((cat) => {
                const active = equipmentCategory === cat.key;
                const isYoga = cat.key === 'yoga_times';
                const isWomens = cat.key === 'womens_special';
                const isExpress = cat.key === 'express_30m';
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => closeAndRun(() => onSelectCategoryAndScroll(cat.key))}
                    aria-pressed={active}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? isYoga
                          ? 'bg-[#22D3EE] text-[#090B0F] font-bold'
                          : isWomens
                            ? 'bg-rose-400 text-[#090B0F] font-bold'
                            : isExpress
                              ? 'bg-amber-400 text-[#090B0F] font-bold'
                              : 'bg-[#C6FF00] text-[#090B0F] font-bold'
                        : 'border border-white/10 bg-[#090B0F] text-[#CBD5E1] hover:border-white/25 hover:text-[#F2F5F8]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Injury & Pain Safety Filter */}
          <div className="rounded-2xl border border-white/10 bg-[#121722] p-3">
            <button
              type="button"
              onClick={() => closeAndRun(() => onScrollToSection('injury-safety-section'))}
              className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold text-[#F2F5F8] hover:text-[#22D3EE] cursor-pointer"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
                <span className="leading-snug">{pack.ui.menuSafetyItem}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
            </button>

            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {injuryOptions.map((opt) => {
                const active = injuryMode === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => closeAndRun(() => onSelectInjuryAndScroll(opt.key))}
                    aria-pressed={active}
                    className={`min-h-[34px] rounded-xl px-2 py-1 text-center text-[11px] font-semibold leading-tight transition-colors cursor-pointer ${
                      active
                        ? opt.key === 'none'
                          ? 'bg-[#C6FF00] text-[#090B0F] font-bold'
                          : 'bg-[#22D3EE] text-[#090B0F] font-bold'
                        : 'border border-white/10 bg-[#090B0F] text-[#CBD5E1] hover:border-white/25 hover:text-[#F2F5F8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. BMI Calculator & Health Tool */}
          <button
            type="button"
            onClick={() => closeAndRun(onOpenBmi)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121722] px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-[#22D3EE]/45 hover:bg-[#161D2B] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Scale className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
              <span className="leading-snug">{pack.ui.menuBmiItem}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          </button>

          {/* 3b. Fitness Body Age Test (Viral Side Menu Tool) */}
          <button
            type="button"
            onClick={() => closeAndRun(onOpenBodyAge)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[#C6FF00]/25 bg-[#121722] px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-[#C6FF00]/55 hover:bg-[#161D2B] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Dna className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              <span className="leading-snug">{pack.ui.menuBodyAgeItem}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          </button>

          {/* 3c. Junk Food Burn Calculator (Side Menu Tool) */}
          <button
            type="button"
            onClick={() => closeAndRun(onOpenJunkFood)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-orange-400/25 bg-[#121722] px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-orange-400/55 hover:bg-[#161D2B] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Pizza className="h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
              <span className="leading-snug">{pack.ui.menuJunkFoodItem}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          </button>

          {/* 3d. Touch Push-Up Counter (Side Menu Mobile Tool) */}
          <button
            type="button"
            onClick={() => closeAndRun(onOpenTouchPushup)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[#C6FF00]/25 bg-[#121722] px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-[#C6FF00]/55 hover:bg-[#161D2B] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Smartphone className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              <span className="leading-snug">{pack.ui.menuTouchPushupItem}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          </button>

          {/* 3e. Daily Step Counter (Side Menu Mobile Tool) */}
          <button
            type="button"
            onClick={() => closeAndRun(onOpenDailySteps)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[#22D3EE]/25 bg-[#121722] px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-[#22D3EE]/55 hover:bg-[#161D2B] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Footprints className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
              <span className="leading-snug">{pack.ui.menuDailyStepsItem}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          </button>

          {/* 3f. Ask AI Voice Coach (100% Free Offline Assistant) */}
          <button
            type="button"
            onClick={() => closeAndRun(onOpenAskCoach)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[#C6FF00]/35 bg-[#C6FF00]/10 px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-[#C6FF00]/65 hover:bg-[#C6FF00]/15 cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Mic className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              <span className="leading-snug">{pack.ui.menuAskCoachItem}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
          </button>

          {/* 4. Weight & Streak Progress Tracker */}
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => closeAndRun(onOpenProgress)}
              className="flex min-h-[48px] flex-1 items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#121722] px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-[#C6FF00]/45 hover:bg-[#161D2B] cursor-pointer"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <TrendingUp className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
                <span className="leading-snug">{pack.ui.menuProgressItem}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => closeAndRun(onOpenBadges)}
              title={pack.ui.badgesTitle}
              aria-label={pack.ui.badgesTitle}
              className="flex min-h-[48px] shrink-0 items-center gap-1 rounded-2xl border border-orange-500/35 bg-orange-500/10 px-3 text-xs font-bold text-orange-300 transition-colors hover:bg-orange-500/20 cursor-pointer"
            >
              <Flame className="h-4 w-4 shrink-0 fill-orange-400 text-orange-400" aria-hidden="true" />
              <span className="font-mono tabular-nums">{streak}</span>
            </button>
          </div>

          {/* 5. Customize Coach (with Pro badge) */}
          <button
            type="button"
            onClick={() => closeAndRun(onOpenCustomize)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121722] px-3.5 py-2.5 text-left text-sm font-bold text-[#F2F5F8] transition-colors hover:border-[#C6FF00]/45 hover:bg-[#161D2B] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Palette className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              <span className="leading-snug">{pack.ui.menuCustomizeCoachItem}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
              <Crown className="h-3 w-3 fill-amber-400/40" aria-hidden="true" />
              <span>{pack.ui.menuProBadge}</span>
            </span>
          </button>

          {/* 6. Workout Beats Selector */}
          <div className="rounded-2xl border border-white/10 bg-[#121722] p-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => closeAndRun(() => onScrollToSection('workout-beats-section'))}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-sm font-bold text-[#F2F5F8] hover:text-[#C6FF00] cursor-pointer"
              >
                <Music className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
                <span className="leading-snug">{pack.ui.menuBeatsItem}</span>
              </button>

              <button
                type="button"
                onClick={onToggleBeats}
                aria-pressed={isBeatsOn}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  isBeatsOn
                    ? 'border-[#C6FF00]/50 bg-[#C6FF00]/15 text-[#C6FF00]'
                    : 'border-white/15 bg-[#090B0F] text-[#9CA3AF] hover:text-[#F2F5F8]'
                }`}
              >
                {isBeatsOn ? pack.ui.beatsOn : pack.ui.beatsOff}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {trackOptions.map((track) => {
                const selected = beatTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      onSelectBeatTrack(track.id);
                      closeAndRun(() => onScrollToSection('workout-beats-section'));
                    }}
                    aria-pressed={selected}
                    className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      selected
                        ? isBeatsOn
                          ? track.calm
                            ? 'bg-[#22D3EE] text-[#090B0F] font-bold'
                            : 'bg-[#C6FF00] text-[#090B0F] font-bold'
                          : 'border border-white/25 bg-[#232A38] text-[#F2F5F8]'
                        : 'border border-white/10 bg-[#090B0F] text-[#CBD5E1] hover:border-white/25 hover:text-[#F2F5F8]'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7. Language Switcher (EN / HI / ZH / RU) */}
          <div className="rounded-2xl border border-white/10 bg-[#121722] p-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#F2F5F8]">
              <Globe className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
              <span>{pack.ui.menuLanguageItem}</span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {LANGUAGE_ORDER.map((code) => {
                const item = LANGUAGE_PACKS[code];
                const active = code === language;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      onSelectLanguage(code);
                      onClose();
                    }}
                    aria-pressed={active}
                    className={`min-h-[36px] rounded-xl px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C6FF00] text-[#090B0F] font-bold'
                        : 'border border-white/10 bg-[#090B0F] text-[#CBD5E1] hover:border-white/25 hover:text-[#F2F5F8]'
                    }`}
                  >
                    {item.shortCode} · {item.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* 8. Sticky Bottom: Upgrade to Pro / Subscription Status */}
        <div className="border-t border-white/10 bg-[#0A0E16] p-3.5">
          <button
            type="button"
            onClick={() => closeAndRun(onOpenProModal)}
            className="flex min-h-[48px] w-full items-center justify-between gap-2.5 rounded-2xl border border-amber-400/50 bg-amber-400/15 px-3.5 py-2.5 text-left transition-colors hover:bg-amber-400/25 cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Crown className="h-4 w-4 shrink-0 text-amber-400 fill-amber-400/40" aria-hidden="true" />
              <span className="text-sm font-bold text-amber-200 leading-snug">
                {isPro ? pack.ui.menuSubStatusItem : pack.ui.menuUpgradeProItem}
              </span>
            </span>
            <span
              className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                isPro
                  ? 'bg-[#C6FF00] text-[#090B0F]'
                  : 'bg-amber-400 text-[#090B0F]'
              }`}
            >
              {isPro ? pack.ui.proActive : pack.ui.menuFreeStatusBadge}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
