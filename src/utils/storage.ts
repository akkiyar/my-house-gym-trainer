import { getCurrentIsoWeekKey } from '../data/weeklyRoutine';
import {
  BeatTrackId,
  BmiProfile,
  BodyAgeProfile,
  CoachCustomization,
  CoachDailyQuotaRecord,
  DailyStepsRecord,
  LanguageCode,
  PlanCycleProgress,
  PlanId,
  PlanProgressMap,
  ProgressiveOverloadLevel,
  StoredPlansState,
  StreakData,
  SubscriptionState,
  SubscriptionTier,
  WeekdayId,
  WeeklyProgressState,
  WeightEntry,
} from '../types/workout';

const KEYS = {
  language: 'mhgt_lang',
  streak: 'mhgt_streak_data',
  coach: 'mhgt_coach_style',
  pro: 'mhgt_pro_unlocked',
  subscription: 'mhgt_subscription_state',
  weights: 'mhgt_weight_logs',
  bmiProfile: 'mhgt_bmi_profile',
  bodyAgeProfile: 'mhgt_body_age_profile',
  beatTrack: 'mhgt_beat_track',
  plans: 'mhgt_30day_plans',
  weeklyRoutine: 'mhgt_weekly_routine',
  yogaWeekly: 'mhgt_yoga_weekly',
  overloadLevel: 'mhgt_overload_level',
  dailySteps: 'mhgt_daily_steps',
  coachDailyQuota: 'mhgt_coach_daily_quota',
  userName: 'mhgt_user_name',
  registeredContact: 'mhgt_registered_contact',
  safetyConsent: 'mhgt_safety_consent_v1',
} as const;

export const DEFAULT_COACH_CUSTOMIZATION: CoachCustomization = {
  gender: 'male',
  outfitColor: 'neon_green',
  hairstyle: 'fade',
  selfieAvatar: null,
  selfieZoom: 1,
};

function isValidSelfieDataUrl(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  if (val.length > 350000) return false;
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val);
}

function clampSelfieZoom(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 1;
  return Math.max(1, Math.min(2.2, Math.round(val * 100) / 100));
}

function getLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function diffDaysLocal(earlierYmd: string, laterYmd: string): number {
  const [y1, m1, d1] = earlierYmd.split('-').map(Number);
  const [y2, m2, d2] = laterYmd.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 999;
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function readStorageItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorageItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage quota/privacy restrictions
  }
}

export function loadLanguage(): LanguageCode {
  const val = readStorageItem(KEYS.language);
  if (val === 'en' || val === 'hi' || val === 'zh' || val === 'ru') return val;
  return 'en';
}

export function saveLanguage(lang: LanguageCode) {
  writeStorageItem(KEYS.language, lang);
}

export function loadStreakData(isPro: boolean): StreakData {
  const now = new Date();
  const today = getLocalDateString(now);
  const currentMonth = getMonthKey(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const yesterday = getLocalDateString(yesterdayDate);

  let base: StreakData = {
    streak: 0,
    lastCompletedDate: null,
    totalWorkouts: 0,
    unlockedBadges: [],
    shieldsRemaining: 2,
    shieldMonthKey: currentMonth,
    shieldProtectedYesterday: false,
  };

  try {
    const raw = readStorageItem(KEYS.streak);
    if (raw) {
      const parsedRaw: unknown = JSON.parse(raw);
      if (isPlainObject(parsedRaw)) {
        const parsed = parsedRaw as Partial<StreakData>;
        const storedMonth = typeof parsed.shieldMonthKey === 'string' ? parsed.shieldMonthKey : currentMonth;
        const shieldsRemaining =
          storedMonth !== currentMonth
            ? 2
            : typeof parsed.shieldsRemaining === 'number' && Number.isFinite(parsed.shieldsRemaining)
              ? Math.max(0, Math.min(2, Math.round(parsed.shieldsRemaining)))
              : 2;

        base = {
          streak:
            typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) && parsed.streak >= 0
              ? Math.round(parsed.streak)
              : 0,
          lastCompletedDate: typeof parsed.lastCompletedDate === 'string' ? parsed.lastCompletedDate : null,
          totalWorkouts:
            typeof parsed.totalWorkouts === 'number' &&
            Number.isFinite(parsed.totalWorkouts) &&
            parsed.totalWorkouts >= 0
              ? Math.round(parsed.totalWorkouts)
              : 0,
          unlockedBadges: Array.isArray(parsed.unlockedBadges)
            ? parsed.unlockedBadges.filter((b): b is string => typeof b === 'string')
            : [],
          shieldsRemaining,
          shieldMonthKey: currentMonth,
          shieldProtectedYesterday: Boolean(parsed.shieldProtectedYesterday),
        };
      }
    }
  } catch {
    // ignore malformed JSON
  }

  // Evaluate Streak Freeze Shield if the user missed exactly 1 day (yesterday)
  if (base.lastCompletedDate && base.streak > 0) {
    const gap = diffDaysLocal(base.lastCompletedDate, today);
    if (gap === 2) {
      if (isPro && base.shieldsRemaining > 0) {
        base = {
          ...base,
          shieldsRemaining: base.shieldsRemaining - 1,
          lastCompletedDate: yesterday,
          shieldProtectedYesterday: true,
        };
        saveStreakData(base);
      } else {
        base = {
          ...base,
          streak: 0,
          shieldProtectedYesterday: false,
        };
        saveStreakData(base);
      }
    } else if (gap > 2) {
      base = {
        ...base,
        streak: 0,
        shieldProtectedYesterday: false,
      };
      saveStreakData(base);
    }
  }

  return base;
}

export function saveStreakData(data: StreakData) {
  try {
    localStorage.setItem(KEYS.streak, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function recordWorkoutCompletion(usedInjuryAdaptation: boolean, isPro: boolean): StreakData {
  const current = loadStreakData(isPro);
  const now = new Date();
  const today = getLocalDateString(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const yesterday = getLocalDateString(yesterdayDate);

  let nextStreak = current.streak;
  if (current.lastCompletedDate === today) {
    nextStreak = Math.max(1, current.streak);
  } else if (current.lastCompletedDate === yesterday) {
    nextStreak = current.streak + 1;
  } else {
    nextStreak = 1;
  }

  const nextTotal = current.totalWorkouts + 1;
  const badges = new Set(current.unlockedBadges);

  if (nextTotal >= 1) badges.add('first_workout');
  if (nextStreak >= 7) badges.add('warrior_7');
  if (nextStreak >= 30) badges.add('pro_30');
  if (usedInjuryAdaptation) badges.add('smart_recovery');

  const updated: StreakData = {
    ...current,
    streak: nextStreak,
    lastCompletedDate: today,
    totalWorkouts: nextTotal,
    unlockedBadges: Array.from(badges),
    shieldProtectedYesterday: false,
  };

  saveStreakData(updated);
  return updated;
}

export function loadCoachCustomization(): CoachCustomization {
  try {
    const raw = readStorageItem(KEYS.coach);
    if (raw) {
      const parsedRaw: unknown = JSON.parse(raw);
      if (isPlainObject(parsedRaw)) {
        const parsed = parsedRaw as Partial<CoachCustomization>;
        return {
          gender: parsed.gender === 'female' ? 'female' : 'male',
          outfitColor:
            parsed.outfitColor === 'electric_blue' || parsed.outfitColor === 'crimson_red'
              ? parsed.outfitColor
              : 'neon_green',
          hairstyle:
            parsed.hairstyle === 'ponytail' || parsed.hairstyle === 'buzz' || parsed.hairstyle === 'crop'
              ? parsed.hairstyle
              : 'fade',
          selfieAvatar: isValidSelfieDataUrl(parsed.selfieAvatar) ? parsed.selfieAvatar : null,
          selfieZoom: clampSelfieZoom(parsed.selfieZoom),
        };
      }
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_COACH_CUSTOMIZATION };
}

export function saveCoachCustomization(config: CoachCustomization) {
  const sanitized: CoachCustomization = {
    gender: config.gender === 'female' ? 'female' : 'male',
    outfitColor:
      config.outfitColor === 'electric_blue' || config.outfitColor === 'crimson_red'
        ? config.outfitColor
        : 'neon_green',
    hairstyle:
      config.hairstyle === 'ponytail' || config.hairstyle === 'buzz' || config.hairstyle === 'crop'
        ? config.hairstyle
        : 'fade',
    selfieAvatar: isValidSelfieDataUrl(config.selfieAvatar) ? config.selfieAvatar : null,
    selfieZoom: clampSelfieZoom(config.selfieZoom),
  };
  writeStorageItem(KEYS.coach, JSON.stringify(sanitized));
}

export function loadProUnlocked(): boolean {
  try {
    const rawSub = readStorageItem(KEYS.subscription);
    if (rawSub) {
      const parsedRaw: unknown = JSON.parse(rawSub);
      if (isPlainObject(parsedRaw) && typeof parsedRaw.isPro === 'boolean') {
        return parsedRaw.isPro;
      }
    }
    return readStorageItem(KEYS.pro) === 'true';
  } catch {
    return false;
  }
}

export function saveProUnlocked(unlocked: boolean) {
  writeStorageItem(KEYS.pro, unlocked ? 'true' : 'false');
}

function isValidTier(val: unknown): val is SubscriptionTier {
  return val === 'free' || val === 'gym_pro' || val === 'yoga_premium' || val === 'vip_bundle';
}

export function loadSubscriptionState(): SubscriptionState {
  const fallbackPro = loadProUnlocked();
  try {
    const raw = readStorageItem(KEYS.subscription);
    if (raw) {
      const parsedRaw: unknown = JSON.parse(raw);
      if (isPlainObject(parsedRaw)) {
        const parsed = parsedRaw as Partial<SubscriptionState>;
        const isOwner = Boolean(parsed.isOwner);
        const ownerFreePreview = isOwner && Boolean(parsed.ownerFreePreview);
        const parsedExpiresAt =
          typeof parsed.expiresAt === 'string' && parsed.expiresAt.trim()
            ? parsed.expiresAt.trim()
            : null;
        const parsedExpiryMs = parsedExpiresAt ? Date.parse(parsedExpiresAt) : NaN;
        const isExpired =
          !isOwner &&
          Boolean(parsedExpiresAt) &&
          Number.isFinite(parsedExpiryMs) &&
          parsedExpiryMs <= Date.now();
        const isPro = ownerFreePreview
          ? false
          : isOwner
            ? true
            : isExpired
              ? false
              : typeof parsed.isPro === 'boolean'
                ? parsed.isPro
                : fallbackPro;
        const tier: SubscriptionTier = !isPro
          ? 'free'
          : isOwner
            ? 'vip_bundle'
            : isValidTier(parsed.tier) && parsed.tier !== 'free'
              ? parsed.tier
              : 'gym_pro';
        return {
          isPro,
          tier,
          billingCycle: parsed.billingCycle === 'monthly' ? 'monthly' : 'yearly',
          autoDebit: typeof parsed.autoDebit === 'boolean' ? parsed.autoDebit : true,
          isOwner,
          activatedVipCode: isExpired
            ? null
            : typeof parsed.activatedVipCode === 'string' && parsed.activatedVipCode.trim()
              ? parsed.activatedVipCode.trim().toUpperCase()
              : null,
          ownerFreePreview,
          registeredContact:
            typeof parsed.registeredContact === 'string' && parsed.registeredContact.trim()
              ? parsed.registeredContact.trim()
              : loadRegisteredContact(),
          expiresAt: parsedExpiresAt,
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    isPro: fallbackPro,
    tier: fallbackPro ? 'gym_pro' : 'free',
    billingCycle: 'yearly',
    autoDebit: true,
    isOwner: false,
    activatedVipCode: null,
    ownerFreePreview: false,
    registeredContact: loadRegisteredContact(),
    expiresAt: null,
  };
}

export function saveSubscriptionState(state: SubscriptionState) {
  const sanitizedContact =
    typeof state.registeredContact === 'string' && state.registeredContact.trim()
      ? state.registeredContact.trim()
      : loadRegisteredContact();
  const sanitized: SubscriptionState = {
    isPro: Boolean(state.isPro),
    tier: state.isPro ? state.tier : 'free',
    billingCycle: state.billingCycle === 'monthly' ? 'monthly' : 'yearly',
    autoDebit: Boolean(state.autoDebit),
    isOwner: Boolean(state.isOwner),
    activatedVipCode:
      typeof state.activatedVipCode === 'string' && state.activatedVipCode.trim()
        ? state.activatedVipCode.trim().toUpperCase()
        : null,
    ownerFreePreview: Boolean(state.isOwner && state.ownerFreePreview),
    registeredContact: sanitizedContact ?? null,
    expiresAt:
      state.isPro && typeof state.expiresAt === 'string' && state.expiresAt.trim()
        ? state.expiresAt.trim()
        : null,
  };
  writeStorageItem(KEYS.subscription, JSON.stringify(sanitized));
  writeStorageItem(KEYS.pro, sanitized.isPro ? 'true' : 'false');
  if (sanitizedContact) {
    saveRegisteredContact(sanitizedContact);
  }
}

export function clearSubscriptionStorage() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEYS.subscription);
    window.localStorage.removeItem(KEYS.pro);
    window.localStorage.removeItem(KEYS.registeredContact);
    window.localStorage.removeItem('mhgt_vip_registry');
  } catch {
    // ignore storage restrictions
  }
}

export function loadWeightEntries(): WeightEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.weights);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (e): e is WeightEntry =>
              e &&
              typeof e.id === 'string' &&
              typeof e.date === 'string' &&
              typeof e.weight === 'number' &&
              Number.isFinite(e.weight),
          )
          .sort((a, b) => a.date.localeCompare(b.date));
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveWeightEntries(entries: WeightEntry[]) {
  try {
    localStorage.setItem(KEYS.weights, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function loadBmiProfile(): BmiProfile | null {
  try {
    const raw = readStorageItem(KEYS.bmiProfile);
    if (raw) {
      const parsedRaw: unknown = JSON.parse(raw);
      if (isPlainObject(parsedRaw)) {
        const parsed = parsedRaw as Partial<BmiProfile>;
        if (
          typeof parsed.heightCm === 'number' &&
          Number.isFinite(parsed.heightCm) &&
          parsed.heightCm >= 80 &&
          parsed.heightCm <= 260 &&
          typeof parsed.weightKg === 'number' &&
          Number.isFinite(parsed.weightKg) &&
          parsed.weightKg >= 20 &&
          parsed.weightKg <= 350
        ) {
          return {
            heightCm: parsed.heightCm,
            weightKg: parsed.weightKg,
            updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
          };
        }
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveBmiProfile(profile: BmiProfile) {
  writeStorageItem(KEYS.bmiProfile, JSON.stringify(profile));
}

export function loadBodyAgeProfile(): BodyAgeProfile | null {
  try {
    const raw = readStorageItem(KEYS.bodyAgeProfile);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BodyAgeProfile>;
    if (
      typeof parsed?.actualAge === 'number' &&
      typeof parsed?.weeklyWorkoutDays === 'number' &&
      typeof parsed?.maxPushups === 'number' &&
      typeof parsed?.bodyAge === 'number' &&
      parsed.actualAge >= 12 &&
      parsed.actualAge <= 100 &&
      parsed.weeklyWorkoutDays >= 0 &&
      parsed.weeklyWorkoutDays <= 7 &&
      parsed.maxPushups >= 0 &&
      parsed.maxPushups <= 300
    ) {
      return {
        actualAge: parsed.actualAge,
        weeklyWorkoutDays: parsed.weeklyWorkoutDays,
        maxPushups: parsed.maxPushups,
        bodyAge: parsed.bodyAge,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return null;
}

export function saveBodyAgeProfile(profile: BodyAgeProfile) {
  writeStorageItem(KEYS.bodyAgeProfile, JSON.stringify(profile));
}

export function loadBeatTrack(): BeatTrackId {
  try {
    const val = readStorageItem(KEYS.beatTrack);
    if (
      val === 'underground_hiphop' ||
      val === 'classic_hiphop' ||
      val === 'street_gym_hiphop' ||
      val === 'boombap_cardio_beat' ||
      val === 'power_bass' ||
      val === 'zen_flow' ||
      val === 'morning_wakeup'
    ) {
      return val;
    }
  } catch {
    // ignore
  }
  return 'underground_hiphop';
}

export function saveBeatTrack(track: BeatTrackId) {
  try {
    localStorage.setItem(KEYS.beatTrack, track);
  } catch {
    // ignore
  }
}

const DEFAULT_PLAN_PROGRESS: PlanProgressMap = {
  weight_loss: { cycle: 1, completedDays: [] },
  muscle_gain: { cycle: 1, completedDays: [] },
  stay_fit: { cycle: 1, completedDays: [] },
};

const DEFAULT_STORED_PLANS_STATE: StoredPlansState = {
  activePlanId: 'weight_loss',
  activeDay: 1,
  plans: DEFAULT_PLAN_PROGRESS,
};

function sanitizeDays(arr: unknown): number[] {
  return Array.isArray(arr)
    ? Array.from(
        new Set(
          arr.filter((d): d is number => typeof d === 'number' && Number.isInteger(d) && d >= 1 && d <= 30),
        ),
      ).sort((a, b) => a - b)
    : [];
}

function sanitizeCycleProgress(entry: unknown): PlanCycleProgress {
  if (Array.isArray(entry)) {
    return { cycle: 1, completedDays: sanitizeDays(entry) };
  }
  if (entry && typeof entry === 'object') {
    const obj = entry as Partial<PlanCycleProgress>;
    const cycle =
      typeof obj.cycle === 'number' && Number.isInteger(obj.cycle) && obj.cycle >= 1
        ? obj.cycle
        : 1;
    return {
      cycle,
      completedDays: sanitizeDays(obj.completedDays),
    };
  }
  return { cycle: 1, completedDays: [] };
}

function isValidPlanId(val: unknown): val is PlanId {
  return val === 'weight_loss' || val === 'muscle_gain' || val === 'stay_fit';
}

export function loadStoredPlansState(): StoredPlansState {
  try {
    const raw = readStorageItem(KEYS.plans);
    if (raw) {
      const parsedRaw: unknown = JSON.parse(raw);
      if (isPlainObject(parsedRaw)) {
        const parsed = parsedRaw;
        // Handle new StoredPlansState shape vs legacy PlanProgressMap shape
        const rawPlans = isPlainObject(parsed.plans) ? parsed.plans : parsed;

        const activePlanId: PlanId = isValidPlanId(parsed.activePlanId)
          ? parsed.activePlanId
          : 'weight_loss';
        const activeDay =
          typeof parsed.activeDay === 'number' &&
          Number.isInteger(parsed.activeDay) &&
          parsed.activeDay >= 1 &&
          parsed.activeDay <= 30
            ? parsed.activeDay
            : 1;

        return {
          activePlanId,
          activeDay,
          plans: {
            weight_loss: sanitizeCycleProgress(rawPlans.weight_loss),
            muscle_gain: sanitizeCycleProgress(rawPlans.muscle_gain),
            stay_fit: sanitizeCycleProgress(rawPlans.stay_fit),
          },
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    activePlanId: DEFAULT_STORED_PLANS_STATE.activePlanId,
    activeDay: DEFAULT_STORED_PLANS_STATE.activeDay,
    plans: {
      weight_loss: { ...DEFAULT_PLAN_PROGRESS.weight_loss, completedDays: [] },
      muscle_gain: { ...DEFAULT_PLAN_PROGRESS.muscle_gain, completedDays: [] },
      stay_fit: { ...DEFAULT_PLAN_PROGRESS.stay_fit, completedDays: [] },
    },
  };
}

function writeStoredPlansState(state: StoredPlansState) {
  try {
    localStorage.setItem(KEYS.plans, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function saveActivePlanSelection(planId: PlanId, day: number): StoredPlansState {
  const current = loadStoredPlansState();
  const clampedDay = Math.max(1, Math.min(30, Math.round(day)));
  const next: StoredPlansState = {
    ...current,
    activePlanId: planId,
    activeDay: clampedDay,
  };
  writeStoredPlansState(next);
  return next;
}

export interface SavePlanDayResult {
  state: StoredPlansState;
  cycledFrom?: number;
  cycledTo?: number;
}

export function savePlanDayComplete(planId: PlanId, day: number): SavePlanDayResult {
  const current = loadStoredPlansState();
  if (day < 1 || day > 30) return { state: current };

  const currentPlan = current.plans[planId] ?? { cycle: 1, completedDays: [] };

  // Auto-Restart Continuous Loop: finishing Day 30 advances to Cycle N+1 and restarts at Day 1
  if (day === 30) {
    const nextCycle = currentPlan.cycle + 1;
    const next: StoredPlansState = {
      activePlanId: planId,
      activeDay: 1,
      plans: {
        ...current.plans,
        [planId]: {
          cycle: nextCycle,
          completedDays: [],
        },
      },
    };
    writeStoredPlansState(next);
    return {
      state: next,
      cycledFrom: currentPlan.cycle,
      cycledTo: nextCycle,
    };
  }

  const updatedDays = Array.from(new Set([...currentPlan.completedDays, day])).sort((a, b) => a - b);
  const next: StoredPlansState = {
    activePlanId: planId,
    activeDay: day,
    plans: {
      ...current.plans,
      [planId]: {
        cycle: currentPlan.cycle,
        completedDays: updatedDays,
      },
    },
  };
  writeStoredPlansState(next);
  return { state: next };
}

const VALID_WEEKDAYS = new Set<WeekdayId>(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);

export function loadWeeklyProgress(): WeeklyProgressState {
  const currentWeek = getCurrentIsoWeekKey();
  try {
    const raw = readStorageItem(KEYS.weeklyRoutine);
    if (raw) {
      const parsedRaw: unknown = JSON.parse(raw);
      if (isPlainObject(parsedRaw)) {
        const parsed = parsedRaw as Partial<WeeklyProgressState>;
        if (parsed.weekKey === currentWeek && Array.isArray(parsed.completedDays)) {
          const cleaned = Array.from(
            new Set(parsed.completedDays.filter((d): d is WeekdayId => VALID_WEEKDAYS.has(d as WeekdayId))),
          );
          return { weekKey: currentWeek, completedDays: cleaned };
        }
      }
    }
  } catch {
    // ignore
  }
  return { weekKey: currentWeek, completedDays: [] };
}

export function saveWeeklyDayComplete(weekday: WeekdayId): WeeklyProgressState {
  const current = loadWeeklyProgress();
  const updatedDays = Array.from(new Set([...current.completedDays, weekday]));
  const next: WeeklyProgressState = {
    weekKey: current.weekKey,
    completedDays: updatedDays,
  };
  writeStorageItem(KEYS.weeklyRoutine, JSON.stringify(next));
  return next;
}

export function loadYogaWeeklyProgress(): WeeklyProgressState {
  const currentWeek = getCurrentIsoWeekKey();
  try {
    const raw = readStorageItem(KEYS.yogaWeekly);
    if (raw) {
      const parsedRaw: unknown = JSON.parse(raw);
      if (isPlainObject(parsedRaw)) {
        const parsed = parsedRaw as Partial<WeeklyProgressState>;
        if (parsed.weekKey === currentWeek && Array.isArray(parsed.completedDays)) {
          const cleaned = Array.from(
            new Set(parsed.completedDays.filter((d): d is WeekdayId => VALID_WEEKDAYS.has(d as WeekdayId))),
          );
          return { weekKey: currentWeek, completedDays: cleaned };
        }
      }
    }
  } catch {
    // ignore
  }
  return { weekKey: currentWeek, completedDays: [] };
}

export function saveYogaWeeklyDayComplete(weekday: WeekdayId): WeeklyProgressState {
  const current = loadYogaWeeklyProgress();
  const updatedDays = Array.from(new Set([...current.completedDays, weekday]));
  const next: WeeklyProgressState = {
    weekKey: current.weekKey,
    completedDays: updatedDays,
  };
  writeStorageItem(KEYS.yogaWeekly, JSON.stringify(next));
  return next;
}

export function loadOverloadLevel(): ProgressiveOverloadLevel {
  const val = readStorageItem(KEYS.overloadLevel);
  if (val === 'week1_2' || val === 'week3_4' || val === 'month2_plus') {
    return val;
  }
  return 'week1_2';
}

export function saveOverloadLevel(level: ProgressiveOverloadLevel): void {
  writeStorageItem(KEYS.overloadLevel, level);
}

export function loadDailySteps(): number {
  const today = getLocalDateString(new Date());
  try {
    const raw = readStorageItem(KEYS.dailySteps);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Partial<DailyStepsRecord>;
    if (
      parsed?.date === today &&
      typeof parsed?.steps === 'number' &&
      Number.isFinite(parsed.steps) &&
      parsed.steps >= 0
    ) {
      return Math.round(parsed.steps);
    }
  } catch {
    // ignore malformed storage
  }
  return 0;
}

export function saveDailySteps(steps: number): number {
  const safeSteps = Math.max(0, Math.round(steps));
  const record: DailyStepsRecord = {
    date: getLocalDateString(new Date()),
    steps: safeSteps,
  };
  writeStorageItem(KEYS.dailySteps, JSON.stringify(record));
  return safeSteps;
}

export const FREE_COACH_DAILY_LIMIT = 3;
export const PRO_COACH_DAILY_LIMIT = 30;

export interface CoachDailyQuotaStatus {
  date: string;
  used: number;
  limit: number;
  remaining: number;
}

export function loadCoachDailyQuota(
  isPro: boolean,
  now: Date = new Date(),
  customLimits?: { freeLimit?: number; proLimit?: number },
): CoachDailyQuotaStatus {
  const today = getLocalDateString(now);
  const freeLimit =
    typeof customLimits?.freeLimit === 'number' &&
    Number.isFinite(customLimits.freeLimit) &&
    customLimits.freeLimit >= 1
      ? Math.min(100, Math.round(customLimits.freeLimit))
      : FREE_COACH_DAILY_LIMIT;
  const proLimit =
    typeof customLimits?.proLimit === 'number' &&
    Number.isFinite(customLimits.proLimit) &&
    customLimits.proLimit >= 1
      ? Math.min(500, Math.round(customLimits.proLimit))
      : PRO_COACH_DAILY_LIMIT;
  const limit = isPro ? proLimit : freeLimit;
  let used = 0;

  try {
    const raw = readStorageItem(KEYS.coachDailyQuota);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CoachDailyQuotaRecord>;
      if (
        parsed?.date === today &&
        typeof parsed?.used === 'number' &&
        Number.isFinite(parsed.used) &&
        parsed.used >= 0
      ) {
        used = Math.round(parsed.used);
      }
    }
  } catch {
    // ignore malformed storage
  }

  return {
    date: today,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export function consumeCoachDailyQuestion(
  isPro: boolean,
  now: Date = new Date(),
  customLimits?: { freeLimit?: number; proLimit?: number },
): CoachDailyQuotaStatus & { allowed: boolean } {
  const current = loadCoachDailyQuota(isPro, now, customLimits);
  if (current.used >= current.limit) {
    return { ...current, remaining: 0, allowed: false };
  }

  const nextUsed = current.used + 1;
  const record: CoachDailyQuotaRecord = {
    date: current.date,
    used: nextUsed,
  };
  writeStorageItem(KEYS.coachDailyQuota, JSON.stringify(record));

  return {
    allowed: true,
    date: current.date,
    used: nextUsed,
    limit: current.limit,
    remaining: Math.max(0, current.limit - nextUsed),
  };
}

export function loadUserName(): string | null {
  const raw = readStorageItem(KEYS.userName);
  if (!raw) return null;
  const cleaned = raw.trim().slice(0, 24);
  return cleaned.length > 0 ? cleaned : null;
}

export function saveUserName(name: string): string | null {
  const cleaned = name.trim().slice(0, 24);
  if (!cleaned) {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(KEYS.userName);
      } catch {
        // ignore storage restrictions
      }
    }
    return null;
  }
  writeStorageItem(KEYS.userName, cleaned);
  return cleaned;
}

export function loadRegisteredContact(): string | null {
  const raw = readStorageItem(KEYS.registeredContact);
  if (!raw) return null;
  const cleaned = raw.trim().slice(0, 120);
  return cleaned.length > 0 ? cleaned : null;
}

export function saveRegisteredContact(contact: string): string | null {
  const cleaned = contact.trim().slice(0, 120);
  if (!cleaned) return null;
  writeStorageItem(KEYS.registeredContact, cleaned);
  return cleaned;
}

export function loadSafetyConsentAccepted(): boolean {
  if (typeof window === 'undefined') return true;
  return readStorageItem(KEYS.safetyConsent) === 'accepted';
}

export function saveSafetyConsentAccepted(accepted: boolean): void {
  writeStorageItem(KEYS.safetyConsent, accepted ? 'accepted' : '');
}

/**
 * Clears ONLY stale transient caches (remote config cache, sessionStorage, CacheStorage,
 * speechSynthesis queue) while preserving 100% of user workout progress, streaks, weights,
 * plans, and Pro/VIP status, then reloads the app cleanly.
 */
export async function performSafeAutoRepairAndRefresh(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // ignore speech cancel errors
  }
  try {
    window.sessionStorage?.clear();
  } catch {
    // ignore sessionStorage restrictions
  }
  try {
    window.localStorage.removeItem('mhgt_remote_app_config');
  } catch {
    // ignore storage restrictions
  }
  try {
    if ('caches' in window && typeof window.caches?.keys === 'function') {
      const cacheNames = await window.caches.keys();
      await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
    }
  } catch {
    // ignore CacheStorage restrictions
  }
  window.location.reload();
}



