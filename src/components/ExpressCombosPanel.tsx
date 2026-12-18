import {
  Activity,
  Crown,
  Dumbbell,
  Flame,
  Lock,
  Play,
  Sparkles,
  Sun,
  Timer,
  Zap,
} from 'lucide-react';
import { EXPRESS_COMBOS } from '../data/expressCombos';
import { LANGUAGE_PACKS } from '../data/translations';
import { ExpressComboId, LanguageCode } from '../types/workout';

interface ExpressCombosPanelProps {
  language: LanguageCode;
  selectedComboId: ExpressComboId;
  isPro: boolean;
  onSelectCombo: (comboId: ExpressComboId) => void;
  onStartCombo: () => void;
  onOpenProModal: () => void;
}

const COMBO_ICONS: Record<ExpressComboId, typeof Zap> = {
  full_body_transform: Zap,
  belly_hiit_burn: Flame,
  upper_chest_core: Dumbbell,
  lower_glute_sculpt: Activity,
  posture_energy_reset: Sun,
  womens_toning_hormonal: Sparkles,
};

export function ExpressCombosPanel({
  language,
  selectedComboId,
  isPro,
  onSelectCombo,
  onStartCombo,
  onOpenProModal,
}: ExpressCombosPanelProps) {
  const pack = LANGUAGE_PACKS[language];
  const activeCombo =
    EXPRESS_COMBOS.find((c) => c.id === selectedComboId) ?? EXPRESS_COMBOS[0];
  const activeCopy = activeCombo.translations[language];
  const isLocked = !isPro;

  return (
    <section
      aria-label={pack.ui.expressPanelHeading}
      className="mb-5 rounded-3xl border border-amber-400/25 bg-[#10141D] p-4 sm:p-5 space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/15 text-amber-300">
            <Timer className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold tracking-wide text-[#F2F5F8]">
                {pack.ui.expressPanelHeading}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
                <Crown className="h-3 w-3 fill-amber-400/35" aria-hidden="true" />
                <span>{pack.ui.expressAllProBadge}</span>
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#9CA3AF]">{pack.ui.expressPanelSubtitle}</p>
          </div>
        </div>

        {isLocked ? (
          <button
            type="button"
            onClick={onOpenProModal}
            className="inline-flex min-h-[42px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-amber-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Crown className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
            <span>{pack.ui.expressUnlockComboAction}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartCombo}
            className="inline-flex min-h-[42px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
            <span>{pack.ui.expressStartComboAction}</span>
          </button>
        )}
      </div>

      {/* 6 Structured 30-Min Pro Combos */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {EXPRESS_COMBOS.map((combo) => {
          const Icon = COMBO_ICONS[combo.id];
          const copy = combo.translations[language];
          const active = combo.id === activeCombo.id;

          return (
            <button
              key={combo.id}
              type="button"
              onClick={() => onSelectCombo(combo.id)}
              aria-pressed={active}
              className={`flex min-h-[112px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                active
                  ? isLocked
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-[#C6FF00] bg-[#161D2B]'
                  : isLocked
                    ? 'border-amber-400/20 bg-[#090B0F] hover:border-amber-400/45'
                    : 'border-white/10 bg-[#090B0F] hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isLocked
                        ? 'border-amber-400/35 bg-amber-400/15 text-amber-300'
                        : 'border-[#C6FF00]/35 bg-[#C6FF00]/15 text-[#C6FF00]'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-start gap-1.5 text-xs sm:text-sm font-bold leading-snug text-[#F2F5F8]">
                      <span>{copy.title}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide whitespace-nowrap ${
                    isLocked
                      ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                      : 'bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30'
                  }`}
                >
                  {isLocked ? pack.ui.womensProLockedBadge : pack.ui.unlockedLabel}
                </span>
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-[#94A3B8]">{copy.subtitle}</p>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono text-[11px] font-bold tabular-nums">
                <span className="text-amber-300">
                  {pack.ui.expressDurationTag} · ~{combo.estimatedKcal} {pack.ui.kcalUnit}
                </span>
                <span className="text-[#CBD5E1]">
                  {combo.exercises.length} {pack.ui.womensExercisesCountSuffix}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Combo 30-Minute Structure Breakdown (5m + 20m + 5m) */}
      <div className="rounded-2xl border border-white/10 bg-[#090B0F] px-4 py-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/10">
          <div className="md:pr-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#22D3EE]">
              {pack.ui.expressWarmupPhaseLabel}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
              {activeCopy.warmupSummary}
            </p>
          </div>
          <div className="border-t border-white/10 pt-2.5 md:border-t-0 md:pt-0 md:px-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#C6FF00]">
              {pack.ui.expressMainPhaseLabel}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
              {activeCopy.mainSummary}
            </p>
          </div>
          <div className="border-t border-white/10 pt-2.5 md:border-t-0 md:pt-0 md:pl-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-300">
              {pack.ui.expressCooldownPhaseLabel}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
              {activeCopy.cooldownSummary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
