import { Check, CheckCircle2, Crown, Lock, Moon, Music, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { BeatTrackId, LanguageCode, ProgressiveOverloadLevel, WorkoutPhase } from '../types/workout';
import { formatSetsRepsLabel } from '../utils/dumbbellWeights';

interface WorkoutControlsProps {
  language: LanguageCode;
  phase: WorkoutPhase;
  isStageLocked?: boolean;
  lockedTitleOverride?: string;
  isRestDay?: boolean;
  isRestDayDone?: boolean;
  restTitleOverride?: string;
  completedActionLabel?: string;
  isPaused: boolean;
  isMuted: boolean;
  isBeatsOn: boolean;
  beatTrack: BeatTrackId;
  isRepBased: boolean;
  overloadLevel?: ProgressiveOverloadLevel;
  customSetsReps?: { sets: number; reps: number } | null;
  currentSet: number;
  totalSets: number;
  repsCount: number;
  secondsLeft: number;
  totalSeconds: number;
  exerciseTitle: string;
  exerciseTarget: string;
  suggestedWeightBadge?: string | null;
  subtitleText: string;
  postureTips: [string, string];
  nextExerciseName?: string;
  onTogglePlayPause: () => void;
  onCompleteSet: () => void;
  onSkip: () => void;
  onToggleMute: () => void;
  onToggleBeats: () => void;
  onSelectBeatTrack: (track: BeatTrackId) => void;
  onRestart: () => void;
  onOpenProModal: () => void;
}

function formatTimer(sec: number): string {
  const clamped = Math.max(0, Math.ceil(sec));
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function WorkoutControls({
  language,
  phase,
  isStageLocked = false,
  lockedTitleOverride,
  isRestDay = false,
  isRestDayDone = false,
  restTitleOverride,
  completedActionLabel,
  isPaused,
  isMuted,
  isBeatsOn,
  beatTrack,
  isRepBased,
  overloadLevel = 'week1_2',
  customSetsReps = null,
  currentSet,
  totalSets,
  repsCount,
  secondsLeft,
  totalSeconds,
  exerciseTitle,
  exerciseTarget,
  suggestedWeightBadge = null,
  subtitleText,
  postureTips,
  nextExerciseName,
  onTogglePlayPause,
  onCompleteSet,
  onSkip,
  onToggleMute,
  onToggleBeats,
  onSelectBeatTrack,
  onRestart,
  onOpenProModal,
}: WorkoutControlsProps) {
  const pack = LANGUAGE_PACKS[language];
  const dynamicSetsRepsLabel = formatSetsRepsLabel(pack.ui, overloadLevel);
  const activeSetsRepsLabel = customSetsReps
    ? pack.ui.setsRepsTemplate
        .replace('{sets}', String(customSetsReps.sets))
        .replace('{reps}', String(customSetsReps.reps))
    : dynamicSetsRepsLabel;
  const repsUnitLabel =
    activeSetsRepsLabel.split('×')[1]?.replace(/^\s*\d+\s*/, '').trim() || 'Reps';
  const trackOptions: { id: BeatTrackId; label: string; bpm: number; calm?: boolean }[] = [
    { id: 'underground_hiphop', label: pack.ui.trackUndergroundHiphop, bpm: 92 },
    { id: 'classic_hiphop', label: pack.ui.trackClassicHiphop, bpm: 96 },
    { id: 'street_gym_hiphop', label: pack.ui.trackStreetGymHiphop, bpm: 95 },
    { id: 'boombap_cardio_beat', label: pack.ui.trackBoomBapCardioBeat, bpm: 102 },
    { id: 'power_bass', label: pack.ui.trackPowerBass, bpm: 100 },
    { id: 'morning_wakeup', label: pack.ui.trackMorningWakeup, bpm: 90, calm: true },
    { id: 'zen_flow', label: pack.ui.trackZenFlow, bpm: 75, calm: true },
  ];
  const isRecovery = phase === 'rest' || phase === 'cooldown';
  const showRepsInsteadOfTimer =
    isRepBased && (phase === 'ready' || phase === 'explaining' || phase === 'workout');
  const isActiveTimer =
    phase === 'warmup' || phase === 'workout' || phase === 'rest' || phase === 'cooldown';

  const progress = showRepsInsteadOfTimer
    ? phase === 'workout' && totalSets > 0
      ? Math.max(0.08, Math.min(1, currentSet / totalSets))
      : 1
    : totalSeconds > 0
      ? Math.max(0, Math.min(1, secondsLeft / totalSeconds))
      : 1;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const ringColor = isRecovery ? '#22D3EE' : '#C6FF00';

  const isRestStage = !isStageLocked && isRestDay;

  const phaseHeadline = isStageLocked
    ? (lockedTitleOverride ?? pack.ui.proStageLockedTitle)
    : isRestStage
      ? (restTitleOverride ?? pack.ui.planRestDayTitle)
      : phase === 'completed'
        ? pack.ui.completedTitle
        : phase === 'ready'
          ? pack.ui.readyTitle
          : exerciseTitle;

  const phaseMeta = isStageLocked
    ? pack.ui.proLockedHint
    : isRestStage
      ? exerciseTarget
      : phase === 'completed'
        ? pack.ui.completedSubtitle
        : phase === 'rest' && nextExerciseName
          ? `${pack.ui.nextUp}: ${nextExerciseName}`
          : showRepsInsteadOfTimer
            ? `${exerciseTarget} · ${activeSetsRepsLabel}`
            : exerciseTarget;

  return (
    <div className="space-y-4">
      {/* Large Readable Subtitles Card directly below Animated Trainer */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-white/10 bg-[#131720] px-5 py-4 sm:px-6 sm:py-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className={`text-xs font-medium truncate ${isStageLocked ? 'text-amber-300' : 'text-[#9CA3AF]'}`}>
              {phaseMeta}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F2F5F8] sm:text-3xl">
              {phaseHeadline}
            </h2>
            {!isStageLocked &&
              !isRestStage &&
              (phase === 'explaining' || phase === 'workout') &&
              suggestedWeightBadge && (
                <p
                  title={pack.ui.suggestedWeightLabel}
                  className="mt-1.5 inline-flex max-w-full flex-wrap items-center rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 text-xs font-semibold text-cyan-200"
                >
                  {suggestedWeightBadge}
                </p>
              )}
            {!isStageLocked && showRepsInsteadOfTimer && phase === 'workout' && (
              <p className="mt-1 text-xs font-semibold text-[#C6FF00] tabular-nums">
                {pack.ui.setProgressLabel} {currentSet}/{totalSets} · {repsCount} {repsUnitLabel}
              </p>
            )}
          </div>

          {/* Circular Countdown Timer, Sets × Reps Gauge, or Pro Lock Indicator */}
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="5"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke={
                  isStageLocked
                    ? 'rgba(251,191,36,0.45)'
                    : isRestStage
                      ? 'rgba(34,211,238,0.65)'
                      : isActiveTimer
                        ? ringColor
                        : 'rgba(198,255,0,0.35)'
                }
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={isStageLocked || isRestStage ? 0 : isActiveTimer ? strokeDashoffset : 0}
                className="transition-[stroke-dashoffset] duration-300 ease-linear"
              />
            </svg>
            {isStageLocked ? (
              <Lock className="absolute h-6 w-6 text-amber-400" aria-hidden="true" />
            ) : isRestStage ? (
              <Moon className="absolute h-6 w-6 text-[#22D3EE]" aria-hidden="true" />
            ) : (
              <span className="absolute font-mono text-lg sm:text-xl font-bold tabular-nums text-[#F2F5F8]">
                {showRepsInsteadOfTimer
                  ? phase === 'workout'
                    ? `${currentSet}/${totalSets}`
                    : pack.ui.repsShortBadge
                  : formatTimer(isActiveTimer ? secondsLeft : totalSeconds)}
              </span>
            )}
          </div>
        </div>

        {/* High-Contrast Spoken Subtitle */}
        <p className="mt-3 text-base font-medium leading-relaxed text-[#F2F5F8] sm:text-lg">
          {subtitleText || (isStageLocked ? pack.ui.proStageLockedDesc : '')}
        </p>

        {/* 2 Posture Tips during Explaining or Ready (hidden for locked Pro & Rest Days) */}
        {!isStageLocked && !isRestStage && (phase === 'explaining' || phase === 'ready') && (
          <div className="mt-3.5 border-t border-white/10 pt-3">
            <p className="text-xs font-semibold text-[#C6FF00]">{pack.ui.postureTipsHeading}</p>
            <ol className="mt-1.5 space-y-1 text-sm text-[#CBD5E1]">
              <li>1. {postureTips[0]}</li>
              <li>2. {postureTips[1]}</li>
            </ol>
          </div>
        )}
      </section>

      {/* Thumb-Zone Ergonomic Controls */}
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
        {/* Primary Play / Pause / Complete Set / Unlock Pro / Rest Day / Restart CTA */}
        {isStageLocked ? (
          <button
            type="button"
            onClick={onOpenProModal}
            className="col-span-2 flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-amber-400 px-4 sm:px-5 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-transform active:scale-[0.98] hover:bg-amber-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Crown className="h-5 w-5 shrink-0 fill-current" />
            <span>{pack.ui.goPro}</span>
          </button>
        ) : isRestStage ? (
          <button
            type="button"
            onClick={onTogglePlayPause}
            disabled={isRestDayDone}
            className={`col-span-2 flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-xl px-4 sm:px-5 py-2 text-center text-sm font-bold leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
              isRestDayDone
                ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default'
                : 'bg-[#22D3EE] text-[#090B0F] hover:bg-[#38BDF8] transition-transform active:scale-[0.98] cursor-pointer'
            }`}
          >
            <Check className="h-5 w-5 shrink-0" />
            <span>{isRestDayDone ? pack.ui.planRestDoneLabel : pack.ui.planMarkRestDoneAction}</span>
          </button>
        ) : phase === 'completed' ? (
          <button
            type="button"
            onClick={onRestart}
            className="col-span-2 flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-[#C6FF00] px-4 sm:px-5 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-transform active:scale-[0.98] hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            {completedActionLabel ? (
              <Play className="h-5 w-5 shrink-0 fill-current" />
            ) : (
              <RotateCcw className="h-5 w-5 shrink-0" />
            )}
            <span>{completedActionLabel ?? pack.ui.restartWorkout}</span>
          </button>
        ) : showRepsInsteadOfTimer && phase === 'workout' && !isPaused ? (
          <>
            <button
              type="button"
              onClick={onCompleteSet}
              className="col-span-2 sm:flex-1 flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 sm:px-5 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-transform active:scale-[0.98] hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>
                {currentSet < totalSets
                  ? `${pack.ui.completeSetAction} (${currentSet}/${totalSets})`
                  : pack.ui.finishExerciseAction}
              </span>
            </button>
            <button
              type="button"
              onClick={onTogglePlayPause}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#131720] px-3.5 text-sm font-semibold text-[#E2E8F0] transition-colors hover:bg-[#1B212E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              <Pause className="h-4 w-4 shrink-0" />
              <span>{pack.ui.pause}</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onTogglePlayPause}
            className="col-span-2 flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-[#C6FF00] px-4 sm:px-5 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-transform active:scale-[0.98] hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            {phase === 'ready' || isPaused ? (
              <>
                <Play className="h-5 w-5 shrink-0 fill-current" />
                <span>{phase === 'ready' ? pack.ui.startWorkout : pack.ui.resumeWorkout}</span>
              </>
            ) : (
              <>
                <Pause className="h-5 w-5 shrink-0 fill-current" />
                <span>{pack.ui.pause}</span>
              </>
            )}
          </button>
        )}

        {/* Mute Voice Button */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={isMuted}
          className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
            isMuted
              ? 'border-amber-400/40 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20'
              : 'border-white/15 bg-[#131720] text-[#E2E8F0] hover:bg-[#1B212E]'
          }`}
        >
          {isMuted ? <VolumeX className="h-4 w-4 shrink-0" /> : <Volume2 className="h-4 w-4 shrink-0" />}
          <span>{isMuted ? pack.ui.unmute : pack.ui.mute}</span>
        </button>

        {/* Skip Button (hidden when stage is locked behind Pro paywall or on Rest Day) */}
        {!isStageLocked && !isRestStage && phase !== 'completed' && (
          <button
            type="button"
            onClick={onSkip}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#131720] px-3.5 text-sm font-semibold text-[#E2E8F0] transition-colors hover:bg-[#1B212E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <SkipForward className="h-4 w-4 shrink-0" />
            <span>{pack.ui.skip}</span>
          </button>
        )}

        {/* Beats On/Off + Track Selector */}
        <div
          id="workout-beats-section"
          className="scroll-mt-20 col-span-2 flex flex-wrap items-center gap-2 sm:w-auto"
        >
          <button
            type="button"
            onClick={onToggleBeats}
            aria-pressed={isBeatsOn}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
              isBeatsOn
                ? 'border-[#C6FF00]/45 bg-[#C6FF00]/15 text-[#C6FF00] hover:bg-[#C6FF00]/25'
                : 'border-white/15 bg-[#131720] text-[#E2E8F0] hover:bg-[#1B212E]'
            }`}
          >
            <Music className="h-4 w-4 shrink-0" />
            <span>{isBeatsOn ? pack.ui.beatsOn : pack.ui.beatsOff}</span>
          </button>

          <div
            role="group"
            aria-label={pack.ui.beatTrackLabel}
            className="inline-flex w-full sm:w-auto max-w-full flex-wrap items-center gap-1 rounded-2xl border border-white/15 bg-[#131720] p-1"
          >
            {trackOptions.map((track) => {
              const isSelected = beatTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectBeatTrack(track.id)}
                  aria-pressed={isSelected}
                  title={`${track.label} (${track.bpm} BPM)`}
                  className={`min-h-[38px] rounded-xl px-2.5 sm:px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                    isSelected
                      ? isBeatsOn
                        ? track.calm
                          ? 'bg-[#22D3EE] text-[#090B0F] font-bold'
                          : 'bg-[#C6FF00] text-[#090B0F] font-bold'
                        : 'bg-[#232A38] text-[#F2F5F8]'
                      : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                  }`}
                >
                  {track.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Restart Quick Action when mid-workout */}
        {phase !== 'ready' && phase !== 'completed' && (
          <button
            type="button"
            onClick={onRestart}
            aria-label={pack.ui.restartWorkout}
            title={pack.ui.restartWorkout}
            className="flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#131720] px-3.5 py-2 text-center text-sm font-semibold leading-snug text-[#9CA3AF] transition-colors hover:bg-[#1B212E] hover:text-[#F2F5F8] sm:whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">{pack.ui.restartWorkout}</span>
          </button>
        )}
      </div>
    </div>
  );
}
