import * as THREE from 'three';
import { ExerciseId } from '../../types/workout';
import { FLOOR_MAT_EXERCISES, LOW_FLOOR_ZOOM_EXERCISES, RigPose, Vec3 } from './types';

const Z: Vec3 = [0, 0, 0];
const L_THIGH = 0.43;
const L_SHIN = 0.42;

function basePose(overrides: Partial<RigPose> = {}): RigPose {
  return {
    pelvisRot: Z,
    spineLower: Z,
    spineUpper: Z,
    neck: Z,
    head: Z,
    shoulderL: [0, 0, 0.14],
    elbowL: [-0.14, 0, 0],
    shoulderR: [0, 0, -0.14],
    elbowR: [-0.14, 0, 0],
    hipL: [0, 0, 0.04],
    kneeL: [0.04, 0, 0],
    hipR: [0, 0, -0.04],
    kneeR: [0.04, 0, 0],
    footLock: 'both_flat',
    groundMode: 'feet',
    ...overrides,
  };
}

/**
 * Analytical 2-bone Law-of-Cosines standing leg IK solver.
 * Guarantees hip-knee-ankle geometry places the sneaker ankle directly at (dx, -dy, dz)
 * relative to the hip socket so planted feet stay EXACTLY level & flat at y = 0.
 *
 * @param dy Positive vertical drop from hip socket down to ankle pivot (max ~0.84m).
 * @param dz Forward (+Z) or backward (-Z) foot offset relative to hip socket.
 * @param dx Outward lateral (+X left / -X right) offset relative to hip socket.
 * @param pelvisRx Pelvis X-rotation (pitch) to subtract so world leg angle stays exact.
 * @param pelvisRz Pelvis Z-rotation (roll) to subtract so world leg angle stays exact.
 */
function solveStandingLeg(
  dy: number,
  dz: number,
  dx: number,
  pelvisRx = 0,
  pelvisRz = 0,
): { hip: Vec3; knee: Vec3 } {
  const safeDy = Math.max(0.14, dy);
  const rawDist = Math.sqrt(dx * dx + safeDy * safeDy + dz * dz);
  const d = THREE.MathUtils.clamp(rawDist, 0.18, L_THIGH + L_SHIN - 0.005);

  const cosKnee = THREE.MathUtils.clamp(
    (L_THIGH * L_THIGH + L_SHIN * L_SHIN - d * d) / (2 * L_THIGH * L_SHIN),
    -1,
    1,
  );
  const kneeRx = Math.PI - Math.acos(cosKnee);

  const cosAlpha = THREE.MathUtils.clamp(
    (L_THIGH * L_THIGH + d * d - L_SHIN * L_SHIN) / (2 * L_THIGH * d),
    -1,
    1,
  );
  const targetPitch = Math.atan2(dz, safeDy);
  const worldThighRx = -(targetPitch + Math.acos(cosAlpha));
  const worldThighRz = Math.atan2(dx, Math.sqrt(safeDy * safeDy + dz * dz));

  return {
    hip: [worldThighRx - pelvisRx, 0, worldThighRz - pelvisRz],
    knee: [kneeRx, 0, 0],
  };
}

const POSE_ALIAS: Partial<Record<ExerciseId, ExerciseId>> = {
  womens_glute_bridges: 'glute_bridges',
  womens_step_jacks: 'standing_arm_jacks',
  womens_high_knee_marches: 'high_knees',
  womens_plank_hold: 'plank_hold',
  womens_bird_dog: 'bird_dog',
  womens_cobra_pose: 'bhujangasana',
  womens_cat_cow: 'warmup_cat_cow',
  womens_child_pose: 'balasana',
  cooldown_child_pose: 'balasana',
  cobra_stretch: 'bhujangasana',
  warmup_jumping_jacks: 'jumping_jacks',
};

/**
 * Computes biomechanically accurate, zero-floating 3D poses for EVERY ExerciseId
 * across Gym Workouts, Warm-up/Cooldown, Yoga, Women's Special, and 30-Min Express Combos.
 */
export function computeExercisePose(
  rawId: ExerciseId,
  t: number,
  mode: 'explaining' | 'dance' | 'workout',
  opts: { isSpeaking?: boolean; voiceLevel?: number; bpm?: number; gender?: 'male' | 'female' } = {},
): RigPose {
  // === 1. EXPLAINING / SPEAKING COACH ===
  if (mode === 'explaining') {
    const breath = Math.sin(t * 2.1);
    const speak = opts.isSpeaking ? Math.max(0.35, opts.voiceLevel ?? 0.5) : 0;
    const gL = Math.sin(t * 4.2) * (0.08 + speak * 0.22);
    const gR = Math.cos(t * 3.8) * (0.08 + speak * 0.2);
    const legL = solveStandingLeg(0.84, 0, 0.02);
    const legR = solveStandingLeg(0.84, 0, -0.02);
    return basePose({
      spineLower: [0.02 + breath * 0.015, Math.sin(t * 1.3) * 0.04, 0],
      spineUpper: [-0.02 + breath * 0.02, 0, 0],
      head: [Math.sin(t * 2.6) * (0.03 + speak * 0.05), Math.sin(t * 1.1) * 0.08, Math.sin(t * 1.7) * 0.03],
      shoulderL: [-0.35 - Math.abs(gL) * 0.4, 0.1, 0.28 + Math.max(0, gL) * 0.25],
      elbowL: [-1.18 - gL * 0.45, 0, 0],
      shoulderR: [-0.32 - Math.abs(gR) * 0.35, -0.1, -0.28 - Math.max(0, gR) * 0.22],
      elbowR: [-1.05 - gR * 0.45, 0, 0],
      hipL: legL.hip,
      kneeL: legL.knee,
      hipR: legR.hip,
      kneeR: legR.knee,
      showMat: false,
      isLowFloor: false,
    });
  }

  // === 2. FREESTYLE DANCE (COMPLETION / BEAT MODE) ===
  if (mode === 'dance') {
    const bpm = opts.bpm ?? 100;
    const grooveBpm = bpm >= 128 ? bpm / 2 : bpm;
    const beats = t * (grooveBpm / 60);
    const bA = beats * Math.PI;
    const hA = beats * Math.PI * 0.5;
    const bounce = Math.pow(Math.abs(Math.sin(bA)), 1.5);
    const sway = Math.sin(hA);
    const stepL = Math.max(0, Math.sin(hA));
    const stepR = Math.max(0, -Math.sin(hA));
    return basePose({
      pelvisOffset: [sway * 0.08, -bounce * 0.06, 0],
      pelvisRot: [0.06, sway * 0.16, -sway * 0.06],
      spineLower: [0.08 + bounce * 0.06, -sway * 0.12, sway * 0.06],
      spineUpper: [0.04, sway * 0.18, 0],
      head: [bounce * 0.16, -sway * 0.12, sway * 0.09],
      shoulderL: [-0.85 - bounce * 0.35, 0.2, 0.55 + Math.sin(bA) * 0.35],
      elbowL: [-1.35 + Math.cos(hA) * 0.35, 0, 0],
      shoulderR: [-0.75 - Math.cos(bA) * 0.4, -0.2, -0.55 + Math.sin(bA) * 0.35],
      elbowR: [-1.25 - Math.sin(hA) * 0.35, 0, 0],
      hipL: [-0.22 - bounce * 0.2 - stepL * 0.18, 0, 0.14 + stepL * 0.14],
      kneeL: [0.36 + bounce * 0.34 + stepL * 0.2, 0, 0],
      hipR: [-0.22 - bounce * 0.2 - stepR * 0.18, 0, -0.14 - stepR * 0.14],
      kneeR: [0.36 + bounce * 0.34 + stepR * 0.2, 0, 0],
      footLock: 'none',
      groundMode: 'auto',
      showMat: false,
      isLowFloor: false,
    });
  }

  // === 3. BIOMECHANICAL WORKOUT, YOGA, WOMEN'S SPECIAL & EXPRESS POSES ===
  const id = POSE_ALIAS[rawId] ?? rawId;
  const showMat = FLOOR_MAT_EXERCISES.has(rawId);
  const isLowFloor = LOW_FLOOR_ZOOM_EXERCISES.has(rawId);
  const cyc = (hz: number) => (1 - Math.cos(((t * hz) % 1) * Math.PI * 2)) / 2;

  switch (id) {
    // -------------------------------------------------------------------------
    // A. SUPINE FLOOR & DUMBBELL CHEST/ARM MOVES (Anchored cleanly to back/hips)
    // -------------------------------------------------------------------------
    case 'dumbbell_floor_press': {
      const p = cyc(0.68);
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        spineLower: [0.02, 0, 0],
        spineUpper: [0.02, 0, 0],
        head: [0.1, 0, 0],
        shoulderL: [
          THREE.MathUtils.lerp(-0.18, -1.52, p),
          THREE.MathUtils.lerp(0.18, 0.0, p),
          THREE.MathUtils.lerp(1.18, 0.22, p),
        ],
        elbowL: [THREE.MathUtils.lerp(-1.42, -0.06, p), 0, THREE.MathUtils.lerp(-0.2, 0, p)],
        shoulderR: [
          THREE.MathUtils.lerp(-0.18, -1.52, p),
          THREE.MathUtils.lerp(-0.18, 0.0, p),
          THREE.MathUtils.lerp(-1.18, -0.22, p),
        ],
        elbowR: [THREE.MathUtils.lerp(-1.42, -0.06, p), 0, THREE.MathUtils.lerp(0.2, 0, p)],
        hipL: [-0.8, 0, 0.14],
        kneeL: [1.7, 0, 0],
        ankleL: [-0.1, 0, 0],
        hipR: [-0.8, 0, -0.14],
        kneeR: [1.7, 0, 0],
        ankleR: [-0.1, 0, 0],
        footLock: 'both_flat',
        groundMode: 'back_hips',
        showDumbbellL: true,
        showDumbbellR: true,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'dumbbell_flyes': {
      const p = cyc(0.62);
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        head: [0.08, 0, 0],
        shoulderL: [THREE.MathUtils.lerp(-0.15, -1.52, p), 0, THREE.MathUtils.lerp(1.48, 0.16, p)],
        elbowL: [-0.38, 0, 0],
        shoulderR: [THREE.MathUtils.lerp(-0.15, -1.52, p), 0, THREE.MathUtils.lerp(-1.48, -0.16, p)],
        elbowR: [-0.38, 0, 0],
        hipL: [-0.8, 0, 0.14],
        kneeL: [1.7, 0, 0],
        hipR: [-0.8, 0, -0.14],
        kneeR: [1.7, 0, 0],
        footLock: 'both_flat',
        groundMode: 'back_hips',
        showDumbbellL: true,
        showDumbbellR: true,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'dumbbell_pullovers': {
      const p = cyc(0.6);
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        head: [0.08, 0, 0],
        shoulderL: [THREE.MathUtils.lerp(-1.55, -2.92, p), 0, 0.16],
        elbowL: [-0.28, 0, 0],
        shoulderR: [THREE.MathUtils.lerp(-1.55, -2.92, p), 0, -0.16],
        elbowR: [-0.28, 0, 0],
        hipL: [-0.8, 0, 0.14],
        kneeL: [1.7, 0, 0],
        hipR: [-0.8, 0, -0.14],
        kneeR: [1.7, 0, 0],
        footLock: 'both_flat',
        groundMode: 'back_hips',
        showDumbbellL: true,
        showDumbbellR: true,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'glute_bridges': {
      // True floor-grounded Glute Bridge across all routines (workouts, womensRoutine, expressCombos):
      // Head, upper back/shoulder blades, outstretched palms, and flat feet stay anchored on the mat (y=0, zero drift).
      // Hips touch the mat at bottom (p=0) and lift smoothly to a straight diagonal line (shoulders->hips->knees) at top (p=1).
      const p = cyc(0.66);
      const a = p * 0.42;
      const sp = 0.06 * (1 - p);
      const L_sh = 0.49;
      const pelvisY = 0.106 + L_sh * Math.sin(a) - 0.032 * (1 - p);
      const oy = pelvisY - 0.908;
      const oz = -L_sh + L_sh * Math.cos(a) + 0.04;
      // Solve cervical tilt so the back of the head stays locked motionless just above the mat throughout the lift
      const neckY = pelvisY - 0.08 * Math.sin(a) - 0.505 * Math.sin(a - sp);
      const want = 0.008 - neckY;
      const R = Math.hypot(0.215, 0.11);
      const delta = Math.atan2(0.11, 0.215);
      const phi = Math.asin(Math.max(-0.99, Math.min(0.99, want / R))) + delta;
      const neckRot = a - sp + phi;
      return basePose({
        pelvisRot: [-Math.PI / 2 - a, 0, 0],
        pelvisOffset: [0, oy, oz],
        spineLower: [sp, 0, 0],
        spineUpper: [0, 0, 0],
        neck: [neckRot, 0, 0],
        head: [0, 0, 0],
        pinFootTargets: {
          L: [0.13, 0, 0.53],
          R: [-0.13, 0, 0.53],
          poleL: [0.15, 0.85, 0.34],
          poleR: [-0.15, 0.85, 0.34],
        },
        pinHandTargets: {
          L: [0.28, 0.029, 0.06],
          R: [-0.28, 0.029, 0.06],
          poleL: [0.46, 0.045, -0.2],
          poleR: [-0.46, 0.045, -0.2],
        },
        footLock: 'both_flat',
        groundMode: 'feet',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'setu_bandhasana': {
      const p = 0.88 + Math.sin(t * 1.4) * 0.08;
      return basePose({
        pelvisRot: [-Math.PI / 2 + p * 0.44, 0, 0],
        spineLower: [-p * 0.18, 0, 0],
        spineUpper: [-p * 0.16, 0, 0],
        head: [0.24 + p * 0.16, 0, 0],
        shoulderL: [0.14, 0, 0.28],
        elbowL: [-0.08, 0, 0],
        shoulderR: [0.14, 0, -0.28],
        elbowR: [-0.08, 0, 0],
        hipL: [-0.82 - p * 0.44, 0, 0.15],
        kneeL: [1.72 - p * 0.06, 0, 0],
        hipR: [-0.82 - p * 0.44, 0, -0.15],
        kneeR: [1.72 - p * 0.06, 0, 0],
        footLock: 'both_flat',
        groundMode: 'back_hips',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'womens_pelvic_tilts': {
      // Subtle supine Pelvic Tilt (NOT a high Glute Bridge):
      // - Head, neck, and upper shoulder blades stay 100% stationary flat on the mat (0.0mm drift, 0.0° nod)
      // - Glutes & flat bent feet stay grounded on the mat (y = 32mm)
      // - Hands rest gently on the lower abdomen/pelvis (unchanged)
      // - Pronounced ~18° lower-pelvis rock & lumbar arch/flatten visible from both Front (0°) and Side views
      const arch = cyc(0.48); // 0 = lower back flattened into mat, 1 = pronounced gentle arch
      const pTilt = arch * 0.18; // ~45% clearer hip tuck/arch than previous tilt
      const pelRx = -Math.PI / 2 + pTilt;
      const spLRx = 0.06 - 2 * pTilt;
      const spURx = pTilt; // sum (pelRx + spLRx + spURx) stays EXACTLY constant!
      const seg0 = 0.08; // pelvis -> spineLower exact offset
      const segLow = 0.23; // spineLower -> spineUpper exact length
      const dirY = (rx: number) => Math.cos(rx);
      const dirZ = (rx: number) => Math.sin(rx);
      const y0 = seg0 * dirY(-Math.PI / 2) + segLow * dirY(-Math.PI / 2 + 0.06);
      const z0 = seg0 * dirZ(-Math.PI / 2) + segLow * dirZ(-Math.PI / 2 + 0.06);
      const yT = seg0 * dirY(pelRx) + segLow * dirY(pelRx + spLRx);
      const zT = seg0 * dirZ(pelRx) + segLow * dirZ(pelRx + spLRx);
      const pelvisY = 0.074 + (y0 - yT);
      const oy = pelvisY - 0.908;
      const oz = 0.04 + (z0 - zT);
      // Constant cervical tilt locking head flat and motionless on the mat
      const spRef = 0.06;
      const neckY = 0.074 - 0.505 * Math.sin(-spRef);
      const want = 0.008 - neckY;
      const R = Math.hypot(0.215, 0.11);
      const delta = Math.atan2(0.11, 0.215);
      const phi = Math.asin(Math.max(-0.99, Math.min(0.99, want / R))) + delta;
      const neckRot = -spRef + phi;
      return basePose({
        pelvisRot: [pelRx, 0, 0],
        pelvisOffset: [0, oy, oz],
        spineLower: [spLRx, 0, 0],
        spineUpper: [spURx, 0, 0],
        neck: [neckRot, 0, 0],
        head: [0, 0, 0],
        pinFootTargets: {
          L: [0.13, 0, 0.53],
          R: [-0.13, 0, 0.53],
          poleL: [0.15, 0.85, 0.34],
          poleR: [-0.15, 0.85, 0.34],
        },
        // Both hands resting softly on the lower belly / pelvis bones (unchanged)
        pinHandTargets: {
          L: [0.095, 0.205 + arch * 0.022, -0.06],
          R: [-0.095, 0.205 + arch * 0.022, -0.06],
          poleL: [0.42, 0.08, -0.24],
          poleR: [-0.42, 0.08, -0.24],
        },
        footLock: 'both_flat',
        groundMode: 'feet',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'bicycle_crunches': {
      const w = Math.sin(t * 1.35 * Math.PI * 2);
      const lUp = (1 + w) / 2;
      const rUp = 1 - lUp;
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        spineLower: [0.22, w * 0.22, 0],
        spineUpper: [0.3, w * 0.42, 0],
        head: [0.38, w * 0.18, 0],
        shoulderL: [-1.72, 0, 0.96],
        elbowL: [-2.12, 0, 0],
        shoulderR: [-1.72, 0, -0.96],
        elbowR: [-2.12, 0, 0],
        hipL: [-0.36 - lUp * 1.24, 0, 0.1],
        kneeL: [0.16 + lUp * 1.48, 0, 0],
        hipR: [-0.36 - rUp * 1.24, 0, -0.1],
        kneeR: [0.16 + rUp * 1.48, 0, 0],
        footLock: 'none',
        groundMode: 'back_hips',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'express_flutter_kicks': {
      const w = Math.sin(t * 2.8 * Math.PI * 2);
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        spineUpper: [0.16, 0, 0],
        head: [0.32, 0, 0],
        shoulderL: [0.05, 0, 0.26],
        shoulderR: [0.05, 0, -0.26],
        hipL: [-0.28 - Math.max(0, w) * 0.34, 0, 0.08],
        kneeL: [0.06, 0, 0],
        hipR: [-0.28 - Math.max(0, -w) * 0.34, 0, -0.08],
        kneeR: [0.06, 0, 0],
        footLock: 'none',
        groundMode: 'back_hips',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'lying_leg_raises': {
      // Supine flat on yoga mat: head, shoulders, upper back, and palms rest on the mat
      // while both straight legs lift smoothly together from ~10° off the mat to ~85° vertical.
      const p = cyc(0.55);
      const lift = -0.18 - p * 1.3;
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        spineLower: [0, 0, 0],
        spineUpper: [0.04, 0, 0],
        head: [0.08, 0, 0],
        shoulderL: [0.06, 0, 0.24],
        elbowL: [-0.08, 0, 0],
        shoulderR: [0.06, 0, -0.24],
        elbowR: [-0.08, 0, 0],
        hipL: [lift, 0, 0.06],
        kneeL: [0.06, 0, 0],
        ankleL: [0.12, 0, 0],
        hipR: [lift, 0, -0.06],
        kneeR: [0.06, 0, 0],
        ankleR: [0.12, 0, 0],
        footLock: 'none',
        groundMode: 'back_hips',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'womens_dead_bug': {
      const w = Math.sin(t * 0.72 * Math.PI * 2);
      const extL = Math.max(0, w);
      const extR = Math.max(0, -w);
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        head: [0.08, 0, 0],
        shoulderL: [-1.56 - extL * 1.32, 0, 0.12],
        elbowL: [-0.08, 0, 0],
        shoulderR: [-1.56 - extR * 1.32, 0, -0.12],
        elbowR: [-0.08, 0, 0],
        hipL: [-1.52 + extR * 1.28, 0, 0.1],
        kneeL: [1.52 - extR * 1.25, 0, 0],
        hipR: [-1.52 + extL * 1.28, 0, -0.1],
        kneeR: [1.52 - extL * 1.25, 0, 0],
        footLock: 'none',
        groundMode: 'back_hips',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'womens_heel_touches': {
      // Alternating Heel Touches: lower back & flat soles of tightly bent feet stay anchored on the mat (y = 32mm).
      // Upper shoulder blades lift into a steady core crunch while torso bends side-to-side (negative Z bends left shoulder forward)
      // so the reaching fingertips physically touch the outer same-side sneaker heel on every rep.
      const isFemale = opts.gender === 'female';
      const s = Math.sin(t * 1.1 * Math.PI * 2);
      const lReach = Math.max(0, s);
      const rReach = Math.max(0, -s);
      const touchShZ = isFemale ? 0.22 : 0.11;
      const idleShZ = 0.34;
      const hipZ = isFemale ? 0.19 : 0.23;
      const lateralBend = -s * 0.38;
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        spineLower: [0.18, 0, lateralBend * 0.45],
        spineUpper: [0.34, 0, lateralBend * 0.55],
        head: [0.28, 0, lateralBend * 0.2],
        shoulderL: [-0.28 + rReach * 0.06, 0, touchShZ * lReach + idleShZ * (1 - lReach)],
        elbowL: [-0.08, 0, 0],
        shoulderR: [-0.28 + lReach * 0.06, 0, -(touchShZ * rReach + idleShZ * (1 - rReach))],
        elbowR: [-0.08, 0, 0],
        hipL: [-1.3, 0, hipZ],
        kneeL: [2.54, 0, 0],
        hipR: [-1.3, 0, -hipZ],
        kneeR: [2.54, 0, 0],
        footLock: 'both_flat',
        groundMode: 'back_hips',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'womens_legs_up_wall': {
      const breath = Math.sin(t * 1.4) * 0.025;
      return basePose({
        pelvisRot: [-Math.PI / 2, 0, 0],
        pelvisOffset: [0, 0, 0.36],
        spineUpper: [breath, 0, 0],
        shoulderL: [0, 0, 0.62],
        shoulderR: [0, 0, -0.62],
        hipL: [-1.52, 0, 0.08],
        kneeL: [0.03, 0, 0],
        hipR: [-1.52, 0, -0.08],
        kneeR: [0.03, 0, 0],
        footLock: 'none',
        groundMode: 'back_hips',
        prop: 'wall_front',
        showMat: true,
        isLowFloor: false,
      });
    }

    // -------------------------------------------------------------------------
    // B. PRONE, PLANK, PUSH-UP & QUADRUPED (Anchored cleanly to hands & toes)
    // -------------------------------------------------------------------------
    case 'push_ups': {
      const p = cyc(0.62);
      const handX = 0.25;
      const fixedToeZ = -0.68;
      const fixedHandZ = 0.52;
      // Pivot straight plank body around the planted toes (y = 0 on mat, z = fixedToeZ)
      const bodyTilt = THREE.MathUtils.lerp(1.175, 1.345, p);
      // Toe is at (0, -0.91, 0) in pelvis space; compensate horizontal arc so toes NEVER slide!
      const toeZOffset = -0.91 * Math.sin(bodyTilt) + 0.088;
      const ankleRx = -(bodyTilt - 0.02);
      return basePose({
        pelvisRot: [bodyTilt, 0, 0],
        pelvisOffset: [0, 0, fixedToeZ - toeZOffset],
        head: [-0.42, 0, 0],
        // Keep initial unpinned arms tucked above the mat so groundMode anchors the TOES at y=0,
        // then pinHandTargets locks BOTH PALMS strictly flush onto the mat at y=0!
        shoulderL: [-0.55, 0, 0.38],
        elbowL: [-1.75, 0, 0],
        shoulderR: [-0.55, 0, -0.38],
        elbowR: [-1.75, 0, 0],
        hipL: [0.02, 0, 0.07],
        kneeL: [0.02, 0, 0],
        ankleL: [ankleRx, 0, 0],
        hipR: [0.02, 0, -0.07],
        kneeR: [0.02, 0, 0],
        ankleR: [ankleRx, 0, 0],
        footLock: 'none',
        groundMode: 'hands_toes',
        pinHandTargets: {
          L: [handX, 0, fixedHandZ],
          R: [-handX, 0, fixedHandZ],
          // Classic athletic push-up elbow track (~45° outward and back behind shoulders)
          poleL: [handX + 0.58, 0.38, fixedHandZ - 0.62],
          poleR: [-handX - 0.58, 0.38, fixedHandZ - 0.62],
        },
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'express_wide_pushups': {
      const p = cyc(0.72);
      const handX = 0.42;
      // Exact hand-pinned 2-bone arm IK: palms NEVER drift, slide, or lift during reps!
      const bodyTilt = THREE.MathUtils.lerp(1.185, 1.38, p);
      const ankleRx = -(bodyTilt - 0.08);
      return basePose({
        pelvisRot: [bodyTilt, 0, 0],
        head: [-0.46, 0, 0],
        shoulderL: [-1.185, 0, 0.16],
        elbowL: [-0.08, 0, 0],
        shoulderR: [-1.185, 0, -0.16],
        elbowR: [-0.08, 0, 0],
        hipL: [0.02, 0, 0.07],
        kneeL: [0.02, 0, 0],
        ankleL: [ankleRx, 0, 0],
        hipR: [0.02, 0, -0.07],
        kneeR: [0.02, 0, 0],
        ankleR: [ankleRx, 0, 0],
        footLock: 'none',
        groundMode: 'hands_toes',
        pinHandTargets: {
          L: [handX, 0, 0.5],
          R: [-handX, 0, 0.5],
          poleL: [handX + 0.35, 0.48, 0.18],
          poleR: [-handX - 0.35, 0.48, 0.18],
        },
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'express_pike_pushups': {
      const p = cyc(0.66);
      return basePose({
        pelvisRot: [2.18 + p * 0.12, 0, 0],
        spineLower: [-0.32, 0, 0],
        head: [0.38, 0, 0],
        shoulderL: [-2.4, 0, 0.32],
        elbowL: [-0.15, 0, 0],
        shoulderR: [-2.4, 0, -0.32],
        elbowR: [-0.15, 0, 0],
        hipL: [-1.42, 0, 0.1],
        kneeL: [0.08, 0, 0],
        hipR: [-1.42, 0, -0.1],
        kneeR: [0.08, 0, 0],
        footLock: 'none',
        groundMode: 'hands_toes',
        pinHandTargets: {
          L: [0.3, 0, 0.54],
          R: [-0.3, 0, 0.54],
          poleL: [0.65, 0.48, 0.32],
          poleR: [-0.65, 0.48, 0.32],
        },
        showMat: true,
        isLowFloor: false,
      });
    }

    case 'plank_hold':
    case 'express_plank_jacks':
    case 'express_shoulder_taps': {
      const breath = Math.sin(t * 2.3) * 0.01;
      const isJack = id === 'express_plank_jacks';
      const isTap = id === 'express_shoulder_taps';
      const jackP = isJack ? cyc(1.35) : 0;
      const tapWave = isTap ? Math.sin(t * 1.4 * Math.PI * 2) : 0;
      const lTap = Math.max(0, tapWave);
      const rTap = Math.max(0, -tapWave);
      const bodyTilt = (isTap || isJack ? 1.185 : 1.415) + breath;
      const ankleRx = -(bodyTilt - 0.08);
      return basePose({
        pelvisRot: [bodyTilt, 0, 0],
        head: [-0.46, 0, 0],
        shoulderL: isTap
          ? [-1.185 + lTap * 0.55, lTap * 0.45, 0.16]
          : isJack
            ? [-1.185, 0, 0.16]
            : [-1.415, 0, 0.12],
        elbowL: isTap
          ? [-0.08 - lTap * 1.75, 0, 0]
          : isJack
            ? [-0.08, 0, 0]
            : [-Math.PI / 2, 0, 0],
        shoulderR: isTap
          ? [-1.185 + rTap * 0.55, -rTap * 0.45, -0.16]
          : isJack
            ? [-1.185, 0, -0.16]
            : [-1.415, 0, -0.12],
        elbowR: isTap
          ? [-0.08 - rTap * 1.75, 0, 0]
          : isJack
            ? [-0.08, 0, 0]
            : [-Math.PI / 2, 0, 0],
        hipL: [0.02, 0, 0.07 + jackP * 0.34],
        kneeL: [0.02, 0, 0],
        ankleL: [ankleRx, 0, 0],
        hipR: [0.02, 0, -0.07 - jackP * 0.34],
        kneeR: [0.02, 0, 0],
        ankleR: [ankleRx, 0, 0],
        footLock: 'none',
        groundMode: 'hands_toes',
        pinHandTargets: isJack
          ? {
              L: [0.28, 0, 0.5],
              R: [-0.28, 0, 0.5],
              poleL: [0.38, 0.45, 0.25],
              poleR: [-0.38, 0.45, 0.25],
            }
          : undefined,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'express_side_planks': {
      // Grounded Side Plank oriented lengthwise along the yoga mat (Z-axis), chest facing camera (-X):
      // - Right (bottom) elbow directly under right shoulder with forearm resting flat on mat top (y = 32mm)
      // - Outer edge of stacked right (bottom) sneaker flush on mat top (y = 32mm), left leg stacked cleanly on top
      // - Straight diagonal line from head to heels, left (top) arm extended straight up toward the ceiling
      const isFemale = opts.gender === 'female';
      const breath = Math.sin(t * 2.2) * 0.008;
      const th = isFemale ? 0.268 : 0.317;
      const sideBasis = new THREE.Matrix4().makeBasis(
        new THREE.Vector3(0, Math.cos(th), Math.sin(th)),   // local +X (left/top side points up)
        new THREE.Vector3(0, Math.sin(th), -Math.cos(th)),  // local +Y (head elevated at -Z)
        new THREE.Vector3(-1, 0, 0),                        // local +Z (chest/face toward viewer)
      );
      const sideRot = new THREE.Euler().setFromRotationMatrix(sideBasis, 'XYZ');
      return basePose({
        pelvisRot: [sideRot.x, sideRot.y, sideRot.z],
        spineLower: [0, 0, 0],
        spineUpper: [0, 0, 0],
        head: [0, 0, 0],
        // Bottom (right) arm drops straight down beneath shoulder with forearm bent forward across chest
        shoulderR: [0, 0, -Math.PI / 2 + th],
        elbowR: [-Math.PI / 2, 0, 0],
        // Top (left) arm reaches straight vertically toward the ceiling
        shoulderL: [0, 0, Math.PI / 2 + th],
        elbowL: [-0.04 + breath * 2.5, 0, 0],
        // Stacked straight legs (top shoe resting directly on bottom shoe)
        hipL: [0, 0, isFemale ? -0.068 : 0.018],
        hipR: [0, 0, 0.025],
        kneeL: [0, 0, 0],
        kneeR: [0, 0, 0],
        ankleL: [0, 0, 0],
        ankleR: [0, 0, 0],
        footLock: 'none',
        groundMode: 'auto',
        groundOffsetY: 0.04,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'renegade_rows': {
      const w = Math.sin(t * 0.85 * Math.PI * 2);
      const pullL = Math.max(0, w);
      const pullR = Math.max(0, -w);
      const bodyTilt = 1.185;
      const ankleRx = -(bodyTilt - 0.08);
      return basePose({
        pelvisRot: [bodyTilt, 0, 0],
        head: [-0.45, 0, 0],
        shoulderL: [-bodyTilt + pullL * 1.45, 0, 0.16],
        elbowL: [-0.08 - pullL * 1.55, 0, 0],
        shoulderR: [-bodyTilt + pullR * 1.45, 0, -0.16],
        elbowR: [-0.08 - pullR * 1.55, 0, 0],
        hipL: [0.02, 0, 0.22],
        kneeL: [0.02, 0, 0],
        hipR: [0.02, 0, -0.22],
        kneeR: [0.02, 0, 0],
        ankleL: [ankleRx, 0, 0],
        ankleR: [ankleRx, 0, 0],
        footLock: 'none',
        groundMode: 'hands_toes',
        showDumbbellL: true,
        showDumbbellR: true,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'mountain_climbers': {
      // Controlled, clearly readable cadence (~35% slower than 2.4 Hz)
      const w = Math.sin(t * 1.56 * Math.PI * 2);
      const dL = Math.max(0, w);
      const dR = Math.max(0, -w);
      const d = Math.max(dL, dR);
      const alt = dL - dR;
      const tuckL = Math.pow(dL, 0.52);
      const tuckR = Math.pow(dR, 0.52);
      // Organic upward hip/pelvis lift + matching lower-back core flexion on each knee drive
      // (shoulders stay stably positioned over fixed hands while hips & spine breathe naturally)
      const pelvisRot = 1.08 - d * 0.045;
      const spineLower = 0.38 + d * 0.145;
      const fixedToeZ = -0.68;
      const fixedHandZ = 0.58;
      const handX = 0.22;
      const toeZOffset = -0.91 * Math.sin(pelvisRot) + 0.088;
      const ankleRx = -(pelvisRot - 0.02);
      const hipLx = -dL * 2.24;
      const hipRx = -dR * 2.24;
      const kneeLx = 0.02 + tuckL * 2.38;
      const kneeRx = 0.02 + tuckR * 2.38;
      // Keep the moving sneaker clearly lifted above the mat so it never clips or lifts the hands
      const ankLx = THREE.MathUtils.lerp(ankleRx, -(pelvisRot + hipLx + kneeLx) - 1.4, Math.min(1, tuckL * 1.4));
      const ankRx = THREE.MathUtils.lerp(ankleRx, -(pelvisRot + hipRx + kneeRx) - 1.4, Math.min(1, tuckR * 1.4));
      return basePose({
        pelvisRot: [pelvisRot, alt * 0.018, 0],
        pelvisOffset: [0, d * 0.008, fixedToeZ - toeZOffset],
        spineLower: [spineLower, 0, 0],
        spineUpper: [0, -alt * 0.028, 0],
        head: [-0.65 - d * 0.08, alt * 0.01, 0],
        // Keep initial unpinned arms tucked up so groundMode anchors the planted back toe at y=0,
        // then pinHandTargets locks BOTH palms strictly stationary on the mat directly under the shoulders!
        shoulderL: [-0.55, 0, 0.35],
        elbowL: [-1.75, 0, 0],
        shoulderR: [-0.55, 0, -0.35],
        elbowR: [-1.75, 0, 0],
        // Deep alternating knee drive right up near the chest & elbows with clean slight outward clearance
        hipL: [hipLx, 0, 0.08 + Math.sin(dL * Math.PI) * 0.08],
        kneeL: [kneeLx, 0, 0],
        ankleL: [ankLx, 0, 0],
        hipR: [hipRx, 0, -0.08 - Math.sin(dR * Math.PI) * 0.08],
        kneeR: [kneeRx, 0, 0],
        ankleR: [ankRx, 0, 0],
        footLock: 'none',
        groundMode: dL > dR ? 'right_foot' : 'left_foot',
        pinHandTargets: {
          L: [handX, 0, fixedHandZ],
          R: [-handX, 0, fixedHandZ],
          poleL: [handX + 0.16, 0.42, fixedHandZ - 0.32],
          poleR: [-handX - 0.16, 0.42, fixedHandZ - 0.32],
        },
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'bird_dog': {
      const w = Math.sin(t * 0.55 * Math.PI * 2);
      const extL = Math.max(0, w);
      const extR = Math.max(0, -w);
      return basePose({
        pelvisRot: [1.56, 0, 0],
        head: [-0.72, 0, 0],
        shoulderL: [-1.56 - extL * 1.42, 0, 0.1],
        elbowL: [-0.06, 0, 0],
        shoulderR: [-1.56 - extR * 1.42, 0, -0.1],
        elbowR: [-0.06, 0, 0],
        hipL: [-1.52 + extR * 1.56, 0, 0.12],
        kneeL: [1.56 - extR * 1.52, 0, 0],
        hipR: [-1.52 + extL * 1.56, 0, -0.12],
        kneeR: [1.56 - extL * 1.52, 0, 0],
        footLock: 'none',
        groundMode: 'auto',
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'womens_side_leg_raises': {
      // Side-lying directly on top of the yoga mat (zero floating, zero arm clipping):
      // bottom hip, thigh, and calf rest flush on the mat; bent bottom arm props up head;
      // top hand rests naturally on the top hip/waist; straight top leg lifts 0° -> ~45° -> 0°.
      const p = cyc(0.8);
      return basePose({
        pelvisRot: [0, 0, Math.PI / 2],
        spineLower: [0, 0, -0.24],
        spineUpper: [0, 0, -0.19],
        neck: [0, 0, 0.2],
        head: [0, 0, 0.08],
        shoulderL: [0.06, 0, 0.08],
        elbowL: [-0.28, 0, 0],
        shoulderR: [0, 0, -2.86],
        elbowR: [0, 0, -1.78],
        hipL: [0, 0, 0.04 + p * 0.74],
        kneeL: [0, 0, 0],
        hipR: [0, 0, 0],
        kneeR: [0, 0, 0],
        footLock: 'none',
        groundMode: 'auto',
        groundOffsetY: 0.066,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'express_superman_hold': {
      // Prone face-down: stomach/pelvis stay 100% glued to mat while chest/arms AND straight legs lift!
      const p = 0.45 + 0.55 * cyc(0.62);
      return basePose({
        pelvisRot: [Math.PI / 2, 0, 0],
        spineLower: [-0.26 * p, 0, 0],
        spineUpper: [-0.34 * p, 0, 0],
        head: [-0.38 * p, 0, 0],
        shoulderL: [-2.88 + p * 0.14, 0, 0.2],
        elbowL: [-0.06, 0, 0],
        shoulderR: [-2.88 + p * 0.14, 0, -0.2],
        elbowR: [-0.06, 0, 0],
        hipL: [0.46 * p, 0, 0.1],
        kneeL: [0.03, 0, 0],
        hipR: [0.46 * p, 0, -0.1],
        kneeR: [0.03, 0, 0],
        footLock: 'none',
        groundMode: 'prone_stomach',
        showMat: true,
        isLowFloor: true,
      });
    }

    // -------------------------------------------------------------------------
    // C. SEATED YOGA, PRANAYAMA & CORE (Anchored solidly via glutes_sit on mat)
    // -------------------------------------------------------------------------
    case 'russian_twists': {
      // Pure bodyweight floor Russian Twists: seated directly on the yoga mat (no bench, no dumbbell),
      // torso leaned back ~45°, knees bent up with BOTH heels resting cleanly on top of the mat (y = 0),
      // and both hands clasped tightly together in front of the chest twisting smoothly left-to-right.
      const tw = Math.sin(t * 1.15 * Math.PI * 2);
      return basePose({
        pelvisRot: [-0.70, 0, 0],
        spineLower: [-0.05, tw * 0.36, 0],
        spineUpper: [-0.04, tw * 0.46, 0],
        head: [0.34, tw * 0.24, 0],
        shoulderL: [-0.95, -0.78, 0.10],
        elbowL: [-1.48, 0, 0],
        wristL: [0.12, -0.25, 0],
        shoulderR: [-0.95, 0.78, -0.10],
        elbowR: [-1.48, 0, 0],
        wristR: [0.12, 0.25, 0],
        hipL: [-1.885, 0, 0.12],
        kneeL: [1.88, 0, 0],
        ankleL: [-0.34, 0, 0],
        hipR: [-1.885, 0, -0.12],
        kneeR: [1.88, 0, 0],
        ankleR: [-0.34, 0, 0],
        footLock: 'none',
        groundMode: 'glutes_sit',
        prop: 'none',
        showDumbbellL: false,
        showDumbbellR: false,
        showMat: true,
        isLowFloor: true,
        isSeated: true,
      });
    }

    case 'naukasana': {
      const breath = Math.sin(t * 2.0) * 0.035;
      return basePose({
        pelvisRot: [-0.82 + breath, 0, 0],
        head: [0.3, 0, 0],
        shoulderL: [-0.75, 0, 0.16],
        shoulderR: [-0.75, 0, -0.16],
        hipL: [-1.08, 0, 0.08],
        kneeL: [0.06, 0, 0],
        hipR: [-1.08, 0, -0.08],
        kneeR: [0.06, 0, 0],
        footLock: 'none',
        groundMode: 'glutes_sit',
        showMat: true,
        isLowFloor: true,
        isSeated: true,
      });
    }

    case 'pranayama':
    case 'kapalbhati_pranayama': {
      const isKapal = id === 'kapalbhati_pranayama';
      const breath = isKapal ? Math.sin(t * 5.2) * 0.065 : Math.sin(t * 1.3) * 0.035;
      return basePose({
        spineLower: [breath * 0.65, 0, 0],
        spineUpper: [-0.04 + breath * 0.7, 0, 0],
        head: [0.04, 0, 0],
        shoulderL: [-0.36, 0.28, 0.34],
        elbowL: [-0.95, 0, 0],
        shoulderR: [-0.36, -0.28, -0.34],
        elbowR: [-0.95, 0, 0],
        hipL: [-1.62, 0.78, 0.56],
        kneeL: [2.24, 0, 0],
        hipR: [-1.62, -0.78, -0.56],
        kneeR: [2.24, 0, 0],
        footLock: 'none',
        groundMode: 'glutes_sit',
        showMat: true,
        isSeated: true,
      });
    }

    case 'womens_anulom_vilom': {
      // Alternate nostril breathing: left hand rests on knee, right hand raised cleanly to nose
      const sideSwitch = Math.sin(t * 0.85);
      return basePose({
        spineUpper: [-0.03 + Math.sin(t * 1.4) * 0.025, 0, 0],
        head: [0.05, sideSwitch * 0.06, 0],
        shoulderL: [-0.38, 0.28, 0.34],
        elbowL: [-0.96, 0, 0],
        shoulderR: [-1.05, 0.32, -0.18],
        elbowR: [-1.92, 0, 0],
        hipL: [-1.62, 0.78, 0.56],
        kneeL: [2.24, 0, 0],
        hipR: [-1.62, -0.78, -0.56],
        kneeR: [2.24, 0, 0],
        footLock: 'none',
        groundMode: 'glutes_sit',
        showMat: true,
        isSeated: true,
      });
    }

    case 'womens_butterfly_pose': {
      // True Baddha Konasana: soles together in front, knees gently fluttering outward on top of mat!
      const flap = Math.sin(t * 3.1) * 0.14;
      return basePose({
        spineLower: [0.1, 0, 0],
        spineUpper: [0.06, 0, 0],
        head: [0.08, 0, 0],
        shoulderL: [-0.62, -0.16, 0.22],
        elbowL: [-0.72, 0, 0],
        shoulderR: [-0.62, 0.16, -0.22],
        elbowR: [-0.72, 0, 0],
        hipL: [-1.62, 0.94, 0.62 + flap],
        kneeL: [2.18, 0, 0],
        hipR: [-1.62, -0.94, -0.62 - flap],
        kneeR: [2.18, 0, 0],
        footLock: 'none',
        groundMode: 'glutes_sit',
        showMat: true,
        isSeated: true,
      });
    }

    // -------------------------------------------------------------------------
    // D. STANDING DUMBBELL & STRENGTH (100% Locked Flat Feet via 2-Bone IK!)
    // -------------------------------------------------------------------------
    case 'dumbbell_bicep_curls':
    case 'hammer_curls': {
      const w = Math.sin(t * 0.85 * Math.PI * 2);
      const isHammer = id === 'hammer_curls';
      const curlL = (1 + w) / 2;
      const curlR = isHammer ? (1 - w) / 2 : curlL;
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        shoulderL: [-0.12 - curlL * 0.12, 0, 0.2],
        elbowL: [-0.22 - curlL * 1.92, 0, 0],
        wristL: isHammer ? [0, Math.PI / 2, 0] : Z,
        shoulderR: [-0.12 - curlR * 0.12, 0, -0.2],
        elbowR: [-0.22 - curlR * 1.92, 0, 0],
        wristR: isHammer ? [0, -Math.PI / 2, 0] : Z,
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'tricep_kickbacks': {
      const p = cyc(0.8);
      const pelvisRx = 0.48;
      const legL = solveStandingLeg(0.76, 0.02, 0.03, pelvisRx);
      const legR = solveStandingLeg(0.76, 0.02, -0.03, pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        spineLower: [0.22, 0, 0],
        spineUpper: [0.16, 0, 0],
        head: [-0.46, 0, 0],
        shoulderL: [0.92, 0, 0.18],
        elbowL: [THREE.MathUtils.lerp(-1.55, -0.08, p), 0, 0],
        wristL: [0, Math.PI / 2, 0],
        shoulderR: [0.92, 0, -0.18],
        elbowR: [THREE.MathUtils.lerp(-1.55, -0.08, p), 0, 0],
        wristR: [0, -Math.PI / 2, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'overhead_tricep_extension': {
      const p = cyc(0.75);
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        shoulderL: [-3.02, 0, 0.14],
        elbowL: [THREE.MathUtils.lerp(-2.05, -0.12, p), 0, 0],
        shoulderR: [-3.02, 0, -0.14],
        elbowR: [THREE.MathUtils.lerp(-2.05, -0.12, p), 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'dumbbell_shoulder_press': {
      const p = cyc(0.72);
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        shoulderL: [-0.12, 0, THREE.MathUtils.lerp(1.52, 2.86, p)],
        elbowL: [0, 0, THREE.MathUtils.lerp(1.42, 0.12, p)],
        shoulderR: [-0.12, 0, THREE.MathUtils.lerp(-1.52, -2.86, p)],
        elbowR: [0, 0, THREE.MathUtils.lerp(-1.42, -0.12, p)],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'lateral_raises': {
      const p = cyc(0.72);
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        shoulderL: [-0.08, 0, 0.18 + p * 1.38],
        elbowL: [-0.22, 0, 0],
        shoulderR: [-0.08, 0, -0.18 - p * 1.38],
        elbowR: [-0.22, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'bent_over_rows': {
      const p = cyc(0.78);
      const pelvisRx = 0.6;
      const legL = solveStandingLeg(0.77, 0.02, 0.03, pelvisRx);
      const legR = solveStandingLeg(0.77, 0.02, -0.03, pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        spineLower: [0.18, 0, 0],
        head: [-0.46, 0, 0],
        shoulderL: [THREE.MathUtils.lerp(-0.62, 0.65, p), 0, 0.18],
        elbowL: [THREE.MathUtils.lerp(-0.1, -1.65, p), 0, 0],
        shoulderR: [THREE.MathUtils.lerp(-0.62, 0.65, p), 0, -0.18],
        elbowR: [THREE.MathUtils.lerp(-0.1, -1.65, p), 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'dumbbell_deadlifts': {
      // Exact flat-footed Romanian Deadlift with hip-hinge IK! Feet NEVER lift or tilt!
      const p = cyc(0.58);
      const pelvisRx = p * 0.92;
      const hipDrop = 0.84 - p * 0.09;
      const hipBack = p * 0.14;
      const legL = solveStandingLeg(hipDrop, hipBack, 0.03, pelvisRx);
      const legR = solveStandingLeg(hipDrop, hipBack, -0.03, pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        pelvisOffset: [0, 0, Math.sin(pelvisRx) * 0.06 - hipBack],
        spineLower: [p * 0.08, 0, 0],
        head: [-p * 0.5, 0, 0],
        // Arms hang vertically down cleanly OUTSIDE shins/thighs with zero dumbbell clipping!
        shoulderL: [-pelvisRx - p * 0.08, 0, 0.17],
        elbowL: [-0.08, 0, 0],
        shoulderR: [-pelvisRx - p * 0.08, 0, -0.17],
        elbowR: [-0.08, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'dumbbell_thrusters': {
      const p = cyc(0.62);
      const squat = 1 - p;
      const pelvisRx = squat * 0.34;
      const footWorldX = 0.185;
      const standDy = Math.min(0.835, Math.sqrt(0.842 * 0.842 - (footWorldX - 0.105) ** 2));
      const hipDrop = standDy - squat * 0.28;
      const oy = hipDrop - 0.845 + 0.06 * Math.cos(pelvisRx);
      const legL = solveStandingLeg(hipDrop, 0, footWorldX - 0.105, pelvisRx);
      const legR = solveStandingLeg(hipDrop, 0, -(footWorldX - 0.105), pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        pelvisOffset: [0, oy, -squat * 0.04],
        spineUpper: [-squat * 0.1, 0, 0],
        head: [-squat * 0.2, 0, 0],
        shoulderL: [THREE.MathUtils.lerp(-1.1, -3.02, p), 0, 0.22],
        elbowL: [THREE.MathUtils.lerp(-1.6, -0.1, p), 0, 0],
        shoulderR: [THREE.MathUtils.lerp(-1.1, -3.02, p), 0, -0.22],
        elbowR: [THREE.MathUtils.lerp(-1.6, -0.1, p), 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        footYawL: 0.16,
        footYawR: -0.16,
        pinFootTargets: {
          L: [footWorldX, 0, 0],
          R: [-footWorldX, 0, 0],
          poleL: [footWorldX + 0.12, 0.52, 0.72],
          poleR: [-footWorldX - 0.12, 0.52, 0.72],
        },
        showDumbbellL: true,
        showDumbbellR: true,
      });
    }

    case 'goblet_squats': {
      const p = cyc(0.66);
      const pelvisRx = p * 0.42;
      const footWorldX = 0.215;
      const standDy = Math.min(0.835, Math.sqrt(0.842 * 0.842 - (footWorldX - 0.105) ** 2));
      const hipDrop = standDy - p * 0.46; // Deep athletic squat (hips drop close to knee level)
      const oy = hipDrop - 0.845 + 0.06 * Math.cos(pelvisRx);
      const legL = solveStandingLeg(hipDrop, 0, footWorldX - 0.105, pelvisRx);
      const legR = solveStandingLeg(hipDrop, 0, -(footWorldX - 0.105), pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        pelvisOffset: [0, oy, -p * 0.06],
        spineLower: [-pelvisRx * 0.26, 0, 0],
        head: [-pelvisRx * 0.54, 0, 0],
        // Initial arm hints (exact two-hand cupping under top hex plate solved by rig IK)
        shoulderL: [-0.95, 0.24, 0.18],
        elbowL: [-1.52, 0, 0],
        shoulderR: [-0.95, -0.24, -0.18],
        elbowR: [-1.52, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        footYawL: 0.2,
        footYawR: -0.2,
        pinFootTargets: {
          L: [footWorldX, 0, 0],
          R: [-footWorldX, 0, 0],
          poleL: [footWorldX + 0.18, 0.52, 0.72],
          poleR: [-footWorldX - 0.18, 0.52, 0.72],
        },
        showDumbbellL: false,
        showDumbbellR: false,
        showGobletDumbbell: true,
        prop: 'none',
        showMat: false,
      });
    }

    case 'squats':
    case 'womens_sumo_squats':
    case 'express_wall_sit': {
      const isWallSit = id === 'express_wall_sit';
      const p = isWallSit ? 1.0 : cyc(0.66);
      const isSumo = id === 'womens_sumo_squats';
      const pelvisRx = isWallSit ? 0.0 : p * 0.36;
      const footWorldX = isSumo ? 0.315 : isWallSit ? 0.156 : 0.175;
      const standDy = Math.min(0.835, Math.sqrt(0.842 * 0.842 - (footWorldX - 0.105) ** 2));
      const hipDrop = isWallSit ? 0.43 : standDy - p * 0.34;
      const oy = isWallSit ? 0 : hipDrop - 0.845 + 0.06 * Math.cos(pelvisRx);
      const footZ = isWallSit ? 0.43 : 0;
      const legL = solveStandingLeg(hipDrop, footZ, isSumo ? 0.22 : 0.07, pelvisRx);
      const legR = solveStandingLeg(hipDrop, footZ, isSumo ? -0.22 : -0.07, pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        pelvisOffset: isWallSit ? [0, 0, -0.14] : [0, oy, -p * 0.05],
        spineLower: isWallSit ? [0.02 * Math.sin(t * 1.8), 0, 0] : [-pelvisRx * 0.2, 0, 0],
        head: isWallSit ? Z : [-pelvisRx * 0.65, 0, 0],
        shoulderL: isWallSit ? [-0.24, 0, 0.24] : [-p * 1.28, 0, 0.2],
        elbowL: isWallSit ? [-1.08, 0, 0] : [-0.22, 0, 0],
        shoulderR: isWallSit ? [-0.24, 0, -0.24] : [-p * 1.28, 0, -0.2],
        elbowR: isWallSit ? [-1.08, 0, 0] : [-0.22, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        footYawL: isSumo ? 0.42 : 0.1,
        footYawR: isSumo ? -0.42 : -0.1,
        pinFootTargets: isWallSit
          ? undefined
          : {
              L: [footWorldX, 0, 0],
              R: [-footWorldX, 0, 0],
              poleL: isSumo ? [0.65, 0.5, 0.55] : [footWorldX + 0.1, 0.52, 0.72],
              poleR: isSumo ? [-0.65, 0.5, 0.55] : [-footWorldX - 0.1, 0.52, 0.72],
            },
        showDumbbellL: false,
        showDumbbellR: false,
        prop: isWallSit ? 'wall_back' : 'none',
        showMat: false,
      });
    }

    case 'squat_pulses': {
      // Low athletic squat pulses: stay in the deep bottom range (hipDrop 0.49..0.60)
      // pulsing crisply while both feet remain planted flat on the floor.
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.45 * Math.PI * 2);
      const depth = 0.96 - pulse * 0.28; // Oscillates deep between ~0.68 and ~0.96
      const pelvisRx = 0.28 + depth * 0.1;
      const footWorldX = 0.185;
      const standDy = Math.min(0.835, Math.sqrt(0.842 * 0.842 - (footWorldX - 0.105) ** 2));
      const hipDrop = standDy - depth * 0.35;
      const oy = hipDrop - 0.845 + 0.06 * Math.cos(pelvisRx);
      const legL = solveStandingLeg(hipDrop, 0, footWorldX - 0.105, pelvisRx);
      const legR = solveStandingLeg(hipDrop, 0, -(footWorldX - 0.105), pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        pelvisOffset: [0, oy, -0.05],
        spineLower: [-pelvisRx * 0.22, 0, 0],
        head: [-pelvisRx * 0.62, 0, 0],
        shoulderL: [-1.22, 0, 0.2],
        elbowL: [-0.26, 0, 0],
        shoulderR: [-1.22, 0, -0.2],
        elbowR: [-0.26, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        footYawL: 0.12,
        footYawR: -0.12,
        pinFootTargets: {
          L: [footWorldX, 0, 0],
          R: [-footWorldX, 0, 0],
          poleL: [footWorldX + 0.1, 0.52, 0.72],
          poleR: [-footWorldX - 0.1, 0.52, 0.72],
        },
        showDumbbellL: false,
        showDumbbellR: false,
        prop: 'none',
        showMat: false,
      });
    }

    case 'reverse_lunges': {
      // Alternating reverse lunges: +1 = left leg steps back (right front), -1 = right leg steps back (left front)
      const w = Math.sin(t * 0.56 * Math.PI * 2);
      const lBack = Math.max(0, w);
      const rBack = Math.max(0, -w);
      const d = Math.max(lBack, rBack);
      const swing = lBack - rBack;
      const pelvisRx = d * 0.06;
      const standDy = 0.842;
      const hipDrop = THREE.MathUtils.lerp(standDy, 0.44, d); // Deep 90°/90° lunge depth
      const frontLeg = solveStandingLeg(hipDrop, d * 0.42, 0.05, pelvisRx);
      // Natural step-back arc keeps rear toes clear of the floor mid-stride,
      // settling into a vertical thigh and ~90° back knee hovering ~5cm above the floor at peak depth
      const backHipRx = d * 0.05 + Math.sin(d * Math.PI) * 0.42;
      const backKneeRx = d * 1.58 + Math.sin(d * Math.PI) * 0.35;
      const backAnkleRx = -Math.pow(d, 1.15) * 1.52;
      const isLeftBack = lBack > 0.02;
      const isRightBack = rBack > 0.02;
      const oy = hipDrop - 0.845 + 0.06 * Math.cos(pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        pelvisOffset: [0, oy, 0],
        spineLower: [-pelvisRx * 0.8, 0, 0],
        spineUpper: [0, swing * 0.08, 0],
        head: [-pelvisRx * 0.2, 0, 0],
        // Natural opposite-arm balance swing (front leg pairs with opposite arm swinging forward)
        shoulderL: [-0.12 - swing * 0.72, 0, 0.18],
        elbowL: [-0.58 - Math.max(0, swing) * 0.58, 0, 0],
        shoulderR: [-0.12 + swing * 0.72, 0, -0.18],
        elbowR: [-0.58 - Math.max(0, -swing) * 0.58, 0, 0],
        hipL: isLeftBack ? [backHipRx - pelvisRx, 0, 0.05] : frontLeg.hip,
        kneeL: isLeftBack ? [backKneeRx, 0, 0] : frontLeg.knee,
        ankleL: isLeftBack ? [backAnkleRx, 0, 0] : undefined,
        hipR: isRightBack ? [backHipRx - pelvisRx, 0, -0.05] : isLeftBack ? [frontLeg.hip[0], 0, -frontLeg.hip[2]] : frontLeg.hip,
        kneeR: isRightBack ? [backKneeRx, 0, 0] : frontLeg.knee,
        ankleR: isRightBack ? [backAnkleRx, 0, 0] : undefined,
        footLock: isLeftBack ? 'right_flat' : isRightBack ? 'left_flat' : 'both_flat',
        groundMode: isLeftBack ? 'right_foot' : isRightBack ? 'left_foot' : 'feet',
        pinFootTargets: undefined,
        showMat: false,
      });
    }

    case 'dumbbell_lunges':
    case 'express_split_squats': {
      const w = Math.sin(t * 0.62 * Math.PI * 2);
      const lBack = id === 'express_split_squats' ? cyc(0.65) : Math.max(0, w);
      const rBack = id === 'express_split_squats' ? 0 : Math.max(0, -w);
      const d = Math.max(lBack, rBack);
      const hasDb = id === 'dumbbell_lunges';
      const pelvisRx = d * 0.1;
      const hipDrop = 0.84 - d * 0.22;
      const legL = solveStandingLeg(hipDrop, lBack > 0 ? -lBack * 0.34 : rBack * 0.32, 0.04, pelvisRx);
      const legR = solveStandingLeg(hipDrop, rBack > 0 ? -rBack * 0.34 : lBack * 0.32, -0.04, pelvisRx);
      return basePose({
        pelvisRot: [pelvisRx, 0, 0],
        shoulderL: hasDb ? [-0.08, 0, 0.16] : [-0.35 - d * 0.22, 0, 0.2],
        elbowL: hasDb ? [-0.14, 0, 0] : [-0.9, 0, 0],
        shoulderR: hasDb ? [-0.08, 0, -0.16] : [-0.35 - d * 0.22, 0, -0.2],
        elbowR: hasDb ? [-0.14, 0, 0] : [-0.9, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showDumbbellL: hasDb,
        showDumbbellR: hasDb,
      });
    }

    case 'standing_calf_raises': {
      const p = cyc(0.95);
      return basePose({
        pelvisOffset: [0, p * 0.075, 0],
        ankleL: [p * 0.42, 0, 0],
        ankleR: [p * 0.42, 0, 0],
        shoulderL: [0, 0, 0.18],
        shoulderR: [0, 0, -0.18],
        footLock: 'none',
        groundMode: 'auto',
      });
    }

    case 'womens_wall_pushups': {
      // Strict two-point anchored Wall Push-Ups (zero sliding/drift on hands or feet!):
      // Fixed feet on floor (y = 0, z = -0.28), fixed palms flush on 3D wall face (y = 1.38, z = +0.54).
      // Body pivots along the exact circular arc around the fixed ankles while 2-bone arm IK bends elbows.
      const p = cyc(0.75);
      const footX = 0.11;
      const footZ = -0.28;
      const wallZ = 0.54;
      const handX = 0.22;
      const handY = 1.38;
      const R_hip = 0.845;
      const lean = THREE.MathUtils.lerp(0.22, 0.42, p);
      const oy = R_hip * Math.cos(lean) - R_hip;
      const oz = footZ + R_hip * Math.sin(lean);
      return basePose({
        pelvisRot: [lean, 0, 0],
        pelvisOffset: [0, oy, oz],
        spineLower: [0, 0, 0],
        spineUpper: [0, 0, 0],
        head: [-lean * 0.65, 0, 0],
        pinFootTargets: {
          L: [footX, 0, footZ],
          R: [-footX, 0, footZ],
        },
        pinHandTargets: {
          L: [handX, handY, wallZ],
          R: [-handX, handY, wallZ],
          poleL: [handX + 0.34, handY - 0.16, 0.0],
          poleR: [-(handX + 0.34), handY - 0.16, 0.0],
        },
        footLock: 'both_flat',
        groundMode: 'feet',
        prop: 'wall_front',
        showMat: false,
      });
    }

    case 'womens_tricep_dips': {
      const p = cyc(0.68);
      // Deep Tricep Chair Dip: hips drop 265mm (0.465 -> 0.200m, well below the 0.44m seat pad),
      // elbows track straight backward to ~90° (upper arms nearly parallel to floor),
      // palms strictly locked on the front bench edge (y=0.44, z=-0.20) & feet locked flat on y=0.
      const hipY = THREE.MathUtils.lerp(0.465, 0.2, p);
      const pelZ = THREE.MathUtils.lerp(-0.068, -0.028, p);
      return basePose({
        pelvisRot: [-0.02, 0, 0],
        pelvisOffset: [0, hipY - 0.88, pelZ],
        spineLower: [0.02, 0, 0],
        shoulderL: [0.44, 0, 0.24],
        elbowL: [-0.32, 0, 0],
        shoulderR: [0.44, 0, -0.24],
        elbowR: [-0.32, 0, 0],
        pinFootTargets: {
          L: [0.095, 0, 0.59],
          R: [-0.095, 0, 0.59],
          poleL: [0.11, 0.72, 0.94],
          poleR: [-0.11, 0.72, 0.94],
        },
        pinHandTargets: {
          L: [0.26, 0.44, -0.2],
          R: [-0.26, 0.44, -0.2],
          poleL: [0.28, 0.84, -0.82],
          poleR: [-0.28, 0.84, -0.82],
        },
        footLock: 'both_flat',
        groundMode: 'feet',
        prop: 'bench',
        showMat: false,
      });
    }

    // -------------------------------------------------------------------------
    // E. STANDING CARDIO / HIIT
    // -------------------------------------------------------------------------
    case 'jumping_jacks': {
      const p = cyc(1.38);
      // Clear airborne vertical lift with soft knee bend on takeoff and landing!
      const air = Math.sin(p * Math.PI);
      const kneeSoft = Math.max(0, 1 - Math.abs(p - 0.15) * 6) + Math.max(0, 1 - Math.abs(p - 0.85) * 6);
      const hipDrop = 0.84 - Math.min(1, kneeSoft) * 0.08;
      const legL = solveStandingLeg(hipDrop, 0, 0.03 + p * 0.19);
      const legR = solveStandingLeg(hipDrop, 0, -0.03 - p * 0.19);
      return basePose({
        jumpHeight: air * 0.18,
        shoulderL: [0, 0, 0.18 + p * 2.92],
        elbowL: [-0.14 + p * 0.06, 0, p * 0.64],
        shoulderR: [0, 0, -0.18 - p * 2.92],
        elbowR: [-0.14 + p * 0.06, 0, -p * 0.64],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        footLock: 'none',
        groundMode: 'auto',
      });
    }

    case 'standing_arm_jacks': {
      // Low-Impact Step-Out Jacks (shared by workouts, Women's Special womens_step_jacks, and Express Combos):
      // Alternates wide ~37° lateral side step-outs (left, center, right, center) tapping toes near y=0
      // while both arms sweep smoothly overhead and the planted foot stays anchored flat at y=0.
      const w = Math.sin(t * 0.72 * Math.PI * 2);
      const lOut = Math.max(0, w);
      const rOut = Math.max(0, -w);
      const armP = Math.abs(w);
      const leftPlanted = rOut > lOut;
      const inCenter = armP < 0.08;
      const plantBend = 0.76;
      const stepAbd = 0.6;
      const pelRoll = -w * 0.09;
      const lBlend = THREE.MathUtils.smoothstep(lOut, 0, 0.22);
      const rBlend = THREE.MathUtils.smoothstep(rOut, 0, 0.22);
      return basePose({
        pelvisOffset: [w * 0.09, 0, 0],
        pelvisRot: [0, 0, pelRoll],
        spineLower: [0, 0, -pelRoll * 0.65],
        spineUpper: [0, 0, -pelRoll * 0.35],
        shoulderL: [0, 0, 0.18 + armP * 2.92],
        elbowL: [-0.14 + armP * 0.06, 0, armP * 0.64],
        shoulderR: [0, 0, -0.18 - armP * 2.92],
        elbowR: [-0.14 + armP * 0.06, 0, -armP * 0.64],
        hipL: [THREE.MathUtils.lerp(-armP * plantBend * 0.5, 0, lBlend), 0, 0.05 + lOut * stepAbd - pelRoll],
        kneeL: [THREE.MathUtils.lerp(armP * plantBend, 0.04 * lOut, lBlend), 0, 0],
        ankleL: [Math.pow(lOut, 2.4) * 0.54, 0, -lOut * 0.28],
        hipR: [THREE.MathUtils.lerp(-armP * plantBend * 0.5, 0, rBlend), 0, -0.05 - rOut * stepAbd - pelRoll],
        kneeR: [THREE.MathUtils.lerp(armP * plantBend, 0.04 * rOut, rBlend), 0, 0],
        ankleR: [Math.pow(rOut, 2.4) * 0.54, 0, rOut * 0.28],
        footLock: inCenter ? 'both_flat' : leftPlanted ? 'left_flat' : 'right_flat',
        groundMode: inCenter ? 'feet' : leftPlanted ? 'left_foot' : 'right_foot',
      });
    }

    case 'high_knees':
    case 'warmup_march_in_place': {
      const isFast = id === 'high_knees';
      const w = Math.sin(t * (isFast ? 3.05 : 1.4) * Math.PI * 2);
      const drive = isFast ? Math.sign(w) * Math.pow(Math.abs(w), 0.78) : w;
      const lUp = Math.max(0, drive);
      const rUp = Math.max(0, -drive);
      const leftPlanted = rUp > lUp;
      const bounce = isFast ? Math.pow(Math.abs(w), 1.6) * 0.045 : 0;
      const pushOff = isFast ? Math.pow(Math.abs(w), 0.9) * 0.2 : 0;
      const plantedKneeSpring = isFast ? (1 - Math.abs(w)) * 0.08 : 0;
      return basePose({
        pelvisRot: isFast ? [0.06, 0, 0] : Z,
        spineLower: isFast ? [0.08, 0, 0] : Z,
        spineUpper: isFast ? [0, -drive * 0.12, 0] : Z,
        head: isFast ? [-0.1, 0, 0] : Z,
        shoulderL: [-0.42 + drive * (isFast ? 0.85 : 0.65), 0, isFast ? 0.16 : 0.18],
        elbowL: [isFast ? -1.62 : -1.45, 0, 0],
        shoulderR: [-0.42 - drive * (isFast ? 0.85 : 0.65), 0, isFast ? -0.16 : -0.18],
        elbowR: [isFast ? -1.62 : -1.45, 0, 0],
        hipL: isFast ? [-lUp * 2.08, 0, 0.06] : [-lUp * 0.95, 0, 0.06],
        kneeL: isFast ? [lUp > 0.02 ? lUp * 2.02 : plantedKneeSpring, 0, 0] : [lUp * 1.05, 0, 0],
        ankleL: isFast ? [leftPlanted ? pushOff : -lUp * 0.12, 0, 0] : undefined,
        hipR: isFast ? [-rUp * 2.08, 0, -0.06] : [-rUp * 0.95, 0, -0.06],
        kneeR: isFast ? [rUp > 0.02 ? rUp * 2.02 : plantedKneeSpring, 0, 0] : [rUp * 1.05, 0, 0],
        ankleR: isFast ? [!leftPlanted ? pushOff : -rUp * 0.12, 0, 0] : undefined,
        footLock: isFast ? 'none' : leftPlanted ? 'left_flat' : 'right_flat',
        groundMode: leftPlanted ? 'left_foot' : 'right_foot',
        jumpHeight: bounce,
      });
    }

    case 'womens_march_in_place': {
      // Dedicated Brisk March in Place (Women's Special):
      // Alternating 90° hip flexion / 90° knee bend up to waist height + energetic opposite 90° bent-arm swing
      // reaching shoulder/chin height and sweeping back behind the hip; plus subtle torso counter-twist,
      // gentle lateral hip shift onto the standing leg, and rhythmic vertical bounce through a soft standing knee.
      const w = Math.sin(t * 1.65 * Math.PI * 2);
      const drive = Math.sign(w) * Math.pow(Math.abs(w), 0.72);
      const stepAbs = Math.abs(w);
      const lUp = Math.max(0, drive);
      const rUp = Math.max(0, -drive);
      const leftPlanted = rUp > lUp;
      const inTransition = stepAbs < 0.08;
      const plantedKneeSpring = (1 - stepAbs) * 0.24;
      const hipShiftX = -drive * 0.032;
      return basePose({
        pelvisOffset: [hipShiftX, 0, 0],
        pelvisRot: [0, -drive * 0.05, drive * 0.045],
        spineLower: [0.025 + stepAbs * 0.02, drive * 0.08, -drive * 0.03],
        spineUpper: [0, drive * 0.17, -drive * 0.02],
        head: [-0.025 - stepAbs * 0.02, -drive * 0.18, drive * 0.005],
        shoulderL: [-0.18 + drive * 0.98, 0, 0.16],
        elbowL: [-1.57, 0, 0],
        shoulderR: [-0.18 - drive * 0.98, 0, -0.16],
        elbowR: [-1.57, 0, 0],
        hipL: [lUp > 0.02 ? -lUp * 1.58 : -plantedKneeSpring * 0.5, 0, 0.06 + lUp * 0.04],
        kneeL: [lUp > 0.02 ? lUp * 1.58 : plantedKneeSpring, 0, 0],
        ankleL: [-lUp * 0.14, 0, 0],
        hipR: [rUp > 0.02 ? -rUp * 1.58 : -plantedKneeSpring * 0.5, 0, -0.06 - rUp * 0.04],
        kneeR: [rUp > 0.02 ? rUp * 1.58 : plantedKneeSpring, 0, 0],
        ankleR: [-rUp * 0.14, 0, 0],
        footLock: inTransition ? 'both_flat' : leftPlanted ? 'left_flat' : 'right_flat',
        groundMode: inTransition ? 'feet' : leftPlanted ? 'left_foot' : 'right_foot',
      });
    }

    case 'womens_standing_oblique_crunches': {
      // True Standing Oblique Side Crunches:
      // Both hands placed cleanly behind the back of the head/ears with elbows flared out wide to the sides.
      // Alternating deep same-side lateral torso crunch meets the high bent knee out to the side of the waist,
      // returning smoothly through upright standing before crunching the opposite side.
      const w = Math.sin(t * 0.95 * Math.PI * 2);
      const drive = Math.sign(w) * Math.pow(Math.abs(w), 0.78);
      const l = Math.max(0, drive);
      const r = Math.max(0, -drive);
      const leftPlanted = r > l;
      const inTransition = Math.abs(drive) < 0.08;
      const pelRoll = drive * 0.16;
      const hipLz = THREE.MathUtils.lerp(0.06 - pelRoll, 0.06 + l * 0.7, THREE.MathUtils.smoothstep(l, 0, 0.25));
      const hipRz = THREE.MathUtils.lerp(-0.06 - pelRoll, -0.06 - r * 0.7, THREE.MathUtils.smoothstep(r, 0, 0.25));
      return basePose({
        pelvisOffset: [-drive * 0.03, 0, 0],
        pelvisRot: [0, 0, pelRoll],
        spineLower: [0, 0, -drive * 0.44],
        spineUpper: [0, 0, -drive * 0.5],
        head: [0, 0, -drive * 0.06],
        shoulderL: [-1.8, -0.85, 1.5],
        elbowL: [-2.1, 0, 0],
        shoulderR: [-1.8, 0.85, -1.5],
        elbowR: [-2.1, 0, 0],
        hipL: [-l * 2.12, -l * 0.16, hipLz],
        kneeL: [l * 1.98, 0, 0],
        ankleL: [-l * 0.12, 0, 0],
        hipR: [-r * 2.12, r * 0.16, hipRz],
        kneeR: [r * 1.98, 0, 0],
        ankleR: [-r * 0.12, 0, 0],
        footLock: inTransition ? 'both_flat' : leftPlanted ? 'left_flat' : 'right_flat',
        groundMode: inTransition ? 'feet' : leftPlanted ? 'left_foot' : 'right_foot',
      });
    }

    case 'power_burpees': {
      // Smooth, clearly readable 6-phase continuous Power Burpee (~3.57s per rep)
      // 1) Explosive Overhead Jump     2) Soft Landing & Deep Squat
      // 3) Place Hands on Floor        4) Kick Feet Back to Straight High Plank
      // 5) Jump Feet Forward to Squat  6) Stand Up into Next Jump
      const c = (t * 0.28) % 1;
      const smooth = (x: number) => {
        const v = Math.max(0, Math.min(1, x));
        return v * v * (3 - 2 * v);
      };
      const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

      interface BurpeeKF {
        c: number;
        jump: number;
        pelvisZ: number;
        pelvisRot: number;
        spineLower: number;
        spineUpper: number;
        head: number;
        shX: number;
        shZ: number;
        elX: number;
        hipX: number;
        hipZ: number;
        kneeX: number;
        ankleX: number;
        ease?: boolean; // true = smoothstep in/out, false = continuous linear flow through sub-waypoints
      }

      // First === last for a seamless infinite loop
      const kfs: BurpeeKF[] = [
        // 1a) Takeoff driving upward into explosive jump
        { c: 0.0,   jump: 0.0,  pelvisZ: 0.0, pelvisRot: 0.02,  spineLower: -0.02, spineUpper: -0.02, head: -0.06, shX: -1.62,  shZ: 0.14, elX: -0.14, hipX: -0.12, hipZ: 0.07, kneeX: 0.20, ankleX: 0.08,  ease: true },
        // 1b) Airborne overhead jump peak
        { c: 0.11,  jump: 0.24, pelvisZ: 0.0, pelvisRot: 0.0,   spineLower: -0.04, spineUpper: -0.04, head: -0.12, shX: -2.92,  shZ: 0.16, elX: -0.08, hipX: 0.02,  hipZ: 0.06, kneeX: 0.04, ankleX: 0.26,  ease: true },
        // 2a) Soft landing absorbing momentum
        { c: 0.22,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 0.28,  spineLower: 0.06,  spineUpper: 0.0,   head: -0.14, shX: -1.85,  shZ: 0.16, elX: -0.22, hipX: -0.82, hipZ: 0.10, kneeX: 1.04, ankleX: -0.48, ease: true },
        // 2b) Deep athletic squat down
        { c: 0.33,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 0.65,  spineLower: 0.18,  spineUpper: 0.0,   head: -0.24, shX: -1.10,  shZ: 0.10, elX: -0.25, hipX: -2.05, hipZ: 0.12, kneeX: 2.15, ankleX: -0.75, ease: true },
        // 3) Place both hands firmly on floor mat in front of feet (shY = 0.627, palmY = 0.000, footY = 0.002)
        { c: 0.44,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.12,  spineLower: 0.34,  spineUpper: 0.0,   head: -0.48, shX: -1.46,  shZ: 0.0,  elX: -0.06, hipX: -2.35, hipZ: 0.12, kneeX: 2.08, ankleX: -0.85, ease: false },
        // 4) Continuous tucked kick-back keeping palms at y=0, shY=0.627 & moving sneakers cleanly above mat
        { c: 0.485, jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.10,  spineLower: 0.38,  spineUpper: 0.0,   head: -0.48, shX: -1.48,  shZ: 0.0,  elX: -0.06, hipX: -1.85, hipZ: 0.11, kneeX: 2.25, ankleX: -1.25, ease: false },
        { c: 0.53,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.12,  spineLower: 0.34,  spineUpper: 0.0,   head: -0.46, shX: -1.46,  shZ: 0.0,  elX: -0.06, hipX: -1.25, hipZ: 0.10, kneeX: 1.95, ankleX: -1.35, ease: false },
        { c: 0.575, jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.14,  spineLower: 0.27,  spineUpper: 0.0,   head: -0.46, shX: -1.41,  shZ: 0.0,  elX: -0.06, hipX: -0.75, hipZ: 0.09, kneeX: 1.35, ankleX: -1.35, ease: false },
        { c: 0.61,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.16,  spineLower: 0.16,  spineUpper: 0.0,   head: -0.46, shX: -1.32,  shZ: 0.0,  elX: -0.05, hipX: -0.35, hipZ: 0.08, kneeX: 0.72, ankleX: -1.25, ease: false },
        // 4a) Arrive in straight high plank (shY = 0.627, palmY = 0.000, toes grounded)
        { c: 0.635, jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.175, spineLower: 0.06,  spineUpper: 0.0,   head: -0.46, shX: -1.235, shZ: 0.0,  elX: -0.05, hipX: 0.02,  hipZ: 0.07, kneeX: 0.02, ankleX: -1.09, ease: false },
        // 4b) Crisp high plank hold beat
        { c: 0.70,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.175, spineLower: 0.06,  spineUpper: 0.0,   head: -0.46, shX: -1.235, shZ: 0.0,  elX: -0.05, hipX: 0.02,  hipZ: 0.07, kneeX: 0.02, ankleX: -1.09, ease: false },
        // 5) Jump feet smoothly forward back behind hands into deep squat (palms still locked at y=0)
        { c: 0.725, jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.16,  spineLower: 0.16,  spineUpper: 0.0,   head: -0.46, shX: -1.32,  shZ: 0.0,  elX: -0.05, hipX: -0.35, hipZ: 0.08, kneeX: 0.72, ankleX: -1.25, ease: false },
        { c: 0.76,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.14,  spineLower: 0.27,  spineUpper: 0.0,   head: -0.46, shX: -1.41,  shZ: 0.0,  elX: -0.06, hipX: -0.75, hipZ: 0.09, kneeX: 1.35, ankleX: -1.35, ease: false },
        { c: 0.80,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.12,  spineLower: 0.34,  spineUpper: 0.0,   head: -0.46, shX: -1.46,  shZ: 0.0,  elX: -0.06, hipX: -1.25, hipZ: 0.10, kneeX: 1.95, ankleX: -1.35, ease: false },
        { c: 0.835, jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.10,  spineLower: 0.38,  spineUpper: 0.0,   head: -0.48, shX: -1.48,  shZ: 0.0,  elX: -0.06, hipX: -1.85, hipZ: 0.11, kneeX: 2.25, ankleX: -1.25, ease: false },
        { c: 0.87,  jump: 0.0,  pelvisZ: 0.0, pelvisRot: 1.12,  spineLower: 0.34,  spineUpper: 0.0,   head: -0.48, shX: -1.46,  shZ: 0.0,  elX: -0.06, hipX: -2.35, hipZ: 0.12, kneeX: 2.08, ankleX: -0.85, ease: false },
        // 6a) Lift palms & drive smoothly up through squat
        { c: 0.935, jump: 0.0,  pelvisZ: 0.0, pelvisRot: 0.48,  spineLower: 0.10,  spineUpper: 0.0,   head: -0.18, shX: -1.28,  shZ: 0.09, elX: -0.20, hipX: -1.20, hipZ: 0.10, kneeX: 1.38, ankleX: -0.60, ease: false },
        // 6b) Seamless wrap directly back into Takeoff (identical to c = 0.0)
        { c: 1.0,   jump: 0.0,  pelvisZ: 0.0, pelvisRot: 0.02,  spineLower: -0.02, spineUpper: -0.02, head: -0.06, shX: -1.62,  shZ: 0.14, elX: -0.14, hipX: -0.12, hipZ: 0.07, kneeX: 0.20, ankleX: 0.08,  ease: true },
      ];

      let k0 = kfs[0];
      let k1 = kfs[kfs.length - 1];
      for (let i = 0; i < kfs.length - 1; i++) {
        if (c >= kfs[i].c && c <= kfs[i + 1].c) {
          k0 = kfs[i];
          k1 = kfs[i + 1];
          break;
        }
      }
      const rawU = (c - k0.c) / Math.max(1e-5, k1.c - k0.c);
      const u = k0.ease ? smooth(rawU) : rawU;

      const pelvisRot = lerp(k0.pelvisRot, k1.pelvisRot, u);
      const spineLower = lerp(k0.spineLower, k1.spineLower, u);
      const spineUpper = lerp(k0.spineUpper, k1.spineUpper, u);
      const head = lerp(k0.head, k1.head, u);
      const shX = lerp(k0.shX, k1.shX, u);
      const shZ = lerp(k0.shZ, k1.shZ, u);
      const elX = lerp(k0.elX, k1.elX, u);
      const hipX = lerp(k0.hipX, k1.hipX, u);
      const hipZ = lerp(k0.hipZ, k1.hipZ, u);
      const kneeX = lerp(k0.kneeX, k1.kneeX, u);
      const ankleX = lerp(k0.ankleX, k1.ankleX, u);
      const jumpHeight = lerp(k0.jump, k1.jump, u);
      const pelvisZ = lerp(k0.pelvisZ, k1.pelvisZ, u);

      // Lock both palms onto exact fixed floor mat coordinates throughout kick-back, high plank & hop-forward
      const handsPlanted = c >= 0.44 && c <= 0.87;
      const handX = 0.21;
      const handZ = 0.51;

      return basePose({
        jumpHeight,
        pelvisRot: [pelvisRot, 0, 0],
        pelvisOffset: [0, 0, pelvisZ],
        spineLower: [spineLower, 0, 0],
        spineUpper: [spineUpper, 0, 0],
        head: [head, 0, 0],
        shoulderL: [shX, 0, shZ],
        elbowL: [elX, 0, 0],
        shoulderR: [shX, 0, -shZ],
        elbowR: [elX, 0, 0],
        hipL: [hipX, 0, hipZ],
        kneeL: [kneeX, 0, 0],
        ankleL: [ankleX, 0, 0],
        hipR: [hipX, 0, -hipZ],
        kneeR: [kneeX, 0, 0],
        ankleR: [ankleX, 0, 0],
        footLock: 'none',
        groundMode: 'auto',
        pinHandTargets: handsPlanted
          ? {
              L: [handX, 0, handZ],
              R: [-handX, 0, handZ],
              poleL: [handX + 0.18, 0.38, handZ - 0.32],
              poleR: [-handX - 0.18, 0.38, handZ - 0.32],
            }
          : undefined,
        showMat: true,
      });
    }

    // -------------------------------------------------------------------------
    // F. YOGA STANDING & FLOOR FLOWS (Exact IK & flat mat contact!)
    // -------------------------------------------------------------------------
    case 'vrikshasana': {
      // Tree pose: Left sneaker 100% locked flat on y=0, right foot against inner thigh!
      const sway = Math.sin(t * 1.4) * 0.02;
      const legL = solveStandingLeg(0.84, 0, 0);
      return basePose({
        spineUpper: [0, 0, sway],
        shoulderL: [-0.95, 0, 0.24],
        elbowL: [-1.85, 0, 0],
        shoulderR: [-0.95, 0, -0.24],
        elbowR: [-1.85, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: [-0.95, -0.82, -0.4],
        kneeR: [2.05, 0, 0],
        footLock: 'left_flat',
        groundMode: 'left_foot',
      });
    }

    case 'virabhadrasana': {
      // Warrior I: both sneakers 100% flat on floor via exact 2-bone leg IK!
      const legL = solveStandingLeg(0.72, 0.34, 0.04);
      const legR = solveStandingLeg(0.72, -0.42, -0.04);
      return basePose({
        spineUpper: [-0.08, 0, 0],
        head: [-0.08, 0, 0],
        shoulderL: [-2.92, 0, 0.14],
        shoulderR: [-2.92, 0, -0.14],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        footYawR: -0.52,
      });
    }

    case 'trikonasana': {
      // Triangle pose: compensate vertical hip-height asymmetry from pelvisRz so BOTH feet lock flat at y=0!
      const pelvisRz = 0.88;
      const hipDeltaY = Math.sin(pelvisRz) * 0.105;
      const legL = solveStandingLeg(0.74 + hipDeltaY, 0, 0.28, 0, pelvisRz);
      const legR = solveStandingLeg(0.74 - hipDeltaY, 0, -0.28, 0, pelvisRz);
      return basePose({
        pelvisRot: [0, 0, pelvisRz],
        spineUpper: [0, 0, 0.18],
        head: [0, -0.45, -0.4],
        shoulderL: [0, 0, 1.56],
        shoulderR: [0, 0, -1.56],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        footYawL: 0.45,
        footYawR: -0.25,
      });
    }

    case 'surya_namaskar': {
      // Full 8-phase continuous Sun Salutation flow!
      const c = (t * 0.16) % 1;
      if (c < 0.14 || c >= 0.88) {
        // Pranamasana (prayer pose, feet locked flat)
        const legL = solveStandingLeg(0.84, 0, 0.02);
        const legR = solveStandingLeg(0.84, 0, -0.02);
        return basePose({
          shoulderL: [-0.95, 0, 0.22],
          elbowL: [-1.85, 0, 0],
          shoulderR: [-0.95, 0, -0.22],
          elbowR: [-1.85, 0, 0],
          hipL: legL.hip,
          kneeL: legL.knee,
          hipR: legR.hip,
          kneeR: legR.knee,
          showMat: true,
        });
      }
      if (c < 0.28) {
        // Hasta Uttanasana (raised arms salute, feet flat)
        const legL = solveStandingLeg(0.84, 0, 0.02);
        const legR = solveStandingLeg(0.84, 0, -0.02);
        return basePose({
          spineUpper: [-0.22, 0, 0],
          head: [-0.2, 0, 0],
          shoulderL: [-2.9, 0, 0.18],
          shoulderR: [-2.9, 0, -0.18],
          hipL: legL.hip,
          kneeL: legL.knee,
          hipR: legR.hip,
          kneeR: legR.knee,
          showMat: true,
        });
      }
      if (c < 0.42) {
        // Uttanasana (standing forward fold, feet locked flat!)
        const pelvisRx = 1.65;
        const legL = solveStandingLeg(0.84, 0, 0.02, pelvisRx);
        const legR = solveStandingLeg(0.84, 0, -0.02, pelvisRx);
        return basePose({
          pelvisRot: [pelvisRx, 0, 0],
          spineLower: [0.35, 0, 0],
          head: [0.22, 0, 0],
          shoulderL: [-1.75, 0, 0.14],
          shoulderR: [-1.75, 0, -0.14],
          hipL: legL.hip,
          kneeL: legL.knee,
          hipR: legR.hip,
          kneeR: legR.knee,
          showMat: true,
        });
      }
      if (c < 0.56) {
        // Plank pose
        const bodyTilt = 1.185;
        return basePose({
          pelvisRot: [bodyTilt, 0, 0],
          head: [-0.46, 0, 0],
          shoulderL: [-bodyTilt, 0, 0.16],
          elbowL: [-0.08, 0, 0],
          shoulderR: [-bodyTilt, 0, -0.16],
          elbowR: [-0.08, 0, 0],
          hipL: [0.02, 0, 0.07],
          kneeL: [0.02, 0, 0],
          hipR: [0.02, 0, -0.07],
          kneeR: [0.02, 0, 0],
          ankleL: [-(bodyTilt - 0.08), 0, 0],
          ankleR: [-(bodyTilt - 0.08), 0, 0],
          footLock: 'none',
          groundMode: 'hands_toes',
          showMat: true,
        });
      }
      if (c < 0.72) {
        // Bhujangasana (Cobra)
        return basePose({
          pelvisRot: [1.56, 0, 0],
          spineLower: [-0.36, 0, 0],
          spineUpper: [-0.42, 0, 0],
          head: [-0.42, 0, 0],
          shoulderL: [-0.45, 0, 0.18],
          elbowL: [-0.35, 0, 0],
          shoulderR: [-0.45, 0, -0.18],
          elbowR: [-0.35, 0, 0],
          footLock: 'none',
          groundMode: 'auto',
          showMat: true,
        });
      }
      // Adho Mukha Svanasana (Downward Dog)
      return basePose({
        pelvisRot: [2.25, 0, 0],
        head: [0.35, 0, 0],
        shoulderL: [-2.9, 0, 0.18],
        shoulderR: [-2.9, 0, -0.18],
        hipL: [-1.45, 0, 0.12],
        kneeL: [0.06, 0, 0],
        hipR: [-1.45, 0, -0.12],
        kneeR: [0.06, 0, 0],
        footLock: 'none',
        groundMode: 'hands_toes',
        showMat: true,
      });
    }

    case 'adho_mukha_svanasana': {
      return basePose({
        pelvisRot: [2.25, 0, 0],
        head: [0.35, 0, 0],
        shoulderL: [-2.9, 0, 0.18],
        shoulderR: [-2.9, 0, -0.18],
        hipL: [-1.45, 0, 0.12],
        kneeL: [0.06, 0, 0],
        hipR: [-1.45, 0, -0.12],
        kneeR: [0.06, 0, 0],
        footLock: 'none',
        groundMode: 'hands_toes',
        pinHandTargets: {
          L: [0.28, 0, 0.56],
          R: [-0.28, 0, 0.56],
          poleL: [0.34, 0.45, 0.22],
          poleR: [-0.34, 0.45, 0.22],
        },
        showMat: true,
      });
    }

    case 'bhujangasana': {
      // Classic Cobra Stretch (Bhujangasana): hips, thighs & tops of feet rest flat along the mat,
      // both palms stay planted flat directly beneath the shoulders (y = 0) with softly bent supporting arms,
      // chest arches steadily upward, and only a slow, gentle breathing rise-and-fall animates the hold.
      const breath = Math.sin(t * 0.65) * 0.014;
      return basePose({
        pelvisRot: [1.56, 0, 0],
        spineLower: [-0.86 + breath, 0, 0],
        spineUpper: [-0.64 + breath * 0.8, 0, 0],
        head: [-0.1 - breath * 0.5, 0, 0],
        shoulderL: [-0.95, 0, 0.04],
        elbowL: [-0.25, 0, 0],
        shoulderR: [-0.95, 0, -0.04],
        elbowR: [-0.25, 0, 0],
        hipL: [0.01, 0, 0.07],
        kneeL: [0.02, 0, 0],
        ankleL: [-1.58, 0, 0],
        hipR: [0.01, 0, -0.07],
        kneeR: [0.02, 0, 0],
        ankleR: [-1.58, 0, 0],
        footLock: 'none',
        groundMode: 'prone_stomach',
        pinHandTargets: {
          L: [0.22, 0, 0.24],
          R: [-0.22, 0, 0.24],
          poleL: [0.28, 0.25, -0.04],
          poleR: [-0.28, 0.25, -0.04],
        },
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'balasana': {
      // Calming Child's Pose (Balasana) flow (12s restorative cycle) shared by yoga, cooldown, & womens_child_pose:
      // - 0.0–1.0s: Calm hands-and-knees tabletop (knees grounded, shins/tops of feet flat on mat)
      // - 1.0–3.5s: Slowly sit hips/glutes back onto heels while lowering forehead & arms flat onto mat
      // - 3.5–9.5s: Hold the exact folded Child's Pose end posture for several gentle breaths
      // - 9.5–11.5s: Gently glide back up to tabletop and softly repeat
      const cycle = t % 12;
      const smooth = (x: number) => {
        const c = Math.max(0, Math.min(1, x));
        return c * c * (3 - 2 * c);
      };
      const fold =
        cycle < 1.0
          ? 0
          : cycle < 3.5
            ? smooth((cycle - 1.0) / 2.5)
            : cycle < 9.5
              ? 1
              : cycle < 11.5
                ? 1 - smooth((cycle - 9.5) / 2.0)
                : 0;
      const breath = Math.sin(t * 0.78) * 0.014;
      const lerp = THREE.MathUtils.lerp;

      // Exact folded Child's Pose end posture (unchanged)
      const endPr = 1.7;
      const endSl = -0.044;
      const endSu = -0.036;
      const endTorsoSum = endPr + endSl + endSu; // ~1.62 rad
      const endThSum = -1.24;
      const endHipX = endThSum - endPr;
      const endKneeX = 1.53 - endThSum;
      const endShX = -Math.PI / 2 - endTorsoSum + 0.12;

      // Grounded hands-and-knees tabletop start posture (knees, shins & palms all on mat)
      const startPr = 1.18;
      const startSl = 0.02;
      const startSu = 0.02;
      const startHead = -0.25;
      const startShX = -1.18;
      const startHipX = -1.18;
      const startKneeX = 1.56;

      return basePose({
        pelvisOffset: [0, 0, lerp(-0.08, -0.35, fold)],
        pelvisRot: [lerp(startPr, endPr, fold), 0, 0],
        spineLower: [lerp(startSl, endSl, fold) - breath * 0.6 * fold, 0, 0],
        spineUpper: [lerp(startSu, endSu, fold) - breath * 0.5 * fold, 0, 0],
        head: [lerp(startHead, -0.18, fold) + breath * 0.4 * fold, 0, 0],
        shoulderL: [lerp(startShX, endShX, fold) + breath * 0.6 * fold, 0, lerp(0.12, 0.18, fold)],
        elbowL: [-0.04, 0, 0],
        shoulderR: [lerp(startShX, endShX, fold) + breath * 0.6 * fold, 0, lerp(-0.12, -0.18, fold)],
        elbowR: [-0.04, 0, 0],
        hipL: [lerp(startHipX, endHipX, fold), 0, lerp(0.13, 0.16, fold)],
        kneeL: [lerp(startKneeX, endKneeX, fold), 0, 0],
        ankleL: [Math.PI / 2, 0, 0],
        hipR: [lerp(startHipX, endHipX, fold), 0, lerp(-0.13, -0.16, fold)],
        kneeR: [lerp(startKneeX, endKneeX, fold), 0, 0],
        ankleR: [Math.PI / 2, 0, 0],
        footLock: 'none',
        groundMode: 'auto',
        groundOffsetY: 0.008,
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'warmup_cat_cow': {
      // True hand-pinned Cat-Cow: BOTH palms stay 100% locked at fixed (x, 0, z) while spine arches & rounds!
      const w = Math.sin(t * 0.65 * Math.PI * 2);
      return basePose({
        pelvisRot: [1.56, 0, 0],
        spineLower: [w * 0.32, 0, 0],
        spineUpper: [w * 0.28, 0, 0],
        head: [-0.5 - w * 0.4, 0, 0],
        shoulderL: [-1.52, 0, 0.14],
        shoulderR: [-1.52, 0, -0.14],
        hipL: [-1.52, 0, 0.14],
        kneeL: [1.54, 0, 0],
        hipR: [-1.52, 0, -0.14],
        kneeR: [1.54, 0, 0],
        footLock: 'none',
        groundMode: 'auto',
        pinHandTargets: {
          L: [0.22, 0, 0.36],
          R: [-0.22, 0, 0.36],
          poleL: [0.28, 0.48, 0.12],
          poleR: [-0.28, 0.48, 0.12],
        },
        showMat: true,
        isLowFloor: true,
      });
    }

    case 'dhanurasana': {
      const breath = Math.sin(t * 1.6) * 0.04;
      return basePose({
        pelvisRot: [Math.PI / 2, 0, 0],
        spineLower: [-0.36 + breath, 0, 0],
        spineUpper: [-0.38 + breath, 0, 0],
        head: [-0.45, 0, 0],
        shoulderL: [0.85, 0, 0.16],
        elbowL: [-0.2, 0, 0],
        shoulderR: [0.85, 0, -0.16],
        elbowR: [-0.2, 0, 0],
        hipL: [0.4, 0, 0.14],
        kneeL: [1.7, 0, 0],
        hipR: [0.4, 0, -0.14],
        kneeR: [1.7, 0, 0],
        footLock: 'none',
        groundMode: 'auto',
        showMat: true,
        isLowFloor: true,
      });
    }

    // -------------------------------------------------------------------------
    // G. WARM-UPS & EXPRESS MOBILITY (100% Dedicated Animations, Feet Flat!)
    // -------------------------------------------------------------------------
    case 'warmup_neck_rolls': {
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        head: [Math.cos(t * 1.8) * 0.24, Math.sin(t * 1.8) * 0.4, Math.sin(t * 0.9) * 0.14],
        shoulderL: [-0.15, 0, 0.36],
        elbowL: [-0.95, 0, 0],
        shoulderR: [-0.15, 0, -0.36],
        elbowR: [-0.95, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
      });
    }

    case 'warmup_shoulder_rolls':
    case 'warmup_rolls': {
      const a = t * 2.4;
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        spineUpper: [Math.sin(a) * 0.06, 0, 0],
        shoulderL: [Math.sin(a) * 0.35, 0, 0.22 + (1 + Math.cos(a)) * 0.22],
        elbowL: [-0.28, 0, 0],
        shoulderR: [Math.sin(a) * 0.35, 0, -0.22 - (1 + Math.cos(a)) * 0.22],
        elbowR: [-0.28, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
      });
    }

    case 'warmup_arm_circles': {
      const a = t * 2.6;
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        shoulderL: [Math.sin(a) * 0.36, 0, 1.52 + Math.cos(a) * 0.22],
        shoulderR: [Math.sin(a) * 0.36, 0, -1.52 - Math.cos(a) * 0.22],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
      });
    }

    case 'warmup_wrist_ankle': {
      const a = t * 3.0;
      const legL = solveStandingLeg(0.84, 0, 0.02);
      return basePose({
        shoulderL: [-0.95, 0, 0.2],
        elbowL: [-0.65, 0, 0],
        wristL: [Math.sin(a) * 0.4, Math.cos(a) * 0.35, 0],
        shoulderR: [-0.95, 0, -0.2],
        elbowR: [-0.65, 0, 0],
        wristR: [-Math.sin(a) * 0.4, -Math.cos(a) * 0.35, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: [-0.62, 0, -0.08],
        kneeR: [0.74, 0, 0],
        ankleR: [Math.sin(a) * 0.25, Math.cos(a) * 0.35, 0],
        footLock: 'left_flat',
        groundMode: 'left_foot',
      });
    }

    case 'warmup_hip_circles': {
      const a = t * 1.9;
      const pelvisRx = Math.sin(a) * 0.14;
      const pelvisRz = Math.cos(a) * 0.14;
      const legL = solveStandingLeg(0.83, Math.sin(a) * 0.04, 0.08, pelvisRx, pelvisRz);
      const legR = solveStandingLeg(0.83, Math.sin(a) * 0.04, -0.08, pelvisRx, pelvisRz);
      return basePose({
        pelvisRot: [pelvisRx, 0, pelvisRz],
        spineLower: [-pelvisRx, 0, -pelvisRz],
        shoulderL: [-0.14, 0, 0.45],
        elbowL: [-1.15, 0, 0],
        shoulderR: [-0.14, 0, -0.45],
        elbowR: [-1.15, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
      });
    }

    case 'warmup_torso_twists':
    case 'express_thoracic_twists': {
      const tw = Math.sin(t * 1.6);
      const legL = solveStandingLeg(0.84, 0, 0.06);
      const legR = solveStandingLeg(0.84, 0, -0.06);
      return basePose({
        spineLower: [0, tw * 0.38, 0],
        spineUpper: [0, tw * 0.48, 0],
        shoulderL: [-1.25, 0, 0.35],
        elbowL: [-1.15, 0, 0],
        shoulderR: [-1.25, 0, -0.35],
        elbowR: [-1.15, 0, 0],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
      });
    }

    case 'express_wall_angels': {
      const p = cyc(0.55);
      const legL = solveStandingLeg(0.84, 0, 0.04);
      const legR = solveStandingLeg(0.84, 0, -0.04);
      return basePose({
        pelvisOffset: [0, 0, -0.14],
        shoulderL: [-0.04, 0, THREE.MathUtils.lerp(1.42, 2.55, p)],
        elbowL: [0, 0, THREE.MathUtils.lerp(1.52, 0.55, p)],
        shoulderR: [-0.04, 0, THREE.MathUtils.lerp(-1.42, -2.55, p)],
        elbowR: [0, 0, THREE.MathUtils.lerp(-1.52, -0.55, p)],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        prop: 'wall_back',
        showMat: false,
      });
    }

    case 'warmup_side_bends': {
      const s = Math.sin(t * 1.15);
      const legL = solveStandingLeg(0.84, 0, 0.06);
      const legR = solveStandingLeg(0.84, 0, -0.06);
      return basePose({
        spineLower: [0, 0, s * 0.22],
        spineUpper: [0, 0, s * 0.28],
        shoulderL: [0, 0, s > 0 ? 0.2 : 2.65],
        shoulderR: [0, 0, s < 0 ? -0.2 : -2.65],
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
      });
    }

    default: {
      const legL = solveStandingLeg(0.84, 0, 0.03);
      const legR = solveStandingLeg(0.84, 0, -0.03);
      return basePose({
        hipL: legL.hip,
        kneeL: legL.knee,
        hipR: legR.hip,
        kneeR: legR.knee,
        showMat,
        isLowFloor,
      });
    }
  }
}
