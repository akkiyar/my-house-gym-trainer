import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ChevronRight, Clock, X } from 'lucide-react';
import { FITNESS_GUIDES, FitnessGuideArticle } from '../data/fitnessGuides';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

interface FitnessGuidesModalProps {
  isOpen: boolean;
  language: LanguageCode;
  initialGuideId?: string | null;
  onClose: () => void;
}

export function FitnessGuidesModal({
  isOpen,
  language,
  initialGuideId = null,
  onClose,
}: FitnessGuidesModalProps) {
  const [guideLang, setGuideLang] = useState<'en' | 'hi'>(() =>
    language === 'hi' ? 'hi' : 'en',
  );
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(initialGuideId);

  useEffect(() => {
    if (isOpen) {
      setGuideLang(language === 'hi' ? 'hi' : 'en');
      setSelectedGuideId(initialGuideId ?? null);
    }
  }, [isOpen, initialGuideId, language]);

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
  const activeArticle: FitnessGuideArticle | undefined = selectedGuideId
    ? FITNESS_GUIDES.find((g) => g.id === selectedGuideId)
    : undefined;
  const activeContent = activeArticle ? activeArticle[guideLang] : null;
  const activeIdx = activeArticle
    ? FITNESS_GUIDES.findIndex((g) => g.id === activeArticle.id)
    : -1;
  const prevArticle = activeIdx > 0 ? FITNESS_GUIDES[activeIdx - 1] : null;
  const nextArticle =
    activeIdx !== -1 && activeIdx + 1 < FITNESS_GUIDES.length
      ? FITNESS_GUIDES[activeIdx + 1]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fitness-guides-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-3xl rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6FF00]/35 bg-[#C6FF00]/15 text-[#C6FF00]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="fitness-guides-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-[#F2F5F8] break-words"
              >
                {activeContent ? activeContent.title : pack.ui.guidesSectionTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">
                {activeArticle
                  ? `${activeArticle.category} · ${activeArticle.readMinutes} min read`
                  : pack.ui.guidesSectionSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Inline EN / HI language switcher */}
            <div
              role="group"
              aria-label="Guide language"
              className="inline-flex items-center rounded-xl border border-white/10 bg-[#090B0F] p-1"
            >
              <button
                type="button"
                onClick={() => setGuideLang('en')}
                aria-pressed={guideLang === 'en'}
                className={`min-h-[32px] rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                  guideLang === 'en'
                    ? 'bg-[#C6FF00] text-[#090B0F]'
                    : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setGuideLang('hi')}
                aria-pressed={guideLang === 'hi'}
                className={`min-h-[32px] rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                  guideLang === 'hi'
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

        {/* Directory View vs Article Reader View */}
        {activeArticle && activeContent ? (
          <article className="mt-4 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedGuideId(null)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#090B0F] px-3 text-xs font-bold text-[#22D3EE] hover:border-[#22D3EE]/50 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{guideLang === 'hi' ? 'सभी 12 गाइड देखें' : 'All 12 Guides'}</span>
              </button>

              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8]">
                <Clock className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
                <span>
                  #{activeArticle.number} · {activeArticle.category}
                </span>
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-4 sm:p-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#C6FF00]">
                {activeContent.summary}
              </p>
              <p className="text-sm leading-relaxed text-[#E2E8F0]">{activeContent.intro}</p>

              {activeContent.sections.map((section, sIdx) => (
                <section key={sIdx} className="border-t border-white/10 pt-4 space-y-2.5">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#F2F5F8]">
                    {section.heading}
                  </h3>
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="text-sm leading-relaxed text-[#CBD5E1]">
                      {p}
                    </p>
                  ))}
                  {section.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {section.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[#E2E8F0]"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6FF00]"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              <div className="rounded-xl border border-[#C6FF00]/35 bg-[#C6FF00]/10 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6FF00]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{guideLang === 'hi' ? 'मुख्य सार (Key Takeaway)' : 'Key Takeaway'}</span>
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#F2F5F8]">
                  {activeContent.keyTakeaway}
                </p>
              </div>
            </div>

            {/* Prev / Next navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {prevArticle ? (
                <button
                  type="button"
                  onClick={() => setSelectedGuideId(prevArticle.id)}
                  className="flex min-h-[48px] flex-col items-start justify-center rounded-xl border border-white/10 bg-[#090B0F] px-3.5 py-2 text-left hover:border-[#22D3EE]/40 cursor-pointer"
                >
                  <span className="text-[10px] font-bold uppercase text-[#94A3B8]">
                    ← {guideLang === 'hi' ? 'पिछला लेख' : 'Previous Guide'}
                  </span>
                  <span className="mt-0.5 text-xs font-bold text-[#F2F5F8] line-clamp-1">
                    #{prevArticle.number} {prevArticle[guideLang].title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextArticle && (
                <button
                  type="button"
                  onClick={() => setSelectedGuideId(nextArticle.id)}
                  className="flex min-h-[48px] flex-col items-end justify-center rounded-xl border border-white/10 bg-[#090B0F] px-3.5 py-2 text-right hover:border-[#C6FF00]/40 cursor-pointer"
                >
                  <span className="text-[10px] font-bold uppercase text-[#C6FF00]">
                    {guideLang === 'hi' ? 'अगला लेख' : 'Next Guide'} →
                  </span>
                  <span className="mt-0.5 text-xs font-bold text-[#F2F5F8] line-clamp-1">
                    #{nextArticle.number} {nextArticle[guideLang].title}
                  </span>
                </button>
              )}
            </div>
          </article>
        ) : (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FITNESS_GUIDES.map((guide) => {
              const content = guide[guideLang];
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedGuideId(guide.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#090B0F] p-4 text-left transition-colors hover:border-[#C6FF00]/50 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-md border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-2 py-0.5 font-bold text-[#C6FF00]">
                        #{guide.number} · {guide.category}
                      </span>
                      <span className="text-[#94A3B8]">{guide.readMinutes} min</span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-bold leading-snug text-[#F2F5F8] group-hover:text-[#C6FF00]">
                      {content.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF] line-clamp-2">
                      {content.summary}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#22D3EE]">
                    <span>{pack.ui.guidesReadArticleAction}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
