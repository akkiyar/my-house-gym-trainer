import { useState } from 'react';
import { AlertTriangle, Check, HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

interface SafetyDisclaimerModalProps {
  isOpen: boolean;
  language: LanguageCode;
  onAccept: () => void;
}

export function SafetyDisclaimerModal({
  isOpen,
  language,
  onAccept,
}: SafetyDisclaimerModalProps) {
  const [isChecked, setIsChecked] = useState(false);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];

  const safetyPoints = [
    {
      id: 'fitness-only',
      icon: HeartPulse,
      iconStyle: 'border-[#22D3EE]/35 bg-[#22D3EE]/15 text-[#22D3EE]',
      title: pack.ui.safetyPoint1Title,
      body: pack.ui.safetyPoint1Body,
    },
    {
      id: 'consult-doctor',
      icon: Stethoscope,
      iconStyle: 'border-amber-400/40 bg-amber-400/15 text-amber-300',
      title: pack.ui.safetyPoint2Title,
      body: pack.ui.safetyPoint2Body,
    },
    {
      id: 'assumption-of-risk',
      icon: AlertTriangle,
      iconStyle: 'border-orange-400/40 bg-orange-500/15 text-orange-300',
      title: pack.ui.safetyPoint3Title,
      body: pack.ui.safetyPoint3Body,
    },
  ];

  const handleConfirm = () => {
    if (!isChecked) return;
    onAccept();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-consent-title"
      aria-describedby="safety-consent-subtitle"
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-amber-400/30 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C6FF00]/40 bg-[#C6FF00]/15 text-[#C6FF00]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {pack.ui.safetyModalBadge}
            </p>
            <h2
              id="safety-consent-title"
              className="mt-0.5 font-display text-xl sm:text-2xl font-bold leading-tight text-[#F2F5F8]"
            >
              {pack.ui.safetyModalTitle}
            </h2>
            <p
              id="safety-consent-subtitle"
              className="mt-1 text-xs leading-relaxed text-[#9CA3AF]"
            >
              {pack.ui.safetyModalSubtitle}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {safetyPoints.map((point) => {
            const Icon = point.icon;
            return (
              <div
                key={point.id}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#090B0F] p-3.5"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${point.iconStyle}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#F2F5F8]">{point.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">{point.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        <label
          htmlFor="safety-consent-checkbox"
          className={`mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
            isChecked
              ? 'border-[#C6FF00]/55 bg-[#C6FF00]/10'
              : 'border-white/15 bg-[#090B0F] hover:border-white/25'
          }`}
        >
          <input
            id="safety-consent-checkbox"
            type="checkbox"
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
              isChecked
                ? 'border-[#C6FF00] bg-[#C6FF00] text-[#090B0F]'
                : 'border-white/30 bg-[#171C26]'
            }`}
          >
            {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </span>
          <span className="text-xs font-semibold leading-relaxed text-[#F2F5F8]">
            {pack.ui.safetyCheckboxLabel}
          </span>
        </label>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!isChecked}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-5 text-sm font-extrabold text-[#090B0F] transition-colors hover:bg-[#D5FF3D] disabled:cursor-not-allowed disabled:bg-[#232A38] disabled:text-[#64748B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
        >
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{pack.ui.safetyAgreeButton}</span>
        </button>
      </div>
    </div>
  );
}
