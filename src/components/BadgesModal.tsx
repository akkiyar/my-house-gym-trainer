import { Award, CheckCircle2, Flame, Lock, Shield, ShieldCheck, Trophy, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode, StreakData } from '../types/workout';

interface BadgesModalProps {
  isOpen: boolean;
  language: LanguageCode;
  streakData: StreakData;
  isPro: boolean;
  onClose: () => void;
}

export function BadgesModal({
  isOpen,
  language,
  streakData,
  isPro,
  onClose,
}: BadgesModalProps) {
  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const unlockedSet = new Set(streakData.unlockedBadges);

  const badges = [
    {
      id: 'first_workout',
      title: pack.ui.badgeFirstTitle,
      desc: pack.ui.badgeFirstDesc,
      icon: CheckCircle2,
      unlocked: unlockedSet.has('first_workout') || streakData.totalWorkouts >= 1,
    },
    {
      id: 'warrior_7',
      title: pack.ui.badgeWarriorTitle,
      desc: pack.ui.badgeWarriorDesc,
      icon: Flame,
      unlocked: unlockedSet.has('warrior_7') || streakData.streak >= 7,
    },
    {
      id: 'pro_30',
      title: pack.ui.badgeProTitle,
      desc: pack.ui.badgeProDesc,
      icon: Trophy,
      unlocked: unlockedSet.has('pro_30') || streakData.streak >= 30,
    },
    {
      id: 'smart_recovery',
      title: pack.ui.badgeSafeTitle,
      desc: pack.ui.badgeSafeDesc,
      icon: ShieldCheck,
      unlocked: unlockedSet.has('smart_recovery'),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="badges-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 id="badges-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.badgesTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.badgesSubtitle}</p>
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

        {/* Summary Numbers */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#090B0F] p-4">
          <div>
            <p className="text-xs text-[#9CA3AF]">{pack.ui.currentStreakLabel}</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-2xl font-bold tabular-nums text-orange-400">
              <Flame className="h-5 w-5 fill-orange-400" />
              <span>{streakData.streak}</span>
              <span className="text-sm font-sans font-medium text-[#CBD5E1]">{pack.ui.daysUnit}</span>
            </p>
          </div>
          <div className="border-l border-white/10 pl-4">
            <p className="text-xs text-[#9CA3AF]">{pack.ui.totalWorkoutsLabel}</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#C6FF00]">
              {streakData.totalWorkouts}
            </p>
          </div>
        </div>

        {/* Streak Freeze Shields Card */}
        <div className="mt-3 rounded-2xl border border-cyan-400/25 bg-cyan-400/5 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-cyan-300 shrink-0" />
              <p className="text-xs font-bold text-[#F2F5F8]">{pack.ui.shieldsTitle}</p>
            </div>
            {isPro ? (
              <span className="font-mono text-xs font-bold tabular-nums text-cyan-300">
                {streakData.shieldsRemaining}/2 {pack.ui.shieldsRemainingText}
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-[#9CA3AF]">
                <Lock className="h-3 w-3 text-[#C6FF00]" />
                <span>Pro</span>
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#CBD5E1]">
            {isPro ? pack.ui.shieldsDesc : pack.ui.shieldsProOnlyText}
          </p>
          {streakData.shieldProtectedYesterday && (
            <p className="mt-2 rounded-lg bg-cyan-400/15 px-2.5 py-1.5 text-xs font-semibold text-cyan-200">
              {pack.ui.shieldUsedNotice}
            </p>
          )}
        </div>

        {/* Achievements List */}
        <ul className="mt-4 space-y-2.5">
          {badges.map((badge) => {
            const Icon = badge.icon;
            return (
              <li
                key={badge.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                  badge.unlocked
                    ? 'border-[#C6FF00]/30 bg-[#C6FF00]/5'
                    : 'border-white/10 bg-[#131720] opacity-75'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      badge.unlocked
                        ? 'bg-[#C6FF00] text-[#090B0F]'
                        : 'bg-[#1D2432] text-[#64748B]'
                    }`}
                  >
                    {badge.unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F2F5F8]">{badge.title}</p>
                    <p className="text-xs text-[#9CA3AF]">{badge.desc}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold ${
                    badge.unlocked ? 'text-[#C6FF00]' : 'text-[#64748B]'
                  }`}
                >
                  {badge.unlocked ? pack.ui.unlockedLabel : pack.ui.lockedLabel}
                </span>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B212E] text-sm font-semibold text-[#F2F5F8] hover:bg-[#242C3D] cursor-pointer"
        >
          {pack.ui.closeLabel}
        </button>
      </div>
    </div>
  );
}
