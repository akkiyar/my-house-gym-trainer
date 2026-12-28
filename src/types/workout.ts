export type LanguageCode = 'en' | 'hi' | 'zh' | 'ru';

export type SpeechLocale = 'en-US' | 'hi-IN' | 'zh-CN' | 'ru-RU';

export type WorkoutPhase = 'ready' | 'warmup' | 'explaining' | 'workout' | 'rest' | 'cooldown' | 'completed';

export type TrainerVisualState = 'explaining' | 'workout';

export type NutritionGoal = 'weight_loss' | 'muscle_gain';

export type ExerciseId =
  | 'jumping_jacks'
  | 'push_ups'
  | 'squats'
  | 'high_knees'
  | 'reverse_lunges'
  | 'plank_hold'
  | 'standing_arm_jacks'
  | 'glute_bridges'
  | 'bird_dog'
  | 'standing_calf_raises'
  | 'mountain_climbers'
  | 'power_burpees'
  | 'dumbbell_bicep_curls'
  | 'hammer_curls'
  | 'overhead_tricep_extension'
  | 'tricep_kickbacks'
  | 'dumbbell_floor_press'
  | 'dumbbell_flyes'
  | 'dumbbell_shoulder_press'
  | 'lateral_raises'
  | 'bent_over_rows'
  | 'goblet_squats'
  | 'dumbbell_lunges'
  | 'russian_twists'
  | 'bicycle_crunches'
  | 'cobra_stretch'
  | 'dumbbell_deadlifts'
  | 'renegade_rows'
  | 'dumbbell_thrusters'
  | 'dumbbell_pullovers'
  | 'surya_namaskar'
  | 'vrikshasana'
  | 'adho_mukha_svanasana'
  | 'trikonasana'
  | 'virabhadrasana'
  | 'pranayama'
  | 'bhujangasana'
  | 'balasana'
  | 'naukasana'
  | 'dhanurasana'
  | 'setu_bandhasana'
  | 'kapalbhati_pranayama'
  | 'warmup_rolls'
  | 'warmup_neck_rolls'
  | 'warmup_shoulder_rolls'
  | 'warmup_arm_circles'
  | 'warmup_wrist_ankle'
  | 'warmup_torso_twists'
  | 'warmup_hip_circles'
  | 'warmup_cat_cow'
  | 'warmup_side_bends'
  | 'warmup_march_in_place'
  | 'warmup_jumping_jacks'
  | 'cooldown_child_pose'
  | 'womens_glute_bridges'
  | 'womens_sumo_squats'
  | 'womens_wall_pushups'
  | 'womens_side_leg_raises'
  | 'womens_tricep_dips'
  | 'womens_march_in_place'
  | 'womens_standing_oblique_crunches'
  | 'womens_step_jacks'
  | 'womens_high_knee_marches'
  | 'womens_plank_hold'
  | 'womens_bird_dog'
  | 'womens_dead_bug'
  | 'womens_heel_touches'
  | 'womens_pelvic_tilts'
  | 'womens_butterfly_pose'
  | 'womens_cobra_pose'
  | 'womens_cat_cow'
  | 'womens_child_pose'
  | 'womens_legs_up_wall'
  | 'womens_anulom_vilom'
  | 'express_plank_jacks'
  | 'express_flutter_kicks'
  | 'express_wide_pushups'
  | 'express_pike_pushups'
  | 'express_shoulder_taps'
  | 'express_superman_hold'
  | 'express_side_planks'
  | 'express_split_squats'
  | 'express_wall_sit'
  | 'express_wall_angels'
  | 'express_thoracic_twists'
  | 'lying_leg_raises'
  | 'squat_pulses';

export type EquipmentCategory =
  | 'all'
  | 'warmup_routine'
  | 'no_equipment'
  | 'free_exercises'
  | 'dumbbells'
  | 'plans_30d'
  | 'weekly_routine'
  | 'yoga_times'
  | 'womens_special'
  | 'express_30m';

export type ExpressComboId =
  | 'full_body_transform'
  | 'belly_hiit_burn'
  | 'upper_chest_core'
  | 'lower_glute_sculpt'
  | 'posture_energy_reset'
  | 'womens_toning_hormonal';

export interface ExpressComboDefinition {
  id: ExpressComboId;
  isPro: true;
  totalMinutes: 30;
  warmupMinutes: 5;
  mainMinutes: 20;
  cooldownMinutes: 5;
  estimatedKcal: number;
  exercises: ExerciseDefinition[];
  translations: Record<
    LanguageCode,
    {
      title: string;
      subtitle: string;
      warmupSummary: string;
      mainSummary: string;
      cooldownSummary: string;
    }
  >;
}

export type WomensSubCategoryId =
  | 'toning_sculpting'
  | 'low_impact_cardio'
  | 'belly_core'
  | 'pcos_hormonal_yoga';

export interface WomensSubCategoryDefinition {
  id: WomensSubCategoryId;
  isPro: boolean;
  exerciseIds: ExerciseId[];
  translations: Record<
    LanguageCode,
    {
      title: string;
      subtitle: string;
      badgeLabel: string;
    }
  >;
}

export type WeekdayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type YogaViewMode = 'all_poses' | WeekdayId;

export interface YogaDayDefinition {
  id: WeekdayId;
  isFreeDay: boolean;
  exerciseIds: ExerciseId[];
  translations: Record<
    LanguageCode,
    {
      dayName: string;
      shortName: string;
      themeTitle: string;
      themeSubtitle: string;
    }
  >;
}

export interface WeeklyDayDefinition {
  id: WeekdayId;
  isRestDay: boolean;
  isFreeDay: boolean;
  exerciseIds: ExerciseId[];
  translations: Record<
    LanguageCode,
    {
      dayName: string;
      shortName: string;
      splitTitle: string;
      splitSubtitle: string;
    }
  >;
}

export interface WeeklyProgressState {
  weekKey: string;
  completedDays: WeekdayId[];
}

export type PlanId = 'weight_loss' | 'muscle_gain' | 'stay_fit';

export interface PlanCycleProgress {
  cycle: number;
  completedDays: number[];
}

export type PlanProgressMap = Record<PlanId, PlanCycleProgress>;

export interface StoredPlansState {
  activePlanId: PlanId;
  activeDay: number;
  plans: PlanProgressMap;
}

export interface ThirtyDayPlanDefinition {
  id: PlanId;
  isStrictlyPro: boolean;
  freeDaysMax: number;
  exercisePool: ExerciseId[];
  translations: Record<
    LanguageCode,
    {
      title: string;
      subtitle: string;
      accessBadge: string;
    }
  >;
}

export type ProgramFilter = 'all' | 'cardio' | 'strength' | 'pro';

export type BillingCycle = 'monthly' | 'yearly';

export type CurrencyCode = 'INR' | 'USD';

export type SubscriptionTier = 'free' | 'gym_pro' | 'yoga_premium' | 'vip_bundle';

export type PaidPlanTier = 'gym_pro' | 'yoga_premium' | 'vip_bundle';

export type SubscriptionModalContext = 'gym' | 'yoga' | 'womens' | 'express';

export interface VipFriendEntry {
  id: string;
  friendName: string;
  code: string;
  lockedDeviceId?: string | null;
  status: 'active';
  createdAt: string;
}

export interface SubscriptionState {
  isPro: boolean;
  tier: SubscriptionTier;
  billingCycle: BillingCycle;
  autoDebit: boolean;
  isOwner?: boolean;
  activatedVipCode?: string | null;
  ownerFreePreview?: boolean;
  registeredContact?: string | null;
  expiresAt?: string | null;
}

export interface CloudProPassRecord {
  id: string;
  contactKey: string;
  contactDisplay: string;
  contactType: 'email' | 'phone';
  tier: PaidPlanTier;
  billingCycle: BillingCycle;
  paymentId: string | null;
  vipCode: string | null;
  deviceId: string;
  activatedAt: string;
  expiresAt: string;
  status: 'active' | 'revoked';
}

export interface SupportTicketRecord {
  id: string;
  contactKey: string | null;
  contactDisplay: string | null;
  deviceId: string | null;
  language: LanguageCode;
  category: 'payment' | 'glitch' | 'account' | 'general';
  message: string;
  hasScreenshot: boolean;
  utrOrTransactionId: string | null;
  paymentAmount: string | null;
  paymentDate: string | null;
  aiSummary: string;
  status: 'pending' | 'approved' | 'resolved';
  issuedVipCode: string | null;
  createdAt: string;
}

export interface RemoteAppConfig {
  announcementBanner: string;
  freeCoachDailyLimit: number;
  proCoachDailyLimit: number;
  freeAdsEnabled: boolean;
  paymentCheckoutUrl: string;
  blockedDevices: string[];
}

export type SessionMode = 'standard' | 'express' | 'low_energy';

export type ProgressiveOverloadLevel = 'week1_2' | 'week3_4' | 'month2_plus';

export type BeatTrackId =
  | 'underground_hiphop'
  | 'classic_hiphop'
  | 'street_gym_hiphop'
  | 'boombap_cardio_beat'
  | 'power_bass'
  | 'morning_wakeup'
  | 'zen_flow';

export type InjuryMode = 'none' | 'knee' | 'back';

export type MuscleGroup = 'chest' | 'shoulders' | 'arms' | 'core' | 'quads' | 'glutes' | 'calves' | 'back';

export type CoachGender = 'male' | 'female';
export type CoachOutfitColor = 'neon_green' | 'electric_blue' | 'crimson_red';
export type CoachHairstyle = 'fade' | 'ponytail' | 'buzz' | 'crop';

export interface CoachCustomization {
  gender: CoachGender;
  outfitColor: CoachOutfitColor;
  hairstyle: CoachHairstyle;
  selfieAvatar?: string | null;
  selfieZoom?: number;
}

export interface StreakData {
  streak: number;
  lastCompletedDate: string | null;
  totalWorkouts: number;
  unlockedBadges: string[];
  shieldsRemaining: number;
  shieldMonthKey: string;
  shieldProtectedYesterday: boolean;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number; // kg
}

export interface BmiProfile {
  heightCm: number;
  weightKg: number;
  updatedAt: string;
}

export interface BodyAgeProfile {
  actualAge: number;
  weeklyWorkoutDays: number;
  maxPushups: number;
  bodyAge: number;
  updatedAt: string;
}

export interface DailyStepsRecord {
  date: string; // YYYY-MM-DD
  steps: number;
}

export interface CoachDailyQuotaRecord {
  date: string; // YYYY-MM-DD
  used: number;
}

export type Viseme = 'rest' | 'small' | 'wide' | 'round' | 'teeth';

export interface LocalizedExerciseCopy {
  name: string;
  target: string;
  tips: [string, string];
  midCue: string;
}

export interface ExerciseDefinition {
  id: ExerciseId;
  equipment: 'no_equipment' | 'dumbbells';
  category: 'cardio' | 'strength' | 'pro';
  isPro?: boolean;
  workSeconds: number;
  restSeconds: number;
  repsSpec?: {
    sets: number;
    reps: number;
  };
  kcalEstimate: number;
  activeMuscles: MuscleGroup[];
  contraindications: ('knee' | 'back')[];
  translations: Record<LanguageCode, LocalizedExerciseCopy>;
}

export interface LanguagePack {
  code: LanguageCode;
  nativeLabel: string;
  shortCode: string;
  locale: SpeechLocale;
  brandName: string;
  ui: {
    readyTitle: string;
    readySubtitle: string;
    startWorkout: string;
    resumeWorkout: string;
    warmupLabel: string;
    warmupTitle: string;
    warmupTarget: string;
    warmupBenefitSpeech: string;
    cooldownLabel: string;
    cooldownTitle: string;
    cooldownTarget: string;
    cooldownBenefitSpeech: string;
    explainingLabel: string;
    workoutLabel: string;
    restLabel: string;
    pausedLabel: string;
    completedTitle: string;
    completedSubtitle: string;
    restartWorkout: string;
    play: string;
    pause: string;
    skip: string;
    mute: string;
    unmute: string;
    beatsOn: string;
    beatsOff: string;
    beatTrackLabel: string;
    trackUndergroundHiphop: string;
    trackClassicHiphop: string;
    trackStreetGymHiphop: string;
    trackBoomBapCardioBeat: string;
    trackPowerBass: string;
    trackZenFlow: string;
    trackMorningWakeup: string;
    nextUp: string;
    postureTipsHeading: string;
    circuitHeading: string;
    exercisesCountLabel: string;
    secondsUnit: string;
    minutesUnit: string;
    kcalUnit: string;
    workDurationLabel: string;
    restDurationLabel: string;
    filterAll: string;
    filterNoEquipment: string;
    noEquipBannerTitle: string;
    noEquipBannerDesc: string;
    noEquipCardScheduleLabel: string;
    noEquipRoundLabel: string;
    filterFreeExercises: string;
    filterDumbbells: string;
    filterPlans30: string;
    equipmentFilterLabel: string;
    plansHeading: string;
    plansSubtitle: string;
    planDayLabel: string;
    planDaySuffix: string;
    planRestDayTitle: string;
    planRestDayDesc: string;
    planProgressText: string;
    planStartDayAction: string;
    planMarkRestDoneAction: string;
    planRestDoneLabel: string;
    planDayExercisesLabel: string;
    planFreeBadge: string;
    planCyclePrefix: string;
    planCycleSuffix: string;
    planCycleActiveLabel: string;
    planSwitchButton: string;
    planSwitchTitle: string;
    planSwitchSubtitle: string;
    planCurrentBadge: string;
    planSwitchSelectAction: string;
    planCycleCongratsTitle: string;
    planCycleCongratsSpeech: string;
    planCycleCongratsBody: string;
    planStartNextCycleDay1: string;
    filterWeeklyRoutine: string;
    weeklyHeading: string;
    weeklySubtitle: string;
    weeklyTodayBadge: string;
    weeklyEndlessBadge: string;
    weeklyFreeDayBadge: string;
    weeklyProGymBadge: string;
    weeklyStartDayAction: string;
    weeklySundayTitle: string;
    weeklySundaySpeech: string;
    weeklySundayRecoveryTip: string;
    weeklySundayHydrationTip: string;
    weeklySundayFoodTip: string;
    weeklyCompletedCountLabel: string;
    weeklySwitchCardSubtitle: string;
    filterYogaTimes: string;
    filterWarmupRoutine: string;
    yogaHeading: string;
    yogaSubtitle: string;
    yogaPosesHeading: string;
    yogaWeeklyHeading: string;
    yogaAllPosesButton: string;
    yogaStartFlowAction: string;
    yogaFreeBadge: string;
    yogaProBadge: string;
    yogaSwitchCardSubtitle: string;
    yogaQueueDurationRange: string;
    yogaStartPoseHint: string;
    yogaFreeSampleBadge: string;
    yogaPremiumBadge: string;
    yogaWeeklyLockedHint: string;
    yogaStageLockedTitle: string;
    yogaStageLockedDesc: string;
    filterCardio: string;
    filterStrength: string;
    filterPro: string;
    setsRepsLabel: string;
    setProgressLabel: string;
    completeSetAction: string;
    finishExerciseAction: string;
    repsShortBadge: string;
    voiceActiveLabel: string;
    voiceMutedLabel: string;
    finalFiveCue: string;
    finishCue: string;
    restSpeechPrefix: string;
    countdownGo: string;
    completedSummaryMoves: string;
    completedSummaryTime: string;
    completedSummaryBurn: string;
    completedSummaryStreak: string;
    hydrationTitle: string;
    hydrationReminder: string;
    hydrationAction: string;
    hydrationDone: string;
    nutritionHeading: string;
    goalWeightLoss: string;
    goalMuscleGain: string;
    weightLossTip1: string;
    weightLossTip2: string;
    muscleGainTip1: string;
    muscleGainTip2: string;
    tapToJumpHint: string;
    // Quick Mood & Time Selector
    sessionMoodLabel: string;
    moodStandard: string;
    moodExpress: string;
    moodLowEnergy: string;
    moodExpressAnnouncement: string;
    moodLowEnergyAnnouncement: string;
    // Muscle Heatmap
    targetMusclesLabel: string;
    muscleLabels: Record<MuscleGroup, string>;
    // Injury & Pain Adaptation
    injuryFilterLabel: string;
    injuryNone: string;
    injuryKnee: string;
    injuryBack: string;
    injuryKneeAnnouncement: string;
    injuryBackAnnouncement: string;
    injuryNoneAnnouncement: string;
    safeAdaptedBadge: string;
    // Streak & Badges + Freeze Shields
    streakLabel: string;
    badgesTitle: string;
    badgesSubtitle: string;
    totalWorkoutsLabel: string;
    currentStreakLabel: string;
    daysUnit: string;
    unlockedLabel: string;
    lockedLabel: string;
    badgeFirstTitle: string;
    badgeFirstDesc: string;
    badgeWarriorTitle: string;
    badgeWarriorDesc: string;
    badgeProTitle: string;
    badgeProDesc: string;
    badgeSafeTitle: string;
    badgeSafeDesc: string;
    shieldsTitle: string;
    shieldsDesc: string;
    shieldsRemainingText: string;
    shieldsProOnlyText: string;
    shieldUsedNotice: string;
    // Progress & Weight Tracker
    progressNavLabel: string;
    progressTitle: string;
    progressSubtitle: string;
    weightInputLabel: string;
    weightUnit: string;
    logWeightAction: string;
    latestWeightLabel: string;
    weightChangeLabel: string;
    entriesCountLabel: string;
    noWeightEntries: string;
    recentLogsHeading: string;
    deleteEntryLabel: string;
    // Trainer Customization & 360 Camera Rotation
    customizeCoach: string;
    customizeTitle: string;
    rotationAutoBadge: string;
    rotationLockedBadge: string;
    rotationToggleButton: string;
    rotationFrontPreset: string;
    rotationSidePreset: string;
    rotationTapHint: string;
    coachBuildLabel: string;
    genderMale: string;
    genderFemale: string;
    outfitColorLabel: string;
    colorNeonGreen: string;
    colorElectricBlue: string;
    colorCrimsonRed: string;
    hairstyleLabel: string;
    hairFade: string;
    hairPonytail: string;
    hairBuzz: string;
    hairCrop: string;
    selfieSectionTitle: string;
    selfiePrivacyNote: string;
    selfieOpenCamera: string;
    selfieRetakeCamera: string;
    selfieTakeAction: string;
    selfieCancelCamera: string;
    selfieCaptureFallback: string;
    selfieCameraError: string;
    selfieZoomLabel: string;
    selfieResetCoachAction: string;
    closeLabel: string;
    securityProtectionNotice: string;
    proUrlActivatedNotice: string;
    // Pro Subscription Modal & My Subscription
    goPro: string;
    proActive: string;
    mySubscriptionLabel: string;
    proModalTitle: string;
    proModalSubtitle: string;
    mySubModalTitle: string;
    mySubModalSubtitle: string;
    mySubActivePlanLabel: string;
    mySubSwitchPlanHeading: string;
    mySubPlanSwitchedMsg: string;
    mySubAutoDebitUpdatedOn: string;
    mySubAutoDebitUpdatedOff: string;
    mySubCancelAction: string;
    proMonthlyLabel: string;
    proYearlyLabel: string;
    proYearlySaveBadge: string;
    proBilledMonthly: string;
    proEquivalentMonthlyFormat: string;
    proPriceLabel: string;
    proCurrencyPeriod: string;
    proYearlyPeriod: string;
    proAutoDebitTitle: string;
    proAutoDebitNote: string;
    proAutoDebitOffNote: string;
    proAutoDebitOnStatus: string;
    proAutoDebitOffStatus: string;
    proFeature1: string;
    proFeature2: string;
    proFeature3: string;
    subscribeNow: string;
    paymentLinkUnavailableMsg: string;
    paymentLinkOpenedNotice: string;
    paymentSuccessMsg: string;
    proLockedHint: string;
    proStageLockedTitle: string;
    proStageLockedDesc: string;
    subChoosePlanTierLabel: string;
    subSave30Short: string;
    tierGymProTitle: string;
    tierGymProDesc: string;
    tierYogaPremiumTitle: string;
    tierYogaPremiumDesc: string;
    tierVipBundleTitle: string;
    tierVipBundleBadge: string;
    tierVipBundleDesc: string;
    yogaFeature1: string;
    yogaFeature2: string;
    yogaFeature3: string;
    vipFeature1: string;
    vipFeature2: string;
    vipFeature3: string;
    vipCodeSectionLabel: string;
    vipCodePlaceholder: string;
    vipCodeActivateAction: string;
    vipCodeInvalidMsg: string;
    vipCodeContactInputLabel: string;
    vipCodeContactRequiredMsg: string;
    vipCodeDeviceLockedMsg: string;
    vipCodeVerifyNetworkError: string;
    vipDeviceBoundBadge: string;
    vipDeviceUnclaimedBadge: string;
    ownerProActivatedNotice: string;
    ownerOpenPanelButton: string;
    ownerPanelTitle: string;
    ownerPanelSubtitle: string;
    ownerActiveListHeading: string;
    ownerStatusActive: string;
    ownerRemoveAction: string;
    ownerEmptyList: string;
    ownerAddVipHeading: string;
    ownerFriendNamePlaceholder: string;
    ownerCustomCodePlaceholder: string;
    ownerAddButton: string;
    ownerGenerateCodeHint: string;
    ownerCopyWhatsappLink: string;
    ownerCopiedLabel: string;
    ownerQuickControlsHeading: string;
    ownerSwitchToFreeLabel: string;
    ownerBackToProLabel: string;
    ownerCloudSyncLabel: string;
    ownerCloudSyncConfigured: string;
    ownerCloudSyncLocalOnly: string;
    ownerSyncNowAction: string;
    ownerCodeDuplicateError: string;
    ownerLiveSettingsHeading: string;
    ownerLiveSettingsSubtitle: string;
    ownerBannerLabel: string;
    ownerBannerPlaceholder: string;
    ownerFreeLimitLabel: string;
    ownerProLimitLabel: string;
    ownerFreeAdsLabel: string;
    ownerFreeAdsOn: string;
    ownerFreeAdsOff: string;
    ownerPaymentUrlLabel: string;
    ownerPaymentUrlPlaceholder: string;
    ownerSaveSettingsAction: string;
    ownerSavingSettingsAction: string;
    ownerSettingsSavedMsg: string;
    ownerCloudSavedToast: string;
    ownerSettingsLocalSavedMsg: string;
    ownerInvalidPaymentUrlError: string;
    ownerGrantProHeading: string;
    ownerGrantProSubtitle: string;
    ownerGrantProPlaceholder: string;
    ownerGrantProAction: string;
    ownerGrantProLoading: string;
    ownerGrantProSuccess: string;
    ownerGrantProError: string;
    mySubDeviceIdLabel: string;
    mySubDeviceIdCopied: string;
    accountRestrictedNotice: string;
    ownerBlockDeviceHeading: string;
    ownerBlockDevicePlaceholder: string;
    ownerBlockDeviceAction: string;
    ownerUnblockDeviceAction: string;
    ownerBlockedDevicesEmpty: string;
    ownerBlockDeviceInvalidError: string;
    ownerDeviceBlockedSuccess: string;
    ownerDeviceUnblockedSuccess: string;
    // Privacy Policy & Health Disclaimer
    privacyPolicyLink: string;
    privacyLinkLabel: string;
    healthDisclaimerLinkLabel: string;
    privacyModalTitle: string;
    privacyModalSubtitle: string;
    privacyPoint1Title: string;
    privacyPoint1Body: string;
    privacyPoint2Title: string;
    privacyPoint2Body: string;
    privacyPoint3Title: string;
    privacyPoint3Body: string;
    privacyAgreeAction: string;
    // First-Time User Safety & Medical Consent Modal + Persistent Disclaimer
    safetyModalBadge: string;
    safetyModalTitle: string;
    safetyModalSubtitle: string;
    safetyPoint1Title: string;
    safetyPoint1Body: string;
    safetyPoint2Title: string;
    safetyPoint2Body: string;
    safetyPoint3Title: string;
    safetyPoint3Body: string;
    safetyCheckboxLabel: string;
    safetyAgreeButton: string;
    footerMedicalDisclaimer: string;
    policyMedicalBannerTitle: string;
    policyMedicalBannerBody: string;
    // BMI Calculator Tool
    bmiNavLabel: string;
    bmiModalTitle: string;
    bmiModalSubtitle: string;
    bmiHeightLabel: string;
    bmiWeightLabel: string;
    bmiCalculateAction: string;
    bmiSavedNote: string;
    bmiScoreLabel: string;
    bmiCategoryUnderweight: string;
    bmiCategoryNormal: string;
    bmiCategoryOverweight: string;
    bmiHealthyRangeNote: string;
    bmiOpenFromProgress: string;
    // Workout Complete Summary & Share Modal
    completeModalBadge: string;
    completeModalTitle: string;
    shareAchievementAction: string;
    shareCopiedFeedback: string;
    shareSuccessFeedback: string;
    shareTemplateText: string;
    // Side Navigation Drawer
    menuOpenLabel: string;
    sideMenuTitle: string;
    menuWorkoutsItem: string;
    menuSafetyItem: string;
    menuBmiItem: string;
    menuProgressItem: string;
    menuCustomizeCoachItem: string;
    menuBeatsItem: string;
    menuLanguageItem: string;
    menuUpgradeProItem: string;
    menuSubStatusItem: string;
    menuProBadge: string;
    menuFreeStatusBadge: string;
    // Fitness Body Age Test (Side Menu Viral Tool)
    menuBodyAgeItem: string;
    bodyAgeModalTitle: string;
    bodyAgeModalSubtitle: string;
    bodyAgeActualAgeLabel: string;
    bodyAgeWeeklyDaysLabel: string;
    bodyAgeMaxPushupsLabel: string;
    bodyAgeCalculateAction: string;
    bodyAgeResultLabel: string;
    bodyAgeRealAgeLabel: string;
    bodyAgeYearsUnit: string;
    bodyAgeYoungerNote: string;
    bodyAgeEqualNote: string;
    bodyAgeOlderNote: string;
    bodyAgeTierPeak: string;
    bodyAgeTierFit: string;
    bodyAgeTierBalanced: string;
    bodyAgeTierBoost: string;
    bodyAgeShareAction: string;
    bodyAgeShareCopied: string;
    bodyAgeShareSuccess: string;
    bodyAgeShareTemplate: string;
    // Junk Food Burn Calculator (Side Menu Tool)
    menuJunkFoodItem: string;
    junkFoodModalTitle: string;
    junkFoodModalSubtitle: string;
    junkFoodPickLabel: string;
    junkFoodQtyLabel: string;
    junkFoodBurnHeading: string;
    junkFoodSamosa: string;
    junkFoodBurger: string;
    junkFoodSoda: string;
    junkFoodPizza: string;
    junkFoodFries: string;
    junkFoodDonut: string;
    junkFoodMoveJacks: string;
    junkFoodMoveSquats: string;
    junkFoodMovePushups: string;
    junkFoodBurnNowAction: string;
    junkFoodRateNote: string;
    // Suggested Dumbbell Weight Badges & Voice Cue
    suggestedWeightLabel: string;
    dumbbellWeightLight: string;
    dumbbellWeightMedium: string;
    dumbbellWeightHeavy: string;
    dumbbellWeightBadgeTemplate: string;
    dumbbellVoiceWeightCue: string;
    // Progressive Overload Selector (Weekly Routine)
    overloadSelectorLabel: string;
    overloadWeek12: string;
    overloadWeek34: string;
    overloadMonth2: string;
    overloadGrowthTip: string;
    setsRepsTemplate: string;
    // Touch Push-Up Counter (Side Menu Tool)
    menuTouchPushupItem: string;
    touchPushupModalTitle: string;
    touchPushupModalSubtitle: string;
    touchPushupStartAction: string;
    touchPushupPauseAction: string;
    touchPushupResetAction: string;
    touchPushupVoiceVibLabel: string;
    touchPushupStatusOn: string;
    touchPushupStatusOff: string;
    touchPushupPadActiveHint: string;
    touchPushupPadPausedHint: string;
    touchPushupRepsLabel: string;
    // Daily Step Counter (Side Menu Tool)
    menuDailyStepsItem: string;
    dailyStepsModalTitle: string;
    dailyStepsModalSubtitle: string;
    dailyStepsStartAction: string;
    dailyStepsStopAction: string;
    dailyStepsResetAction: string;
    dailyStepsTestAddAction: string;
    dailyStepsTodayLabel: string;
    dailyStepsStatusOn: string;
    dailyStepsStatusOff: string;
    dailyStepsSensorNote: string;
    dailyStepsPermissionDenied: string;
    dailyStepsSavedHint: string;
    dailyStepsDistanceUnit: string;
    // Ask AI Voice Coach (Side Menu Offline Assistant)
    menuAskCoachItem: string;
    askCoachModalTitle: string;
    askCoachModalSubtitle: string;
    askCoachTapToSpeak: string;
    askCoachListening: string;
    askCoachStopListening: string;
    askCoachStopVoice: string;
    askCoachVoiceUnsupported: string;
    askCoachVoiceError: string;
    askCoachInputPlaceholder: string;
    askCoachSendAction: string;
    askCoachYouLabel: string;
    askCoachCoachLabel: string;
    askCoachContextWeight: string;
    askCoachContextBmi: string;
    askCoachContextStreak: string;
    askCoachContextInjury: string;
    askCoachContextNoWeight: string;
    askCoachWelcomeText: string;
    askCoachWelcomeNamedText: string;
    userNameAddLabel: string;
    userNameGreetingFormat: string;
    userNameInputPlaceholder: string;
    userNameSaveAction: string;
    askCoachClearChat: string;
    askCoachQuotaFreeTemplate: string;
    askCoachQuotaProTemplate: string;
    askCoachFreeLimitReached: string;
    askCoachProLimitReached: string;
    askCoachUpgradeCta: string;
    askCoachConnectionError: string;
    // Sponsored Ad Break Modal (Free users post-workout)
    adBreakTitle: string;
    adSkipInTemplate: string;
    adSkipNowButton: string;
    adUpgradeCtaButton: string;
    adSponsoredLabel: string;
    adPlaceholderTitle: string;
    adPlaceholderBody: string;
    adPlaceholderPerks: string;
    adAutoCloseHintTemplate: string;
    adHalfTimeTitle: string;
    adHalfTimeAutoCloseHintTemplate: string;
    // Cloud Pro Recovery ("Already Paid? Restore Pro")
    proContactLabel: string;
    proContactPlaceholder: string;
    proContactHint: string;
    proContactRequiredError: string;
    restoreProButton: string;
    restoreProHeading: string;
    restoreProSubtitle: string;
    restoreProRazorpayNote: string;
    restoreProAction: string;
    restoreProLoading: string;
    restoreProSuccessTemplate: string;
    restoreProNotFound: string;
    restoreProExpired: string;
    restoreProError: string;
    // Compliance Hub, Guides & Instant AI Help Desk
    guidesSectionTitle: string;
    guidesSectionSubtitle: string;
    guidesReadArticleAction: string;
    aboutUsLink: string;
    contactUsLink: string;
    termsLink: string;
    medicalDisclaimerLink: string;
    helpDeskButtonLabel: string;
    helpDeskTitle: string;
    helpDeskSubtitle: string;
    helpDeskContactPlaceholder: string;
    helpDeskIssuePlaceholder: string;
    helpDeskUploadScreenshot: string;
    helpDeskSubmitAction: string;
    helpDeskRestoreProNow: string;
    helpDeskAutoRepairAction: string;
    helpDeskTicketSavedPrefix: string;
    ownerTicketsHeading: string;
    ownerTicketsEmpty: string;
    ownerApproveIssueVipAction: string;
    ownerTicketApprovedBadge: string;
    ownerTicketPendingBadge: string;
    // Women's Special Dedicated Tab & Sub-Categories
    filterWomensSpecial: string;
    womensPanelHeading: string;
    womensPanelSubtitle: string;
    womensFreePreviewBadge: string;
    womensProLockedBadge: string;
    womensExercisesCountSuffix: string;
    womensStartCategoryAction: string;
    womensUnlockCategoryAction: string;
    womensStageLockedTitle: string;
    womensStageLockedDesc: string;
    womensModalTitle: string;
    womensModalSubtitle: string;
    womensVipBundleHighlight: string;
    // 30-Min Express Pro Combos Dedicated Tab
    filterExpress30m: string;
    expressPanelHeading: string;
    expressPanelSubtitle: string;
    expressAllProBadge: string;
    expressDurationTag: string;
    expressWarmupPhaseLabel: string;
    expressMainPhaseLabel: string;
    expressCooldownPhaseLabel: string;
    expressStartComboAction: string;
    expressUnlockComboAction: string;
    expressStageLockedTitle: string;
    expressStageLockedDesc: string;
    expressModalTitle: string;
    expressModalSubtitle: string;
    expressVipBundleHighlight: string;
  };
}
