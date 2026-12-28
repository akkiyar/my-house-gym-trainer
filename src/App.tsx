import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedTrainer } from './components/AnimatedTrainer';
import { AskVoiceCoachModal } from './components/AskVoiceCoachModal';
import { BadgesModal } from './components/BadgesModal';
import { BmiToolModal } from './components/BmiToolModal';
import { BodyAgeModal } from './components/BodyAgeModal';
import { ComplianceHubModal } from './components/ComplianceHubModal';
import { CustomizeCoachDrawer } from './components/CustomizeCoachDrawer';
import { DailyStepsModal } from './components/DailyStepsModal';
import { ExerciseQueue } from './components/ExerciseQueue';
import { ExpressCombosPanel } from './components/ExpressCombosPanel';
import { FitnessGuidesModal } from './components/FitnessGuidesModal';
import { InjuryFilterBar } from './components/InjuryFilterBar';
import { JunkBurnExerciseId, JunkFoodBurnModal } from './components/JunkFoodBurnModal';
import { OwnerVipModal } from './components/OwnerVipModal';
import { PrivacyDisclaimerModal } from './components/PrivacyDisclaimerModal';
import { ProgressModal } from './components/ProgressModal';
import { ProSubscriptionModal } from './components/ProSubscriptionModal';
import { SafetyDisclaimerModal } from './components/SafetyDisclaimerModal';
import { SideNavDrawer } from './components/SideNavDrawer';
import { SponsoredAdModal } from './components/SponsoredAdModal';
import { SwitchRoutineModal } from './components/SwitchRoutineModal';
import { CycleCelebrationState, formatCycleLabel, ThirtyDayPlansPanel } from './components/ThirtyDayPlansPanel';
import { TopBar } from './components/TopBar';
import { TouchPushupModal } from './components/TouchPushupModal';
import { WeeklyRoutinePanel } from './components/WeeklyRoutinePanel';
import { WorkoutCompleteModal } from './components/WorkoutCompleteModal';
import { WorkoutControls } from './components/WorkoutControls';
import { WorkoutSummaryCard } from './components/WorkoutSummaryCard';
import { WomensSpecialPanel } from './components/WomensSpecialPanel';
import { YogaTimesPanel } from './components/YogaTimesPanel';
import { CompliancePageId, SUPPORT_CONTACT_EMAIL } from './data/compliancePages';
import { getExpressComboDef, getExpressComboExercises } from './data/expressCombos';
import { FITNESS_GUIDES } from './data/fitnessGuides';
import {
  NO_EQUIP_35M_REST_SECONDS,
  NO_EQUIP_35M_ROUNDS,
  NO_EQUIP_35M_WORK_SECONDS,
  NO_EQUIPMENT_35M_EXERCISES,
} from './data/noEquipment35m';
import { getPlanDaySchedule, isPlanDayProLocked, isPlanRestDay } from './data/plans';
import { EXERCISES, LANGUAGE_PACKS } from './data/translations';
import { getTodayWeekdayId, getWeeklyDaySchedule } from './data/weeklyRoutine';
import { WARMUP_EXERCISES } from './data/warmupRoutine';
import { getWomensSubCategoryExercises } from './data/womensRoutine';
import { getYogaSchedule, YOGA_POSES } from './data/yogaRoutine';
import {
  BeatTrackId,
  BillingCycle,
  BmiProfile,
  BodyAgeProfile,
  CloudProPassRecord,
  CoachCustomization,
  EquipmentCategory,
  ExerciseDefinition,
  ExerciseId,
  ExpressComboId,
  InjuryMode,
  LanguageCode,
  MuscleGroup,
  PaidPlanTier,
  PlanId,
  ProgramFilter,
  ProgressiveOverloadLevel,
  RemoteAppConfig,
  SessionMode,
  StoredPlansState,
  StreakData,
  SubscriptionModalContext,
  SubscriptionState,
  SubscriptionTier,
  WeekdayId,
  WeeklyProgressState,
  WeightEntry,
  WomensSubCategoryId,
  WorkoutPhase,
  YogaViewMode,
} from './types/workout';
import {
  clearSubscriptionStorage,
  loadBeatTrack,
  loadBmiProfile,
  loadBodyAgeProfile,
  loadCoachCustomization,
  loadLanguage,
  loadOverloadLevel,
  loadSafetyConsentAccepted,
  loadStoredPlansState,
  loadStreakData,
  loadSubscriptionState,
  loadUserName,
  loadWeeklyProgress,
  loadWeightEntries,
  loadYogaWeeklyProgress,
  recordWorkoutCompletion,
  saveActivePlanSelection,
  saveBeatTrack,
  saveBmiProfile,
  saveBodyAgeProfile,
  saveCoachCustomization,
  saveLanguage,
  saveOverloadLevel,
  savePlanDayComplete,
  saveSafetyConsentAccepted,
  saveSubscriptionState,
  saveUserName,
  saveWeeklyDayComplete,
  saveWeightEntries,
  saveYogaWeeklyDayComplete,
} from './utils/storage';
import { formatSetsRepsLabel, getDumbbellWeightBadge, OVERLOAD_SPEC_MAP } from './utils/dumbbellWeights';
import {
  activateFriendVipViaApi,
  attachProductionProtection,
  consumeProActivationUrlToken,
  getOrCreateDeviceId,
  OWNER_MASTER_CODE,
  syncVipRegistryFromRemote,
  UrlActivationToken,
  verifyStartupVipAccess,
  verifyVipWithServerOnStartup,
} from './utils/proSecurity';
import {
  fetchRemoteConfigFromServer,
  isDeviceBlocked,
  loadRemoteConfig,
} from './utils/remoteConfig';
import { SpeechTelemetry, voiceCoach } from './utils/voiceCoach';
import { workoutBeats } from './utils/workoutBeats';

const INITIAL_TELEMETRY: SpeechTelemetry = {
  active: false,
  level: 0,
  viseme: 'rest',
  charRatio: 0,
};

const CORE_STANDARD_IDS = new Set([
  'jumping_jacks',
  'push_ups',
  'squats',
  'high_knees',
  'reverse_lunges',
  'plank_hold',
  'russian_twists',
  'bicycle_crunches',
  'glute_bridges',
  'cobra_stretch',
]);

const LOW_ENERGY_IDS = new Set([
  'standing_arm_jacks',
  'glute_bridges',
  'bird_dog',
  'standing_calf_raises',
]);

function getModeTimings(mode: SessionMode) {
  if (mode === 'express') {
    return { workSeconds: 15, restSeconds: 8, stretchSeconds: 10 };
  }
  if (mode === 'low_energy') {
    return { workSeconds: 20, restSeconds: 10, stretchSeconds: 15 };
  }
  return { workSeconds: 30, restSeconds: 15, stretchSeconds: 20 };
}

function getEffectiveWorkSeconds(
  exercise: ExerciseDefinition | undefined,
  category: EquipmentCategory,
  mode: SessionMode,
  fallbackWorkSeconds: number,
): number {
  if (category === 'no_equipment') {
    return NO_EQUIP_35M_WORK_SECONDS;
  }
  if (category === 'warmup_routine' && exercise) {
    return mode === 'express' ? 15 : exercise.workSeconds;
  }
  if (
    (category === 'yoga_times' ||
      category === 'womens_special' ||
      category === 'express_30m') &&
    exercise
  ) {
    if (mode === 'express') {
      return Math.max(15, Math.round(exercise.workSeconds * 0.6));
    }
    return exercise.workSeconds;
  }
  return fallbackWorkSeconds;
}

function getProModalContext(category: EquipmentCategory): SubscriptionModalContext {
  if (category === 'yoga_times') return 'yoga';
  if (category === 'womens_special') return 'womens';
  if (category === 'express_30m') return 'express';
  return 'gym';
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(loadLanguage);
  const [userName, setUserName] = useState<string | null>(loadUserName);
  const [equipmentCategory, setEquipmentCategory] = useState<EquipmentCategory>('all');
  const [filter, setFilter] = useState<ProgramFilter>('all');
  const [injuryMode, setInjuryMode] = useState<InjuryMode>('none');
  const [sessionMode, setSessionMode] = useState<SessionMode>('standard');
  const [overloadLevel, setOverloadLevel] = useState<ProgressiveOverloadLevel>(loadOverloadLevel);
  const [phase, setPhase] = useState<WorkoutPhase>('ready');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [noEquipRound, setNoEquipRound] = useState(1);
  const pendingNextRoundRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isBeatsOn, setIsBeatsOn] = useState(false);
  const [beatTrack, setBeatTrack] = useState<BeatTrackId>(loadBeatTrack);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [telemetry, setTelemetry] = useState<SpeechTelemetry>(INITIAL_TELEMETRY);
  const [adaptationNote, setAdaptationNote] = useState<string | null>(null);
  const [remoteConfig, setRemoteConfig] = useState<RemoteAppConfig>(loadRemoteConfig);
  const currentDeviceId = useMemo(() => getOrCreateDeviceId(), []);
  const isDeviceRestricted = isDeviceBlocked(currentDeviceId, remoteConfig.blockedDevices);

  const [urlActivationToken] = useState<UrlActivationToken>(() => consumeProActivationUrlToken());
  const [securityNotice, setSecurityNotice] = useState<
    | 'protected'
    | 'vip_activated'
    | 'owner_activated'
    | 'vip_device_locked'
    | 'vip_expired'
    | 'device_blocked'
    | null
  >(() => {
    if (isDeviceBlocked(getOrCreateDeviceId(), loadRemoteConfig().blockedDevices)) {
      return 'device_blocked';
    }
    if (urlActivationToken?.type === 'owner') {
      return 'owner_activated';
    }
    const existingSub = loadSubscriptionState();
    if (
      !existingSub.isOwner &&
      existingSub.expiresAt &&
      Number.isFinite(Date.parse(existingSub.expiresAt)) &&
      Date.parse(existingSub.expiresAt) <= Date.now()
    ) {
      return 'vip_expired';
    }
    return null;
  });
  const [subscription, setSubscription] = useState<SubscriptionState>(() => {
    const initialBlocked = isDeviceBlocked(getOrCreateDeviceId(), loadRemoteConfig().blockedDevices);
    if (initialBlocked) {
      const current = loadSubscriptionState();
      const revokedState: SubscriptionState = {
        ...current,
        isPro: false,
        tier: 'free',
        activatedVipCode: null,
        ownerFreePreview: false,
      };
      saveSubscriptionState(revokedState);
      return revokedState;
    }
    if (urlActivationToken?.type !== 'owner') {
      verifyStartupVipAccess();
    }
    return loadSubscriptionState();
  });
  const hasGymPro =
    subscription.isPro &&
    (subscription.tier === 'gym_pro' || subscription.tier === 'vip_bundle');
  const hasYogaPro =
    subscription.isPro &&
    (subscription.tier === 'yoga_premium' || subscription.tier === 'vip_bundle');
  const hasAnyPaid = subscription.isPro && subscription.tier !== 'free';
  const hasEffectivePro =
    equipmentCategory === 'yoga_times'
      ? hasYogaPro
      : equipmentCategory === 'womens_special' || equipmentCategory === 'express_30m'
        ? hasAnyPaid
        : hasGymPro;

  const [streakData, setStreakData] = useState<StreakData>(() => {
    const initialSub = loadSubscriptionState();
    return loadStreakData(initialSub.isPro && initialSub.tier !== 'free');
  });
  const [customization, setCustomization] = useState<CoachCustomization>(loadCoachCustomization);
  const [womensCoachOverride, setWomensCoachOverride] = useState<'male' | 'female' | null>(null);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>(loadWeightEntries);
  const [bmiProfile, setBmiProfile] = useState<BmiProfile | null>(loadBmiProfile);
  const [bodyAgeProfile, setBodyAgeProfile] = useState<BodyAgeProfile | null>(loadBodyAgeProfile);
  const [plansState, setPlansState] = useState<StoredPlansState>(loadStoredPlansState);
  const [cycleCelebration, setCycleCelebration] = useState<CycleCelebrationState | null>(null);
  const todayWeekday = useMemo(() => getTodayWeekdayId(), []);
  const [selectedWeekday, setSelectedWeekday] = useState<WeekdayId>(() => getTodayWeekdayId());
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgressState>(loadWeeklyProgress);
  const [yogaViewMode, setYogaViewMode] = useState<YogaViewMode>('all_poses');
  const [yogaWeeklyProgress, setYogaWeeklyProgress] = useState<WeeklyProgressState>(loadYogaWeeklyProgress);
  const [womensSubCategory, setWomensSubCategory] =
    useState<WomensSubCategoryId>('toning_sculpting');
  const [expressComboId, setExpressComboId] =
    useState<ExpressComboId>('full_body_transform');

  const selectedPlanId = plansState.activePlanId;
  const selectedPlanDay = plansState.activeDay;
  const planProgress = plansState.plans;

  const [isBadgesOpen, setIsBadgesOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [isBmiOpen, setIsBmiOpen] = useState(false);
  const [isBodyAgeOpen, setIsBodyAgeOpen] = useState(false);
  const [isJunkFoodOpen, setIsJunkFoodOpen] = useState(false);
  const [isTouchPushupOpen, setIsTouchPushupOpen] = useState(false);
  const [isDailyStepsOpen, setIsDailyStepsOpen] = useState(false);
  const [isAskCoachOpen, setIsAskCoachOpen] = useState(false);
  const [pendingBurnExerciseId, setPendingBurnExerciseId] = useState<JunkBurnExerciseId | null>(null);
  const [sponsoredAdMode, setSponsoredAdMode] = useState<'halftime' | 'complete' | null>(null);
  const halfTimeAdShownRef = useRef(false);
  const pendingHalfTimeNextIndexRef = useRef<number | null>(null);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(
    () => urlActivationToken?.type === 'owner',
  );
  const [proModalContext, setProModalContext] = useState<SubscriptionModalContext>('gym');
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [privacyModalSection, setPrivacyModalSection] = useState<'privacy' | 'disclaimer' | null>(null);
  const [isGuidesModalOpen, setIsGuidesModalOpen] = useState(false);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [isComplianceOpen, setIsComplianceOpen] = useState(false);
  const [complianceInitialPage, setComplianceInitialPage] = useState<CompliancePageId>('about');
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);
  const [hasAcceptedSafety, setHasAcceptedSafety] = useState<boolean>(() =>
    loadSafetyConsentAccepted(),
  );

  const handleAcceptSafetyConsent = useCallback(() => {
    saveSafetyConsentAccepted(true);
    setHasAcceptedSafety(true);
  }, []);

  const openCompliancePage = useCallback((page: CompliancePageId) => {
    setComplianceInitialPage(page);
    setIsComplianceOpen(true);
  }, []);

  const openGuideArticle = useCallback((guideId: string | null = null) => {
    setActiveGuideId(guideId);
    setIsGuidesModalOpen(true);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openProModalFor = useCallback((ctx: SubscriptionModalContext) => {
    setProModalContext(ctx);
    setIsProModalOpen(true);
  }, []);

  const pack = LANGUAGE_PACKS[language];
  const {
    workSeconds: roundWorkSeconds,
    restSeconds: roundRestSeconds,
    stretchSeconds: roundStretchSeconds,
  } = useMemo(() => getModeTimings(sessionMode), [sessionMode]);

  const isPlansView = equipmentCategory === 'plans_30d';
  const isPlanDayLocked = isPlansView && !hasGymPro && isPlanDayProLocked(selectedPlanId, selectedPlanDay);
  const isPlanRest = isPlansView && isPlanRestDay(selectedPlanDay);
  const isWeeklyView = equipmentCategory === 'weekly_routine';
  const isWeeklyRest = isWeeklyView && selectedWeekday === 'sun';
  const isYogaWeeklyLocked =
    equipmentCategory === 'yoga_times' && yogaViewMode !== 'all_poses' && !hasYogaPro;
  const isAnyRestView = isPlanRest || isWeeklyRest;

  const activeExercises = useMemo(() => {
    if (equipmentCategory === 'warmup_routine') {
      return WARMUP_EXERCISES;
    }
    if (equipmentCategory === 'yoga_times') {
      return getYogaSchedule(yogaViewMode);
    }
    if (equipmentCategory === 'womens_special') {
      return getWomensSubCategoryExercises(womensSubCategory);
    }
    if (equipmentCategory === 'express_30m') {
      return getExpressComboExercises(expressComboId);
    }
    if (equipmentCategory === 'plans_30d') {
      return getPlanDaySchedule(selectedPlanId, selectedPlanDay, injuryMode);
    }
    if (equipmentCategory === 'weekly_routine') {
      return getWeeklyDaySchedule(selectedWeekday, injuryMode);
    }
    if (equipmentCategory === 'no_equipment') {
      const safePool = NO_EQUIPMENT_35M_EXERCISES.filter(
        (ex) => injuryMode === 'none' || !ex.contraindications.includes(injuryMode),
      );
      if (filter === 'pro') {
        const proPool = safePool.filter((ex) => ex.isPro);
        return proPool.length > 0 ? proPool : NO_EQUIPMENT_35M_EXERCISES.filter((ex) => ex.isPro);
      }
      if (filter === 'all') return safePool;
      const catFiltered = safePool.filter((ex) => ex.category === filter);
      return catFiltered.length > 0 ? catFiltered : safePool;
    }

    const matchesEquipment = (ex: ExerciseDefinition) =>
      equipmentCategory === 'all' ||
      (equipmentCategory === 'free_exercises' ? !ex.isPro : ex.equipment === equipmentCategory);

    if (sessionMode === 'low_energy' && equipmentCategory !== 'dumbbells') {
      if (filter === 'pro' && equipmentCategory !== 'free_exercises') {
        return EXERCISES.filter(
          (ex) =>
            ex.isPro &&
            matchesEquipment(ex) &&
            (injuryMode === 'none' || !ex.contraindications.includes(injuryMode)),
        );
      }
      const gentlePool = EXERCISES.filter(
        (ex) =>
          matchesEquipment(ex) &&
          LOW_ENERGY_IDS.has(ex.id) &&
          (injuryMode === 'none' || !ex.contraindications.includes(injuryMode)),
      );
      if (filter === 'cardio' || filter === 'strength') {
        const filteredGentle = gentlePool.filter((ex) => ex.category === filter);
        return filteredGentle.length > 0 ? filteredGentle : gentlePool;
      }
      return gentlePool;
    }

    if (filter === 'pro' && equipmentCategory !== 'free_exercises') {
      const proPool = EXERCISES.filter(
        (ex) =>
          ex.isPro &&
          matchesEquipment(ex) &&
          (injuryMode === 'none' || !ex.contraindications.includes(injuryMode)),
      );
      if (proPool.length > 0) return proPool;
      return EXERCISES.filter((ex) => ex.isPro && matchesEquipment(ex));
    }

    const pool = EXERCISES.filter((ex) => {
      if (!matchesEquipment(ex)) return false;
      if (injuryMode !== 'none' && ex.contraindications.includes(injuryMode)) {
        return false;
      }
      if (ex.equipment === 'no_equipment' && injuryMode === 'none') {
        return CORE_STANDARD_IDS.has(ex.id) || Boolean(ex.isPro);
      }
      return true;
    });

    if (filter === 'all') return pool;
    const catFiltered = pool.filter((ex) => ex.category === filter);
    return catFiltered.length > 0 ? catFiltered : pool;
  }, [equipmentCategory, womensSubCategory, expressComboId, selectedPlanId, selectedPlanDay, selectedWeekday, yogaViewMode, filter, injuryMode, sessionMode]);

  const safeIndex = Math.min(currentIndex, Math.max(0, activeExercises.length - 1));
  const currentExercise = activeExercises[safeIndex] ?? EXERCISES[0];
  const currentWorkSeconds = getEffectiveWorkSeconds(
    currentExercise,
    equipmentCategory,
    sessionMode,
    roundWorkSeconds,
  );
  const currentRestSeconds =
    equipmentCategory === 'no_equipment'
      ? NO_EQUIP_35M_REST_SECONDS
      : equipmentCategory === 'express_30m' && sessionMode === 'standard'
        ? currentExercise.restSeconds
        : roundRestSeconds;
  const isWeeklyAllProLocked =
    isWeeklyView &&
    !hasGymPro &&
    activeExercises.length > 0 &&
    activeExercises.every((ex) => Boolean(ex.isPro));
  const overloadSpec = OVERLOAD_SPEC_MAP[overloadLevel];
  const isRepBased = !isAnyRestView && Boolean(currentExercise.repsSpec);
  const totalSets = currentExercise.repsSpec
    ? equipmentCategory === 'womens_special' || equipmentCategory === 'express_30m'
      ? currentExercise.repsSpec.sets
      : overloadSpec.sets
    : 1;
  const repsCount = currentExercise.repsSpec
    ? equipmentCategory === 'womens_special' || equipmentCategory === 'express_30m'
      ? currentExercise.repsSpec.reps
      : overloadSpec.reps
    : 0;

  const findNextPlayableIndex = useCallback(
    (
      startIdx: number,
      list: ExerciseDefinition[] = activeExercises,
      unlocked: boolean = hasEffectivePro,
    ): number => {
      if (isPlanDayLocked || isYogaWeeklyLocked) return -1;
      for (let i = startIdx; i < list.length; i += 1) {
        if (!list[i].isPro || unlocked) {
          return i;
        }
      }
      return -1;
    },
    [activeExercises, hasEffectivePro, isPlanDayLocked, isYogaWeeklyLocked],
  );

  const nextPlayableIndex = findNextPlayableIndex(safeIndex + 1, activeExercises, hasEffectivePro);
  const nextExercise = nextPlayableIndex !== -1 ? activeExercises[nextPlayableIndex] : undefined;

  const currentCopy = currentExercise.translations[language];
  const nextCopy = nextExercise?.translations[language];

  const stateRef = useRef({
    language,
    phase,
    isPaused,
    injuryMode,
    isPro: hasEffectivePro,
    hasAnyPaid,
    freeAdsEnabled: remoteConfig.freeAdsEnabled,
    equipmentCategory,
    sessionMode,
    selectedPlanId,
    selectedPlanDay,
    selectedWeekday,
    yogaViewMode,
    isPlanDayLocked,
    isYogaWeeklyLocked,
    isPlanRest,
    isWeeklyRest,
    isRepBased,
    overloadLevel,
    currentSet,
    totalSets,
    noEquipRound,
    safeIndex,
    activeExercises,
    currentExercise,
    nextExercise,
    currentWorkSeconds,
    roundWorkSeconds,
    roundRestSeconds,
    roundStretchSeconds,
  });
  stateRef.current = {
    language,
    phase,
    isPaused,
    injuryMode,
    isPro: hasEffectivePro,
    hasAnyPaid,
    freeAdsEnabled: remoteConfig.freeAdsEnabled,
    equipmentCategory,
    sessionMode,
    selectedPlanId,
    selectedPlanDay,
    selectedWeekday,
    yogaViewMode,
    isPlanDayLocked,
    isYogaWeeklyLocked,
    isPlanRest,
    isWeeklyRest,
    isRepBased,
    overloadLevel,
    currentSet,
    totalSets,
    noEquipRound,
    safeIndex,
    activeExercises,
    currentExercise,
    nextExercise,
    currentWorkSeconds,
    roundWorkSeconds,
    roundRestSeconds,
    roundStretchSeconds,
  };

  useEffect(() => {
    const unsubscribe = voiceCoach.subscribe((next) => {
      setTelemetry((prev) =>
        !next.active &&
        !prev.active &&
        prev.level === 0 &&
        prev.viseme === 'rest' &&
        prev.charRatio === 0
          ? prev
          : next,
      );
    });
    return () => {
      unsubscribe();
      voiceCoach.stop();
      workoutBeats.stop();
    };
  }, []);

  // Automatically duck background beats whenever the coach speaks aloud
  useEffect(() => {
    workoutBeats.setDucking(telemetry.active && !isMuted);
  }, [telemetry.active, isMuted]);

  useEffect(() => {
    document.documentElement.lang = pack.locale;
    document.title = pack.brandName;
    saveLanguage(language);
  }, [language, pack.brandName, pack.locale]);

  useEffect(() => {
    return attachProductionProtection(() => {
      setSecurityNotice('protected');
    });
  }, []);

  useEffect(() => {
    if (!isDeviceRestricted) return;
    setSubscription((prev) => {
      if (!prev.isPro && prev.tier === 'free' && !prev.activatedVipCode) {
        return prev;
      }
      const next: SubscriptionState = {
        ...prev,
        isPro: false,
        tier: 'free',
        activatedVipCode: null,
        ownerFreePreview: false,
      };
      saveSubscriptionState(next);
      return next;
    });
    setStreakData(loadStreakData(false));
    setSecurityNotice('device_blocked');
  }, [isDeviceRestricted]);

  useEffect(() => {
    let active = true;

    const runStartupChecks = async () => {
      const fetchedConfig = await fetchRemoteConfigFromServer();
      if (!active) return;

      const effectiveConfig = fetchedConfig ?? loadRemoteConfig();
      if (fetchedConfig) {
        setRemoteConfig(fetchedConfig);
      }

      if (isDeviceBlocked(currentDeviceId, effectiveConfig.blockedDevices)) {
        const current = loadSubscriptionState();
        const revokedState: SubscriptionState = {
          ...current,
          isPro: false,
          tier: 'free',
          activatedVipCode: null,
          ownerFreePreview: false,
        };
        saveSubscriptionState(revokedState);
        setSubscription(revokedState);
        setStreakData(loadStreakData(false));
        setSecurityNotice('device_blocked');
        return;
      }

      if (urlActivationToken?.type === 'pending_vip') {
        const res = await activateFriendVipViaApi(urlActivationToken.code);
        if (!active) return;
        const updated = loadSubscriptionState();
        setSubscription(updated);
        setStreakData(loadStreakData(updated.isPro && updated.tier !== 'free'));
        if (res.allowed) {
          setSponsoredAdMode(null);
          setSecurityNotice('vip_activated');
        } else if (res.reason === 'DEVICE_LOCKED') {
          setSecurityNotice('vip_device_locked');
        } else if (res.reason === 'EXPIRED') {
          setSecurityNotice('vip_expired');
        }
        return;
      }

      const verifyRes = await verifyVipWithServerOnStartup();
      if (!active) return;
      if (verifyRes.revoked) {
        const updated = loadSubscriptionState();
        setSubscription(updated);
        setStreakData(loadStreakData(updated.isPro && updated.tier !== 'free'));
        if (verifyRes.reason === 'DEVICE_LOCKED') {
          setSecurityNotice('vip_device_locked');
        } else if (verifyRes.reason === 'EXPIRED') {
          setSecurityNotice('vip_expired');
        }
      }

      const syncRes = await syncVipRegistryFromRemote();
      if (!active || !syncRes.revoked) return;
      const updated = loadSubscriptionState();
      setSubscription(updated);
      setStreakData(loadStreakData(updated.isPro && updated.tier !== 'free'));
    };

    void runStartupChecks();
    return () => {
      active = false;
    };
  }, [urlActivationToken, currentDeviceId]);

  useEffect(() => {
    if (!securityNotice) return;
    const duration = securityNotice === 'vip_expired' ? 6000 : 3200;
    const timer = window.setTimeout(() => {
      setSecurityNotice(null);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [securityNotice]);

  const speakExplanationFor = useCallback(
    (exerciseIdx: number, langCode: LanguageCode) => {
      const latestState = stateRef.current;
      const list = latestState.activeExercises;
      const ex = list[exerciseIdx] ?? list[0];
      if (!ex || (ex.isPro && !latestState.isPro)) return;

      const langPack = LANGUAGE_PACKS[langCode];
      const copy = ex.translations[langCode];
      const repsClause = ex.repsSpec
        ? latestState.equipmentCategory === 'womens_special' ||
          latestState.equipmentCategory === 'express_30m'
          ? ` ${langPack.ui.setsRepsTemplate
              .replace('{sets}', String(ex.repsSpec.sets))
              .replace('{reps}', String(ex.repsSpec.reps))}.`
          : ` ${formatSetsRepsLabel(langPack.ui, latestState.overloadLevel)}.`
        : '';
      const weightCue = ex.equipment === 'dumbbells' ? ` ${langPack.ui.dumbbellVoiceWeightCue}` : '';
      const spokenText = `${copy.name}.${repsClause}${weightCue} ${copy.tips[0]} ${copy.tips[1]}`;

      voiceCoach.speak({
        text: spokenText,
        lang: langCode,
        locale: langPack.locale,
        clipKey: `${ex.id}_intro`,
        driveLipSync: true,
        postSpeechDelayMs: 1000,
        onComplete: () => {
          const latest = stateRef.current;
          if (latest.phase === 'explaining' && !latest.isPaused && (!ex.isPro || latest.isPro)) {
            voiceCoach.playTone('go');
            setPhase('workout');
            setSecondsLeft(
              getEffectiveWorkSeconds(
                ex,
                latest.equipmentCategory,
                latest.sessionMode,
                latest.roundWorkSeconds,
              ),
            );
          }
        },
      });
    },
    [],
  );

  const beginExplaining = useCallback(
    (exerciseIdx: number, langOverride?: LanguageCode) => {
      const latest = stateRef.current;
      const list = latest.activeExercises;
      const clampedIdx = Math.max(0, Math.min(exerciseIdx, list.length - 1));
      const ex = list[clampedIdx];
      if (!ex) return;

      if (latest.isPlanDayLocked || latest.isYogaWeeklyLocked || (ex.isPro && !latest.isPro)) {
        voiceCoach.stop();
        setPhase('ready');
        setIsPaused(false);
        openProModalFor(getProModalContext(latest.equipmentCategory));
        return;
      }

      const activeLang = langOverride ?? latest.language;
      setAdaptationNote(null);
      setCurrentIndex(clampedIdx);
      setCurrentSet(1);
      setIsPaused(false);
      setPhase('explaining');
      setSecondsLeft(
        getEffectiveWorkSeconds(
          ex,
          latest.equipmentCategory,
          latest.sessionMode,
          latest.roundWorkSeconds,
        ),
      );

      speakExplanationFor(clampedIdx, activeLang);
    },
    [openProModalFor, speakExplanationFor],
  );

  const beginWarmup = useCallback(
    (langOverride?: LanguageCode) => {
      const latest = stateRef.current;
      const activeLang = langOverride ?? latest.language;
      const langPack = LANGUAGE_PACKS[activeLang];
      const firstPlayable = findNextPlayableIndex(0, latest.activeExercises, latest.isPro);
      halfTimeAdShownRef.current = false;
      pendingHalfTimeNextIndexRef.current = null;
      setSponsoredAdMode(null);
      setAdaptationNote(null);
      setCurrentIndex(firstPlayable !== -1 ? firstPlayable : 0);
      setCurrentSet(1);
      setIsPaused(false);
      setPhase('warmup');
      setSecondsLeft(latest.roundStretchSeconds);
      voiceCoach.playTone('go');
      voiceCoach.speak({
        text: langPack.ui.warmupBenefitSpeech,
        lang: activeLang,
        locale: langPack.locale,
        clipKey: 'warmup_stretch',
        driveLipSync: true,
      });
    },
    [findNextPlayableIndex],
  );

  const beginCooldown = useCallback((langOverride?: LanguageCode) => {
    const latest = stateRef.current;
    const activeLang = langOverride ?? latest.language;
    const langPack = LANGUAGE_PACKS[activeLang];
    setAdaptationNote(null);
    setIsPaused(false);
    setPhase('cooldown');
    setSecondsLeft(latest.roundStretchSeconds);
    voiceCoach.playTone('rest');
    voiceCoach.speak({
      text: langPack.ui.cooldownBenefitSpeech,
      lang: activeLang,
      locale: langPack.locale,
      clipKey: 'cooldown_stretch',
      driveLipSync: true,
    });
  }, []);

  const speakRestCue = useCallback((nextIdx: number, langCode: LanguageCode) => {
    const list = stateRef.current.activeExercises;
    const nextEx = list[nextIdx];
    if (!nextEx) return;
    const langPack = LANGUAGE_PACKS[langCode];
    const nextExCopy = nextEx.translations[langCode];

    voiceCoach.speak({
      text: `${langPack.ui.restSpeechPrefix} ${nextExCopy.name}`,
      lang: langCode,
      locale: langPack.locale,
      clipKey: 'rest_cue',
      driveLipSync: true,
    });
  }, []);

  const enterCompleted = useCallback((langCode: LanguageCode) => {
    voiceCoach.playTone('done');
    setPhase('completed');
    setIsPaused(false);
    setSecondsLeft(0);
    if (stateRef.current.hasAnyPaid || !stateRef.current.freeAdsEnabled) {
      setSponsoredAdMode(null);
      setIsCompleteModalOpen(true);
    } else {
      setIsCompleteModalOpen(false);
      setSponsoredAdMode('complete');
    }

    const updatedStreak = recordWorkoutCompletion(
      stateRef.current.injuryMode !== 'none',
      stateRef.current.hasAnyPaid,
    );
    setStreakData(updatedStreak);

    const langPack = LANGUAGE_PACKS[langCode];
    let completionSpeech = `${langPack.ui.completedTitle}. ${langPack.ui.completedSubtitle}`;

    if (stateRef.current.equipmentCategory === 'plans_30d') {
      const finishedPlanId = stateRef.current.selectedPlanId;
      const finishedDay = stateRef.current.selectedPlanDay;
      const result = savePlanDayComplete(finishedPlanId, finishedDay);
      setPlansState(result.state);

      if (result.cycledTo && result.cycledFrom) {
        setCycleCelebration({
          planId: finishedPlanId,
          completedCycle: result.cycledFrom,
          newCycle: result.cycledTo,
        });
        completionSpeech = langPack.ui.planCycleCongratsSpeech
          .replace('{prevCycle}', String(result.cycledFrom))
          .replace('{cycle}', String(result.cycledTo));
      } else {
        setCycleCelebration(null);
      }
    } else if (stateRef.current.equipmentCategory === 'weekly_routine') {
      setWeeklyProgress(saveWeeklyDayComplete(stateRef.current.selectedWeekday));
    } else if (
      stateRef.current.equipmentCategory === 'yoga_times' &&
      stateRef.current.yogaViewMode !== 'all_poses'
    ) {
      setYogaWeeklyProgress(saveYogaWeeklyDayComplete(stateRef.current.yogaViewMode));
    }

    voiceCoach.speak({
      text: completionSpeech,
      lang: langCode,
      locale: langPack.locale,
      clipKey: 'session_complete',
      driveLipSync: true,
    });
  }, []);

  const lastTickCueRef = useRef<string>('');

  // Warm-up (20s), Workout (30s), Rest (15s), Cool-down (20s) 1-second timer engine
  useEffect(() => {
    if (
      isPaused ||
      (phase !== 'warmup' && phase !== 'workout' && phase !== 'rest' && phase !== 'cooldown')
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (phase === 'workout' && stateRef.current.isRepBased) {
        return;
      }
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, isPaused]);

  // Trigger voice cues and countdown ticks strictly once per second transition (pure state updaters above)
  useEffect(() => {
    if (isPaused) return;
    if (phase !== 'warmup' && phase !== 'workout' && phase !== 'rest' && phase !== 'cooldown') {
      lastTickCueRef.current = '';
      return;
    }
    if (phase === 'workout' && isRepBased) return;
    if (secondsLeft <= 0) return;

    const cueKey = `${phase}-${safeIndex}-${secondsLeft}`;
    if (lastTickCueRef.current === cueKey) return;
    lastTickCueRef.current = cueKey;

    if (phase === 'workout') {
      if (secondsLeft >= currentWorkSeconds) return;
      const lp = LANGUAGE_PACKS[language];
      const midSecond = Math.floor(currentWorkSeconds / 2);

      if (currentWorkSeconds >= 20 && secondsLeft === midSecond) {
        const copy = currentExercise.translations[language];
        voiceCoach.speak({
          text: copy.midCue,
          lang: language,
          locale: lp.locale,
          clipKey: `${currentExercise.id}_mid`,
          driveLipSync: true,
        });
      } else if (secondsLeft === 5) {
        voiceCoach.speak({
          text: lp.ui.finalFiveCue,
          lang: language,
          locale: lp.locale,
          clipKey: 'final_five_boost',
          driveLipSync: true,
          rate: language === 'zh' ? 1.12 : 1.18,
          pitch: 1.16,
        });
      } else if (secondsLeft <= 3) {
        voiceCoach.playTone('tick');
      }
    } else {
      const phaseTotal = phase === 'rest' ? currentRestSeconds : roundStretchSeconds;
      if (secondsLeft < phaseTotal && secondsLeft <= 3) {
        voiceCoach.playTone('tick');
      }
    }
  }, [
    secondsLeft,
    phase,
    isPaused,
    isRepBased,
    safeIndex,
    currentWorkSeconds,
    currentRestSeconds,
    roundStretchSeconds,
    language,
    currentExercise,
  ]);

  const finishCurrentExercise = useCallback(
    (nextPlayable: number) => {
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.add(currentExercise.id);
        return next;
      });

      if (nextPlayable === -1) {
        if (
          stateRef.current.equipmentCategory === 'no_equipment' &&
          stateRef.current.noEquipRound < NO_EQUIP_35M_ROUNDS
        ) {
          const roundRestartIdx = activeExercises.findIndex((ex) => !ex.isPro || hasEffectivePro);
          if (roundRestartIdx !== -1) {
            pendingNextRoundRef.current = true;
            voiceCoach.playTone('rest');
            setPhase('rest');
            setSecondsLeft(currentRestSeconds);
            speakRestCue(roundRestartIdx, language);
            return;
          }
        }
        beginCooldown(language);
        return;
      }

      let playablePosition = 0;
      let totalPlayableCount = 0;
      for (let i = 0; i < activeExercises.length; i += 1) {
        const item = activeExercises[i];
        if (item && (!item.isPro || hasEffectivePro)) {
          totalPlayableCount += 1;
          if (i <= safeIndex) {
            playablePosition += 1;
          }
        }
      }

      if (
        stateRef.current.freeAdsEnabled &&
        !hasAnyPaid &&
        totalPlayableCount >= 8 &&
        playablePosition === 5 &&
        !halfTimeAdShownRef.current
      ) {
        halfTimeAdShownRef.current = true;
        pendingHalfTimeNextIndexRef.current = nextPlayable;
        voiceCoach.stop();
        setPhase('rest');
        setSecondsLeft(currentRestSeconds);
        setIsPaused(true);
        setSponsoredAdMode('halftime');
        return;
      }

      voiceCoach.playTone('rest');
      setPhase('rest');
      setSecondsLeft(currentRestSeconds);
      speakRestCue(nextPlayable, language);
    },
    [
      currentExercise.id,
      safeIndex,
      activeExercises,
      hasEffectivePro,
      hasAnyPaid,
      currentRestSeconds,
      language,
      beginCooldown,
      speakRestCue,
    ],
  );

  // Reset half-time ad tracker whenever returning to ready state
  useEffect(() => {
    if (phase === 'ready') {
      halfTimeAdShownRef.current = false;
      pendingHalfTimeNextIndexRef.current = null;
      setSponsoredAdMode((prev) => (prev !== null ? null : prev));
    }
  }, [phase]);

  // Handle phase transitions when countdown reaches 0
  useEffect(() => {
    if (secondsLeft !== 0 || isPaused) return;
    if (phase === 'workout' && isRepBased) return;

    if (phase === 'warmup') {
      const firstPlayable = findNextPlayableIndex(0);
      if (firstPlayable !== -1) {
        beginExplaining(firstPlayable);
      } else {
        beginCooldown(language);
      }
    } else if (phase === 'workout') {
      finishCurrentExercise(findNextPlayableIndex(safeIndex + 1));
    } else if (phase === 'rest') {
      if (pendingNextRoundRef.current) {
        pendingNextRoundRef.current = false;
        const firstPlayable = findNextPlayableIndex(0);
        if (firstPlayable !== -1) {
          setNoEquipRound((prev) => Math.min(NO_EQUIP_35M_ROUNDS, prev + 1));
          setCompletedIds(new Set());
          beginExplaining(firstPlayable);
        } else {
          beginCooldown(language);
        }
        return;
      }
      const nextPlayable = findNextPlayableIndex(safeIndex + 1);
      if (nextPlayable !== -1) {
        beginExplaining(nextPlayable);
      } else {
        beginCooldown(language);
      }
    } else if (phase === 'cooldown') {
      enterCompleted(language);
    }
  }, [
    secondsLeft,
    isPaused,
    phase,
    isRepBased,
    safeIndex,
    language,
    findNextPlayableIndex,
    beginExplaining,
    beginCooldown,
    finishCurrentExercise,
    enterCompleted,
  ]);

  // Instant offline language switching
  const handleSelectLanguage = useCallback(
    (nextLang: LanguageCode) => {
      if (nextLang === language) return;
      setLanguage(nextLang);
      setAdaptationNote(null);

      const lp = LANGUAGE_PACKS[nextLang];
      if (phase === 'warmup' && !isPaused) {
        voiceCoach.speak({
          text: lp.ui.warmupBenefitSpeech,
          lang: nextLang,
          locale: lp.locale,
          clipKey: 'warmup_stretch',
          driveLipSync: true,
        });
      } else if (phase === 'cooldown' && !isPaused) {
        voiceCoach.speak({
          text: lp.ui.cooldownBenefitSpeech,
          lang: nextLang,
          locale: lp.locale,
          clipKey: 'cooldown_stretch',
          driveLipSync: true,
        });
      } else if (phase === 'explaining' && !isPaused) {
        speakExplanationFor(safeIndex, nextLang);
      } else if (phase === 'rest' && !isPaused && nextPlayableIndex !== -1) {
        speakRestCue(nextPlayableIndex, nextLang);
      } else if (phase === 'completed') {
        const speechText =
          equipmentCategory === 'plans_30d' && cycleCelebration
            ? lp.ui.planCycleCongratsSpeech
                .replace('{prevCycle}', String(cycleCelebration.completedCycle))
                .replace('{cycle}', String(cycleCelebration.newCycle))
            : `${lp.ui.completedTitle}. ${lp.ui.completedSubtitle}`;
        voiceCoach.speak({
          text: speechText,
          lang: nextLang,
          locale: lp.locale,
          clipKey: 'session_complete',
          driveLipSync: true,
        });
      } else {
        voiceCoach.stop();
      }
    },
    [
      language,
      phase,
      isPaused,
      safeIndex,
      nextPlayableIndex,
      equipmentCategory,
      cycleCelebration,
      speakExplanationFor,
      speakRestCue,
    ],
  );

  const handleSelectEquipmentCategory = useCallback(
    (nextCategory: EquipmentCategory) => {
      if (nextCategory === equipmentCategory) return;
      setEquipmentCategory(nextCategory);
      setFilter('all');

      if (nextCategory === 'weekly_routine') {
        setSelectedWeekday(todayWeekday);
      }
      if (nextCategory !== 'womens_special') {
        setWomensCoachOverride(null);
      }

      let nextMode = sessionMode;
      if (
        (nextCategory === 'dumbbells' ||
          nextCategory === 'plans_30d' ||
          nextCategory === 'weekly_routine' ||
          nextCategory === 'yoga_times' ||
          nextCategory === 'womens_special' ||
          nextCategory === 'express_30m') &&
        sessionMode === 'low_energy'
      ) {
        setSessionMode('standard');
        nextMode = 'standard';
      }

      let nextWorkSeconds = nextMode === 'low_energy' ? roundWorkSeconds : nextMode === 'express' ? 15 : 30;
      if (nextCategory === 'warmup_routine') {
        nextWorkSeconds = getEffectiveWorkSeconds(
          WARMUP_EXERCISES[0],
          'warmup_routine',
          nextMode,
          nextWorkSeconds,
        );
      } else if (nextCategory === 'yoga_times') {
        const effectiveYogaView: YogaViewMode =
          yogaViewMode !== 'all_poses' && !hasYogaPro ? 'all_poses' : yogaViewMode;
        if (effectiveYogaView !== yogaViewMode) {
          setYogaViewMode('all_poses');
        }
        const firstYogaPose = getYogaSchedule(effectiveYogaView)[0];
        nextWorkSeconds = getEffectiveWorkSeconds(firstYogaPose, 'yoga_times', nextMode, nextWorkSeconds);
      } else if (nextCategory === 'womens_special') {
        const firstWomensMove = getWomensSubCategoryExercises(womensSubCategory)[0];
        nextWorkSeconds = getEffectiveWorkSeconds(
          firstWomensMove,
          'womens_special',
          nextMode,
          nextWorkSeconds,
        );
      } else if (nextCategory === 'express_30m') {
        const firstExpressMove = getExpressComboExercises(expressComboId)[0];
        nextWorkSeconds = getEffectiveWorkSeconds(
          firstExpressMove,
          'express_30m',
          nextMode,
          nextWorkSeconds,
        );
      } else if (nextCategory === 'no_equipment') {
        nextWorkSeconds = NO_EQUIP_35M_WORK_SECONDS;
      }

      pendingNextRoundRef.current = false;
      setNoEquipRound(1);
      setAdaptationNote(null);
      voiceCoach.stop();
      setCurrentIndex(0);
      setCurrentSet(1);
      setPhase('ready');
      setIsPaused(false);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(nextWorkSeconds);
    },
    [
      equipmentCategory,
      todayWeekday,
      sessionMode,
      roundWorkSeconds,
      yogaViewMode,
      hasYogaPro,
      womensSubCategory,
      expressComboId,
    ],
  );

  const handleSelectInjuryMode = useCallback(
    (nextMode: InjuryMode) => {
      if (nextMode === injuryMode) return;
      setInjuryMode(nextMode);
      if (filter === 'pro' && nextMode !== 'none') {
        setFilter('all');
      }

      const announcement =
        nextMode === 'knee'
          ? pack.ui.injuryKneeAnnouncement
          : nextMode === 'back'
            ? pack.ui.injuryBackAnnouncement
            : pack.ui.injuryNoneAnnouncement;

      setAdaptationNote(announcement);

      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(roundWorkSeconds);

      voiceCoach.speak({
        text: announcement,
        lang: language,
        locale: pack.locale,
        clipKey: `injury_${nextMode}`,
        driveLipSync: true,
      });
    },
    [injuryMode, filter, pack, language, roundWorkSeconds],
  );

  const handleSelectSessionMode = useCallback(
    (nextMode: SessionMode) => {
      if (nextMode === sessionMode) return;
      setSessionMode(nextMode);
      if (nextMode === 'low_energy') {
        if (filter === 'pro') setFilter('all');
        if (
          equipmentCategory === 'dumbbells' ||
          equipmentCategory === 'plans_30d' ||
          equipmentCategory === 'weekly_routine' ||
          equipmentCategory === 'yoga_times' ||
          equipmentCategory === 'womens_special' ||
          equipmentCategory === 'express_30m'
        ) {
          setEquipmentCategory('no_equipment');
        }
      }

      const timings = getModeTimings(nextMode);
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setElapsedSeconds(0);
      setCompletedIds(new Set());
      setSecondsLeft(
        equipmentCategory === 'warmup_routine'
          ? getEffectiveWorkSeconds(WARMUP_EXERCISES[0], 'warmup_routine', nextMode, timings.workSeconds)
          : timings.workSeconds,
      );

      const announcement =
        nextMode === 'express'
          ? pack.ui.moodExpressAnnouncement
          : nextMode === 'low_energy'
            ? pack.ui.moodLowEnergyAnnouncement
            : pack.ui.readySubtitle;

      setAdaptationNote(nextMode === 'standard' ? null : announcement);

      if (nextMode !== 'standard') {
        voiceCoach.speak({
          text: announcement,
          lang: language,
          locale: pack.locale,
          clipKey: `mode_${nextMode}`,
          driveLipSync: true,
        });
      }
    },
    [sessionMode, filter, equipmentCategory, pack, language],
  );

  const handleCompleteRestDay = useCallback(
    (day: number) => {
      if (!hasGymPro && isPlanDayProLocked(selectedPlanId, day)) {
        openProModalFor('gym');
        return;
      }
      const result = savePlanDayComplete(selectedPlanId, day);
      setPlansState(result.state);
      setCycleCelebration(null);
      const updatedStreak = recordWorkoutCompletion(injuryMode !== 'none', hasAnyPaid);
      setStreakData(updatedStreak);
      voiceCoach.playTone('done');
      voiceCoach.speak({
        text: `${pack.ui.planRestDoneLabel}. ${pack.ui.planRestDayDesc}`,
        lang: language,
        locale: pack.locale,
        clipKey: 'rest_day_done',
        driveLipSync: true,
      });
    },
    [hasGymPro, hasAnyPaid, selectedPlanId, injuryMode, pack, language, openProModalFor],
  );

  const handleSelectPlan = useCallback(
    (planId: PlanId) => {
      if (planId === selectedPlanId) return;
      const doneSet = new Set(plansState.plans[planId]?.completedDays ?? []);
      const nextOpenDay = Array.from({ length: 30 }, (_, idx) => idx + 1).find((d) => !doneSet.has(d)) ?? 1;
      setPlansState(saveActivePlanSelection(planId, nextOpenDay));
      setCycleCelebration(null);
      setAdaptationNote(null);
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(roundWorkSeconds);
    },
    [selectedPlanId, plansState.plans, roundWorkSeconds],
  );

  const handleSwitchToPlan = useCallback(
    (planId: PlanId) => {
      setEquipmentCategory('plans_30d');
      setFilter('all');
      if (sessionMode === 'low_energy') {
        setSessionMode('standard');
      }
      if (planId !== selectedPlanId) {
        const doneSet = new Set(plansState.plans[planId]?.completedDays ?? []);
        const nextOpenDay =
          Array.from({ length: 30 }, (_, idx) => idx + 1).find((d) => !doneSet.has(d)) ?? 1;
        setPlansState(saveActivePlanSelection(planId, nextOpenDay));
      }
      setCycleCelebration(null);
      setAdaptationNote(null);
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(sessionMode === 'low_energy' ? 30 : roundWorkSeconds);
    },
    [selectedPlanId, plansState.plans, sessionMode, roundWorkSeconds],
  );

  const handleSwitchToWeeklyRoutine = useCallback(() => {
    setEquipmentCategory('weekly_routine');
    setSelectedWeekday(todayWeekday);
    setFilter('all');
    if (sessionMode === 'low_energy') {
      setSessionMode('standard');
    }
    setCycleCelebration(null);
    setAdaptationNote(null);
    voiceCoach.stop();
    setPhase('ready');
    setIsPaused(false);
    setCurrentIndex(0);
    setCurrentSet(1);
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    setSecondsLeft(sessionMode === 'low_energy' ? 30 : roundWorkSeconds);
  }, [todayWeekday, sessionMode, roundWorkSeconds]);

  const handleSwitchToYogaTimes = useCallback(() => {
    setEquipmentCategory('yoga_times');
    setFilter('all');
    const nextMode: SessionMode = sessionMode === 'low_energy' ? 'standard' : sessionMode;
    if (sessionMode === 'low_energy') {
      setSessionMode('standard');
    }
    const effectiveYogaView: YogaViewMode =
      yogaViewMode !== 'all_poses' && !hasYogaPro ? 'all_poses' : yogaViewMode;
    if (effectiveYogaView !== yogaViewMode) {
      setYogaViewMode('all_poses');
    }
    const firstYoga = getYogaSchedule(effectiveYogaView)[0];
    setCycleCelebration(null);
    setAdaptationNote(null);
    voiceCoach.stop();
    setPhase('ready');
    setIsPaused(false);
    setCurrentIndex(0);
    setCurrentSet(1);
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    setSecondsLeft(getEffectiveWorkSeconds(firstYoga, 'yoga_times', nextMode, roundWorkSeconds));
  }, [sessionMode, yogaViewMode, hasYogaPro, roundWorkSeconds]);

  const handleSelectYogaViewMode = useCallback(
    (mode: YogaViewMode) => {
      if (mode !== 'all_poses' && !hasYogaPro) {
        openProModalFor('yoga');
        return;
      }
      setYogaViewMode(mode);
      const firstPose = getYogaSchedule(mode)[0];
      setAdaptationNote(null);
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(getEffectiveWorkSeconds(firstPose, 'yoga_times', sessionMode, roundWorkSeconds));
    },
    [hasYogaPro, sessionMode, roundWorkSeconds, openProModalFor],
  );

  const handleSelectYogaPose = useCallback(
    (pose: ExerciseDefinition) => {
      if (pose.isPro && !hasYogaPro) {
        voiceCoach.stop();
        if (phase !== 'ready' && phase !== 'completed') {
          setIsPaused(true);
        }
        openProModalFor('yoga');
        return;
      }

      const idxInCurrent = activeExercises.findIndex((ex) => ex.id === pose.id);
      if (idxInCurrent !== -1) {
        beginExplaining(idxInCurrent);
        return;
      }

      // If current weekday schedule doesn't contain the tapped pose, switch to All Poses
      const allPosesIdx = YOGA_POSES.findIndex((ex) => ex.id === pose.id);
      if (allPosesIdx === -1) return;
      setYogaViewMode('all_poses');
      stateRef.current.activeExercises = YOGA_POSES;
      beginExplaining(allPosesIdx);
    },
    [activeExercises, beginExplaining, hasYogaPro, phase, openProModalFor],
  );

  const handleStartYoga = useCallback(() => {
    const firstPlayable = findNextPlayableIndex(0, activeExercises, hasYogaPro);
    if ((yogaViewMode !== 'all_poses' && !hasYogaPro) || (!hasYogaPro && firstPlayable === -1)) {
      openProModalFor('yoga');
      return;
    }
    setAdaptationNote(null);
    voiceCoach.stop();
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    beginWarmup();
  }, [activeExercises, yogaViewMode, hasYogaPro, findNextPlayableIndex, beginWarmup, openProModalFor]);

  const handleSelectWomensSubCategory = useCallback(
    (subCatId: WomensSubCategoryId) => {
      setWomensSubCategory(subCatId);
      const firstMove = getWomensSubCategoryExercises(subCatId)[0];
      setAdaptationNote(null);
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(
        getEffectiveWorkSeconds(firstMove, 'womens_special', sessionMode, roundWorkSeconds),
      );
    },
    [sessionMode, roundWorkSeconds],
  );

  const handleStartWomensRoutine = useCallback(() => {
    const firstPlayable = findNextPlayableIndex(0, activeExercises, hasAnyPaid);
    if (!hasAnyPaid && firstPlayable === -1) {
      openProModalFor('womens');
      return;
    }
    setAdaptationNote(null);
    voiceCoach.stop();
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    beginWarmup();
  }, [activeExercises, hasAnyPaid, findNextPlayableIndex, beginWarmup, openProModalFor]);

  const handleSelectExpressCombo = useCallback(
    (comboId: ExpressComboId) => {
      setExpressComboId(comboId);
      const firstMove = getExpressComboExercises(comboId)[0];
      setAdaptationNote(null);
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(
        getEffectiveWorkSeconds(firstMove, 'express_30m', sessionMode, roundWorkSeconds),
      );
    },
    [sessionMode, roundWorkSeconds],
  );

  const handleStartExpressCombo = useCallback(() => {
    if (!hasAnyPaid) {
      openProModalFor('express');
      return;
    }
    setAdaptationNote(null);
    voiceCoach.stop();
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    beginWarmup();
  }, [hasAnyPaid, beginWarmup, openProModalFor]);

  const handleSelectPlanDay = useCallback(
    (day: number) => {
      if (day === selectedPlanDay) return;
      setPlansState(saveActivePlanSelection(selectedPlanId, day));
      setAdaptationNote(null);
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(roundWorkSeconds);
    },
    [selectedPlanId, selectedPlanDay, roundWorkSeconds],
  );

  const handleStartPlanDay = useCallback(() => {
    if (isPlanDayLocked) {
      openProModalFor('gym');
      return;
    }
    if (isPlanRest) {
      handleCompleteRestDay(selectedPlanDay);
      return;
    }
    if (!hasGymPro && findNextPlayableIndex(0) === -1) {
      openProModalFor('gym');
      return;
    }
    setCycleCelebration(null);
    setAdaptationNote(null);
    voiceCoach.stop();
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    beginWarmup();
  }, [
    isPlanDayLocked,
    isPlanRest,
    selectedPlanDay,
    hasGymPro,
    findNextPlayableIndex,
    handleCompleteRestDay,
    beginWarmup,
    openProModalFor,
  ]);

  const handleCompleteWeeklyRestDay = useCallback(() => {
    setWeeklyProgress(saveWeeklyDayComplete('sun'));
    const updatedStreak = recordWorkoutCompletion(injuryMode !== 'none', hasAnyPaid);
    setStreakData(updatedStreak);
    voiceCoach.playTone('done');
    voiceCoach.speak({
      text: pack.ui.weeklySundaySpeech,
      lang: language,
      locale: pack.locale,
      clipKey: 'sunday_rest_advice',
      driveLipSync: true,
    });
  }, [injuryMode, hasAnyPaid, pack, language]);

  const handleSelectWeekday = useCallback(
    (day: WeekdayId) => {
      setSelectedWeekday(day);
      setAdaptationNote(null);
      setPhase('ready');
      setIsPaused(false);
      setCurrentIndex(0);
      setCurrentSet(1);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setSecondsLeft(roundWorkSeconds);

      if (day === 'sun') {
        voiceCoach.speak({
          text: pack.ui.weeklySundaySpeech,
          lang: language,
          locale: pack.locale,
          clipKey: 'sunday_rest_advice',
          driveLipSync: true,
        });
      } else {
        voiceCoach.stop();
      }
    },
    [roundWorkSeconds, pack, language],
  );

  const handleStartWeeklyDay = useCallback(() => {
    if (isWeeklyRest) {
      handleCompleteWeeklyRestDay();
      return;
    }
    const firstPlayable = findNextPlayableIndex(0);
    if (!hasGymPro && firstPlayable === -1) {
      openProModalFor('gym');
      return;
    }
    setAdaptationNote(null);
    voiceCoach.stop();
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    beginWarmup();
  }, [isWeeklyRest, handleCompleteWeeklyRestDay, hasGymPro, findNextPlayableIndex, beginWarmup, openProModalFor]);

  const handleTogglePlayPause = useCallback(() => {
    setAdaptationNote(null);

    if (isPlanDayLocked || isYogaWeeklyLocked) {
      voiceCoach.stop();
      openProModalFor(getProModalContext(equipmentCategory));
      return;
    }

    if (isPlanRest) {
      handleCompleteRestDay(selectedPlanDay);
      return;
    }

    if (isWeeklyRest) {
      handleCompleteWeeklyRestDay();
      return;
    }

    if (phase === 'ready') {
      if (!hasEffectivePro && findNextPlayableIndex(0) === -1) {
        openProModalFor(getProModalContext(equipmentCategory));
        return;
      }
      setCycleCelebration(null);
      setElapsedSeconds(0);
      if (equipmentCategory === 'warmup_routine') {
        halfTimeAdShownRef.current = false;
        pendingHalfTimeNextIndexRef.current = null;
        setSponsoredAdMode(null);
        setCompletedIds(new Set());
        beginExplaining(0);
      } else {
        beginWarmup();
      }
      return;
    }

    if (phase === 'completed') {
      if (!hasEffectivePro && findNextPlayableIndex(0) === -1) {
        openProModalFor(getProModalContext(equipmentCategory));
        return;
      }
      setCycleCelebration(null);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      if (equipmentCategory === 'warmup_routine') {
        halfTimeAdShownRef.current = false;
        pendingHalfTimeNextIndexRef.current = null;
        setSponsoredAdMode(null);
        beginExplaining(0);
      } else {
        beginWarmup();
      }
      return;
    }

    if (isPaused) {
      setIsPaused(false);
      if (phase === 'explaining') {
        speakExplanationFor(safeIndex, language);
      }
    } else {
      setIsPaused(true);
      voiceCoach.stop();
    }
  }, [
    isPlanDayLocked,
    isYogaWeeklyLocked,
    equipmentCategory,
    openProModalFor,
    isPlanRest,
    isWeeklyRest,
    selectedPlanDay,
    handleCompleteRestDay,
    handleCompleteWeeklyRestDay,
    phase,
    isPaused,
    hasEffectivePro,
    safeIndex,
    language,
    findNextPlayableIndex,
    beginWarmup,
    beginExplaining,
    speakExplanationFor,
  ]);

  const handleSkip = useCallback(() => {
    setAdaptationNote(null);
    voiceCoach.stop();

    if (isPlanDayLocked || isYogaWeeklyLocked) {
      openProModalFor(getProModalContext(equipmentCategory));
      return;
    }

    if (isPlanRest) {
      handleCompleteRestDay(selectedPlanDay);
      return;
    }

    if (isWeeklyRest) {
      handleCompleteWeeklyRestDay();
      return;
    }

    if (phase === 'ready') {
      if (!hasEffectivePro && findNextPlayableIndex(0) === -1) {
        openProModalFor(getProModalContext(equipmentCategory));
        return;
      }
      setElapsedSeconds(0);
      if (equipmentCategory === 'warmup_routine') {
        beginExplaining(0);
      } else {
        beginWarmup();
      }
      return;
    }

    if (phase === 'warmup') {
      const firstPlayable = findNextPlayableIndex(0);
      if (firstPlayable !== -1) {
        beginExplaining(firstPlayable);
      } else {
        beginCooldown(language);
      }
      return;
    }

    if (phase === 'explaining') {
      setIsPaused(false);
      voiceCoach.playTone('go');
      setPhase('workout');
      setSecondsLeft(currentWorkSeconds);
      return;
    }

    if (phase === 'workout') {
      const nextPlayable = findNextPlayableIndex(safeIndex + 1);
      if (nextPlayable !== -1) {
        beginExplaining(nextPlayable);
      } else {
        setCompletedIds((prev) => new Set(prev).add(currentExercise.id));
        beginCooldown(language);
      }
      return;
    }

    if (phase === 'rest') {
      if (pendingNextRoundRef.current) {
        pendingNextRoundRef.current = false;
        const firstPlayable = findNextPlayableIndex(0);
        if (firstPlayable !== -1) {
          setNoEquipRound((prev) => Math.min(NO_EQUIP_35M_ROUNDS, prev + 1));
          setCompletedIds(new Set());
          beginExplaining(firstPlayable);
        } else {
          beginCooldown(language);
        }
        return;
      }
      const nextPlayable = findNextPlayableIndex(safeIndex + 1);
      if (nextPlayable !== -1) {
        beginExplaining(nextPlayable);
      } else {
        beginCooldown(language);
      }
      return;
    }

    if (phase === 'cooldown') {
      enterCompleted(language);
    }
  }, [
    isPlanDayLocked,
    isYogaWeeklyLocked,
    equipmentCategory,
    openProModalFor,
    isPlanRest,
    isWeeklyRest,
    selectedPlanDay,
    handleCompleteRestDay,
    handleCompleteWeeklyRestDay,
    phase,
    hasEffectivePro,
    safeIndex,
    currentExercise,
    currentWorkSeconds,
    language,
    findNextPlayableIndex,
    beginWarmup,
    beginExplaining,
    beginCooldown,
    enterCompleted,
  ]);

  const handleCompleteSet = useCallback(() => {
    if (!isRepBased) {
      handleSkip();
      return;
    }

    voiceCoach.stop();
    if (currentSet < totalSets) {
      const nextSet = currentSet + 1;
      setCurrentSet(nextSet);
      voiceCoach.playTone('go');
      voiceCoach.speak({
        text: `${pack.ui.setProgressLabel} ${nextSet}`,
        lang: language,
        locale: pack.locale,
        clipKey: `set_${nextSet}`,
        driveLipSync: true,
      });
      return;
    }

    finishCurrentExercise(findNextPlayableIndex(safeIndex + 1));
  }, [
    isRepBased,
    currentSet,
    totalSets,
    pack.ui.setProgressLabel,
    pack.locale,
    language,
    findNextPlayableIndex,
    safeIndex,
    finishCurrentExercise,
    handleSkip,
  ]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    voiceCoach.setMuted(nextMuted);
    if (phase === 'explaining' && !isPaused) {
      speakExplanationFor(safeIndex, language);
    }
  }, [isMuted, phase, isPaused, safeIndex, language, speakExplanationFor]);

  const handleToggleBeats = useCallback(() => {
    const next = !isBeatsOn;
    setIsBeatsOn(next);
    if (next) {
      workoutBeats.setTrack(beatTrack);
      workoutBeats.start();
      workoutBeats.setDucking(telemetry.active && !isMuted);
    } else {
      workoutBeats.stop();
    }
  }, [isBeatsOn, beatTrack, telemetry.active, isMuted]);

  const handleSelectBeatTrack = useCallback(
    (track: BeatTrackId) => {
      setBeatTrack(track);
      saveBeatTrack(track);
      workoutBeats.setTrack(track);
      if (!isBeatsOn) {
        setIsBeatsOn(true);
        workoutBeats.start();
        workoutBeats.setDucking(telemetry.active && !isMuted);
      }
    },
    [isBeatsOn, telemetry.active, isMuted],
  );

  const handleRestart = useCallback(() => {
    if (isPlanDayLocked || isYogaWeeklyLocked || (!hasEffectivePro && findNextPlayableIndex(0) === -1)) {
      openProModalFor(getProModalContext(equipmentCategory));
      return;
    }
    if (isPlanRest) {
      handleCompleteRestDay(selectedPlanDay);
      return;
    }
    if (isWeeklyRest) {
      handleCompleteWeeklyRestDay();
      return;
    }
    pendingNextRoundRef.current = false;
    setNoEquipRound(1);
    setCycleCelebration(null);
    setAdaptationNote(null);
    halfTimeAdShownRef.current = false;
    pendingHalfTimeNextIndexRef.current = null;
    setSponsoredAdMode(null);
    voiceCoach.stop();
    setCompletedIds(new Set());
    setElapsedSeconds(0);
    if (equipmentCategory === 'warmup_routine') {
      beginExplaining(0);
    } else {
      beginWarmup();
    }
  }, [
    isPlanDayLocked,
    isYogaWeeklyLocked,
    equipmentCategory,
    openProModalFor,
    isPlanRest,
    isWeeklyRest,
    selectedPlanDay,
    handleCompleteRestDay,
    handleCompleteWeeklyRestDay,
    hasEffectivePro,
    findNextPlayableIndex,
    beginWarmup,
    beginExplaining,
  ]);

  const handleSelectExercise = useCallback(
    (exercise: ExerciseDefinition) => {
      if (isPlanDayLocked || isYogaWeeklyLocked || (exercise.isPro && !hasEffectivePro)) {
        voiceCoach.stop();
        if (phase !== 'ready' && phase !== 'completed') {
          setIsPaused(true);
        }
        openProModalFor(getProModalContext(equipmentCategory));
        return;
      }
      const idx = activeExercises.findIndex((ex) => ex.id === exercise.id);
      if (idx === -1) return;
      beginExplaining(idx);
    },
    [
      activeExercises,
      beginExplaining,
      isPlanDayLocked,
      isYogaWeeklyLocked,
      hasEffectivePro,
      phase,
      equipmentCategory,
      openProModalFor,
    ],
  );

  const handleStartBurnWorkout = useCallback(
    (exerciseId: JunkBurnExerciseId) => {
      setIsJunkFoodOpen(false);
      setCycleCelebration(null);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      setAdaptationNote(null);
      voiceCoach.stop();

      const alreadyVisible =
        (equipmentCategory === 'all' || equipmentCategory === 'no_equipment') &&
        filter === 'all' &&
        injuryMode === 'none';

      if (alreadyVisible) {
        const idx = activeExercises.findIndex((ex) => ex.id === exerciseId);
        if (idx !== -1) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          beginExplaining(idx);
          return;
        }
      }

      setEquipmentCategory('no_equipment');
      setFilter('all');
      setInjuryMode('none');
      setPendingBurnExerciseId(exerciseId);
    },
    [equipmentCategory, filter, injuryMode, activeExercises, beginExplaining],
  );

  useEffect(() => {
    if (!pendingBurnExerciseId) return;
    const idx = activeExercises.findIndex((ex) => ex.id === pendingBurnExerciseId);
    if (idx !== -1) {
      setPendingBurnExerciseId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      beginExplaining(idx);
    }
  }, [pendingBurnExerciseId, activeExercises, beginExplaining]);

  const handleChangeFilter = useCallback(
    (nextFilter: ProgramFilter) => {
      if (nextFilter === 'pro' && !hasGymPro) {
        openProModalFor('gym');
        return;
      }
      if (nextFilter === 'pro' && sessionMode === 'low_energy') {
        setSessionMode('standard');
      }
      setFilter(nextFilter);
      setAdaptationNote(null);
      voiceCoach.stop();
      setCurrentIndex(0);
      setCurrentSet(1);
      setPhase('ready');
      setIsPaused(false);
      setCompletedIds(new Set());
      setElapsedSeconds(0);
      pendingNextRoundRef.current = false;
      setNoEquipRound(1);
      setSecondsLeft(
        equipmentCategory === 'no_equipment'
          ? NO_EQUIP_35M_WORK_SECONDS
          : nextFilter === 'pro'
            ? 30
            : roundWorkSeconds,
      );
    },
    [hasGymPro, sessionMode, roundWorkSeconds, equipmentCategory, openProModalFor],
  );

  const handleOpenCustomize = useCallback(() => {
    if (!hasAnyPaid) {
      openProModalFor(getProModalContext(equipmentCategory));
      return;
    }
    setIsCustomizeOpen(true);
  }, [hasAnyPaid, equipmentCategory, openProModalFor]);

  const handleUpdateCustomization = useCallback((next: CoachCustomization) => {
    setCustomization(next);
    saveCoachCustomization(next);
    if (equipmentCategory === 'womens_special') {
      setWomensCoachOverride(next.gender);
    }
  }, [equipmentCategory]);

  const effectiveCustomization = useMemo<CoachCustomization>(() => {
    const effectiveGender =
      equipmentCategory === 'womens_special'
        ? womensCoachOverride ?? 'female'
        : customization.gender;
    if (effectiveGender === customization.gender) return customization;
    return {
      ...customization,
      gender: effectiveGender,
      hairstyle:
        effectiveGender === 'female'
          ? 'ponytail'
          : customization.hairstyle === 'ponytail'
            ? 'fade'
            : customization.hairstyle,
    };
  }, [customization, equipmentCategory, womensCoachOverride]);

  const handleToggleCoachGender = useCallback(() => {
    const nextGender = effectiveCustomization.gender === 'female' ? 'male' : 'female';
    const nextHair =
      nextGender === 'female'
        ? 'ponytail'
        : effectiveCustomization.hairstyle === 'ponytail'
          ? 'fade'
          : effectiveCustomization.hairstyle;
    if (equipmentCategory === 'womens_special') {
      setWomensCoachOverride(nextGender);
    } else {
      const next: CoachCustomization = {
        ...customization,
        gender: nextGender,
        hairstyle: nextHair,
      };
      setCustomization(next);
      saveCoachCustomization(next);
    }
  }, [customization, effectiveCustomization, equipmentCategory]);

  const coachGenderLabel =
    effectiveCustomization.gender === 'female'
      ? language === 'hi'
        ? 'महिला'
        : language === 'zh'
          ? '女教练'
          : language === 'ru'
            ? 'Жен'
            : 'Female'
      : language === 'hi'
        ? 'पुरुष'
        : language === 'zh'
          ? '男教练'
          : language === 'ru'
            ? 'Муж'
            : 'Male';

  const handleSaveBmiProfile = useCallback((profile: BmiProfile) => {
    setBmiProfile(profile);
    saveBmiProfile(profile);
  }, []);

  const handleSelectOverloadLevel = useCallback((level: ProgressiveOverloadLevel) => {
    setOverloadLevel(level);
    saveOverloadLevel(level);
    const nextMaxSets = OVERLOAD_SPEC_MAP[level].sets;
    setCurrentSet((prev) => Math.min(prev, nextMaxSets));
  }, []);

  const handleUnlockPro = useCallback(
    (
      unlocked: boolean,
      billingCycle?: BillingCycle,
      autoDebit?: boolean,
      tier?: PaidPlanTier,
      vipCode?: string | null,
      registeredContact?: string | null,
      expiresAt?: string | null,
    ) => {
      if (unlocked && isDeviceBlocked(currentDeviceId, remoteConfig.blockedDevices)) {
        setSecurityNotice('device_blocked');
        return;
      }

      const resolvedTier: SubscriptionTier = unlocked
        ? (tier ??
            (subscription.tier !== 'free'
              ? subscription.tier
              : proModalContext === 'yoga'
                ? 'yoga_premium'
                : proModalContext === 'womens' || proModalContext === 'express'
                  ? 'vip_bundle'
                  : 'gym_pro'))
        : 'free';

      const nextSubscription: SubscriptionState = unlocked
        ? {
            isPro: true,
            tier: resolvedTier,
            billingCycle: billingCycle ?? subscription.billingCycle,
            autoDebit: typeof autoDebit === 'boolean' ? autoDebit : subscription.autoDebit,
            isOwner: Boolean(subscription.isOwner),
            activatedVipCode: vipCode ?? null,
            ownerFreePreview: false,
            registeredContact: registeredContact ?? subscription.registeredContact ?? null,
            expiresAt: expiresAt ?? subscription.expiresAt ?? null,
          }
        : {
            isPro: false,
            tier: 'free',
            billingCycle: billingCycle ?? subscription.billingCycle,
            autoDebit: typeof autoDebit === 'boolean' ? autoDebit : subscription.autoDebit,
            isOwner: false,
            activatedVipCode: null,
            ownerFreePreview: false,
            registeredContact: null,
            expiresAt: null,
          };
      if (unlocked) {
        saveSubscriptionState(nextSubscription);
      } else {
        clearSubscriptionStorage();
      }
      setSubscription(nextSubscription);
      setStreakData(loadStreakData(unlocked));
      if (unlocked) {
        setSponsoredAdMode(null);
      }

      const nextHasGym = unlocked && (resolvedTier === 'gym_pro' || resolvedTier === 'vip_bundle');
      const nextHasYoga = unlocked && (resolvedTier === 'yoga_premium' || resolvedTier === 'vip_bundle');
      const nextEffective =
        equipmentCategory === 'yoga_times'
          ? nextHasYoga
          : equipmentCategory === 'womens_special' || equipmentCategory === 'express_30m'
            ? unlocked && resolvedTier !== 'free'
            : nextHasGym;
      const willLockPlanDay =
        !nextHasGym &&
        equipmentCategory === 'plans_30d' &&
        isPlanDayProLocked(selectedPlanId, selectedPlanDay);
      const willLockYogaWeekly =
        !nextHasYoga && equipmentCategory === 'yoga_times' && yogaViewMode !== 'all_poses';

      if (willLockYogaWeekly) {
        setYogaViewMode('all_poses');
      }
      if (!nextHasGym && filter === 'pro') {
        setFilter('all');
      }
      if (
        !nextEffective &&
        (willLockPlanDay || willLockYogaWeekly || (currentExercise.isPro && phase !== 'ready'))
      ) {
        voiceCoach.stop();
        setCurrentIndex(0);
        setCurrentSet(1);
        setPhase('ready');
        setIsPaused(false);
      }
    },
    [
      subscription.tier,
      subscription.billingCycle,
      subscription.autoDebit,
      subscription.isOwner,
      subscription.registeredContact,
      subscription.expiresAt,
      proModalContext,
      equipmentCategory,
      selectedPlanId,
      selectedPlanDay,
      yogaViewMode,
      filter,
      currentExercise.isPro,
      phase,
      currentDeviceId,
      remoteConfig.blockedDevices,
    ],
  );

  const handleCloudProRestored = useCallback(
    (pass: CloudProPassRecord) => {
      handleUnlockPro(
        true,
        pass.billingCycle,
        subscription.autoDebit,
        pass.tier,
        pass.vipCode ?? null,
        pass.contactDisplay,
        pass.expiresAt,
      );
      setSecurityNotice('vip_activated');
    },
    [handleUnlockPro, subscription.autoDebit],
  );

  const handleActivateOwnerMaster = useCallback(() => {
    const nextSubscription: SubscriptionState = {
      isPro: true,
      tier: 'vip_bundle',
      billingCycle: subscription.billingCycle,
      autoDebit: subscription.autoDebit,
      isOwner: true,
      activatedVipCode: OWNER_MASTER_CODE,
      ownerFreePreview: false,
    };
    saveSubscriptionState(nextSubscription);
    setSubscription(nextSubscription);
    setStreakData(loadStreakData(true));
    setSponsoredAdMode(null);
    setSecurityNotice('owner_activated');
    setIsOwnerModalOpen(true);
  }, [subscription.billingCycle, subscription.autoDebit]);

  const handleToggleOwnerFreePreview = useCallback(() => {
    const nextFreePreview = !subscription.ownerFreePreview;
    const nextUnlocked = !nextFreePreview;
    const nextSubscription: SubscriptionState = {
      ...subscription,
      isOwner: true,
      isPro: nextUnlocked,
      tier: nextUnlocked ? 'vip_bundle' : 'free',
      activatedVipCode: OWNER_MASTER_CODE,
      ownerFreePreview: nextFreePreview,
    };
    saveSubscriptionState(nextSubscription);
    setSubscription(nextSubscription);
    setStreakData(loadStreakData(nextUnlocked));
    if (nextUnlocked) {
      setSponsoredAdMode(null);
    }
  }, [subscription]);

  const handleUpdateBillingCycle = useCallback((cycle: BillingCycle) => {
    setSubscription((prev) => {
      const next: SubscriptionState = {
        ...prev,
        billingCycle: cycle,
      };
      saveSubscriptionState(next);
      return next;
    });
  }, []);

  const handleUpdateTier = useCallback((tier: PaidPlanTier) => {
    setSubscription((prev) => {
      const next: SubscriptionState = {
        ...prev,
        isPro: true,
        tier,
      };
      saveSubscriptionState(next);
      return next;
    });
    setStreakData(loadStreakData(true));
  }, []);

  const handleToggleAutoDebit = useCallback((enabled: boolean) => {
    setSubscription((prev) => {
      const next: SubscriptionState = {
        ...prev,
        autoDebit: enabled,
      };
      saveSubscriptionState(next);
      return next;
    });
  }, []);

  const handleAddWeightEntry = useCallback((weight: number, date: string) => {
    const newEntry: WeightEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      weight,
    };
    setWeightEntries((prev) => {
      const updated = [...prev, newEntry].sort((a, b) => a.date.localeCompare(b.date));
      saveWeightEntries(updated);
      return updated;
    });
  }, []);

  const handleDeleteWeightEntry = useCallback((id: string) => {
    setWeightEntries((prev) => {
      const updated = prev.filter((entry) => entry.id !== id);
      saveWeightEntries(updated);
      return updated;
    });
  }, []);

  const isStageLocked =
    (!hasEffectivePro &&
      Boolean(currentExercise.isPro) &&
      phase !== 'warmup' &&
      phase !== 'cooldown') ||
    isPlanDayLocked ||
    isYogaWeeklyLocked;

  useEffect(() => {
    if (
      ((!hasEffectivePro && currentExercise.isPro) || isPlanDayLocked || isYogaWeeklyLocked) &&
      (phase === 'explaining' || phase === 'workout')
    ) {
      voiceCoach.stop();
      setPhase('ready');
      setIsPaused(false);
      openProModalFor(getProModalContext(equipmentCategory));
    }
  }, [
    hasEffectivePro,
    currentExercise.isPro,
    isPlanDayLocked,
    isYogaWeeklyLocked,
    phase,
    equipmentCategory,
    openProModalFor,
  ]);

  const trainerVisualState =
    phase === 'warmup' || phase === 'workout' || phase === 'cooldown' ? 'workout' : 'explaining';

  const displayedExerciseId: ExerciseId =
    phase === 'warmup'
      ? 'warmup_rolls'
      : phase === 'cooldown' || (isAnyRestView && !isPlanDayLocked)
        ? 'cooldown_child_pose'
        : currentExercise.id;

  const displayedMuscles: MuscleGroup[] = useMemo(() => {
    if (isStageLocked) return [];
    if (phase === 'warmup') return ['shoulders', 'back'];
    if (phase === 'cooldown' || isAnyRestView) return ['back', 'shoulders'];
    return currentExercise.activeMuscles;
  }, [isStageLocked, phase, isAnyRestView, currentExercise.activeMuscles]);

  const displayedTitle =
    phase === 'warmup'
      ? pack.ui.warmupTitle
      : phase === 'cooldown'
        ? pack.ui.cooldownTitle
        : isWeeklyRest
          ? pack.ui.weeklySundayTitle
          : isPlanRest && !isPlanDayLocked
            ? pack.ui.planRestDayTitle
            : currentCopy.name;

  const displayedTarget =
    phase === 'warmup'
      ? pack.ui.warmupTarget
      : phase === 'cooldown' || (isAnyRestView && !isPlanDayLocked)
        ? pack.ui.cooldownTarget
        : currentCopy.target;

  const subtitleText = useMemo(() => {
    if (isStageLocked) {
      if (equipmentCategory === 'yoga_times') return pack.ui.yogaStageLockedDesc;
      if (equipmentCategory === 'womens_special') return pack.ui.womensStageLockedDesc;
      if (equipmentCategory === 'express_30m') return pack.ui.expressStageLockedDesc;
      return pack.ui.proStageLockedDesc;
    }
    if (isWeeklyRest) {
      return pack.ui.weeklySundaySpeech;
    }
    if (isPlanRest) {
      return pack.ui.planRestDayDesc;
    }
    if (adaptationNote && phase === 'ready') {
      return adaptationNote;
    }
    if (phase === 'ready') {
      return pack.ui.readySubtitle;
    }
    if (phase === 'warmup') {
      return pack.ui.warmupBenefitSpeech;
    }
    if (phase === 'cooldown') {
      return pack.ui.cooldownBenefitSpeech;
    }
    if (phase === 'explaining') {
      return `${currentCopy.name} — ${currentCopy.tips[0]} ${currentCopy.tips[1]}`;
    }
    if (phase === 'workout') {
      if (isRepBased) {
        if (currentSet >= totalSets) return currentCopy.tips[1];
        if (currentSet > 1) return currentCopy.midCue;
        return currentCopy.tips[0];
      }
      if (secondsLeft <= 2) return pack.ui.finishCue;
      if (secondsLeft <= 5) return pack.ui.finalFiveCue;
      if (currentWorkSeconds >= 20 && secondsLeft <= Math.floor(currentWorkSeconds / 2) + 1) {
        return currentCopy.midCue;
      }
      return currentCopy.tips[0];
    }
    if (phase === 'rest') {
      return nextCopy
        ? `${pack.ui.restSpeechPrefix} ${nextCopy.name}`
        : pack.ui.restLabel;
    }
    if (phase === 'completed') {
      if (equipmentCategory === 'plans_30d' && cycleCelebration) {
        return pack.ui.planCycleCongratsSpeech
          .replace('{prevCycle}', String(cycleCelebration.completedCycle))
          .replace('{cycle}', String(cycleCelebration.newCycle));
      }
      return pack.ui.completedSubtitle;
    }
    return pack.ui.completedSubtitle;
  }, [
    isStageLocked,
    isWeeklyRest,
    isPlanRest,
    adaptationNote,
    phase,
    isRepBased,
    currentSet,
    totalSets,
    secondsLeft,
    currentWorkSeconds,
    equipmentCategory,
    cycleCelebration,
    pack,
    currentCopy,
    nextCopy,
  ]);

  const stageStateLabel = useMemo(() => {
    if (isStageLocked) {
      if (equipmentCategory === 'yoga_times') return pack.ui.yogaStageLockedTitle;
      if (equipmentCategory === 'womens_special') return pack.ui.womensStageLockedTitle;
      if (equipmentCategory === 'express_30m') return pack.ui.expressStageLockedTitle;
      return pack.ui.proStageLockedTitle;
    }
    if (isWeeklyRest) return pack.ui.weeklySundayTitle;
    if (isPlanRest) return pack.ui.planRestDayTitle;
    if (isPaused) return pack.ui.pausedLabel;
    if (phase === 'warmup') return pack.ui.warmupLabel;
    if (phase === 'cooldown') return pack.ui.cooldownLabel;
    if (phase === 'explaining') return pack.ui.explainingLabel;
    if (phase === 'workout') return `${pack.ui.workoutLabel} · ${safeIndex + 1}/${activeExercises.length}`;
    if (phase === 'rest') return pack.ui.restLabel;
    if (phase === 'completed') {
      if (equipmentCategory === 'plans_30d' && cycleCelebration) {
        return `${pack.ui.completedTitle} · ${formatCycleLabel(language, cycleCelebration.newCycle, true)}`;
      }
      return pack.ui.completedTitle;
    }
    return `${safeIndex + 1}/${activeExercises.length} · ${pack.ui.readyTitle}`;
  }, [
    isStageLocked,
    isWeeklyRest,
    isPlanRest,
    isPaused,
    phase,
    equipmentCategory,
    cycleCelebration,
    language,
    pack,
    safeIndex,
    activeExercises.length,
  ]);

  const totalKcal = useMemo(() => {
    if (equipmentCategory === 'express_30m') {
      return getExpressComboDef(expressComboId).estimatedKcal;
    }
    const durationScale = roundWorkSeconds / 30;
    const intensityScale = sessionMode === 'low_energy' ? 0.85 : 1;
    const playableExercises = activeExercises.filter((ex) => !ex.isPro || hasEffectivePro);
    const circuitKcal = playableExercises.reduce((acc, ex) => {
      if (ex.repsSpec) return acc + ex.kcalEstimate;
      return acc + Math.round(ex.kcalEstimate * durationScale * intensityScale);
    }, 0);
    return Math.max(10, circuitKcal + Math.round(8 * (roundStretchSeconds / 20)));
  }, [equipmentCategory, expressComboId, activeExercises, hasEffectivePro, roundWorkSeconds, roundStretchSeconds, sessionMode]);

  const totalTimeFormatted = useMemo(() => {
    if (equipmentCategory === 'no_equipment' && elapsedSeconds < 10) {
      return `35${pack.ui.minutesUnit}`;
    }
    if (equipmentCategory === 'express_30m' && elapsedSeconds < 10) {
      return `30${pack.ui.minutesUnit}`;
    }
    const playableExercises = activeExercises.filter((ex) => !ex.isPro || hasEffectivePro);
    const plannedSec =
      roundStretchSeconds * 2 +
      playableExercises.reduce((acc, ex, idx) => {
        const workSec = ex.repsSpec
          ? 90
          : getEffectiveWorkSeconds(ex, equipmentCategory, sessionMode, roundWorkSeconds);
        return acc + workSec + (idx + 1 < playableExercises.length ? roundRestSeconds : 0);
      }, 0);
    const totalSec = elapsedSeconds >= 10 ? elapsedSeconds : plannedSec;
    const mins = Math.floor(totalSec / 60);
    const rem = totalSec % 60;
    if (mins === 0) return `${rem}${pack.ui.secondsUnit}`;
    return rem > 0 ? `${mins}${pack.ui.minutesUnit} ${rem}${pack.ui.secondsUnit}` : `${mins}${pack.ui.minutesUnit}`;
  }, [
    elapsedSeconds,
    activeExercises,
    hasEffectivePro,
    equipmentCategory,
    sessionMode,
    roundStretchSeconds,
    roundWorkSeconds,
    roundRestSeconds,
    pack.ui.minutesUnit,
    pack.ui.secondsUnit,
  ]);

  const timerTotalSeconds =
    phase === 'warmup' || phase === 'cooldown'
      ? roundStretchSeconds
      : phase === 'rest'
        ? currentRestSeconds
        : currentWorkSeconds;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#090B0F] text-[#F2F5F8] flex flex-col">
      <TopBar
        language={language}
        userName={userName}
        streak={streakData.streak}
        shieldsRemaining={streakData.shieldsRemaining}
        isPro={hasAnyPaid}
        onSelectLanguage={handleSelectLanguage}
        onSaveUserName={(raw) => setUserName(saveUserName(raw))}
        onOpenMenu={() => setIsSideMenuOpen(true)}
        onOpenBadges={() => setIsBadgesOpen(true)}
        onOpenProgress={() => setIsProgressOpen(true)}
        onOpenBmi={() => setIsBmiOpen(true)}
        onOpenProModal={() => openProModalFor(getProModalContext(equipmentCategory))}
      />

      {isDeviceRestricted && (
        <div
          role="alert"
          className="border-b border-red-500/40 bg-red-500/15 px-4 py-2 text-center text-xs font-bold text-red-200"
        >
          🚫 {pack.ui.accountRestrictedNotice}
        </div>
      )}

      {remoteConfig.announcementBanner.trim() && (
        <div
          role="status"
          className="border-b border-[#C6FF00]/25 bg-gradient-to-r from-[#C6FF00]/15 via-[#22D3EE]/10 to-[#C6FF00]/15 px-4 py-2 text-center text-xs font-bold text-[#F2F5F8]"
        >
          {remoteConfig.announcementBanner.trim()}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-6 sm:py-5">
        <InjuryFilterBar
          language={language}
          equipmentCategory={equipmentCategory}
          injuryMode={injuryMode}
          sessionMode={sessionMode}
          onSelectEquipmentCategory={handleSelectEquipmentCategory}
          onSelectInjuryMode={handleSelectInjuryMode}
          onSelectSessionMode={handleSelectSessionMode}
        />

        {equipmentCategory === 'plans_30d' && (
          <ThirtyDayPlansPanel
            language={language}
            selectedPlanId={selectedPlanId}
            selectedDay={selectedPlanDay}
            dayExerciseCount={activeExercises.length}
            planProgress={planProgress}
            isPro={hasGymPro}
            cycleCelebration={cycleCelebration}
            onDismissCelebration={() => setCycleCelebration(null)}
            onSelectPlan={handleSelectPlan}
            onSelectDay={handleSelectPlanDay}
            onStartDay={handleStartPlanDay}
            onCompleteRestDay={handleCompleteRestDay}
            onOpenProModal={() => openProModalFor('gym')}
            onOpenSwitchModal={() => setIsSwitchModalOpen(true)}
          />
        )}

        {equipmentCategory === 'weekly_routine' && (
          <WeeklyRoutinePanel
            language={language}
            selectedWeekday={selectedWeekday}
            todayWeekday={todayWeekday}
            dayExerciseCount={activeExercises.length}
            isAllDayProLocked={isWeeklyAllProLocked}
            weeklyProgress={weeklyProgress}
            overloadLevel={overloadLevel}
            isPro={hasGymPro}
            onSelectWeekday={handleSelectWeekday}
            onSelectOverloadLevel={handleSelectOverloadLevel}
            onStartDay={handleStartWeeklyDay}
            onCompleteRestDay={handleCompleteWeeklyRestDay}
            onOpenProModal={() => openProModalFor('gym')}
            onOpenSwitchModal={() => setIsSwitchModalOpen(true)}
          />
        )}

        {equipmentCategory === 'yoga_times' && (
          <YogaTimesPanel
            language={language}
            yogaViewMode={yogaViewMode}
            todayWeekday={todayWeekday}
            activeExerciseId={currentExercise.id}
            yogaWeeklyProgress={yogaWeeklyProgress}
            isPro={hasYogaPro}
            onSelectYogaViewMode={handleSelectYogaViewMode}
            onSelectYogaPose={handleSelectYogaPose}
            onStartYoga={handleStartYoga}
            onOpenProModal={() => openProModalFor('yoga')}
            onOpenSwitchModal={() => setIsSwitchModalOpen(true)}
          />
        )}

        {equipmentCategory === 'womens_special' && (
          <WomensSpecialPanel
            language={language}
            selectedSubCategory={womensSubCategory}
            isPro={hasAnyPaid}
            onSelectSubCategory={handleSelectWomensSubCategory}
            onStartRoutine={handleStartWomensRoutine}
            onOpenProModal={() => openProModalFor('womens')}
          />
        )}

        {equipmentCategory === 'express_30m' && (
          <ExpressCombosPanel
            language={language}
            selectedComboId={expressComboId}
            isPro={hasAnyPaid}
            onSelectCombo={handleSelectExpressCombo}
            onStartCombo={handleStartExpressCombo}
            onOpenProModal={() => openProModalFor('express')}
          />
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Center Stage: Talking Animated Trainer + Muscle Heatmap + Subtitles + Controls */}
          <div className="space-y-4 lg:col-span-7 xl:col-span-8">
            <AnimatedTrainer
              visualState={trainerVisualState}
              phase={phase}
              exerciseId={displayedExerciseId}
              activeMuscles={displayedMuscles}
              customization={effectiveCustomization}
              isPro={hasAnyPaid}
              isStageLocked={isStageLocked}
              lockedTitle={
                equipmentCategory === 'yoga_times'
                  ? pack.ui.yogaStageLockedTitle
                  : equipmentCategory === 'womens_special'
                    ? pack.ui.womensStageLockedTitle
                    : equipmentCategory === 'express_30m'
                      ? pack.ui.expressStageLockedTitle
                      : pack.ui.proStageLockedTitle
              }
              lockedDesc={
                equipmentCategory === 'yoga_times'
                  ? pack.ui.yogaStageLockedDesc
                  : equipmentCategory === 'womens_special'
                    ? pack.ui.womensStageLockedDesc
                    : equipmentCategory === 'express_30m'
                      ? pack.ui.expressStageLockedDesc
                      : pack.ui.proStageLockedDesc
              }
              unlockCtaLabel={pack.ui.goPro}
              isPaused={isPaused}
              isMuted={isMuted}
              isBeatsOn={isBeatsOn}
              beatTrack={beatTrack}
              telemetry={telemetry}
              stateLabel={stageStateLabel}
              voiceStatusLabel={isMuted ? pack.ui.voiceMutedLabel : pack.ui.voiceActiveLabel}
              customizeLabel={pack.ui.customizeCoach}
              targetMusclesLabel={pack.ui.targetMusclesLabel}
              muscleLabels={pack.ui.muscleLabels}
              rotationAutoBadge={pack.ui.rotationAutoBadge}
              rotationLockedBadge={pack.ui.rotationLockedBadge}
              rotationToggleButton={pack.ui.rotationToggleButton}
              rotationFrontPreset={pack.ui.rotationFrontPreset}
              rotationSidePreset={pack.ui.rotationSidePreset}
              rotationTapHint={pack.ui.rotationTapHint}
              onOpenCustomize={handleOpenCustomize}
              onOpenProModal={() => openProModalFor(getProModalContext(equipmentCategory))}
              onToggleCoachGender={handleToggleCoachGender}
              coachGenderLabel={coachGenderLabel}
            />

            {phase === 'completed' && (
              <WorkoutSummaryCard
                language={language}
                totalTimeLabel={totalTimeFormatted}
                totalCalories={totalKcal}
                dailyStreak={streakData.streak}
              />
            )}

            <WorkoutControls
              language={language}
              phase={phase}
              isStageLocked={isStageLocked}
              lockedTitleOverride={
                equipmentCategory === 'yoga_times'
                  ? pack.ui.yogaStageLockedTitle
                  : equipmentCategory === 'womens_special'
                    ? pack.ui.womensStageLockedTitle
                    : equipmentCategory === 'express_30m'
                      ? pack.ui.expressStageLockedTitle
                      : pack.ui.proStageLockedTitle
              }
              isRestDay={isAnyRestView}
              isRestDayDone={
                isWeeklyRest
                  ? weeklyProgress.completedDays.includes('sun')
                  : Boolean((planProgress[selectedPlanId]?.completedDays ?? []).includes(selectedPlanDay))
              }
              restTitleOverride={isWeeklyRest ? pack.ui.weeklySundayTitle : undefined}
              completedActionLabel={
                equipmentCategory === 'plans_30d' && cycleCelebration
                  ? pack.ui.planStartNextCycleDay1.replace('{cycle}', String(cycleCelebration.newCycle))
                  : undefined
              }
              isPaused={isPaused}
              isMuted={isMuted}
              isBeatsOn={isBeatsOn}
              beatTrack={beatTrack}
              isRepBased={isRepBased}
              overloadLevel={overloadLevel}
              customSetsReps={
                equipmentCategory === 'womens_special' || equipmentCategory === 'express_30m'
                  ? (currentExercise.repsSpec ?? null)
                  : null
              }
              currentSet={currentSet}
              totalSets={totalSets}
              repsCount={repsCount}
              secondsLeft={secondsLeft}
              totalSeconds={timerTotalSeconds}
              exerciseTitle={displayedTitle}
              exerciseTarget={displayedTarget}
              suggestedWeightBadge={
                currentExercise.equipment === 'dumbbells'
                  ? getDumbbellWeightBadge(currentExercise.id, pack.ui, overloadLevel)
                  : null
              }
              subtitleText={subtitleText}
              postureTips={currentCopy.tips}
              nextExerciseName={nextCopy?.name}
              onTogglePlayPause={handleTogglePlayPause}
              onCompleteSet={handleCompleteSet}
              onSkip={handleSkip}
              onToggleMute={handleToggleMute}
              onToggleBeats={handleToggleBeats}
              onSelectBeatTrack={handleSelectBeatTrack}
              onRestart={handleRestart}
              onOpenProModal={() => openProModalFor(getProModalContext(equipmentCategory))}
            />
          </div>

          {/* Right Column on Desktop / Scrollable Queue below on Mobile */}
          <div className="lg:col-span-5 xl:col-span-4">
            <ExerciseQueue
              language={language}
              exercises={activeExercises}
              activeExerciseId={currentExercise.id}
              completedIds={completedIds}
              phase={phase}
              equipmentCategory={equipmentCategory}
              filter={filter}
              injuryMode={injuryMode}
              workSeconds={
                equipmentCategory === 'no_equipment'
                  ? NO_EQUIP_35M_WORK_SECONDS
                  : roundWorkSeconds
              }
              restSeconds={
                equipmentCategory === 'no_equipment'
                  ? NO_EQUIP_35M_REST_SECONDS
                  : roundRestSeconds
              }
              isPro={hasEffectivePro}
              overloadLevel={overloadLevel}
              forceLockedPlanDay={isPlanDayLocked || isYogaWeeklyLocked}
              currentRound={noEquipRound}
              onChangeFilter={handleChangeFilter}
              onSelectExercise={handleSelectExercise}
            />
          </div>
        </div>
      </main>

      {/* Google AdSense-Ready Content Hub: 12 Fitness & Nutrition Guides + Instant AI Help Desk */}
      <section
        id="fitness-guides-section"
        aria-labelledby="fitness-guides-heading"
        className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6"
      >
        <div className="rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div className="max-w-2xl">
              <h2
                id="fitness-guides-heading"
                className="font-display text-lg sm:text-xl font-bold text-[#F2F5F8]"
              >
                {pack.ui.guidesSectionTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#9CA3AF]">
                {pack.ui.guidesSectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openGuideArticle(null)}
                className="inline-flex min-h-[38px] items-center rounded-xl border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-3.5 text-xs font-bold text-[#C6FF00] hover:bg-[#C6FF00]/25 cursor-pointer"
              >
                {pack.ui.guidesReadArticleAction} (12)
              </button>
              <button
                type="button"
                onClick={() => openCompliancePage('contact')}
                className="inline-flex min-h-[38px] items-center rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-3.5 text-xs font-bold text-[#22D3EE] hover:bg-[#22D3EE]/25 cursor-pointer"
              >
                {pack.ui.helpDeskButtonLabel}
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FITNESS_GUIDES.map((guide) => {
              const guideLang = language === 'hi' ? 'hi' : 'en';
              const localized = guide[guideLang];
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => openGuideArticle(guide.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#090B0F] p-4 text-left transition-colors hover:border-[#C6FF00]/50 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-md border border-white/10 bg-[#171C26] px-2 py-0.5 font-bold text-[#C6FF00]">
                        #{guide.number} · {guide.category}
                      </span>
                      <span className="text-[#94A3B8]">{guide.readMinutes} min</span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-bold leading-snug text-[#F2F5F8] group-hover:text-[#C6FF00]">
                      {localized.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF] line-clamp-2">
                      {localized.summary}
                    </p>
                  </div>
                  <span className="mt-3 text-xs font-bold text-[#22D3EE]">
                    {pack.ui.guidesReadArticleAction} →
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#090B0F]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#94A3B8]">
              {pack.brandName} · {SUPPORT_CONTACT_EMAIL}
            </span>
            <button
              type="button"
              onClick={() => openCompliancePage('contact')}
              className="inline-flex min-h-[36px] items-center rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 text-xs font-bold text-[#22D3EE] hover:bg-[#22D3EE]/20 cursor-pointer"
            >
              {pack.ui.helpDeskButtonLabel}
            </button>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-white/10 pt-2"
          >
            <button
              type="button"
              onClick={() => openGuideArticle(null)}
              className="inline-flex min-h-[38px] items-center text-xs font-medium text-[#CBD5E1] underline-offset-4 hover:text-[#C6FF00] hover:underline cursor-pointer"
            >
              {pack.ui.guidesSectionTitle}
            </button>
            <button
              type="button"
              onClick={() => openCompliancePage('about')}
              className="inline-flex min-h-[38px] items-center text-xs font-medium text-[#CBD5E1] underline-offset-4 hover:text-[#C6FF00] hover:underline cursor-pointer"
            >
              {pack.ui.aboutUsLink}
            </button>
            <button
              type="button"
              onClick={() => openCompliancePage('contact')}
              className="inline-flex min-h-[38px] items-center text-xs font-medium text-[#CBD5E1] underline-offset-4 hover:text-[#C6FF00] hover:underline cursor-pointer"
            >
              {pack.ui.contactUsLink}
            </button>
            <button
              type="button"
              onClick={() => openCompliancePage('privacy')}
              className="inline-flex min-h-[38px] items-center text-xs font-medium text-[#CBD5E1] underline-offset-4 hover:text-[#C6FF00] hover:underline cursor-pointer"
            >
              {pack.ui.privacyPolicyLink}
            </button>
            <button
              type="button"
              onClick={() => openCompliancePage('terms')}
              className="inline-flex min-h-[38px] items-center text-xs font-medium text-[#CBD5E1] underline-offset-4 hover:text-[#C6FF00] hover:underline cursor-pointer"
            >
              {pack.ui.termsLink}
            </button>
            <button
              type="button"
              onClick={() => openCompliancePage('disclaimer')}
              className="inline-flex min-h-[38px] items-center text-xs font-medium text-[#CBD5E1] underline-offset-4 hover:text-[#C6FF00] hover:underline cursor-pointer"
            >
              {pack.ui.medicalDisclaimerLink}
            </button>
          </nav>

          <p className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-[11px] leading-relaxed text-[#CBD5E1]">
            {pack.ui.footerMedicalDisclaimer}{' '}
            <button
              type="button"
              onClick={() => openCompliancePage('disclaimer')}
              className="font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200 cursor-pointer"
            >
              {pack.ui.medicalDisclaimerLink}
            </button>
          </p>
        </div>
      </footer>

      <BadgesModal
        isOpen={isBadgesOpen}
        language={language}
        streakData={streakData}
        isPro={hasAnyPaid}
        onClose={() => setIsBadgesOpen(false)}
      />

      <ProgressModal
        isOpen={isProgressOpen}
        language={language}
        entries={weightEntries}
        onAddEntry={handleAddWeightEntry}
        onDeleteEntry={handleDeleteWeightEntry}
        onOpenBmi={() => setIsBmiOpen(true)}
        onClose={() => setIsProgressOpen(false)}
      />

      <BmiToolModal
        isOpen={isBmiOpen}
        language={language}
        savedProfile={bmiProfile}
        fallbackWeightKg={
          weightEntries.length > 0 ? weightEntries[weightEntries.length - 1].weight : undefined
        }
        onSaveProfile={handleSaveBmiProfile}
        onClose={() => setIsBmiOpen(false)}
      />

      <SponsoredAdModal
        isOpen={remoteConfig.freeAdsEnabled && sponsoredAdMode !== null && !hasAnyPaid}
        isPro={hasAnyPaid}
        variant={sponsoredAdMode ?? 'complete'}
        language={language}
        onCompleteOrSkip={() => {
          const currentMode = sponsoredAdMode;
          setSponsoredAdMode(null);
          if (currentMode === 'halftime') {
            const nextIdx = pendingHalfTimeNextIndexRef.current;
            pendingHalfTimeNextIndexRef.current = null;
            setIsPaused(false);
            if (nextIdx !== null && nextIdx !== -1) {
              beginExplaining(nextIdx);
            }
          } else {
            setIsCompleteModalOpen(true);
          }
        }}
        onUpgradeToPro={() => {
          setSponsoredAdMode(null);
          openProModalFor(getProModalContext(equipmentCategory));
        }}
      />

      <WorkoutCompleteModal
        isOpen={isCompleteModalOpen}
        language={language}
        totalTimeLabel={totalTimeFormatted}
        totalCalories={totalKcal}
        dailyStreak={streakData.streak}
        cycleCelebrationMessage={
          equipmentCategory === 'plans_30d' && cycleCelebration
            ? pack.ui.planCycleCongratsBody
                .replace('{prevCycle}', String(cycleCelebration.completedCycle))
                .replace('{cycle}', String(cycleCelebration.newCycle))
            : undefined
        }
        primaryActionLabel={
          equipmentCategory === 'plans_30d' && cycleCelebration
            ? pack.ui.planStartNextCycleDay1.replace('{cycle}', String(cycleCelebration.newCycle))
            : pack.ui.restartWorkout
        }
        onPrimaryAction={handleRestart}
        onClose={() => setIsCompleteModalOpen(false)}
      />

      <CustomizeCoachDrawer
        isOpen={isCustomizeOpen}
        language={language}
        customization={customization}
        onChange={handleUpdateCustomization}
        onClose={() => setIsCustomizeOpen(false)}
      />

      <ProSubscriptionModal
        isOpen={isProModalOpen}
        language={language}
        isPro={subscription.isPro}
        isOwner={Boolean(subscription.isOwner)}
        activeTier={subscription.tier}
        activeBillingCycle={subscription.billingCycle}
        autoDebit={subscription.autoDebit}
        registeredContact={subscription.registeredContact ?? null}
        activatedVipCode={subscription.activatedVipCode ?? null}
        expiresAt={subscription.expiresAt ?? null}
        modalContext={proModalContext}
        paymentCheckoutUrl={remoteConfig.paymentCheckoutUrl}
        onUnlockPro={handleUnlockPro}
        onUpdateBillingCycle={handleUpdateBillingCycle}
        onUpdateTier={handleUpdateTier}
        onToggleAutoDebit={handleToggleAutoDebit}
        onVipCodeActivated={() => setSecurityNotice('vip_activated')}
        onOwnerMasterActivated={handleActivateOwnerMaster}
        onOpenOwnerPanel={() => setIsOwnerModalOpen(true)}
        onClose={() => setIsProModalOpen(false)}
      />
      <OwnerVipModal
        isOpen={isOwnerModalOpen}
        language={language}
        isFreePreviewMode={Boolean(subscription.isOwner && subscription.ownerFreePreview)}
        remoteConfig={remoteConfig}
        onUpdateRemoteConfig={setRemoteConfig}
        onToggleFreePreviewMode={handleToggleOwnerFreePreview}
        onClose={() => setIsOwnerModalOpen(false)}
      />
      <SwitchRoutineModal
        isOpen={isSwitchModalOpen}
        language={language}
        activeCategory={equipmentCategory}
        selectedPlanId={selectedPlanId}
        planProgress={planProgress}
        weeklyCompletedCount={weeklyProgress.completedDays.length}
        yogaWeeklyCompletedCount={yogaWeeklyProgress.completedDays.length}
        isPro={hasGymPro}
        onSelectPlan={handleSwitchToPlan}
        onSelectWeeklyRoutine={handleSwitchToWeeklyRoutine}
        onSelectYogaTimes={handleSwitchToYogaTimes}
        onOpenProModal={() => openProModalFor('gym')}
        onClose={() => setIsSwitchModalOpen(false)}
      />
      <PrivacyDisclaimerModal
        isOpen={isPrivacyModalOpen}
        language={language}
        activeSection={privacyModalSection}
        onClose={() => {
          setIsPrivacyModalOpen(false);
          setPrivacyModalSection(null);
        }}
      />
      <FitnessGuidesModal
        isOpen={isGuidesModalOpen}
        language={language}
        initialGuideId={activeGuideId}
        onClose={() => setIsGuidesModalOpen(false)}
      />
      <ComplianceHubModal
        isOpen={isComplianceOpen}
        language={language}
        initialPage={complianceInitialPage}
        registeredContact={subscription.registeredContact ?? null}
        onProRestored={handleCloudProRestored}
        onOpenGuides={() => openGuideArticle(null)}
        onClose={() => setIsComplianceOpen(false)}
      />
      <SideNavDrawer
        isOpen={isSideMenuOpen}
        language={language}
        equipmentCategory={equipmentCategory}
        injuryMode={injuryMode}
        isBeatsOn={isBeatsOn}
        beatTrack={beatTrack}
        streak={streakData.streak}
        isPro={hasAnyPaid}
        onClose={() => setIsSideMenuOpen(false)}
        onSelectCategoryAndScroll={(cat) => {
          handleSelectEquipmentCategory(cat);
          scrollToSection('workouts-categories-section');
        }}
        onSelectInjuryAndScroll={(mode) => {
          handleSelectInjuryMode(mode);
          scrollToSection('injury-safety-section');
        }}
        onScrollToSection={scrollToSection}
        onOpenBmi={() => setIsBmiOpen(true)}
        onOpenBodyAge={() => setIsBodyAgeOpen(true)}
        onOpenJunkFood={() => setIsJunkFoodOpen(true)}
        onOpenTouchPushup={() => setIsTouchPushupOpen(true)}
        onOpenDailySteps={() => setIsDailyStepsOpen(true)}
        onOpenAskCoach={() => setIsAskCoachOpen(true)}
        onOpenProgress={() => setIsProgressOpen(true)}
        onOpenBadges={() => setIsBadgesOpen(true)}
        onOpenCustomize={handleOpenCustomize}
        onToggleBeats={handleToggleBeats}
        onSelectBeatTrack={handleSelectBeatTrack}
        onSelectLanguage={handleSelectLanguage}
        onOpenProModal={() => openProModalFor(getProModalContext(equipmentCategory))}
      />
      <BodyAgeModal
        isOpen={isBodyAgeOpen}
        language={language}
        savedProfile={bodyAgeProfile}
        onSaveProfile={(profile) => {
          setBodyAgeProfile(profile);
          saveBodyAgeProfile(profile);
        }}
        onClose={() => setIsBodyAgeOpen(false)}
      />
      <JunkFoodBurnModal
        isOpen={isJunkFoodOpen}
        language={language}
        onStartBurnWorkout={handleStartBurnWorkout}
        onClose={() => setIsJunkFoodOpen(false)}
      />
      <TouchPushupModal
        isOpen={isTouchPushupOpen}
        language={language}
        onClose={() => setIsTouchPushupOpen(false)}
      />
      <DailyStepsModal
        isOpen={isDailyStepsOpen}
        language={language}
        onClose={() => setIsDailyStepsOpen(false)}
      />
      <AskVoiceCoachModal
        isOpen={isAskCoachOpen}
        isPro={hasAnyPaid}
        language={language}
        userName={userName}
        freeCoachDailyLimit={remoteConfig.freeCoachDailyLimit}
        proCoachDailyLimit={remoteConfig.proCoachDailyLimit}
        weightKg={
          weightEntries.length > 0
            ? weightEntries[weightEntries.length - 1].weight
            : (bmiProfile?.weightKg ?? null)
        }
        bmiProfile={bmiProfile}
        injuryMode={injuryMode}
        streak={streakData.streak}
        totalWorkouts={streakData.totalWorkouts}
        overloadLevel={overloadLevel}
        customization={customization}
        onSelectLanguage={handleSelectLanguage}
        onOpenProModal={() => openProModalFor(getProModalContext(equipmentCategory))}
        onClose={() => setIsAskCoachOpen(false)}
      />

      {securityNotice && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-4 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-white/15 bg-[#10141D]/95 px-4 py-2.5 text-center text-xs font-semibold text-[#F2F5F8] shadow-2xl backdrop-blur-md"
        >
          <span
            className={
              securityNotice === 'vip_activated' || securityNotice === 'owner_activated'
                ? 'text-[#C6FF00]'
                : 'text-amber-300'
            }
          >
            {securityNotice === 'owner_activated'
              ? pack.ui.ownerProActivatedNotice
              : securityNotice === 'vip_activated'
                ? pack.ui.proUrlActivatedNotice
                : securityNotice === 'vip_expired'
                  ? pack.ui.restoreProExpired
                  : securityNotice === 'vip_device_locked'
                    ? pack.ui.vipCodeDeviceLockedMsg
                    : securityNotice === 'device_blocked'
                      ? `🚫 ${pack.ui.accountRestrictedNotice}`
                      : pack.ui.securityProtectionNotice}
          </span>
        </div>
      )}
      <SafetyDisclaimerModal
        isOpen={!hasAcceptedSafety}
        language={language}
        onAccept={handleAcceptSafetyConsent}
      />
    </div>
  );
}
