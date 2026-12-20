import { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Mail, ShieldCheck, X } from 'lucide-react';
import {
  COMPLIANCE_PAGES,
  CompliancePageId,
  SUPPORT_CONTACT_EMAIL,
} from '../data/compliancePages';
import { LANGUAGE_PACKS } from '../data/translations';
import { CloudProPassRecord, LanguageCode } from '../types/workout';
import { InstantHelpDesk } from './InstantHelpDesk';

interface ComplianceHubModalProps {
  isOpen: boolean;
  language: LanguageCode;
  initialPage: CompliancePageId;
  registeredContact?: string | null;
  onProRestored?: (pass: CloudProPassRecord) => void;
  onOpenGuides?: () => void;
  onClose: () => void;
}

export function ComplianceHubModal({
  isOpen,
  language,
  initialPage,
  registeredContact = null,
  onProRestored,
  onOpenGuides,
  onClose,
}: ComplianceHubModalProps) {
  const [activePage, setActivePage] = useState<CompliancePageId>(initialPage);
  const [docLang, setDocLang] = useState<'en' | 'hi'>(() =>
    language === 'hi' ? 'hi' : 'en',
  );

  useEffect(() => {
    if (isOpen) {
      setActivePage(initialPage);
      setDocLang(language === 'hi' ? 'hi' : 'en');
    }
  }, [isOpen, initialPage, language]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const currentEntry =
    COMPLIANCE_PAGES.find((page) => page.id === activePage) ?? COMPLIANCE_PAGES[0];
  const content = currentEntry[docLang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compliance-hub-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6FF00]/35 bg-[#C6FF00]/15 text-[#C6FF00]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="compliance-hub-title"
                className="font-display text-lg sm:text-xl font-bold text-[#F2F5F8] break-words"
              >
                {content.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">{content.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Policy language"
              className="inline-flex items-center rounded-xl border border-white/10 bg-[#090B0F] p-1"
            >
              <button
                type="button"
                onClick={() => setDocLang('en')}
                aria-pressed={docLang === 'en'}
                className={`min-h-[30px] rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                  docLang === 'en'
                    ? 'bg-[#C6FF00] text-[#090B0F]'
                    : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setDocLang('hi')}
                aria-pressed={docLang === 'hi'}
                className={`min-h-[30px] rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                  docLang === 'hi'
                    ? 'bg-[#C6FF00] text-[#090B0F]'
                    : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={pack.ui.closeLabel}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#CBD5E1] hover:text-[#F2F5F8] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compliance Tab Bar */}
        <div
          role="tablist"
          aria-label="Information pages"
          className="mt-4 flex flex-wrap gap-1.5 border-b border-white/10 pb-3"
        >
          {COMPLIANCE_PAGES.map((page) => {
            const selected = page.id === activePage;
            return (
              <button
                key={page.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActivePage(page.id)}
                className={`min-h-[34px] rounded-xl px-3 text-xs font-bold transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#C6FF00] text-[#090B0F]'
                    : 'border border-white/10 bg-[#090B0F] text-[#CBD5E1] hover:text-[#F2F5F8]'
                }`}
              >
                {page[docLang].tabLabel}
              </button>
            );
          })}
        </div>

        {/* Page Body */}
        <div className="mt-4 space-y-3">
          {(activePage === 'about' || activePage === 'terms') && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-3.5">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-200">
                  {pack.ui.policyMedicalBannerTitle}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#E2E8F0]">
                  {pack.ui.policyMedicalBannerBody}
                </p>
              </div>
            </div>
          )}

          {content.sections.map((section, idx) => (
            <section
              key={idx}
              className="rounded-2xl border border-white/10 bg-[#090B0F] p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-[#F2F5F8]">{section.heading}</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[#CBD5E1]">
                {section.body}
              </p>
            </section>
          ))}

          {activePage === 'contact' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#090B0F] px-4 py-3 text-xs">
                <span className="font-semibold text-[#94A3B8]">Support Email:</span>
                <a
                  href={`mailto:${SUPPORT_CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-1.5 font-bold text-[#22D3EE] underline-offset-4 hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{SUPPORT_CONTACT_EMAIL}</span>
                </a>
              </div>

              <InstantHelpDesk
                language={language}
                registeredContact={registeredContact}
                onProRestored={onProRestored}
              />
            </>
          )}

          {activePage === 'about' && onOpenGuides && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGuides();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-4 text-xs font-bold text-[#C6FF00] hover:bg-[#C6FF00]/25 cursor-pointer"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>{pack.ui.guidesSectionTitle}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
