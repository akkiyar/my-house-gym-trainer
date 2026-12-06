import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Footprints, Pause, Play, Plus, RotateCcw, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';
import { loadDailySteps, saveDailySteps } from '../utils/storage';

interface DailyStepsModalProps {
  isOpen: boolean;
  language: LanguageCode;
  onClose: () => void;
}

type DeviceMotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

const DAILY_STEP_GOAL = 8000;
const MIN_STEP_INTERVAL_MS = 320;
const STEP_PEAK_THRESHOLD = 1.45;
const STEP_RESET_THRESHOLD = 0.75;

export function DailyStepsModal({ isOpen, language, onClose }: DailyStepsModalProps) {
  const [steps, setSteps] = useState<number>(() => loadDailySteps());
  const [isTracking, setIsTracking] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const gravityMagRef = useRef<number>(9.81);
  const smoothedPeakRef = useRef<number>(0);
  const armedRef = useRef<boolean>(true);
  const lastStepTimeRef = useRef<number>(0);

  const pack = LANGUAGE_PACKS[language];

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const stepsRef = useRef(steps);
  stepsRef.current = steps;

  useEffect(() => {
    if (isOpen) {
      const loaded = loadDailySteps();
      stepsRef.current = loaded;
      setSteps((prev) => (prev !== loaded ? loaded : prev));
      setPermissionDenied((prev) => (prev ? false : prev));
    } else {
      setIsTracking((prev) => (prev ? false : prev));
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  const addSteps = useCallback((delta: number) => {
    const saved = saveDailySteps(stepsRef.current + delta);
    stepsRef.current = saved;
    setSteps(saved);
  }, []);

  useEffect(() => {
    if (!isOpen || !isTracking) return;
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const accel = event.acceleration;
      const accelWithG = event.accelerationIncludingGravity;

      let dynamicMag = 0;
      if (
        accel &&
        typeof accel.x === 'number' &&
        typeof accel.y === 'number' &&
        typeof accel.z === 'number'
      ) {
        dynamicMag = Math.sqrt(accel.x * accel.x + accel.y * accel.y + accel.z * accel.z);
      } else if (
        accelWithG &&
        typeof accelWithG.x === 'number' &&
        typeof accelWithG.y === 'number' &&
        typeof accelWithG.z === 'number'
      ) {
        const rawMag = Math.sqrt(
          accelWithG.x * accelWithG.x +
            accelWithG.y * accelWithG.y +
            accelWithG.z * accelWithG.z,
        );
        gravityMagRef.current = gravityMagRef.current * 0.85 + rawMag * 0.15;
        dynamicMag = Math.abs(rawMag - gravityMagRef.current);
      } else {
        return;
      }

      smoothedPeakRef.current = smoothedPeakRef.current * 0.55 + dynamicMag * 0.45;
      const level = smoothedPeakRef.current;
      const now = performance.now();

      if (armedRef.current && level >= STEP_PEAK_THRESHOLD) {
        if (now - lastStepTimeRef.current >= MIN_STEP_INTERVAL_MS) {
          lastStepTimeRef.current = now;
          armedRef.current = false;
          addSteps(1);
        }
      } else if (!armedRef.current && level <= STEP_RESET_THRESHOLD) {
        armedRef.current = true;
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isOpen, isTracking, addSteps]);

  const handleToggleTracking = async () => {
    if (isTracking) {
      setIsTracking(false);
      return;
    }

    setPermissionDenied(false);

    if (typeof window !== 'undefined' && typeof DeviceMotionEvent !== 'undefined') {
      const MotionCtor = DeviceMotionEvent as DeviceMotionEventWithPermission;
      if (typeof MotionCtor.requestPermission === 'function') {
        try {
          const result = await MotionCtor.requestPermission();
          if (result !== 'granted') {
            setPermissionDenied(true);
            setIsTracking(false);
            return;
          }
        } catch {
          setPermissionDenied(true);
          setIsTracking(false);
          return;
        }
      }
    }

    armedRef.current = true;
    smoothedPeakRef.current = 0;
    setIsTracking(true);
  };

  const handleReset = () => {
    setSteps(saveDailySteps(0));
  };

  if (!isOpen) return null;

  const progressPct = Math.min(100, Math.round((steps / DAILY_STEP_GOAL) * 100));
  const estKcal = Math.round(steps * 0.04);
  const estKm = (steps * 0.00075).toFixed(2);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-steps-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE]">
              <Footprints className="h-5 w-5" />
            </div>
            <div>
              <h2 id="daily-steps-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.dailyStepsModalTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.dailyStepsModalSubtitle}</p>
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

        {/* Daily Step Readout Card */}
        <div className="mt-5 rounded-2xl border border-white/10 bg-[#090B0F] p-5 text-center">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#9CA3AF]">
              {pack.ui.dailyStepsTodayLabel}
            </span>
            <span
              className={`rounded-lg px-2.5 py-0.5 font-mono text-[11px] font-extrabold ${
                isTracking
                  ? 'bg-[#22D3EE] text-[#090B0F]'
                  : 'bg-[#1B212E] text-[#9CA3AF]'
              }`}
            >
              {isTracking ? pack.ui.dailyStepsStatusOn : pack.ui.dailyStepsStatusOff}
            </span>
          </div>

          <p className="mt-3 font-mono text-6xl font-black tabular-nums leading-none text-[#22D3EE]">
            {steps.toLocaleString()}
          </p>

          <div className="mt-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#171C26]">
              <div
                className="h-full rounded-full bg-[#22D3EE] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#CBD5E1] font-mono tabular-nums">
              <span>{estKm} {pack.ui.dailyStepsDistanceUnit}</span>
              <span className="inline-flex items-center gap-1 text-orange-300">
                <Flame className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                {estKcal} {pack.ui.kcalUnit}
              </span>
              <span>{progressPct}%</span>
            </div>
          </div>
        </div>

        {/* Explicit Start/Stop (ON/OFF) + Reset Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleToggleTracking}
            aria-pressed={isTracking}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
              isTracking
                ? 'border border-amber-400/50 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25'
                : 'bg-[#22D3EE] text-[#090B0F] hover:bg-[#38BDF8]'
            }`}
          >
            {isTracking ? (
              <Pause className="h-4 w-4 shrink-0 fill-current" />
            ) : (
              <Play className="h-4 w-4 shrink-0 fill-current" />
            )}
            <span>
              {isTracking ? pack.ui.dailyStepsStopAction : pack.ui.dailyStepsStartAction}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#171C26] px-3.5 py-2 text-sm font-semibold text-[#E2E8F0] transition-colors hover:bg-[#1E2533] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>{pack.ui.dailyStepsResetAction}</span>
          </button>
        </div>

        {/* Manual "+10 Steps" Test Fallback */}
        <button
          type="button"
          onClick={() => addSteps(10)}
          className="mt-2.5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#C6FF00]/45 bg-[#C6FF00]/12 px-4 py-2 text-sm font-bold text-[#C6FF00] transition-colors hover:bg-[#C6FF00]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>{pack.ui.dailyStepsTestAddAction}</span>
        </button>

        {permissionDenied ? (
          <p className="mt-3 text-center text-xs font-semibold text-amber-300" role="status">
            {pack.ui.dailyStepsPermissionDenied}
          </p>
        ) : (
          <p className="mt-3 text-center text-[11px] text-[#9CA3AF]">
            {pack.ui.dailyStepsSensorNote} · {pack.ui.dailyStepsSavedHint}
          </p>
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
