import {
  CoachCustomization,
  ExerciseId,
  MuscleGroup,
} from '../types/workout';
import { HairCap } from './CoachHeadOverlay';

export const FRONT_NATIVE_EXERCISES: ReadonlySet<ExerciseId> = new Set<ExerciseId>([
  'jumping_jacks',
  'high_knees',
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
  'womens_high_knee_marches',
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

interface Joint {
  x: number;
  y: number;
}

function drawLimb(a: Joint, b: Joint, width: number, color: string, accentColor?: string) {
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={width} strokeLinecap="round" />
      {accentColor && <circle cx={b.x} cy={b.y} r={width * 0.36} fill={accentColor} />}
    </g>
  );
}

function drawDumbbell(x: number, y: number, angleDeg = 0, scale = 1, accentColor = '#C6FF00') {
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${scale})`}>
      <rect x="-14" y="-2.5" width="28" height="5" rx="2" fill="#94A3B8" stroke="#0F172A" strokeWidth="1" />
      <rect x="-19" y="-9.5" width="7" height="19" rx="2.5" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
      <rect x="-13.5" y="-7.5" width="4" height="15" rx="1.5" fill="#334155" />
      <rect x="12" y="-9.5" width="7" height="19" rx="2.5" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
      <rect x="9.5" y="-7.5" width="4" height="15" rx="1.5" fill="#334155" />
      <line x1="-15.5" y1="-6" x2="-15.5" y2="6" stroke={accentColor} strokeWidth="1.3" opacity="0.75" />
      <line x1="15.5" y1="-6" x2="15.5" y2="6" stroke={accentColor} strokeWidth="1.3" opacity="0.75" />
    </g>
  );
}

function HeatSegment({
  a,
  b,
  width,
  active,
  pulse = 1,
}: {
  a: Joint;
  b: Joint;
  width: number;
  active: boolean;
  pulse?: number;
}) {
  if (!active) return null;
  return (
    <g filter="url(#muscle-heat-glow)" opacity={0.78 * pulse}>
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke="url(#muscle-heat-grad)"
        strokeWidth={width}
        strokeLinecap="round"
      />
    </g>
  );
}

function HeatNode({
  x,
  y,
  rx,
  ry,
  active,
  pulse = 1,
}: {
  x: number;
  y: number;
  rx: number;
  ry: number;
  active: boolean;
  pulse?: number;
}) {
  if (!active) return null;
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={rx}
      ry={ry}
      fill="url(#muscle-heat-grad)"
      filter="url(#muscle-heat-glow)"
      opacity={0.82 * pulse}
    />
  );
}

interface OrthogonalTrainerViewProps {
  isExplaining: boolean;
  exerciseId: ExerciseId;
  activeMuscles: MuscleGroup[];
  customization: CoachCustomization;
  outfitHex: string;
  t: number;
}

/**
 * Renders the orthogonal camera axis (Side Profile for front-drawn moves,
 * Front View for side-drawn moves) synced to the exact animation phase `t`.
 */
export function OrthogonalTrainerView({
  isExplaining,
  exerciseId,
  activeMuscles,
  customization,
  outfitHex,
  t,
}: OrthogonalTrainerViewProps) {
  const rawExerciseId = exerciseId;
  const resolvedId = WOMENS_POSE_ALIAS[rawExerciseId] ?? rawExerciseId;
  const has = (m: MuscleGroup) => activeMuscles.includes(m);
  const pulse = 0.85 + 0.15 * Math.sin(t * 5);
  const limbScale = customization.gender === 'female' ? 0.9 : 1;

  // 1. Explaining Coach viewed from Side Profile (90° / 270°)
  if (isExplaining) {
    const breath = Math.sin(t * 2.1) * 2;
    const gesture = Math.sin(t * 4.4) * 10;
    const hip: Joint = { x: 176, y: 164 + breath * 0.4 };
    const shoulder: Joint = { x: 180, y: 106 + breath };
    const head: Joint = { x: 184, y: 76 + breath };
    const knee: Joint = { x: 178, y: 208 };
    const foot: Joint = { x: 180, y: 252 };
    const elbow: Joint = { x: 192, y: 140 + gesture * 0.25 };
    const hand: Joint = { x: 222, y: 128 - gesture * 0.65 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="48" ry="8" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(shoulder, elbow, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        <circle cx={head.x + 6} cy={head.y + 2} r="3" fill="#1E293B" stroke={outfitHex} strokeWidth="1.2" />
      </g>
    );
  }

  // 2. FRONT-NATIVE MOVES -> Render true SIDE PROFILE (when camera is at Side 90°/270°)
  if (FRONT_NATIVE_EXERCISES.has(rawExerciseId)) {
    if (resolvedId === 'womens_sumo_squats') {
      const cycle = (t * 0.68) % 1;
      const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
      const drop = p * 40;
      const hip: Joint = { x: 170 - p * 12, y: 158 + drop };
      const shoulder: Joint = { x: 180, y: 102 + drop };
      const head: Joint = { x: 183, y: 74 + drop };
      const knee: Joint = { x: 192 + p * 8, y: 206 + p * 8 };
      const foot: Joint = { x: 182, y: 252 };
      const elbow: Joint = { x: 194, y: 128 + drop };
      const hand: Joint = { x: 206, y: 118 + drop };

      return (
        <g>
          <ellipse cx="180" cy="258" rx="54" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <HeatSegment a={hip} b={knee} width={9.5} active={has('quads')} pulse={pulse} />
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={hip.x} y={hip.y} rx={12} ry={10} active={has('glutes')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (resolvedId === 'womens_standing_oblique_crunches') {
      const s = Math.sin(t * 1.45 * Math.PI * 2);
      const lift = Math.max(0, Math.abs(s));
      const hip: Joint = { x: 176, y: 160 };
      const shoulder: Joint = { x: 180, y: 104 + lift * 6 };
      const head: Joint = { x: 182, y: 74 + lift * 6 };
      const kneeFront: Joint = { x: 184 + lift * 22, y: 204 - lift * 52 };
      const footFront: Joint = { x: 182 + lift * 16, y: 252 - lift * 58 };
      const elbow: Joint = { x: 184, y: 84 + lift * 12 };
      const hand: Joint = { x: 182, y: 74 + lift * 6 };

      return (
        <g>
          <ellipse cx="180" cy="258" rx="48" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, { x: 176, y: 208 }, 13 * limbScale, '#1E293B')}
          {drawLimb({ x: 176, y: 208 }, { x: 176, y: 252 }, 11 * limbScale, '#334155', '#94A3B8')}
          {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
          {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 3} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={178} y={136} rx={12} ry={14} active={has('core')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (resolvedId === 'womens_heel_touches') {
      const side = Math.sin(t * 1.5 * Math.PI * 2);
      const reach = Math.abs(side) * 14;
      const shoulder: Joint = { x: 136 + reach * 0.4, y: 214 - reach * 0.25 };
      const head: Joint = { x: 112 + reach * 0.4, y: 194 - reach * 0.25 };
      const hip: Joint = { x: 186, y: 238 };
      const knee: Joint = { x: 226, y: 194 };
      const foot: Joint = { x: 248, y: 244 };
      const hand: Joint = { x: 196 + reach * 1.4, y: 234 };

      return (
        <g>
          <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
          <line x1={shoulder.x + 2} y1={shoulder.y + 4} x2={hip.x - 4} y2={hip.y - 2} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={(shoulder.x + hip.x) / 2} y={226} rx={14} ry={10} active={has('core')} pulse={pulse} />
          {drawLimb(shoulder, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (resolvedId === 'womens_butterfly_pose') {
      const flutter = (1 - Math.cos(t * 2.4)) / 2;
      const hip: Joint = { x: 162, y: 230 };
      const shoulder: Joint = { x: 160, y: 164 };
      const head: Joint = { x: 162, y: 134 };
      const knee: Joint = { x: 196, y: 230 + flutter * 8 };
      const foot: Joint = { x: 218, y: 244 };
      const hand: Joint = { x: 210, y: 238 };

      return (
        <g>
          <circle cx="180" cy="196" r={36 + flutter * 12} fill="#22D3EE" opacity="0.11" />
          <rect x="68" y="248" width="224" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 2} y1={hip.y - 4} x2={shoulder.x + 2} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={hip.x + 8} y={hip.y} rx={14} ry={10} active={has('glutes') || has('quads')} pulse={pulse} />
          {drawLimb(shoulder, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (resolvedId === 'express_wall_angels' || resolvedId === 'express_thoracic_twists') {
      const cycle = (t * 0.65) % 1;
      const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
      const hip: Joint = { x: 176, y: 162 };
      const shoulder: Joint = { x: 178, y: 104 };
      const head: Joint = { x: 180, y: 74 };
      const knee: Joint = { x: 178, y: 208 };
      const foot: Joint = { x: 180, y: 252 };
      const elbow: Joint =
        resolvedId === 'express_wall_angels'
          ? { x: 172, y: 112 - p * 36 }
          : { x: 184 - p * 18, y: 84 };
      const hand: Joint =
        resolvedId === 'express_wall_angels'
          ? { x: 170, y: 82 - p * 40 }
          : { x: 180, y: 74 };

      return (
        <g>
          {resolvedId === 'express_wall_angels' && (
            <rect x="150" y="42" width="10" height="214" rx="4" fill="#1F2937" stroke="#334155" strokeWidth="1.5" />
          )}
          <ellipse cx="180" cy="258" rx="48" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={shoulder.x - 4} y={shoulder.y + 12} rx={10} ry={14} active={has('back') || has('shoulders')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (
      resolvedId === 'dumbbell_bicep_curls' ||
      resolvedId === 'hammer_curls' ||
      resolvedId === 'overhead_tricep_extension' ||
      resolvedId === 'dumbbell_shoulder_press' ||
      resolvedId === 'lateral_raises' ||
      resolvedId === 'warmup_rolls' ||
      resolvedId === 'standing_calf_raises'
    ) {
      const cycle = (t * 0.68) % 1;
      const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
      const rise = resolvedId === 'standing_calf_raises' ? -p * 12 : 0;
      const hip: Joint = { x: 176, y: 162 + rise };
      const shoulder: Joint = { x: 178, y: 104 + rise };
      const head: Joint = { x: 182, y: 74 + rise };
      const knee: Joint = { x: 178, y: 208 + rise };
      const foot: Joint = { x: 180, y: 252 + rise * 0.5 };

      let elbow: Joint = { x: 178, y: 146 };
      let hand: Joint = { x: 190 + p * 18, y: 182 - p * 68 };
      let hasDb = true;
      let dbAngle = 0;

      if (resolvedId === 'overhead_tricep_extension') {
        elbow = { x: 180, y: 60 };
        hand = { x: 166 - p * 4, y: 74 - p * 50 };
        dbAngle = 90;
      } else if (resolvedId === 'dumbbell_shoulder_press') {
        elbow = { x: 184, y: 108 - p * 46 };
        hand = { x: 184, y: 76 - p * 48 };
      } else if (resolvedId === 'lateral_raises') {
        elbow = { x: 182, y: 142 - p * 28 };
        hand = { x: 186, y: 176 - p * 64 };
      } else if (resolvedId === 'warmup_rolls') {
        const roll = Math.sin(t * 2.4) * 6;
        hasDb = false;
        elbow = { x: 178 + roll, y: 136 };
        hand = { x: 180 + roll, y: 166 };
      } else if (resolvedId === 'standing_calf_raises') {
        hasDb = false;
        elbow = { x: 180, y: 120 + rise - p * 26 };
        hand = { x: 182, y: 138 + rise - p * 74 };
      } else if (resolvedId === 'hammer_curls') {
        dbAngle = 82 - p * 25;
      }

      return (
        <g>
          <ellipse cx="180" cy="258" rx="48" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <HeatSegment a={knee} b={foot} width={8} active={has('calves')} pulse={pulse} />
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10.5 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          <HeatSegment a={shoulder} b={elbow} width={8} active={has('arms')} pulse={pulse} />
          {hasDb && drawDumbbell(hand.x, hand.y, dbAngle, 0.92, outfitHex)}
          <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (resolvedId === 'dumbbell_thrusters') {
      const cycle = (t * 0.62) % 1;
      const squatP = cycle < 0.5 ? Math.sin(cycle * 2 * Math.PI) : 0;
      const pressP = cycle >= 0.5 ? Math.sin((cycle - 0.5) * 2 * Math.PI) : 0;

      const hip: Joint = { x: 172 - squatP * 32, y: 158 + squatP * 42 };
      const shoulder: Joint = { x: 180 - squatP * 6, y: 102 + squatP * 42 };
      const head: Joint = { x: 186, y: 74 + squatP * 42 };
      const knee: Joint = { x: 188 + squatP * 24, y: 205 + squatP * 8 };
      const foot: Joint = { x: 184, y: 252 };
      const hand: Joint = { x: shoulder.x + 14 - pressP * 10, y: shoulder.y - 8 - pressP * 48 };
      const elbow: Joint = { x: shoulder.x + 18 - pressP * 12, y: (shoulder.y + hand.y) / 2 + 12 };

      return (
        <g>
          <ellipse cx="180" cy="258" rx="64" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <HeatSegment a={hip} b={knee} width={10} active={has('quads')} pulse={pulse} />
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          {drawDumbbell(hand.x, hand.y, 0, 0.94, outfitHex)}
          <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (exerciseId === 'dumbbell_flyes') {
      const cycle = (t * 0.64) % 1;
      const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
      const head: Joint = { x: 92, y: 232 };
      const shoulder: Joint = { x: 120, y: 240 };
      const hip: Joint = { x: 184, y: 242 };
      const knee: Joint = { x: 228, y: 198 };
      const foot: Joint = { x: 256, y: 246 };
      const elbow: Joint = { x: 122, y: 242 - p * 26 };
      const hand: Joint = { x: 124, y: 222 - p * 56 };

      return (
        <g>
          <rect x="58" y="250" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={23 * limbScale} strokeLinecap="round" />
          <HeatNode x={shoulder.x + 10} y={shoulder.y - 6} rx={12} ry={9} active={has('chest')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10.5 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          {drawDumbbell(hand.x, hand.y, 0, 0.92, outfitHex)}
          <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
        </g>
      );
    }

    if (exerciseId === 'high_knees') {
      const s = Math.sin(t * 2.4 * Math.PI * 2);
      const lDrive = Math.max(0, s);
      const rDrive = Math.max(0, -s);
      const hop = -Math.abs(s) * 7;
      const hip: Joint = { x: 174, y: 158 + hop };
      const shoulder: Joint = { x: 182, y: 102 + hop };
      const head: Joint = { x: 186, y: 74 + hop };
      const kneeFront: Joint = { x: 184 + lDrive * 38, y: 206 - lDrive * 46 };
      const footFront: Joint = { x: 180 + lDrive * 32, y: 252 - lDrive * 42 };
      const kneeBack: Joint = { x: 172 + rDrive * 34, y: 208 - rDrive * 40 };
      const footBack: Joint = { x: 166 + rDrive * 24, y: 252 - rDrive * 36 };
      const hand: Joint = { x: 196 + rDrive * 22 - lDrive * 16, y: 136 - rDrive * 18 };

      return (
        <g>
          <ellipse cx="180" cy="258" rx="54" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, kneeBack, 13 * limbScale, '#1E293B')}
          {drawLimb(kneeBack, footBack, 11 * limbScale, '#334155', '#94A3B8')}
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
          {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
          <HeatSegment a={hip} b={kneeFront} width={10} active={has('quads')} pulse={pulse} />
          {drawLimb(shoulder, hand, 10 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (exerciseId === 'pranayama' || exerciseId === 'kapalbhati_pranayama') {
      const breathe = (1 - Math.cos(t * 1.15)) / 2;
      const chestLift = breathe * 3;
      const hip: Joint = { x: 168, y: 226 };
      const shoulder: Joint = { x: 174, y: 162 - chestLift };
      const head: Joint = { x: 178, y: 132 - chestLift };
      const knee: Joint = { x: 214, y: 238 };
      const foot: Joint = { x: 184, y: 244 };
      const elbow: Joint = { x: 178, y: 196 };
      const hand: Joint = { x: 208, y: 224 };

      return (
        <g>
          <circle cx="180" cy="184" r={34 + breathe * 20} fill="#22D3EE" opacity={0.14 - breathe * 0.05} />
          <rect x="68" y="248" width="224" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
          {drawLimb(hip, knee, 14 * limbScale, '#334155')}
          {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 4} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={176} y={194} rx={12} ry={13} active={has('chest') || has('core')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 9.5 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (exerciseId === 'vrikshasana' || exerciseId === 'trikonasana' || exerciseId === 'virabhadrasana') {
      const breath = (1 - Math.cos(t * 1.15)) / 2;
      const isWarrior = exerciseId === 'virabhadrasana';
      const isTree = exerciseId === 'vrikshasana';
      const hip: Joint = { x: 178, y: isWarrior ? 168 + breath * 3 : 154 };
      const shoulder: Joint = { x: 180, y: isWarrior ? 112 + breath * 3 : 100 };
      const head: Joint = { x: 182, y: isWarrior ? 82 + breath * 3 : 70 };
      const kneeA: Joint = { x: isWarrior ? 216 : 182, y: 204 };
      const footA: Joint = { x: isWarrior ? 222 : 180, y: 252 };
      const kneeB: Joint = { x: isTree ? 196 : 152, y: isTree ? 186 : 206 };
      const footB: Joint = { x: isTree ? 182 : 138, y: isTree ? 182 : 252 };
      const hand: Joint = isWarrior
        ? { x: 244, y: 112 }
        : { x: 184, y: 38 - breath * 2 };

      return (
        <g>
          <ellipse cx="180" cy="258" rx={isWarrior ? 76 : 44} ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, kneeB, 13 * limbScale, '#1E293B')}
          {drawLimb(kneeB, footB, 11 * limbScale, '#334155', '#94A3B8')}
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 3} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          {drawLimb(hip, kneeA, 14 * limbScale, '#334155')}
          {drawLimb(kneeA, footA, 12 * limbScale, '#475569', outfitHex)}
          <HeatSegment a={hip} b={kneeA} width={9} active={has('quads')} pulse={pulse} />
          <HeatNode x={hip.x} y={hip.y} rx={12} ry={10} active={has('glutes') || has('core')} pulse={pulse} />
          {drawLimb(shoulder, hand, 10 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (
      exerciseId === 'warmup_neck_rolls' ||
      exerciseId === 'warmup_shoulder_rolls' ||
      exerciseId === 'warmup_arm_circles' ||
      exerciseId === 'warmup_wrist_ankle' ||
      exerciseId === 'warmup_torso_twists' ||
      exerciseId === 'warmup_hip_circles' ||
      exerciseId === 'warmup_side_bends' ||
      exerciseId === 'warmup_march_in_place'
    ) {
      const hip: Joint = { x: 176, y: 160 };
      const shoulder: Joint = { x: 180, y: 104 };
      let head: Joint = { x: 182, y: 74 };
      let kneeFront: Joint = { x: 180, y: 207 };
      let footFront: Joint = { x: 180, y: 252 };
      let elbow: Joint = { x: 180, y: 132 };
      let hand: Joint = { x: 180, y: 162 };

      if (exerciseId === 'warmup_neck_rolls') {
        const angle = t * 1.9;
        head = { x: 182 + Math.cos(angle) * 7, y: 74 + Math.sin(angle) * 5 };
      } else if (exerciseId === 'warmup_shoulder_rolls') {
        const angle = t * 2.6;
        shoulder.x += Math.cos(angle) * 5;
        shoulder.y += Math.sin(angle) * 7;
        elbow = { x: shoulder.x, y: shoulder.y + 32 };
        hand = { x: shoulder.x + 2, y: shoulder.y + 60 };
      } else if (exerciseId === 'warmup_arm_circles') {
        const angle = t * 2.8;
        const rx = Math.cos(angle) * 44;
        const ry = Math.sin(angle) * 44;
        hand = { x: shoulder.x + rx, y: shoulder.y + ry };
        elbow = { x: (shoulder.x + hand.x) / 2, y: (shoulder.y + hand.y) / 2 };
      } else if (exerciseId === 'warmup_wrist_ankle') {
        const wristAngle = t * 3.8;
        const ankleAngle = t * 3.4;
        kneeFront = { x: 188, y: 202 };
        footFront = { x: 194 + Math.cos(ankleAngle) * 6, y: 236 + Math.sin(ankleAngle) * 5 };
        elbow = { x: 194, y: 134 };
        hand = { x: 214 + Math.cos(wristAngle) * 7, y: 120 + Math.sin(wristAngle) * 7 };
      } else if (exerciseId === 'warmup_torso_twists') {
        const twist = Math.sin(t * 2.2);
        shoulder.x += twist * 6;
        elbow = { x: 186 + twist * 16, y: 124 };
        hand = { x: 208 + twist * 22, y: 126 };
      } else if (exerciseId === 'warmup_hip_circles') {
        const angle = t * 2.1;
        hip.x += Math.sin(angle) * 14;
        hip.y += Math.cos(angle) * 4;
        elbow = { x: 168, y: 132 };
        hand = { x: hip.x, y: hip.y };
      } else if (exerciseId === 'warmup_side_bends') {
        const reach = (1 - Math.cos(t * 3.1)) / 2;
        hand = { x: 182, y: 146 - reach * 108 };
        elbow = { x: (shoulder.x + hand.x) / 2, y: (shoulder.y + hand.y) / 2 };
      } else if (exerciseId === 'warmup_march_in_place') {
        const s = Math.sin(t * 1.75 * Math.PI * 2);
        const fDrive = Math.max(0, s);
        const bDrive = Math.max(0, -s);
        kneeFront = { x: 182 + fDrive * 28, y: 208 - fDrive * 34 };
        footFront = { x: 180 + fDrive * 24, y: 252 - fDrive * 36 };
        const kneeBack: Joint = { x: 174 + bDrive * 24, y: 208 - bDrive * 30 };
        const footBack: Joint = { x: 170 + bDrive * 20, y: 252 - bDrive * 30 };
        elbow = { x: 182 - fDrive * 10 + bDrive * 10, y: 134 };
        hand = { x: 196 - fDrive * 16 + bDrive * 18, y: 152 - bDrive * 24 };

        return (
          <g>
            <ellipse cx="180" cy="258" rx="50" ry="8" fill="#090B0F" opacity="0.7" />
            {drawLimb(hip, kneeBack, 13 * limbScale, '#1E293B')}
            {drawLimb(kneeBack, footBack, 11 * limbScale, '#334155', '#94A3B8')}
            <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
            <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 3} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
            <HeatNode x={178} y={136} rx={11} ry={14} active={has('core')} pulse={pulse} />
            {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
            {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
            <HeatSegment a={hip} b={kneeFront} width={9.5} active={has('quads')} pulse={pulse} />
            <HeatSegment a={kneeFront} b={footFront} width={7.5} active={has('calves')} pulse={pulse} />
            {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
            {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
            <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
            <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
          </g>
        );
      }

      return (
        <g>
          <ellipse cx="180" cy="258" rx="48" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
          {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
          <HeatSegment a={kneeFront} b={footFront} width={8} active={has('calves')} pulse={pulse} />
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 3} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={178} y={136} rx={12} ry={14} active={has('core') || has('back')} pulse={pulse} />
          <HeatNode x={hip.x} y={hip.y} rx={11} ry={10} active={has('glutes')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          <HeatNode x={shoulder.x} y={shoulder.y} rx={9.5} ry={9} active={has('shoulders')} pulse={pulse} />
          <HeatSegment a={elbow} b={hand} width={7} active={has('arms')} pulse={pulse} />
          <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    if (resolvedId === 'warmup_march_in_place' || resolvedId === 'high_knees') {
      const s = Math.sin(t * (resolvedId === 'high_knees' ? 2.4 : 1.75) * Math.PI * 2);
      const fDrive = Math.max(0, s);
      const bDrive = Math.max(0, -s);
      const hip: Joint = { x: 176, y: 160 };
      const shoulder: Joint = { x: 180, y: 104 };
      const head: Joint = { x: 182, y: 74 };
      const kneeFront: Joint = { x: 182 + fDrive * 28, y: 208 - fDrive * (resolvedId === 'high_knees' ? 46 : 34) };
      const footFront: Joint = { x: 180 + fDrive * 24, y: 252 - fDrive * (resolvedId === 'high_knees' ? 48 : 36) };
      const kneeBack: Joint = { x: 174 + bDrive * 24, y: 208 - bDrive * (resolvedId === 'high_knees' ? 42 : 30) };
      const footBack: Joint = { x: 170 + bDrive * 20, y: 252 - bDrive * (resolvedId === 'high_knees' ? 42 : 30) };
      const elbow: Joint = { x: 182 - fDrive * 10 + bDrive * 10, y: 134 };
      const hand: Joint = { x: 196 - fDrive * 16 + bDrive * 18, y: 152 - bDrive * 24 };

      return (
        <g>
          <ellipse cx="180" cy="258" rx="50" ry="8" fill="#090B0F" opacity="0.7" />
          {drawLimb(hip, kneeBack, 13 * limbScale, '#1E293B')}
          {drawLimb(kneeBack, footBack, 11 * limbScale, '#334155', '#94A3B8')}
          <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
          <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 3} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
          <HeatNode x={178} y={136} rx={11} ry={14} active={has('core')} pulse={pulse} />
          {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
          {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
          <HeatSegment a={hip} b={kneeFront} width={9.5} active={has('quads')} pulse={pulse} />
          <HeatSegment a={kneeFront} b={footFront} width={7.5} active={has('calves')} pulse={pulse} />
          {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
          {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
          <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
          <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        </g>
      );
    }

    // Default Front-native -> Side Profile: Jumping Jacks / Standing Arm Jacks
    const isJacks = resolvedId === 'jumping_jacks' || resolvedId === 'warmup_jumping_jacks';
    const cycle = (t * (isJacks ? 1.15 : 0.72)) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const hop = isJacks ? -Math.sin(p * Math.PI) * 12 : 0;
    const hip: Joint = { x: 176, y: 158 + hop };
    const shoulder: Joint = { x: 180, y: 102 + hop };
    const head: Joint = { x: 182, y: 74 + hop };
    const knee: Joint = { x: 180, y: 205 + hop * 0.6 };
    const foot: Joint = { x: 180, y: 252 + hop * 0.3 };
    const hand: Joint = { x: 186 + Math.sin(p * Math.PI) * 12, y: 154 - p * 108 + hop };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="48" ry="8" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 3} y1={hip.y - 4} x2={shoulder.x + 3} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={134 + hop} rx={11} ry={14} active={has('core')} pulse={pulse} />
        {drawLimb(shoulder, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  // 3. SIDE-NATIVE MOVES -> Render true FRONT VIEW (when camera is at Front 0°/180°)

  // 3A-0. Tricep Kickbacks -> Dedicated Front View (shows flat hinged posture & elbows pinned tight to torso)
  if (exerciseId === 'tricep_kickbacks') {
    const cycle = (t * 0.7) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const hipL: Joint = { x: 168, y: 170 };
    const hipR: Joint = { x: 192, y: 170 };
    const shoulderL: Joint = { x: 158, y: 122 };
    const shoulderR: Joint = { x: 202, y: 122 };
    const head: Joint = { x: 180, y: 92 };

    const kneeL: Joint = { x: 162, y: 212 };
    const kneeR: Joint = { x: 198, y: 212 };
    const footL: Joint = { x: 158, y: 252 };
    const footR: Joint = { x: 202, y: 252 };

    // Elbows stay tucked snugly right against the torso/ribs throughout the rep
    const elbowL: Joint = { x: 155, y: 158 };
    const elbowR: Joint = { x: 205, y: 158 };

    // Only the forearms swing backward behind the hips (foreshortening upward toward elbow height)
    const handL: Joint = { x: 153 - p * 3, y: 196 - p * 38 };
    const handR: Joint = { x: 207 + p * 3, y: 196 - p * 38 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="68" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <path
          d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`}
          fill="#1E293B"
          stroke="#334155"
          strokeWidth="2"
        />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {/* Upper arms pinned tight to torso */}
        {drawLimb(shoulderL, elbowL, 10.5 * limbScale, '#D69E76')}
        {drawLimb(shoulderR, elbowR, 10.5 * limbScale, '#D69E76')}
        {/* Glowing orange highlight strictly on the Triceps (upper arm only) */}
        <HeatSegment a={{ x: shoulderL.x - 1.5, y: shoulderL.y + 5 }} b={{ x: elbowL.x - 1.5, y: elbowL.y - 3 }} width={7.5} active={has('arms')} pulse={pulse} />
        <HeatSegment a={{ x: shoulderR.x + 1.5, y: shoulderR.y + 5 }} b={{ x: elbowR.x + 1.5, y: elbowR.y - 3 }} width={7.5} active={has('arms')} pulse={pulse} />
        {/* Forearms + dumbbells extending backward */}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawDumbbell(handL.x, handL.y, 0, 0.88 - p * 0.08, outfitHex)}
        {drawDumbbell(handR.x, handR.y, 0, 0.88 - p * 0.08, outfitHex)}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  // 3A. Standing Squats / Goblet Squats / Deadlifts / Lunges / Split Squats / Wall Sit / Bent-over Rows
  if (
    exerciseId === 'squats' ||
    exerciseId === 'goblet_squats' ||
    exerciseId === 'dumbbell_deadlifts' ||
    exerciseId === 'reverse_lunges' ||
    exerciseId === 'dumbbell_lunges' ||
    exerciseId === 'bent_over_rows' ||
    exerciseId === 'express_split_squats' ||
    exerciseId === 'express_wall_sit'
  ) {
    const isLunge =
      exerciseId === 'reverse_lunges' ||
      exerciseId === 'dumbbell_lunges' ||
      exerciseId === 'express_split_squats';
    const isSquat = exerciseId === 'squats' || exerciseId === 'goblet_squats';
    const isWallSit = exerciseId === 'express_wall_sit';
    const isDeadlift = exerciseId === 'dumbbell_deadlifts';
    const isRow = exerciseId === 'bent_over_rows';
    const hasDbs =
      exerciseId === 'dumbbell_deadlifts' ||
      exerciseId === 'dumbbell_lunges' ||
      exerciseId === 'bent_over_rows';

    const cycle = (t * (isLunge ? 0.96 : 0.68)) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const drop = isWallSit ? 46 : isSquat ? p * 44 : isLunge ? p * 34 : isDeadlift ? p * 28 : isRow ? 18 : 0;
    const hipL: Joint = { x: 168, y: 158 + drop };
    const hipR: Joint = { x: 192, y: 158 + drop };
    const shoulderL: Joint = { x: 156, y: 102 + drop + (isDeadlift ? p * 18 : 0) };
    const shoulderR: Joint = { x: 204, y: 102 + drop + (isDeadlift ? p * 18 : 0) };
    const head: Joint = { x: 180, y: 74 + drop + (isDeadlift ? p * 22 : 0) };

    const kneeL: Joint = {
      x: 156 - (isSquat || isWallSit ? p * 8 : 0),
      y: 206 + (isWallSit ? 4 : isSquat ? p * 10 : isLunge ? p * 18 : 0),
    };
    const kneeR: Joint = {
      x: 204 + (isSquat || isWallSit ? p * 8 : 0),
      y: 206 + (isWallSit ? 4 : isSquat ? p * 10 : isLunge ? p * 6 : 0),
    };
    const footL: Joint = { x: 154, y: 252 };
    const footR: Joint = { x: 206, y: 252 };

    let handL: Joint = { x: 146, y: shoulderL.y + 56 };
    let handR: Joint = { x: 214, y: shoulderR.y + 56 };
    if (exerciseId === 'squats') {
      handL = { x: 152, y: shoulderL.y + 38 - p * 22 };
      handR = { x: 208, y: shoulderR.y + 38 - p * 22 };
    } else if (exerciseId === 'goblet_squats') {
      handL = { x: 174, y: shoulderL.y + 20 };
      handR = { x: 186, y: shoulderR.y + 20 };
    } else if (exerciseId === 'bent_over_rows') {
      handL = { x: 148, y: shoulderL.y + 54 - p * 34 };
      handR = { x: 212, y: shoulderR.y + 54 - p * 34 };
    }

    return (
      <g>
        <ellipse cx="180" cy="258" rx="68" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={(shoulderL.y + hipL.y) / 2} rx={14} ry={14} active={has('core') || has('back')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={9} active={has('quads')} pulse={pulse} />
        <HeatSegment a={hipR} b={kneeR} width={9} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulderL, handL, 10 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulderL} b={handL} width={7} active={has('arms')} pulse={pulse} />
        <HeatSegment a={shoulderR} b={handR} width={7} active={has('arms')} pulse={pulse} />
        {exerciseId === 'goblet_squats' && drawDumbbell(180, shoulderL.y + 18, 90, 0.95, outfitHex)}
        {hasDbs && (
          <>
            {drawDumbbell(handL.x, handL.y, 0, 0.9, outfitHex)}
            {drawDumbbell(handR.x, handR.y, 0, 0.9, outfitHex)}
          </>
        )}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  // 3A-W. Women's Wall Push-ups & Tricep Chair Dips -> Dedicated Front View
  if (resolvedId === 'womens_wall_pushups' || resolvedId === 'womens_tricep_dips') {
    const cycle = (t * 0.72) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const isDip = resolvedId === 'womens_tricep_dips';
    const drop = isDip ? p * 26 : p * 12;
    const hipL: Joint = { x: 168, y: isDip ? 180 + drop : 162 };
    const hipR: Joint = { x: 192, y: isDip ? 180 + drop : 162 };
    const shoulderL: Joint = { x: 156, y: isDip ? 124 + drop : 108 + drop };
    const shoulderR: Joint = { x: 204, y: isDip ? 124 + drop : 108 + drop };
    const head: Joint = { x: 180, y: isDip ? 94 + drop : 78 + drop };
    const kneeL: Joint = { x: 164, y: isDip ? 204 : 206 };
    const kneeR: Joint = { x: 196, y: isDip ? 204 : 206 };
    const footL: Joint = { x: 162, y: 252 };
    const footR: Joint = { x: 198, y: 252 };
    const handL: Joint = isDip ? { x: 146, y: 176 } : { x: 148, y: 112 };
    const handR: Joint = isDip ? { x: 214, y: 176 } : { x: 212, y: 112 };
    const elbowL: Joint = isDip
      ? { x: 148, y: 148 + p * 12 }
      : { x: 138 - p * 10, y: 116 + p * 6 };
    const elbowR: Joint = isDip
      ? { x: 212, y: 148 + p * 12 }
      : { x: 222 + p * 10, y: 116 + p * 6 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="64" ry="8" fill="#090B0F" opacity="0.7" />
        {isDip && (
          <rect x="130" y="176" width="100" height="76" rx="6" fill="#141923" stroke="#2D3748" strokeWidth="1.5" opacity="0.7" />
        )}
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={shoulderL.y + 14} rx={16} ry={10} active={has('chest')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulderL} b={elbowL} width={8} active={has('arms')} pulse={pulse} />
        <HeatSegment a={shoulderR} b={elbowR} width={8} active={has('arms')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  // 3B. Prone / Plank / Push-ups / Mountain Climbers / Burpees / Downward Dog / Cobra / Child's Pose / Bow / Express Plank Variants
  if (
    resolvedId === 'push_ups' ||
    resolvedId === 'express_wide_pushups' ||
    resolvedId === 'express_pike_pushups' ||
    resolvedId === 'express_shoulder_taps' ||
    resolvedId === 'express_plank_jacks' ||
    resolvedId === 'express_superman_hold' ||
    resolvedId === 'express_side_planks' ||
    resolvedId === 'plank_hold' ||
    resolvedId === 'mountain_climbers' ||
    resolvedId === 'power_burpees' ||
    resolvedId === 'renegade_rows' ||
    resolvedId === 'bird_dog' ||
    resolvedId === 'warmup_cat_cow' ||
    resolvedId === 'cobra_stretch' ||
    resolvedId === 'bhujangasana' ||
    resolvedId === 'adho_mukha_svanasana' ||
    resolvedId === 'balasana' ||
    resolvedId === 'cooldown_child_pose' ||
    resolvedId === 'dhanurasana'
  ) {
    const cycle = (t * 0.7) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const isWide = resolvedId === 'express_wide_pushups';
    const isPike = resolvedId === 'express_pike_pushups';
    const isTap = resolvedId === 'express_shoulder_taps';
    const isPlankJack = resolvedId === 'express_plank_jacks';
    const isSuperman = resolvedId === 'express_superman_hold';
    const isSidePlank = resolvedId === 'express_side_planks';
    const isPushup = resolvedId === 'push_ups' || isWide || isPike;
    const isCatCow = resolvedId === 'warmup_cat_cow';
    const catWave = isCatCow ? Math.sin(t * 1.5) : 0;
    const isClimber = resolvedId === 'mountain_climbers';
    const isRow = resolvedId === 'renegade_rows';
    const isCobra =
      resolvedId === 'cobra_stretch' ||
      resolvedId === 'bhujangasana' ||
      resolvedId === 'dhanurasana' ||
      isSuperman;
    const isChild = resolvedId === 'balasana' || resolvedId === 'cooldown_child_pose';
    const isDog = resolvedId === 'adho_mukha_svanasana' || isPike;

    const drop = isPushup
      ? p * 34
      : isCatCow
        ? -catWave * 10
        : isCobra
          ? (1 - p) * 20
          : isChild
            ? 34
            : isDog
              ? -24
              : 0;
    const shoulderL: Joint = { x: isSidePlank ? 166 : 148, y: 184 + drop };
    const shoulderR: Joint = { x: isSidePlank ? 196 : 212, y: 184 + drop };
    const head: Joint = { x: 180, y: 158 + drop };
    const hipY = isDog ? 124 : isChild ? 198 : 196 + drop * 0.4;
    const tapSide = Math.sin(t * 1.4 * Math.PI * 2);
    const tapL = isTap ? Math.max(0, tapSide) : 0;
    const tapR = isTap ? Math.max(0, -tapSide) : 0;
    const handSpread = isWide ? 24 : 0;
    const handL: Joint = {
      x: 136 - handSpread + tapL * 54,
      y: isSuperman ? 210 - p * 18 : isRow && cycle < 0.5 ? 244 - p * 44 : 244 - tapL * 58,
    };
    const handR: Joint = {
      x: 224 + handSpread - tapR * 54,
      y: isSuperman ? 210 - p * 18 : isRow && cycle >= 0.5 ? 244 - p * 44 : 244 - tapR * 58,
    };
    const elbowL: Joint = {
      x: 132 - handSpread - (isPushup ? p * 18 : 0) + tapL * 24,
      y: (shoulderL.y + handL.y) / 2,
    };
    const elbowR: Joint = {
      x: 228 + handSpread + (isPushup ? p * 18 : 0) - tapR * 24,
      y: (shoulderR.y + handR.y) / 2,
    };

    const jackP = isPlankJack ? (1 - Math.cos(((t * 1.8) % 1) * Math.PI * 2)) / 2 : 0;
    const driveL = isClimber ? Math.max(0, Math.sin(t * 2.6 * Math.PI * 2)) : 0;
    const driveR = isClimber ? Math.max(0, -Math.sin(t * 2.6 * Math.PI * 2)) : 0;

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {/* Legs behind torso in perspective */}
        <line x1="164" y1={hipY} x2={156 - jackP * 26} y2={244 - driveL * 26} stroke="#1E293B" strokeWidth={13 * limbScale} strokeLinecap="round" />
        <line x1="196" y1={hipY} x2={204 + jackP * 26} y2={244 - driveR * 26} stroke="#1E293B" strokeWidth={13 * limbScale} strokeLinecap="round" />
        {/* Shoulders & Chest facing camera */}
        <path
          d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L 200 ${hipY + 18} L 160 ${hipY + 18} Z`}
          fill="#1E293B"
          stroke="#334155"
          strokeWidth="2"
        />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipY + 14} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={shoulderL.y + 10} rx={22} ry={11} active={has('chest') || has('core') || has('back')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        {isRow && (
          <>
            {drawDumbbell(handL.x, handL.y, 0, 0.85, outfitHex)}
            {drawDumbbell(handR.x, handR.y, 0, 0.85, outfitHex)}
          </>
        )}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  // 3C. Supine / Seated / Bridge / Sun Salutation Moves -> Front View
  const cycle = (t * 0.72) % 1;
  const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

  if (exerciseId === 'surya_namaskar') {
    const reach = Math.sin(cycle * Math.PI);
    const hipL: Joint = { x: 168, y: 158 };
    const hipR: Joint = { x: 192, y: 158 };
    const shoulderL: Joint = { x: 156, y: 102 + reach * 34 };
    const shoulderR: Joint = { x: 204, y: 102 + reach * 34 };
    const head: Joint = { x: 180, y: 74 + reach * 36 };
    const handL: Joint = { x: 168, y: 42 + reach * 116 };
    const handR: Joint = { x: 192, y: 42 + reach * 116 };

    return (
      <g>
        <circle cx="180" cy="148" r="76" fill="#FBBF24" opacity="0.06" />
        <ellipse cx="180" cy="258" rx="60" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, { x: 166, y: 252 }, 13 * limbScale, '#334155', outfitHex)}
        {drawLimb(hipR, { x: 194, y: 252 }, 13 * limbScale, '#334155', outfitHex)}
        {drawLimb(shoulderL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'russian_twists' || exerciseId === 'bicycle_crunches' || exerciseId === 'naukasana') {
    const twist = Math.sin(cycle * Math.PI * 2);
    const hipL: Joint = { x: 164, y: 222 };
    const hipR: Joint = { x: 196, y: 222 };
    const shoulderL: Joint = { x: 154 + twist * 10, y: 168 };
    const shoulderR: Joint = { x: 206 + twist * 10, y: 168 };
    const head: Joint = { x: 180 + twist * 6, y: 138 };
    const kneeL: Joint = { x: 158, y: 198 - (exerciseId === 'bicycle_crunches' ? Math.max(0, twist) * 18 : 0) };
    const kneeR: Joint = { x: 202, y: 198 - (exerciseId === 'bicycle_crunches' ? Math.max(0, -twist) * 18 : 0) };
    const handsX = 180 + twist * 38;
    const handsY = 188 + Math.abs(twist) * 10;

    return (
      <g>
        <rect x="68" y="248" width="224" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <HeatNode x={180} y={196} rx={15} ry={14} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155', outfitHex)}
        {drawLimb(shoulderL, { x: handsX, y: handsY }, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, { x: handsX, y: handsY }, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  // 3C-W. Supine Women's Floor Moves (Dead Bug, Pelvic Tilts, Side Leg Raises, Legs-Up-Wall) -> Front View
  if (resolvedId === 'womens_legs_up_wall') {
    const breathe = Math.sin(t * 1.2) * 2;
    return (
      <g>
        <circle cx="180" cy="176" r={42 + breathe * 3} fill="#22D3EE" opacity="0.1" />
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1="162" y1="226" x2="162" y2="82" stroke="#334155" strokeWidth={14 * limbScale} strokeLinecap="round" />
        <line x1="198" y1="226" x2="198" y2="82" stroke="#334155" strokeWidth={14 * limbScale} strokeLinecap="round" />
        <HeatSegment a={{ x: 162, y: 170 }} b={{ x: 162, y: 92 }} width={8} active={has('calves')} pulse={pulse} />
        <HeatSegment a={{ x: 198, y: 170 }} b={{ x: 198, y: 92 }} width={8} active={has('calves')} pulse={pulse} />
        <path d="M 152 214 L 208 214 L 198 232 L 162 232 Z" fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="152" y1="220" x2="124" y2="238" stroke="#D69E76" strokeWidth={9.5 * limbScale} strokeLinecap="round" />
        <line x1="208" y1="220" x2="236" y2="238" stroke="#D69E76" strokeWidth={9.5 * limbScale} strokeLinecap="round" />
        <circle cx="180" cy="224" r="15" fill="#D69E76" />
        <HairCap cx={180} cy={224} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  // Supine Bridge / Dead Bug / Pelvic Tilts / Side Leg Raises / Floor Press / Pullovers -> Front View
  const lift =
    resolvedId === 'glute_bridges' || resolvedId === 'setu_bandhasana'
      ? p * 34
      : resolvedId === 'womens_pelvic_tilts'
        ? p * 10
        : 0;
  const press = resolvedId === 'dumbbell_floor_press' || resolvedId === 'dumbbell_pullovers' ? p * 46 : 0;
  const legRaise = resolvedId === 'womens_side_leg_raises' ? p * 42 : 0;
  const deadBugShift =
    resolvedId === 'womens_dead_bug'
      ? Math.sin(t * 2.1)
      : resolvedId === 'express_flutter_kicks'
        ? Math.sin(t * 6.5)
        : 0;
  const shoulderL: Joint = { x: 152, y: 214 };
  const shoulderR: Joint = { x: 208, y: 214 };
  const hipL: Joint = { x: 162, y: 224 - lift };
  const hipR: Joint = { x: 198, y: 224 - lift };
  const kneeL: Joint = {
    x: 154,
    y:
      resolvedId === 'womens_dead_bug'
        ? 182 - Math.max(0, deadBugShift) * 20
        : resolvedId === 'express_flutter_kicks'
          ? 206 - Math.max(0, deadBugShift) * 22
          : 192 - lift * 0.4 - legRaise,
  };
  const kneeR: Joint = {
    x: 206,
    y:
      resolvedId === 'womens_dead_bug'
        ? 182 - Math.max(0, -deadBugShift) * 20
        : resolvedId === 'express_flutter_kicks'
          ? 206 - Math.max(0, -deadBugShift) * 22
          : 192 - lift * 0.4,
  };
  const handL: Joint = {
    x: 142 + press * 0.25,
    y: resolvedId === 'womens_dead_bug' ? 168 + Math.max(0, -deadBugShift) * 24 : 214 - press,
  };
  const handR: Joint = {
    x: 218 - press * 0.25,
    y: resolvedId === 'womens_dead_bug' ? 168 + Math.max(0, deadBugShift) * 24 : 214 - press,
  };

  return (
    <g>
      <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
      <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
      <HeatNode x={180} y={214 - lift * 0.5} rx={18} ry={12} active={has('chest') || has('glutes') || has('core')} pulse={pulse} />
      {drawLimb(hipL, kneeL, 14 * limbScale, '#334155', outfitHex)}
      {drawLimb(hipR, kneeR, 14 * limbScale, '#334155', outfitHex)}
      {drawLimb(shoulderL, handL, 10 * limbScale, '#D69E76', outfitHex)}
      {drawLimb(shoulderR, handR, 10 * limbScale, '#D69E76', outfitHex)}
      {(resolvedId === 'dumbbell_floor_press' || resolvedId === 'dumbbell_pullovers') && (
        <>
          {drawDumbbell(handL.x, handL.y, 0, 0.9, outfitHex)}
          {drawDumbbell(handR.x, handR.y, 0, 0.9, outfitHex)}
        </>
      )}
      <circle cx={180} cy={222} r="15" fill="#D69E76" />
      <HairCap cx={180} cy={222} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
    </g>
  );
}
