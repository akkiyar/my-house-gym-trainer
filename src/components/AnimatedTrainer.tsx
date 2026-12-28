import { useEffect, useRef, useState } from 'react';
import { Crown, Lock, Palette, RotateCw, Users } from 'lucide-react';
import {
  BeatTrackId,
  CoachCustomization,
  CoachOutfitColor,
  ExerciseId,
  MuscleGroup,
  TrainerVisualState,
  WorkoutPhase,
} from '../types/workout';
import { isYogaPoseId } from '../data/yogaRoutine';
import { isWomensYogaPoseId } from '../data/womensRoutine';
import { isExpressCalmPoseId } from '../data/expressCombos';
import { SpeechTelemetry } from '../utils/voiceCoach';
import { getTrackBpm } from '../utils/workoutBeats';
import { getDefaultCameraAngle } from './OrthogonalTrainerView';
import { ThreeTrainerStage } from './three/ThreeTrainerStage';

interface AnimatedTrainerProps {
  visualState: TrainerVisualState;
  phase: WorkoutPhase;
  exerciseId: ExerciseId;
  activeMuscles: MuscleGroup[];
  customization: CoachCustomization;
  isPro: boolean;
  isStageLocked?: boolean;
  lockedTitle?: string;
  lockedDesc?: string;
  unlockCtaLabel?: string;
  isPaused: boolean;
  isMuted: boolean;
  isBeatsOn?: boolean;
  beatTrack?: BeatTrackId;
  telemetry: SpeechTelemetry;
  stateLabel: string;
  voiceStatusLabel: string;
  customizeLabel: string;
  targetMusclesLabel: string;
  muscleLabels: Record<MuscleGroup, string>;
  rotationAutoBadge: string;
  rotationLockedBadge: string;
  rotationToggleButton: string;
  rotationFrontPreset: string;
  rotationSidePreset: string;
  rotationTapHint: string;
  onOpenCustomize: () => void;
  onOpenProModal?: () => void;
  onToggleCoachGender?: () => void;
  coachGenderLabel?: string;
}

const WAVE_WEIGHTS = [0.28, 0.48, 0.72, 0.92, 0.65, 1.0, 0.82, 0.96, 0.7, 0.88, 0.58, 0.42, 0.62, 0.32];

const OUTFIT_ACCENT_MAP: Record<CoachOutfitColor, string> = {
  neon_green: '#C6FF00',
  electric_blue: '#38BDF8',
  crimson_red: '#FB7185',
};

export function AnimatedTrainer({
  visualState,
  phase,
  exerciseId,
  activeMuscles,
  customization,
  isPro,
  isStageLocked = false,
  lockedTitle,
  lockedDesc,
  unlockCtaLabel,
  isPaused,
  isMuted,
  isBeatsOn = false,
  beatTrack = 'underground_hiphop',
  telemetry,
  stateLabel,
  voiceStatusLabel,
  customizeLabel,
  targetMusclesLabel,
  muscleLabels,
  rotationAutoBadge,
  rotationLockedBadge,
  rotationToggleButton,
  rotationFrontPreset,
  rotationSidePreset,
  rotationTapHint,
  onOpenCustomize,
  onOpenProModal,
  onToggleCoachGender,
  coachGenderLabel,
}: AnimatedTrainerProps) {
  const [animTime, setAnimTime] = useState(0);
  const [cameraAngle, setCameraAngle] = useState(() => getDefaultCameraAngle(exerciseId));
  const [isRotationPaused, setIsRotationPaused] = useState(false);
  const lastFrameRef = useRef<number | null>(null);
  const orbitHoldRef = useRef<number>(1.8);

  useEffect(() => {
    setCameraAngle(getDefaultCameraAngle(exerciseId));
    orbitHoldRef.current = 1.8;
  }, [exerciseId]);

  useEffect(() => {
    let raf = 0;
    const step = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
        if (!isPaused) {
          setAnimTime((prev) => prev + dt);
        }
        if (orbitHoldRef.current > 0) {
          orbitHoldRef.current = Math.max(0, orbitHoldRef.current - dt);
        } else if (!isRotationPaused && !isStageLocked) {
          // Slow readable 360° orbit (14 deg/s) for crystal-clear form & joint observation
          setCameraAngle((prev) => (prev + dt * 14) % 360);
        }
      }
      lastFrameRef.current = now;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      lastFrameRef.current = null;
    };
  }, [isPaused, isRotationPaused, isStageLocked]);

  const handleToggleRotation = () => {
    if (isStageLocked) return;
    setIsRotationPaused((prev) => !prev);
  };

  const handleSelectFrontPreset = () => {
    if (isStageLocked) return;
    setIsRotationPaused(true);
    setCameraAngle(0);
  };

  const handleSelectSidePreset = () => {
    if (isStageLocked) return;
    setIsRotationPaused(true);
    setCameraAngle(270);
  };

  const handleDragYawDelta = (deltaDeg: number) => {
    if (isStageLocked) return;
    setIsRotationPaused(true);
    setCameraAngle((prev) => (((prev + deltaDeg) % 360) + 360) % 360);
  };

  const isDanceParty =
    !isStageLocked &&
    (phase === 'completed' || (phase === 'ready' && isBeatsOn && !isPaused && !telemetry.active));
  const activeBeatBpm = getTrackBpm(beatTrack);
  const isRecovery =
    phase === 'rest' ||
    phase === 'cooldown' ||
    isYogaPoseId(exerciseId) ||
    isWomensYogaPoseId(exerciseId) ||
    isExpressCalmPoseId(exerciseId);
  const outfitHex = OUTFIT_ACCENT_MAP[customization.outfitColor];
  const stageAccent = isRecovery ? '#22D3EE' : '#C6FF00';

  const effectiveAngle = isStageLocked || isDanceParty || visualState === 'explaining' ? 0 : cameraAngle;
  const normAngle = ((effectiveAngle % 360) + 360) % 360;
  const displayAngle = Math.round(normAngle);

  const activePreset =
    isRotationPaused && (normAngle < 15 || normAngle > 345)
      ? 'front'
      : isRotationPaused && ((normAngle > 75 && normAngle < 105) || (normAngle > 255 && normAngle < 285))
        ? 'side'
        : null;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#10141D]">
      {/* Subtle Studio Radial Backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isRecovery
            ? 'radial-gradient(circle at 50% 42%, rgba(34, 211, 238, 0.13), transparent 64%)'
            : `radial-gradient(circle at 50% 42%, ${outfitHex}1B, transparent 64%)`,
        }}
      />

      {/* Top Stage Header with Customize Coach Action */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 pt-3.5 text-xs font-medium">
        <div className="min-w-0 flex-1">
          <span className="tracking-wide" style={{ color: stageAccent }}>
            {stateLabel}
          </span>
          <span className="mx-2 text-white/20" aria-hidden="true">·</span>
          <span className="text-[#9CA3AF]">{voiceStatusLabel}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onToggleCoachGender && (
            <button
              type="button"
              onClick={onToggleCoachGender}
              aria-label={customizeLabel}
              title={customizeLabel}
              className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-[#161C28] px-3 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#C6FF00]/50 hover:text-[#F2F5F8] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              <Users className="h-3.5 w-3.5 text-[#C6FF00]" />
              <span>{customizeLabel}</span>
              {coachGenderLabel && (
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-[#C6FF00]">
                  {coachGenderLabel}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCustomize}
            aria-label={onToggleCoachGender ? 'Customize coach outfit' : customizeLabel}
            title={customizeLabel}
            className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-[#161C28] px-2.5 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#C6FF00]/50 hover:text-[#F2F5F8] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Palette className="h-3.5 w-3.5 text-[#C6FF00]" />
            {!onToggleCoachGender && <span>{customizeLabel}</span>}
            {!isPro && <Lock className="h-3 w-3 text-[#9CA3AF]" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Main Seamless 3D Character Stage (Tap to pause/resume rotation or drag to orbit 360°) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[490px] flex-col items-center justify-center px-3 pb-1 pt-1">
        <div
          className={`group relative flex w-full items-center justify-center rounded-2xl transition-colors ${
            isStageLocked ? 'cursor-default' : 'hover:bg-white/[0.02]'
          }`}
          title={rotationTapHint}
        >
          <ThreeTrainerStage
            mode={isDanceParty ? 'dance' : isStageLocked || visualState === 'explaining' ? 'explaining' : 'workout'}
            exerciseId={exerciseId}
            activeMuscles={activeMuscles}
            customization={customization}
            outfitHex={outfitHex}
            stageAccent={stageAccent}
            cameraAngleDeg={effectiveAngle}
            animTime={isStageLocked ? 0 : animTime}
            isPaused={isPaused}
            isSpeaking={telemetry.active && !isMuted && !isStageLocked}
            voiceLevel={telemetry.level}
            bpm={activeBeatBpm}
            isRotationPaused={isRotationPaused}
            isStageLocked={isStageLocked}
            onToggleRotation={handleToggleRotation}
            onDragYawDelta={handleDragYawDelta}
            className={`h-[304px] w-full sm:h-[354px] lg:h-[374px] transition-opacity ${
              isStageLocked ? 'opacity-20 pointer-events-none' : ''
            }`}
            ariaLabel={
              isStageLocked
                ? lockedTitle ?? 'Pro subscription required'
                : visualState === 'explaining'
                  ? 'Trainer speaking posture tips'
                  : `Trainer demonstrating ${exerciseId}`
            }
          />
        </div>

        {isStageLocked && (
          <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-2xl border border-amber-400/40 bg-[#0B0F17]/95 p-4 text-center shadow-2xl">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 text-amber-400">
                <Crown className="h-5 w-5 fill-amber-400/35" />
              </div>
              <h3 className="mt-2.5 font-display text-lg font-bold text-[#F2F5F8]">
                {lockedTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                {lockedDesc}
              </p>
              {onOpenProModal && (
                <button
                  type="button"
                  onClick={onOpenProModal}
                  className="mt-3 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 text-xs font-bold text-[#090B0F] transition-colors hover:bg-amber-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
                >
                  <Crown className="h-3.5 w-3.5 fill-current" />
                  <span>{unlockCtaLabel}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Camera Orbit Status Indicator & 1-Tap Front / Side / 360° Rotate Controls */}
      {!isStageLocked && (
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pb-2.5 pt-1">
          <button
            type="button"
            onClick={handleToggleRotation}
            className={`inline-flex min-h-[36px] min-w-0 max-w-full items-center gap-1.5 rounded-xl border px-3 py-1 text-left text-xs font-semibold leading-snug transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
              isRotationPaused
                ? 'border-amber-400/45 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20'
                : 'border-[#C6FF00]/35 bg-[#C6FF00]/10 text-[#E2E8F0] hover:bg-[#C6FF00]/15'
            }`}
          >
            {isRotationPaused ? (
              <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            ) : (
              <RotateCw
                className="h-3.5 w-3.5 shrink-0 animate-spin text-[#C6FF00]"
                style={{ animationDuration: '5s' }}
                aria-hidden="true"
              />
            )}
            <span className="break-words">{isRotationPaused ? rotationLockedBadge : rotationAutoBadge}</span>
            <span className="ml-0.5 shrink-0 tabular-nums text-[11px] opacity-80">· {displayAngle}°</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleRotation}
              aria-pressed={!isRotationPaused}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                !isRotationPaused
                  ? 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#F2F5F8]'
                  : 'border-white/15 bg-[#161C28] text-[#CBD5E1] hover:border-white/30 hover:text-[#F2F5F8]'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{rotationToggleButton}</span>
            </button>

            <button
              type="button"
              onClick={handleSelectFrontPreset}
              aria-pressed={activePreset === 'front'}
              className={`inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                activePreset === 'front'
                  ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#F2F5F8]'
                  : 'border-white/15 bg-[#161C28] text-[#CBD5E1] hover:border-white/30 hover:text-[#F2F5F8]'
              }`}
            >
              <span>{rotationFrontPreset}</span>
            </button>

            <button
              type="button"
              onClick={handleSelectSidePreset}
              aria-pressed={activePreset === 'side'}
              className={`inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                activePreset === 'side'
                  ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#F2F5F8]'
                  : 'border-white/15 bg-[#161C28] text-[#CBD5E1] hover:border-white/30 hover:text-[#F2F5F8]'
              }`}
            >
              <span>{rotationSidePreset}</span>
            </button>
          </div>
        </div>
      )}

      {/* Synced Voice-Wave & Active Muscle Heatmap Legend Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 bg-[#0C0F16]/85 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#151A25]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4">
              <ellipse
                cx="12"
                cy="12"
                rx="6"
                ry={telemetry.active && !isMuted ? 1.6 + telemetry.level * 4.4 : 1.2}
                fill={telemetry.active ? stageAccent : '#64748B'}
              />
            </svg>
          </div>

          <div className="flex h-7 items-center gap-1" aria-hidden="true">
            {WAVE_WEIGHTS.map((weight, idx) => {
              const activeHeight = telemetry.active
                ? Math.max(4, Math.round((0.25 + telemetry.level * weight) * 24))
                : 4;
              return (
                <span
                  key={idx}
                  className="w-1 rounded-full transition-[height,background-color] duration-75"
                  style={{
                    height: `${activeHeight}px`,
                    backgroundColor: telemetry.active
                      ? isMuted
                        ? '#64748B'
                        : stageAccent
                      : 'rgba(148, 163, 184, 0.25)',
                  }}
                />
              );
            })}
          </div>
        </div>

        {isStageLocked ? (
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-amber-300">
            <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            <span className="break-words">{lockedTitle}</span>
          </div>
        ) : (
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                background: 'linear-gradient(135deg, #FF3B1F, #FF8A00)',
                boxShadow: visualState === 'workout' ? '0 0 8px rgba(255, 77, 46, 0.85)' : 'none',
              }}
              aria-hidden="true"
            />
            <span className="font-medium text-[#CBD5E1]">{targetMusclesLabel}:</span>
            <span className="font-semibold text-[#FF7A33] break-words">
              {activeMuscles
                .slice(0, 3)
                .map((m) => muscleLabels[m] ?? m)
                .join(' · ')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
