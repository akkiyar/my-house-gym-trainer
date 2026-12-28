import { ExerciseId, MuscleGroup } from '../../types/workout';

export type Vec3 = [number, number, number];

export type FootLockMode = 'both_flat' | 'left_flat' | 'right_flat' | 'none';

export type GroundAnchorMode =
  | 'auto'
  | 'feet'
  | 'left_foot'
  | 'right_foot'
  | 'hands_toes'
  | 'back_hips'
  | 'prone_stomach'
  | 'glutes_sit';

export type TrainerPropMode = 'none' | 'bench' | 'bench_center' | 'wall_back' | 'wall_front';

export interface RigPose {
  /** Pelvis world rotation (radians, XYZ order). +X tilts forward/face-down, -X tilts back/face-up */
  pelvisRot: Vec3;
  /** Optional pelvis X/Y/Z offset relative to standing neutral (0, 0.94, 0) */
  pelvisOffset?: Vec3;
  /** Lower spine (waist/abs) relative to pelvis */
  spineLower: Vec3;
  /** Upper spine (chest/ribcage) relative to spineLower */
  spineUpper: Vec3;
  /** Neck relative to spineUpper */
  neck: Vec3;
  /** Head relative to neck */
  head: Vec3;

  /** Left arm (character's left, +X side). rx<0 forward/up, rz>0 outward/up */
  shoulderL: Vec3;
  /** Left elbow. rx<0 bends forearm forward/up */
  elbowL: Vec3;
  wristL?: Vec3;

  /** Right arm (character's right, -X side). rx<0 forward/up, rz<0 outward/up */
  shoulderR: Vec3;
  /** Right elbow. rx<0 bends forearm forward/up */
  elbowR: Vec3;
  wristR?: Vec3;

  /** Left leg (+X side). rx<0 forward/up, rz>0 outward */
  hipL: Vec3;
  /** Left knee. rx>0 bends shin backward */
  kneeL: Vec3;
  ankleL?: Vec3;

  /** Right leg (-X side). rx<0 forward/up, rz<0 outward */
  hipR: Vec3;
  /** Right knee. rx>0 bends shin backward */
  kneeR: Vec3;
  ankleR?: Vec3;

  /** Optional toe-out yaw angle (radians) for flat-locked feet (e.g., sumo squats, warrior, tree) */
  footYawL?: number;
  footYawR?: number;

  /** World-space sneaker sole leveling constraint */
  footLock?: FootLockMode;
  /** Exact body contact group used to flush-anchor the figure onto floor/mat */
  groundMode?: GroundAnchorMode;

  /** Show 3D hex dumbbells in left/right hands */
  showDumbbellL?: boolean;
  showDumbbellR?: boolean;
  /** Optional dumbbell local rotation offset */
  dumbbellRotL?: Vec3;
  dumbbellRotR?: Vec3;
  /** Show a single vertical 3D hex dumbbell cupped between both hands in front of the chest (Goblet Squats) */
  showGobletDumbbell?: boolean;

  /** Whether this exercise uses the horizontal floor exercise mat */
  showMat?: boolean;
  /** Optional studio prop/equipment aligned around the trainer */
  prop?: TrainerPropMode;
  /** Explicit vertical airborne jump height above floor/mat in meters (for jumping jacks, burpees) */
  jumpHeight?: number;
  /** Optional fixed world-space (x, yOffsetAboveFloor, z) hand pin targets solved via analytical 2-bone arm IK */
  pinHandTargets?: {
    L: Vec3;
    R: Vec3;
    /** Optional elbow outward/backward pole hint in world space */
    poleL?: Vec3;
    poleR?: Vec3;
  };
  /** Optional fixed world-space (x, floorOffsetY, z) ankle targets solved via analytical 2-bone leg IK so sneakers stay 100% locked flat on the floor during squats */
  pinFootTargets?: {
    L: Vec3;
    R: Vec3;
    /** Optional knee forward/outward pole hint in world space */
    poleL?: Vec3;
    poleR?: Vec3;
  };
  /** Optional support height above floor (e.g. 0.44m top of flat gym bench for Russian Twists) */
  elevatedHeight?: number;
  /** Whether to frame camera closer and slightly higher for low floor poses */
  isLowFloor?: boolean;
  /** Whether this pose is seated low (cross-legged yoga, pranayama, russian twists, butterfly) */
  isSeated?: boolean;
  /** Exact Y shift fine-tune after grounding if needed */
  groundOffsetY?: number;
}

export interface MuscleHeatmapTargets {
  chest: boolean;
  shoulders: boolean;
  arms: boolean;
  core: boolean;
  quads: boolean;
  glutes: boolean;
  calves: boolean;
  back: boolean;
}

export function buildMuscleHeatmapTargets(activeMuscles: MuscleGroup[]): MuscleHeatmapTargets {
  const set = new Set<MuscleGroup>(activeMuscles);
  return {
    chest: set.has('chest'),
    shoulders: set.has('shoulders'),
    arms: set.has('arms'),
    core: set.has('core'),
    quads: set.has('quads'),
    glutes: set.has('glutes'),
    calves: set.has('calves'),
    back: set.has('back'),
  };
}

export const FLOOR_MAT_EXERCISES: ReadonlySet<ExerciseId> = new Set<ExerciseId>([
  'push_ups',
  'plank_hold',
  'glute_bridges',
  'bird_dog',
  'mountain_climbers',
  'dumbbell_floor_press',
  'dumbbell_flyes',
  'dumbbell_pullovers',
  'russian_twists',
  'bicycle_crunches',
  'cobra_stretch',
  'renegade_rows',
  'warmup_cat_cow',
  'cooldown_child_pose',
  'surya_namaskar',
  'adho_mukha_svanasana',
  'bhujangasana',
  'balasana',
  'naukasana',
  'dhanurasana',
  'setu_bandhasana',
  'pranayama',
  'kapalbhati_pranayama',
  'womens_glute_bridges',
  'womens_plank_hold',
  'womens_bird_dog',
  'womens_dead_bug',
  'womens_heel_touches',
  'womens_pelvic_tilts',
  'womens_side_leg_raises',
  'womens_butterfly_pose',
  'womens_cobra_pose',
  'womens_cat_cow',
  'womens_child_pose',
  'womens_legs_up_wall',
  'womens_anulom_vilom',
  'express_plank_jacks',
  'express_flutter_kicks',
  'express_wide_pushups',
  'express_pike_pushups',
  'express_shoulder_taps',
  'express_superman_hold',
  'express_side_planks',
  'lying_leg_raises',
]);

export const LOW_FLOOR_ZOOM_EXERCISES: ReadonlySet<ExerciseId> = new Set<ExerciseId>([
  'push_ups',
  'plank_hold',
  'glute_bridges',
  'bird_dog',
  'mountain_climbers',
  'dumbbell_floor_press',
  'dumbbell_flyes',
  'dumbbell_pullovers',
  'russian_twists',
  'bicycle_crunches',
  'cobra_stretch',
  'renegade_rows',
  'warmup_cat_cow',
  'cooldown_child_pose',
  'bhujangasana',
  'balasana',
  'naukasana',
  'dhanurasana',
  'setu_bandhasana',
  'womens_glute_bridges',
  'womens_plank_hold',
  'womens_bird_dog',
  'womens_dead_bug',
  'womens_heel_touches',
  'womens_pelvic_tilts',
  'womens_side_leg_raises',
  'womens_cobra_pose',
  'womens_cat_cow',
  'womens_child_pose',
  'express_plank_jacks',
  'express_flutter_kicks',
  'express_wide_pushups',
  'express_shoulder_taps',
  'express_superman_hold',
  'express_side_planks',
  'lying_leg_raises',
]);
