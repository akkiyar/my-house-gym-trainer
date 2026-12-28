import { CoachCustomization, ExerciseId, MuscleGroup } from '../types/workout';
import { ThreeTrainerStage } from './three/ThreeTrainerStage';

export const FRONT_NATIVE_EXERCISES: ReadonlySet<ExerciseId> = new Set<ExerciseId>([
  'jumping_jacks',
  'standing_arm_jacks',
  'standing_calf_raises',
  'warmup_rolls',
  'warmup_neck_rolls',
  'warmup_shoulder_rolls',
  'warmup_arm_circles',
  'warmup_wrist_ankle',
  'warmup_torso_twists',
  'warmup_hip_circles',
  'warmup_side_bends',
  'warmup_march_in_place',
  'warmup_jumping_jacks',
  'dumbbell_bicep_curls',
  'hammer_curls',
  'overhead_tricep_extension',
  'dumbbell_flyes',
  'dumbbell_shoulder_press',
  'lateral_raises',
  'dumbbell_thrusters',
  'vrikshasana',
  'trikonasana',
  'virabhadrasana',
  'pranayama',
  'kapalbhati_pranayama',
  'womens_sumo_squats',
  'womens_march_in_place',
  'womens_standing_oblique_crunches',
  'womens_step_jacks',
  'womens_heel_touches',
  'womens_butterfly_pose',
  'womens_anulom_vilom',
  'express_wall_angels',
  'express_thoracic_twists',
]);

export const WOMENS_POSE_ALIAS: Partial<Record<ExerciseId, ExerciseId>> = {
  womens_glute_bridges: 'glute_bridges',
  womens_march_in_place: 'warmup_march_in_place',
  womens_step_jacks: 'standing_arm_jacks',
  womens_high_knee_marches: 'high_knees',
  womens_plank_hold: 'plank_hold',
  womens_bird_dog: 'bird_dog',
  womens_cobra_pose: 'bhujangasana',
  womens_cat_cow: 'warmup_cat_cow',
  womens_child_pose: 'balasana',
  womens_anulom_vilom: 'pranayama',
};

const THREE_QUARTER_EXERCISES: ReadonlySet<ExerciseId> = new Set<ExerciseId>([
  'high_knees',
  'womens_high_knee_marches',
  'squats',
  'squat_pulses',
  'goblet_squats',
  'reverse_lunges',
  'dumbbell_lunges',
  'express_split_squats',
  'power_burpees',
  'dumbbell_floor_press',
  'dumbbell_pullovers',
  'russian_twists',
  'bicycle_crunches',
  'express_flutter_kicks',
  'womens_dead_bug',
  'bird_dog',
  'womens_bird_dog',
  'renegade_rows',
  'express_side_planks',
  'womens_side_leg_raises',
  'tricep_kickbacks',
  'bent_over_rows',
]);

/**
 * Returns the clearest starting camera angle for each exercise's primary movement plane:
 * - 0° Front for bilateral/frontal moves (curls, raises, jacks, tree, triangle, pranayama)
 * - 235° 3-quarter for multi-plane strength/core (squats, lunges, russian twists, floor press)
 * - 270° Pure side profile for sagittal/hinge/wall/bench moves (push-ups, deadlift, wall sit, dips, superman)
 */
export function getDefaultCameraAngle(exerciseId: ExerciseId): number {
  if (FRONT_NATIVE_EXERCISES.has(exerciseId)) return 0;
  if (THREE_QUARTER_EXERCISES.has(exerciseId)) return 235;
  return 270;
}

interface OrthogonalTrainerViewProps {
  isExplaining: boolean;
  exerciseId: ExerciseId;
  activeMuscles: MuscleGroup[];
  customization: CoachCustomization;
  outfitHex: string;
  t: number;
  cameraAngleDeg?: number;
}

/**
 * Unified 3D orthogonal camera renderer backed by the seamless connected Three.js Trainer3DRig.
 * Preserves FRONT_NATIVE_EXERCISES and WOMENS_POSE_ALIAS exports for full app compatibility.
 */
export function OrthogonalTrainerView({
  isExplaining,
  exerciseId,
  activeMuscles,
  customization,
  outfitHex,
  t,
  cameraAngleDeg,
}: OrthogonalTrainerViewProps) {
  const defaultYaw = getDefaultCameraAngle(exerciseId);
  return (
    <ThreeTrainerStage
      mode={isExplaining ? 'explaining' : 'workout'}
      exerciseId={exerciseId}
      activeMuscles={activeMuscles}
      customization={customization}
      outfitHex={outfitHex}
      stageAccent={outfitHex}
      cameraAngleDeg={cameraAngleDeg ?? defaultYaw}
      animTime={t}
      isPaused={false}
      isSpeaking={isExplaining}
      voiceLevel={isExplaining ? 0.5 : 0}
      bpm={100}
      isRotationPaused={true}
      className="h-[304px] w-full sm:h-[354px] lg:h-[374px]"
    />
  );
}
