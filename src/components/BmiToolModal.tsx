import { FormEvent, useEffect, useState } from 'react';
import { Check, Scale, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { BmiProfile, LanguageCode } from '../types/workout';

interface BmiToolModalProps {
  isOpen: boolean;
  language: LanguageCode;
  savedProfile: BmiProfile | null;
  fallbackWeightKg?: number;
  onSaveProfile: (profile: BmiProfile) => void;
  onClose: () => void;
}

type BmiStatus = 'underweight' | 'normal' | 'overweight';

function computeBmi(heightCm: number, weightKg: number): { score: number; status: BmiStatus } | null {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm < 80 || weightKg < 20) {
    return null;
  }
  const heightM = heightCm / 100;
  const raw = weightKg / (heightM * heightM);
  const score = Number(raw.toFixed(1));
  const status: BmiStatus = score < 18.5 ? 'underweight' : score < 25 ? 'normal' : 'overweight';
  return { score, status };
}

export function BmiToolModal({
  isOpen,
  language,
  savedProfile,
  fallbackWeightKg,
  onSaveProfile,
  onClose,
}: BmiToolModalProps) {
  const defaultHeight = savedProfile?.heightCm ?? 170;
  const defaultWeight = savedProfile?.weightKg ?? fallbackWeightKg ?? 70;

  const [heightInput, setHeightInput] = useState(() => String(defaultHeight));
  const [weightInput, setWeightInput] = useState(() => String(defaultWeight));
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setHeightInput(String(savedProfile?.heightCm ?? 170));
      setWeightInput(String(savedProfile?.weightKg ?? fallbackWeightKg ?? 70));
      setJustSaved(false);
    }
  }, [isOpen, savedProfile, fallbackWeightKg]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const parsedHeight = parseFloat(heightInput);
  const parsedWeight = parseFloat(weightInput);
  const result = computeBmi(parsedHeight, parsedWeight);

  const statusMeta = result
    ? result.status === 'underweight'
      ? {
          label: pack.ui.bmiCategoryUnderweight,
          badgeClass: 'border-cyan-400/45 bg-cyan-400/15 text-cyan-200',
          scoreClass: 'text-cyan-300',
        }
      : result.status === 'normal'
        ? {
            label: pack.ui.bmiCategoryNormal,
            badgeClass: 'border-[#C6FF00]/45 bg-[#C6FF00]/15 text-[#C6FF00]',
            scoreClass: 'text-[#C6FF00]',
          }
        : {
            label: pack.ui.bmiCategoryOverweight,
            badgeClass: 'border-amber-400/45 bg-amber-400/15 text-amber-300',
            scoreClass: 'text-amber-300',
          }
    : null;

  // Position indicator percentage across [14 .. 34] BMI range
  const markerPct = result
    ? Math.max(4, Math.min(96, ((result.score - 14) / (34 - 14)) * 100))
    : 50;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedHeight) || parsedHeight < 80 || parsedHeight > 260) return;
    if (!Number.isFinite(parsedWeight) || parsedWeight < 20 || parsedWeight > 350) return;

    onSaveProfile({
      heightCm: Number(parsedHeight.toFixed(1)),
      weightKg: Number(parsedWeight.toFixed(1)),
      updatedAt: new Date().toISOString(),
    });
    setJustSaved(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bmi-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2 id="bmi-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.bmiModalTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.bmiModalSubtitle}</p>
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

        {/* Height & Weight Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="bmi-height-input" className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]">
                {pack.ui.bmiHeightLabel}
              </label>
              <input
                id="bmi-height-input"
                type="number"
                step="0.5"
                min="80"
                max="260"
                required
                value={heightInput}
                onChange={(e) => {
                  setHeightInput(e.target.value);
                  setJustSaved(false);
                }}
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#090B0F] px-3.5 font-mono text-base font-bold tabular-nums text-[#F2F5F8] focus:border-[#22D3EE] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="bmi-weight-input" className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]">
                {pack.ui.bmiWeightLabel}
              </label>
              <input
                id="bmi-weight-input"
                type="number"
                step="0.1"
                min="20"
                max="350"
                required
                value={weightInput}
                onChange={(e) => {
                  setWeightInput(e.target.value);
                  setJustSaved(false);
                }}
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#090B0F] px-3.5 font-mono text-base font-bold tabular-nums text-[#F2F5F8] focus:border-[#22D3EE] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-colors hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <span>{pack.ui.bmiCalculateAction}</span>
          </button>
        </form>

        {/* Calculated BMI Score + Color-Coded Status */}
        {result && statusMeta && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-[#090B0F] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#9CA3AF]">{pack.ui.bmiScoreLabel}</p>
                <p className={`mt-0.5 font-mono text-3xl font-extrabold tabular-nums ${statusMeta.scoreClass}`}>
                  {result.score.toFixed(1)}
                </p>
              </div>

              <span
                className={`inline-flex min-h-[36px] max-w-full items-center rounded-xl border px-3.5 py-1.5 text-center text-xs font-bold leading-snug ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>

            {/* 3-Band Segmented BMI Range Bar */}
            <div className="mt-4">
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#181E2B]">
                <div className="grid h-full w-full grid-cols-12">
                  <div className="col-span-3 bg-cyan-400/75" />
                  <div className="col-span-4 bg-[#C6FF00]/80" />
                  <div className="col-span-5 bg-amber-400/80" />
                </div>
                <span
                  className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow"
                  style={{ left: `${markerPct}%` }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[10px] tabular-nums text-[#94A3B8]">
                <span>&lt; 18.5</span>
                <span>18.5 – 24.9</span>
                <span>25.0+</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
              <span className="text-[#9CA3AF]">{pack.ui.bmiHealthyRangeNote}</span>
              {(justSaved || savedProfile) && (
                <span className="inline-flex items-center gap-1 font-medium text-[#C6FF00]">
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>{pack.ui.bmiSavedNote}</span>
                </span>
              )}
            </div>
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
