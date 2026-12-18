import { Crown, Flame, Flower2, HeartPulse, Lock, Play, Sparkles } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { WOMENS_SUBCATEGORIES } from '../data/womensRoutine';
import { LanguageCode, WomensSubCategoryId } from '../types/workout';

interface WomensSpecialPanelProps {
  language: LanguageCode;
  selectedSubCategory: WomensSubCategoryId;
  isPro: boolean;
  onSelectSubCategory: (subCatId: WomensSubCategoryId) => void;
  onStartRoutine: () => void;
  onOpenProModal: () => void;
}

const SUBCAT_ICONS: Record<WomensSubCategoryId, typeof Sparkles> = {
  toning_sculpting: Sparkles,
  low_impact_cardio: Flame,
  belly_core: HeartPulse,
  pcos_hormonal_yoga: Flower2,
};

export function WomensSpecialPanel({
  language,
  selectedSubCategory,
  isPro,
  onSelectSubCategory,
  onStartRoutine,
  onOpenProModal,
}: WomensSpecialPanelProps) {
  const pack = LANGUAGE_PACKS[language];
  const activeDef =
    WOMENS_SUBCATEGORIES.find((c) => c.id === selectedSubCategory) ?? WOMENS_SUBCATEGORIES[0];
  const isSelectedLocked = activeDef.isPro && !isPro;

  return (
    <section
      aria-label={pack.ui.womensPanelHeading}
      className="mb-5 rounded-3xl border border-rose-400/25 bg-[#10141D] p-4 sm:p-5 space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-400/15 text-rose-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold tracking-wide text-[#F2F5F8]">
              {pack.ui.womensPanelHeading}
            </h2>
            <p className="text-xs text-[#9CA3AF]">{pack.ui.womensPanelSubtitle}</p>
          </div>
        </div>

        {isSelectedLocked ? (
          <button
            type="button"
            onClick={onOpenProModal}
            className="inline-flex min-h-[42px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-amber-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Crown className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
            <span>{pack.ui.womensUnlockCategoryAction}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartRoutine}
            className="inline-flex min-h-[42px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
            <span>{pack.ui.womensStartCategoryAction}</span>
          </button>
        )}
      </div>

      {/* 4 Specialized Sub-Category Cards */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {WOMENS_SUBCATEGORIES.map((subCat) => {
          const Icon = SUBCAT_ICONS[subCat.id];
          const copy = subCat.translations[language];
          const active = subCat.id === selectedSubCategory;
          const isLocked = subCat.isPro && !isPro;

          return (
            <button
              key={subCat.id}
              type="button"
              onClick={() => onSelectSubCategory(subCat.id)}
              aria-pressed={active}
              className={`flex min-h-[96px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                active
                  ? isLocked
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-[#C6FF00] bg-[#161D2B]'
                  : isLocked
                    ? 'border-amber-400/20 bg-[#090B0F] hover:border-amber-400/45'
                    : 'border-white/10 bg-[#090B0F] hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isLocked
                        ? 'border-amber-400/35 bg-amber-400/15 text-amber-300'
                        : subCat.id === 'pcos_hormonal_yoga'
                          ? 'border-[#22D3EE]/35 bg-[#22D3EE]/15 text-[#22D3EE]'
                          : 'border-rose-400/30 bg-rose-400/15 text-rose-300'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs sm:text-sm font-bold leading-snug text-[#F2F5F8]">
                      <span>{copy.title}</span>
                      {subCat.isPro && (
                        <Crown
                          className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400/35"
                          aria-hidden="true"
                        />
                      )}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide whitespace-nowrap ${
                    subCat.isPro
                      ? isLocked
                        ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                        : 'bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                  }`}
                >
                  {subCat.isPro
                    ? isLocked
                      ? pack.ui.womensProLockedBadge
                      : pack.ui.unlockedLabel
                    : pack.ui.womensFreePreviewBadge}
                </span>
              </div>

              <div className="mt-2.5 flex items-end justify-between gap-2">
                <p className="text-[11px] leading-relaxed text-[#94A3B8]">{copy.subtitle}</p>
                <span className="shrink-0 font-mono text-[11px] font-bold text-[#CBD5E1] tabular-nums whitespace-nowrap">
                  {subCat.exerciseIds.length} {pack.ui.womensExercisesCountSuffix}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
