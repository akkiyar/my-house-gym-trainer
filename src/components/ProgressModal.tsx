import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Scale, Trash2, TrendingUp, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode, WeightEntry } from '../types/workout';

interface ProgressModalProps {
  isOpen: boolean;
  language: LanguageCode;
  entries: WeightEntry[];
  onAddEntry: (weight: number, date: string) => void;
  onDeleteEntry: (id: string) => void;
  onOpenBmi: () => void;
  onClose: () => void;
}

function getTodayYmd(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ProgressModal({
  isOpen,
  language,
  entries,
  onAddEntry,
  onDeleteEntry,
  onOpenBmi,
  onClose,
}: ProgressModalProps) {
  const latestWeight = entries.length > 0 ? entries[entries.length - 1].weight : 70;
  const [weightInput, setWeightInput] = useState(() => String(latestWeight));
  const [dateInput, setDateInput] = useState(getTodayYmd);

  useEffect(() => {
    if (isOpen) {
      setWeightInput(String(entries.length > 0 ? entries[entries.length - 1].weight : 70));
      setDateInput(getTodayYmd());
    }
  }, [isOpen, entries]);

  const pack = LANGUAGE_PACKS[language];

  const chartModel = useMemo(() => {
    if (entries.length === 0) return null;
    const width = 360;
    const height = 148;
    const padX = 24;
    const padY = 20;

    const weights = entries.map((e) => e.weight);
    const minW = Math.min(...weights);
    const maxW = Math.max(...weights);
    const span = Math.max(2, maxW - minW);
    const domainMin = minW - span * 0.2;
    const domainMax = maxW + span * 0.2;

    const pts = entries.map((entry, idx) => {
      const x =
        entries.length === 1
          ? width / 2
          : padX + (idx / (entries.length - 1)) * (width - padX * 2);
      const ratio = (entry.weight - domainMin) / (domainMax - domainMin);
      const y = height - padY - ratio * (height - padY * 2);
      return { ...entry, x, y };
    });

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaPath =
      pts.length > 1
        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
        : '';

    return { width, height, padY, pts, linePath, areaPath, minW, maxW };
  }, [entries]);

  if (!isOpen) return null;

  const firstWeight = entries[0]?.weight;
  const currentWeight = entries[entries.length - 1]?.weight;
  const delta =
    firstWeight !== undefined && currentWeight !== undefined
      ? Number((currentWeight - firstWeight).toFixed(1))
      : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(weightInput);
    if (!Number.isFinite(parsed) || parsed < 20 || parsed > 300) return;
    onAddEntry(Number(parsed.toFixed(1)), dateInput || getTodayYmd());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6FF00]/15 text-[#C6FF00]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 id="progress-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.progressTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.progressSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#9CA3AF] hover:text-[#F2F5F8] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Log Weight Form */}
        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-semibold text-[#9CA3AF] mb-1">
              {pack.ui.weightInputLabel} ({pack.ui.weightUnit})
            </label>
            <input
              type="number"
              step="0.1"
              min="20"
              max="300"
              required
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#090B0F] px-3 font-mono text-sm font-semibold tabular-nums text-[#F2F5F8] focus:border-[#C6FF00] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-semibold text-[#9CA3AF] mb-1">
              YYYY-MM-DD
            </label>
            <input
              type="date"
              required
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#090B0F] px-3 font-mono text-xs text-[#F2F5F8] focus:border-[#C6FF00] focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-4">
            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
            >
              {pack.ui.logWeightAction}
            </button>
          </div>
        </form>

        {/* Summary Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3 rounded-2xl border border-white/10 bg-[#090B0F] p-3 sm:p-3.5 text-center">
          <div className="min-w-0">
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#F2F5F8] break-words">
              {currentWeight !== undefined ? `${currentWeight} ${pack.ui.weightUnit}` : '—'}
            </p>
            <p className="text-[11px] text-[#9CA3AF] break-words">{pack.ui.latestWeightLabel}</p>
          </div>
          <div className="min-w-0 border-x border-white/10 px-1">
            <p
              className={`font-mono text-base sm:text-lg font-bold tabular-nums break-words ${
                delta === null
                  ? 'text-[#9CA3AF]'
                  : delta <= 0
                    ? 'text-[#C6FF00]'
                    : 'text-[#22D3EE]'
              }`}
            >
              {delta !== null ? `${delta > 0 ? '+' : ''}${delta} ${pack.ui.weightUnit}` : '—'}
            </p>
            <p className="text-[11px] text-[#9CA3AF] break-words">{pack.ui.weightChangeLabel}</p>
          </div>
          <div className="min-w-0">
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#F2F5F8]">
              {entries.length}
            </p>
            <p className="text-[11px] text-[#9CA3AF] break-words">{pack.ui.entriesCountLabel}</p>
          </div>
        </div>

        {/* Visual Progress Chart */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-4">
          {chartModel ? (
            <div>
              <div className="mb-1 flex justify-between font-mono text-[11px] tabular-nums text-[#94A3B8]">
                <span>{chartModel.maxW} {pack.ui.weightUnit}</span>
                <span>{chartModel.minW} {pack.ui.weightUnit}</span>
              </div>
              <svg
                viewBox={`0 0 ${chartModel.width} ${chartModel.height}`}
                className="h-36 w-full overflow-hidden"
                role="img"
                aria-label={pack.ui.progressTitle}
              >
                <defs>
                  <linearGradient id="weight-chart-fill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#C6FF00" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#C6FF00" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Reference grid lines */}
                <line
                  x1="12"
                  y1={chartModel.padY}
                  x2={chartModel.width - 12}
                  y2={chartModel.padY}
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="12"
                  y1={chartModel.height - chartModel.padY}
                  x2={chartModel.width - 12}
                  y2={chartModel.height - chartModel.padY}
                  stroke="rgba(255,255,255,0.08)"
                />
                {chartModel.areaPath && (
                  <path d={chartModel.areaPath} fill="url(#weight-chart-fill)" />
                )}
                {chartModel.pts.length > 1 && (
                  <path
                    d={chartModel.linePath}
                    fill="none"
                    stroke="#C6FF00"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {chartModel.pts.map((pt) => (
                  <g key={pt.id}>
                    <circle cx={pt.x} cy={pt.y} r="4.5" fill="#090B0F" stroke="#C6FF00" strokeWidth="2.4" />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      fill="#E2E8F0"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pt.weight}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-[#9CA3AF]">{pack.ui.noWeightEntries}</p>
          )}
        </div>

        {/* Recent Entries List */}
        {entries.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-[#9CA3AF]">{pack.ui.recentLogsHeading}</p>
            <ul className="mt-2 max-h-40 divide-y divide-white/5 overflow-y-auto rounded-2xl border border-white/10 bg-[#131720]">
              {[...entries].reverse().map((entry) => (
                <li key={entry.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="font-mono text-xs tabular-nums text-[#94A3B8]">{entry.date}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold tabular-nums text-[#F2F5F8]">
                      {entry.weight} {pack.ui.weightUnit}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={pack.ui.deleteEntryLabel}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-white/5 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBmi();
            }}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-4 py-2 text-center text-sm font-semibold leading-snug text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Scale className="h-4 w-4 shrink-0" />
            <span>{pack.ui.bmiOpenFromProgress}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#1B212E] px-4 py-2 text-center text-sm font-semibold leading-snug text-[#F2F5F8] hover:bg-[#242C3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            {pack.ui.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
