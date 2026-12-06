import { useEffect, useRef } from 'react';
import { HeartPulse, Lock, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

export type PrivacyModalSection = 'privacy' | 'disclaimer';

interface PrivacyDisclaimerModalProps {
  isOpen: boolean;
  language: LanguageCode;
  activeSection?: PrivacyModalSection | null;
  onClose: () => void;
}

export function PrivacyDisclaimerModal({
  isOpen,
  language,
  activeSection = null,
  onClose,
}: PrivacyDisclaimerModalProps) {
  const privacyRef = useRef<HTMLDivElement | null>(null);
  const disclaimerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !activeSection) return;
    const target = activeSection === 'privacy' ? privacyRef.current : disclaimerRef.current;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isOpen, activeSection]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];

  const items: Array<{
    key: 'privacy' | 'disclaimer' | 'subscription';
    icon: typeof Lock;
    colorClass: string;
    highlightBorder: string;
    title: string;
    body: string;
  }> = [
    {
      key: 'privacy',
      icon: Lock,
      colorClass: 'text-[#C6FF00] bg-[#C6FF00]/15 border-[#C6FF00]/35',
      highlightBorder: 'border-[#C6FF00]/55 bg-[#C6FF00]/[0.05]',
      title: pack.ui.privacyPoint1Title,
      body: pack.ui.privacyPoint1Body,
    },
    {
      key: 'disclaimer',
      icon: HeartPulse,
      colorClass: 'text-orange-300 bg-orange-500/15 border-orange-400/35',
      highlightBorder: 'border-orange-400/55 bg-orange-500/[0.05]',
      title: pack.ui.privacyPoint2Title,
      body: pack.ui.privacyPoint2Body,
    },
    {
      key: 'subscription',
      icon: RefreshCw,
      colorClass: 'text-[#22D3EE] bg-[#22D3EE]/15 border-[#22D3EE]/35',
      highlightBorder: 'border-[#22D3EE]/55 bg-[#22D3EE]/[0.05]',
      title: pack.ui.privacyPoint3Title,
      body: pack.ui.privacyPoint3Body,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6FF00]/35 bg-[#C6FF00]/15 text-[#C6FF00]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="privacy-modal-title"
                className="font-display text-xl font-bold text-[#F2F5F8]"
              >
                {pack.ui.privacyModalTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.privacyModalSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#CBD5E1] hover:text-[#F2F5F8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {items.map((item) => {
            const Icon = item.icon;
            const isHighlighted = activeSection === item.key;
            return (
              <div
                key={item.key}
                ref={
                  item.key === 'privacy'
                    ? privacyRef
                    : item.key === 'disclaimer'
                      ? disclaimerRef
                      : undefined
                }
                className={`flex items-start gap-3 rounded-2xl border p-4 transition-colors ${
                  isHighlighted ? item.highlightBorder : 'border-white/10 bg-[#090B0F]'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${item.colorClass}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#F2F5F8]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#C6FF00] px-5 text-sm font-bold text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
        >
          {pack.ui.privacyAgreeAction}
        </button>
      </div>
    </div>
  );
}
