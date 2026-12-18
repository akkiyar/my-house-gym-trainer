import { useEffect, useId, useRef, useState } from 'react';
import { Crown, Lock, Palette, RotateCw } from 'lucide-react';
import {
  BeatTrackId,
  CoachCustomization,
  CoachOutfitColor,
  ExerciseId,
  MuscleGroup,
  TrainerVisualState,
  Viseme,
  WorkoutPhase,
} from '../types/workout';
import { isYogaPoseId } from '../data/yogaRoutine';
import { isWomensYogaPoseId } from '../data/womensRoutine';
import { isExpressCalmPoseId } from '../data/expressCombos';
import { SpeechTelemetry } from '../utils/voiceCoach';
import { getTrackBpm } from '../utils/workoutBeats';
import { CoachAvatarContext, HairCap } from './CoachHeadOverlay';
import { FRONT_NATIVE_EXERCISES, OrthogonalTrainerView, WOMENS_POSE_ALIAS } from './OrthogonalTrainerView';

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
}

const WAVE_WEIGHTS = [0.28, 0.48, 0.72, 0.92, 0.65, 1.0, 0.82, 0.96, 0.7, 0.88, 0.58, 0.42, 0.62, 0.32];

const OUTFIT_ACCENT_MAP: Record<CoachOutfitColor, string> = {
  neon_green: '#C6FF00',
  electric_blue: '#38BDF8',
  crimson_red: '#FB7185',
};

interface Joint {
  x: number;
  y: number;
}

function MouthViseme({ viseme, level }: { viseme: Viseme; level: number }) {
  const open = Math.max(0.15, level);

  if (viseme === 'rest') {
    return (
      <path
        d="M 171 106 Q 180 111 189 106"
        fill="none"
        stroke="#0F172A"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    );
  }

  if (viseme === 'round') {
    const rY = 3.6 + open * 3.4;
    const rX = 4.2 + open * 1.4;
    return (
      <g>
        <ellipse cx="180" cy="107" rx={rX} ry={rY} fill="#1E1B2E" stroke="#0F172A" strokeWidth="1.6" />
        <ellipse cx="180" cy={108 + rY * 0.28} rx={rX * 0.55} ry={rY * 0.35} fill="#E11D48" opacity="0.7" />
      </g>
    );
  }

  if (viseme === 'teeth') {
    const h = 5 + open * 4.5;
    return (
      <g>
        <rect
          x="170"
          y={104}
          width="20"
          height={h}
          rx="4"
          fill="#1E1B2E"
          stroke="#0F172A"
          strokeWidth="1.5"
        />
        <rect x="172" y="104.6" width="16" height="2.6" rx="1" fill="#F8FAFC" />
      </g>
    );
  }

  if (viseme === 'wide') {
    const h = 6.5 + open * 6.5;
    return (
      <g>
        <path
          d={`M 169 104 Q 180 ${104 + h * 1.35} 191 104 Q 180 102 169 104 Z`}
          fill="#1E1B2E"
          stroke="#0F172A"
          strokeWidth="1.5"
        />
        <path d="M 172 104.4 Q 180 103.5 188 104.4 L 187 106.5 Q 180 106 173 106.5 Z" fill="#F8FAFC" />
        <ellipse cx="180" cy={105 + h * 0.58} rx="5.5" ry={Math.max(1.8, h * 0.25)} fill="#FB7185" opacity="0.85" />
      </g>
    );
  }

  const h = 3.2 + open * 3.2;
  return (
    <path
      d={`M 172 105 Q 180 ${105 + h * 1.4} 188 105 Q 180 104 172 105 Z`}
      fill="#1E1B2E"
      stroke="#0F172A"
      strokeWidth="1.5"
    />
  );
}

function ExplainingTrainerView({
  telemetry,
  t,
  customization,
  outfitHex,
}: {
  telemetry: SpeechTelemetry;
  t: number;
  customization: CoachCustomization;
  outfitHex: string;
}) {
  const rawClipId = useId();
  const explainingClipId = `explaining-selfie-clip-${rawClipId.replace(/:/g, '')}`;
  const blinkCycle = t % 3.6;
  const isBlinking = blinkCycle > 3.44;
  const breathY = Math.sin(t * 2.1) * 2.2;
  const speakingBoost = telemetry.active ? telemetry.level : 0;
  const gestureWave = telemetry.active
    ? Math.sin(t * 5.2) * (6 + speakingBoost * 8)
    : Math.sin(t * 1.6) * 2;
  const rightGestureWave = telemetry.active
    ? Math.cos(t * 4.4) * (5 + speakingBoost * 7)
    : Math.cos(t * 1.6) * 2;
  const jawShift = telemetry.active ? speakingBoost * 2.4 : 0;
  const isFemale = customization.gender === 'female';
  const selfieAvatar = customization.selfieAvatar ?? null;
  const selfieZoom = Math.max(1, Math.min(2.2, customization.selfieZoom ?? 1));

  const torsoPath = isFemale
    ? 'M 140 148 Q 150 135 180 135 Q 210 135 220 148 L 214 196 L 224 244 Q 180 250 136 244 L 146 196 Z'
    : 'M 134 148 Q 144 134 180 134 Q 216 134 226 148 L 234 244 Q 180 250 126 244 Z';

  return (
    <g>
      <ellipse cx="180" cy="264" rx="108" ry="16" fill={outfitHex} opacity={telemetry.active ? 0.14 : 0.06} />
      <ellipse cx="180" cy="264" rx="84" ry="10" fill="#090B0F" opacity="0.7" />

      <g transform={`translate(0, ${breathY.toFixed(2)})`}>
        {/* Torso */}
        <path d={torsoPath} fill="#1B2230" stroke="#2E3748" strokeWidth="2" />
        <path d="M 148 140 L 160 198" stroke={outfitHex} strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
        <path d="M 212 140 L 200 198" stroke={outfitHex} strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
        <path d="M 164 137 Q 180 150 196 137" fill="none" stroke="#E2E8F0" strokeWidth="2" opacity="0.4" />

        {/* Left Arm */}
        <path
          d={`M ${isFemale ? 140 : 136} 148 L ${108 + gestureWave * 0.4} ${194 - Math.abs(gestureWave) * 0.5} L ${128 + gestureWave * 0.8} ${176 - gestureWave}`}
          fill="none"
          stroke="#D69E76"
          strokeWidth={isFemale ? 13 : 15}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${isFemale ? 140 : 137} 147 L ${123 + gestureWave * 0.2} 170`}
          fill="none"
          stroke="#1B2230"
          strokeWidth={isFemale ? 16 : 19}
          strokeLinecap="round"
        />
        <circle cx={128 + gestureWave * 0.8} cy={176 - gestureWave} r="7.5" fill="#D69E76" />
        <circle cx={124 + gestureWave * 0.65} cy={181 - gestureWave * 0.8} r="6.5" fill="none" stroke={outfitHex} strokeWidth="3" />

        {/* Right Arm */}
        <path
          d={`M ${isFemale ? 220 : 224} 148 L ${252 - rightGestureWave * 0.4} ${194 - Math.abs(rightGestureWave) * 0.4} L ${232 - rightGestureWave * 0.7} ${176 + rightGestureWave}`}
          fill="none"
          stroke="#D69E76"
          strokeWidth={isFemale ? 13 : 15}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${isFemale ? 220 : 223} 147 L ${237 - rightGestureWave * 0.2} 170`}
          fill="none"
          stroke="#1B2230"
          strokeWidth={isFemale ? 16 : 19}
          strokeLinecap="round"
        />
        <circle cx={232 - rightGestureWave * 0.7} cy={176 + rightGestureWave} r="7.5" fill="#D69E76" />
        <circle cx={236 - rightGestureWave * 0.55} cy={181 + rightGestureWave * 0.8} r="6.5" fill="none" stroke={outfitHex} strokeWidth="3" />

        {/* Neck */}
        <rect x={isFemale ? 169 : 167} y="114" width={isFemale ? 22 : 26} height="28" rx="10" fill="#C98D66" />

        {/* Head & Facial Rig */}
        <g transform={`translate(0, ${(jawShift * 0.25).toFixed(2)})`}>
          {selfieAvatar ? (
            <g>
              <defs>
                <clipPath id={explainingClipId}>
                  <circle cx="180" cy="88" r="33" />
                </clipPath>
              </defs>

              {/* Ears */}
              <ellipse cx="145" cy="88" rx="5" ry="8.5" fill="#C98D66" />
              <ellipse cx="215" cy="88" rx="5" ry="8.5" fill="#C98D66" />

              {/* Animated Voice Aura Ring when Speaking */}
              {telemetry.active && (
                <circle
                  cx="180"
                  cy="88"
                  r={35.5 + speakingBoost * 2.2}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={2 + speakingBoost * 1.8}
                  opacity={0.45 + speakingBoost * 0.45}
                />
              )}

              {/* Circular Head Background & Clipped Live Selfie */}
              <circle cx="180" cy="88" r="33" fill="#151B26" />
              <image
                href={selfieAvatar}
                x={180 - 33 * selfieZoom}
                y={88 - 33 * selfieZoom}
                width={66 * selfieZoom}
                height={66 * selfieZoom}
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#${explainingClipId})`}
              />
              <circle
                cx="180"
                cy="88"
                r="33"
                fill="none"
                stroke={telemetry.active ? '#C6FF00' : '#38BDF8'}
                strokeWidth={telemetry.active ? 2.4 : 1.8}
              />

              {/* Blue Sweatband over Forehead */}
              <path
                d="M 148 69 Q 180 60 212 69"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <path
                d="M 157 65 Q 180 60 203 65"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Wireless Coach Headset */}
              <circle cx="214" cy="88" r="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
              <path d="M 213 92 Q 208 109 193 111" fill="none" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="192" cy="111" r="2.8" fill={telemetry.active ? '#C6FF00' : '#38BDF8'} />

              {/* Animated Talking / Voice Indicator over Selfie Mic Area */}
              <g>
                <rect
                  x="164"
                  y="105"
                  width="32"
                  height="13"
                  rx="6.5"
                  fill="#090B0F"
                  fillOpacity="0.88"
                  stroke={telemetry.active ? '#C6FF00' : '#38BDF8'}
                  strokeWidth="1.2"
                />
                {[0.45, 0.8, 1.0, 0.8, 0.45].map((w, idx) => {
                  const h = telemetry.active ? Math.max(3, 3 + speakingBoost * 7.5 * w) : 2.5;
                  const bx = 171 + idx * 4.5;
                  return (
                    <line
                      key={idx}
                      x1={bx}
                      y1={111.5 - h / 2}
                      x2={bx}
                      y2={111.5 + h / 2}
                      stroke={telemetry.active ? '#C6FF00' : '#38BDF8'}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            </g>
          ) : (
            <>
              {/* Ponytail / Flowing back hair behind head */}
              {customization.hairstyle === 'ponytail' && (
                <path
                  d="M 206 66 Q 238 64 234 106 Q 228 118 220 112"
                  fill="none"
                  stroke="#141821"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
              )}
              {customization.hairstyle === 'crop' && (
                <path
                  d="M 140 76 Q 134 114 150 120 L 210 120 Q 226 114 220 76 Z"
                  fill="#141821"
                />
              )}

              {/* Ears */}
              <ellipse cx="145" cy="87" rx="5" ry="8.5" fill="#C98D66" />
              <ellipse cx="215" cy="87" rx="5" ry="8.5" fill="#C98D66" />

              {/* Head Shape */}
              <path
                d={
                  isFemale
                    ? 'M 149 78 C 149 52 211 52 211 78 L 208 102 C 206 117 192 126 180 126 C 168 126 154 117 152 102 Z'
                    : 'M 147 78 C 147 50 213 50 213 78 L 211 102 C 210 118 195 127 180 127 C 165 127 150 118 149 102 Z'
                }
                fill="#D69E76"
              />

              {/* Top Hair + Sweatband */}
              {customization.hairstyle === 'buzz' ? (
                <path d="M 147 72 C 147 48 213 48 213 72 C 204 61 156 61 147 72 Z" fill="#141821" />
              ) : customization.hairstyle === 'crop' ? (
                <path d="M 143 76 C 143 40 217 40 217 76 C 204 58 156 58 143 76 Z" fill="#141821" />
              ) : (
                <path d="M 146 74 C 145 44 215 44 214 74 C 206 60 154 60 146 74 Z" fill="#141821" />
              )}

              <path
                d="M 147 68 Q 180 61 213 68"
                fill="none"
                stroke={outfitHex}
                strokeWidth="4.2"
                strokeLinecap="round"
              />

              {/* Wireless Coach Headset */}
              <circle cx="215" cy="87" r="4.5" fill="#1E293B" stroke={outfitHex} strokeWidth="1.5" />
              <path d="M 214 90 Q 209 107 194 109" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              <circle cx="193" cy="109" r="2.6" fill={telemetry.active ? outfitHex : '#64748B'} />

              {/* Eyebrows */}
              <path
                d={`M 158 ${77 - speakingBoost * 2.2} Q 165 ${74 - speakingBoost * 2.5} 172 ${77 - speakingBoost * 1.5}`}
                fill="none"
                stroke="#141821"
                strokeWidth={isFemale ? 2.2 : 2.8}
                strokeLinecap="round"
              />
              <path
                d={`M 188 ${77 - speakingBoost * 1.5} Q 195 ${74 - speakingBoost * 2.5} 202 ${77 - speakingBoost * 2.2}`}
                fill="none"
                stroke="#141821"
                strokeWidth={isFemale ? 2.2 : 2.8}
                strokeLinecap="round"
              />

              {/* Eyes */}
              {isBlinking ? (
                <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round">
                  <line x1="160" y1="86" x2="170" y2="86" />
                  <line x1="190" y1="86" x2="200" y2="86" />
                </g>
              ) : (
                <g>
                  <ellipse cx="165" cy="86" rx="4.2" ry="4.5" fill="#FFFFFF" />
                  <circle cx="165.5" cy="86" r="2.4" fill="#0F172A" />
                  <circle cx="166.5" cy="85" r="0.8" fill="#FFFFFF" />

                  <ellipse cx="195" cy="86" rx="4.2" ry="4.5" fill="#FFFFFF" />
                  <circle cx="195.5" cy="86" r="2.4" fill="#0F172A" />
                  <circle cx="196.5" cy="85" r="0.8" fill="#FFFFFF" />

                  {isFemale && (
                    <g stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round">
                      <line x1="160" y1="82.5" x2="158" y2="80.5" />
                      <line x1="200" y1="82.5" x2="202" y2="80.5" />
                    </g>
                  )}
                </g>
              )}

              {/* Nose */}
              <path d="M 180 86 L 178 96 L 182 97" fill="none" stroke="#B67B55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

              {/* Lip-synced Mouth */}
              <MouthViseme viseme={telemetry.viseme} level={telemetry.level} />
            </>
          )}
        </g>
      </g>
    </g>
  );
}

function FreestyleDanceTrainerView({
  telemetry,
  t,
  bpm,
  customization,
  outfitHex,
}: {
  telemetry: SpeechTelemetry;
  t: number;
  bpm: number;
  customization: CoachCustomization;
  outfitHex: string;
}) {
  // Sync modern Hip-Hop / Freestyle groove to active track BPM (half-time pocket for 128+ BPM trap/arena)
  const grooveBpm = bpm >= 128 ? bpm / 2 : bpm;
  const beats = t * (grooveBpm / 60);
  const beatAngle = beats * Math.PI;
  const halfBeatAngle = beats * Math.PI * 0.5;
  const phrasePos = beats % 8; // 8-beat freestyle choreography cycle
  const isFreestyleSection = phrasePos >= 4;

  // Classic Hip-Hop boom-bap downward bounce on the beat + lateral two-step sway
  const beatPulse = Math.pow(Math.abs(Math.sin(beatAngle)), 1.55);
  const bounceY = beatPulse * 9.5;
  const swayX = Math.sin(halfBeatAngle) * 14;
  const torsoLean = Math.sin(halfBeatAngle) * 5.5;
  const headNodY = beatPulse * 4.2;
  const headTiltX = Math.sin(halfBeatAngle) * 3.5;

  const isFemale = customization.gender === 'female';
  const limbScale = isFemale ? 0.9 : 1;

  // Two-step hip-hop footwork: alternating step-out & heel pop
  const stepL = Math.max(0, Math.sin(halfBeatAngle));
  const stepR = Math.max(0, -Math.sin(halfBeatAngle));

  const hipL: Joint = { x: 168 + swayX * 0.85, y: 158 + bounceY };
  const hipR: Joint = { x: 192 + swayX * 0.85, y: 158 + bounceY };
  const shoulderL: Joint = { x: 157 + swayX + torsoLean * 0.5, y: 102 + bounceY * 1.05 };
  const shoulderR: Joint = { x: 203 + swayX + torsoLean * 0.5, y: 102 + bounceY * 1.05 };
  const head: Joint = {
    x: 180 + swayX + torsoLean * 0.7 + headTiltX,
    y: 73 + bounceY * 1.15 + headNodY,
  };

  const kneeL: Joint = {
    x: 160 + swayX * 0.65 - stepL * 14,
    y: 205 + bounceY * 0.7 - stepL * 8,
  };
  const footL: Joint = {
    x: 156 + swayX * 0.25 - stepL * 20,
    y: 252 - stepL * 7,
  };
  const kneeR: Joint = {
    x: 200 + swayX * 0.65 + stepR * 14,
    y: 205 + bounceY * 0.7 - stepR * 8,
  };
  const footR: Joint = {
    x: 204 + swayX * 0.25 + stepR * 20,
    y: 252 - stepR * 7,
  };

  // Freestyle vs Boom-Bap Two-Step Arm Choreography
  const armWave = Math.sin(beatAngle);
  const armCross = Math.cos(halfBeatAngle);

  const elbowL: Joint = isFreestyleSection
    ? {
        x: shoulderL.x - 22 + armCross * 10,
        y: shoulderL.y + 12 - beatPulse * 14,
      }
    : {
        x: shoulderL.x - 20 + armWave * 6,
        y: shoulderL.y + 24 + beatPulse * 6,
      };
  const handL: Joint = isFreestyleSection
    ? {
        x: elbowL.x - 10 + Math.sin(beats * Math.PI * 0.75) * 18,
        y: elbowL.y - 26 - Math.max(0, armCross) * 18,
      }
    : {
        x: elbowL.x + 18 + armCross * 10,
        y: elbowL.y - 16 - beatPulse * 10,
      };

  const elbowR: Joint = isFreestyleSection
    ? {
        x: shoulderR.x + 22 + armCross * 10,
        y: shoulderR.y + 18 - (1 - beatPulse) * 10,
      }
    : {
        x: shoulderR.x + 20 - armWave * 6,
        y: shoulderR.y + 22 + beatPulse * 8,
      };
  const handR: Joint = isFreestyleSection
    ? {
        x: elbowR.x - 16 - armCross * 12,
        y: elbowR.y - 14 - Math.max(0, -armCross) * 22,
      }
    : {
        x: elbowR.x - 14 - armCross * 10,
        y: elbowR.y - 20 + armWave * 8,
      };

  const eqHeights = [0.45, 0.85, 0.65, 1.0, 0.7, 0.9, 0.5];

  return (
    <g>
      {/* Club / Studio Freestyle Floor Pulse */}
      <ellipse
        cx={180 + swayX * 0.4}
        cy="258"
        rx={76 + beatPulse * 14}
        ry={11 + beatPulse * 2}
        fill={outfitHex}
        opacity={0.08 + beatPulse * 0.12}
      />
      <ellipse cx={180 + swayX * 0.4} cy="258" rx="68" ry="8" fill="#090B0F" opacity="0.72" />

      {/* Subtle Beat-Synced Equalizer Bars Behind Ankles */}
      <g opacity={0.45 + beatPulse * 0.35}>
        {eqHeights.map((w, idx) => {
          const barH = 5 + beatPulse * 14 * w + Math.abs(Math.sin(t * 4 + idx)) * 4;
          const bx = 114 + idx * 21;
          return (
            <rect
              key={idx}
              x={bx}
              y={254 - barH}
              width="4"
              height={barH}
              rx="2"
              fill={idx % 2 === 0 ? outfitHex : '#22D3EE'}
            />
          );
        })}
      </g>

      {/* Legs & Athletic Sneakers */}
      <line x1={hipL.x} y1={hipL.y} x2={kneeL.x} y2={kneeL.y} stroke="#334155" strokeWidth={14 * limbScale} strokeLinecap="round" />
      <line x1={kneeL.x} y1={kneeL.y} x2={footL.x} y2={footL.y} stroke="#475569" strokeWidth={12 * limbScale} strokeLinecap="round" />
      <ellipse cx={footL.x - 2} cy={footL.y + 2} rx="10" ry="4.5" fill={outfitHex} />

      <line x1={hipR.x} y1={hipR.y} x2={kneeR.x} y2={kneeR.y} stroke="#334155" strokeWidth={14 * limbScale} strokeLinecap="round" />
      <line x1={kneeR.x} y1={kneeR.y} x2={footR.x} y2={footR.y} stroke="#475569" strokeWidth={12 * limbScale} strokeLinecap="round" />
      <ellipse cx={footR.x + 2} cy={footR.y + 2} rx="10" ry="4.5" fill={outfitHex} />

      {/* Athletic Hoodie/Tank Torso */}
      <path
        d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`}
        fill="#1E293B"
        stroke="#334155"
        strokeWidth="2"
      />
      <line
        x1={(shoulderL.x + shoulderR.x) / 2}
        y1={shoulderL.y + 5}
        x2={(hipL.x + hipR.x) / 2}
        y2={hipL.y - 4}
        stroke={outfitHex}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Freestyle Groove Arms + Wristbands */}
      <line x1={shoulderL.x} y1={shoulderL.y} x2={elbowL.x} y2={elbowL.y} stroke="#D69E76" strokeWidth={10.5 * limbScale} strokeLinecap="round" />
      <line x1={elbowL.x} y1={elbowL.y} x2={handL.x} y2={handL.y} stroke="#D69E76" strokeWidth={9.5 * limbScale} strokeLinecap="round" />
      <circle cx={handL.x} cy={handL.y} r="6.5" fill="#D69E76" />
      <circle cx={(elbowL.x + handL.x * 3) / 4} cy={(elbowL.y + handL.y * 3) / 4} r="5.5" fill="none" stroke={outfitHex} strokeWidth="2.8" />

      <line x1={shoulderR.x} y1={shoulderR.y} x2={elbowR.x} y2={elbowR.y} stroke="#D69E76" strokeWidth={10.5 * limbScale} strokeLinecap="round" />
      <line x1={elbowR.x} y1={elbowR.y} x2={handR.x} y2={handR.y} stroke="#D69E76" strokeWidth={9.5 * limbScale} strokeLinecap="round" />
      <circle cx={handR.x} cy={handR.y} r="6.5" fill="#D69E76" />
      <circle cx={(elbowR.x + handR.x * 3) / 4} cy={(elbowR.y + handR.y * 3) / 4} r="5.5" fill="none" stroke={outfitHex} strokeWidth="2.8" />

      {/* Neck & Head (Boom-Bap Head Nod + Confident Smile/Lip-Sync) */}
      <rect x={head.x - 7} y={head.y + 12} width="14" height="18" rx="6" fill="#C98D66" />
      <circle cx={head.x} cy={head.y} r="16.5" fill="#D69E76" />
      <HairCap cx={head.x} cy={head.y} r={16.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />

      {/* Expressive Groove Eyes & Smile (hidden when live selfie avatar is active) */}
      {!customization.selfieAvatar && (
        <>
          <circle cx={head.x - 5.5} cy={head.y - 1} r="1.8" fill="#0F172A" />
          <circle cx={head.x + 5.5} cy={head.y - 1} r="1.8" fill="#0F172A" />
          {telemetry.active ? (
            <ellipse cx={head.x} cy={head.y + 7.5} rx="4" ry={2 + telemetry.level * 2.5} fill="#1E1B2E" />
          ) : (
            <path
              d={`M ${head.x - 5.5} ${head.y + 6.5} Q ${head.x} ${head.y + 11} ${head.x + 5.5} ${head.y + 6.5}`}
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </>
      )}
    </g>
  );
}

function drawLimb(
  a: Joint,
  b: Joint,
  width: number,
  color: string,
  accentColor?: string,
) {
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={width} strokeLinecap="round" />
      {accentColor && <circle cx={b.x} cy={b.y} r={width * 0.36} fill={accentColor} />}
    </g>
  );
}

function drawDumbbell(
  x: number,
  y: number,
  angleDeg = 0,
  scale = 1,
  accentColor = '#C6FF00',
) {
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${scale})`}>
      {/* Knurled handle bar */}
      <rect x="-14" y="-2.5" width="28" height="5" rx="2" fill="#94A3B8" stroke="#0F172A" strokeWidth="1" />
      {/* Left hex/weight plates */}
      <rect x="-19" y="-9.5" width="7" height="19" rx="2.5" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
      <rect x="-13.5" y="-7.5" width="4" height="15" rx="1.5" fill="#334155" />
      {/* Right hex/weight plates */}
      <rect x="12" y="-9.5" width="7" height="19" rx="2.5" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
      <rect x="9.5" y="-7.5" width="4" height="15" rx="1.5" fill="#334155" />
      {/* Subtle accent stripe */}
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

function WorkoutTrainerView({
  exerciseId: rawExerciseId,
  activeMuscles,
  customization,
  outfitHex,
  t,
}: {
  exerciseId: ExerciseId;
  activeMuscles: MuscleGroup[];
  customization: CoachCustomization;
  outfitHex: string;
  t: number;
}) {
  const exerciseId = WOMENS_POSE_ALIAS[rawExerciseId] ?? rawExerciseId;
  const has = (m: MuscleGroup) => activeMuscles.includes(m);
  const pulse = 0.85 + 0.15 * Math.sin(t * 5);
  const limbScale = customization.gender === 'female' ? 0.9 : 1;

  if (exerciseId === 'push_ups') {
    const cycle = (t * 0.72) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const foot: Joint = { x: 88, y: 246 };
    const hip: Joint = { x: 168 + p * 2, y: 215 + p * 21 };
    const shoulder: Joint = { x: 244 + p * 4, y: 186 + p * 38 };
    const head: Joint = { x: 268 + p * 5, y: 173 + p * 40 };
    const hand: Joint = { x: 252, y: 247 };
    const elbow: Joint = { x: 247 - p * 22, y: 217 + p * 6 };
    const knee: Joint = { x: (foot.x + hip.x) / 2, y: (foot.y + hip.y) / 2 };

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 13 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11 * limbScale, '#334155', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 8} y1={hip.y - 3} x2={shoulder.x - 4} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {/* Muscle Heatmap: Chest, Arms, Shoulders, Core */}
        <HeatSegment a={shoulder} b={{ x: (shoulder.x + hip.x) / 2, y: (shoulder.y + hip.y) / 2 }} width={14} active={has('chest') || has('core')} pulse={pulse} />
        <HeatNode x={shoulder.x - 10} y={shoulder.y + 6} rx={12} ry={8} active={has('chest')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 11 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={9} active={has('arms')} pulse={pulse} />
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'plank_hold') {
    const breath = Math.sin(t * 2.4) * 1.8;
    const foot: Joint = { x: 88, y: 247 };
    const hip: Joint = { x: 166, y: 224 + breath * 0.6 };
    const shoulder: Joint = { x: 242, y: 204 + breath };
    const head: Joint = { x: 268, y: 192 + breath };
    const elbow: Joint = { x: 242, y: 246 };
    const hand: Joint = { x: 270, y: 246 };
    const knee: Joint = { x: 127, y: 235 + breath * 0.3 };

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={foot.x} y1={foot.y - 12} x2={shoulder.x} y2={shoulder.y - 12} stroke={outfitHex} strokeWidth="1.5" strokeDasharray="5 5" opacity="0.45" />
        {drawLimb(hip, knee, 13 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11 * limbScale, '#334155', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 6} y1={hip.y - 2} x2={shoulder.x - 4} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('core') || has('back')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 11 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'glute_bridges') {
    const cycle = (t * 0.65) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const shoulder: Joint = { x: 112, y: 240 };
    const head: Joint = { x: 84, y: 234 };
    const hip: Joint = { x: 172 + p * 6, y: 243 - p * 38 };
    const knee: Joint = { x: 230, y: 196 - p * 4 };
    const foot: Joint = { x: 256, y: 247 };
    const hand: Joint = { x: 162, y: 247 };

    return (
      <g>
        <rect x="60" y="250" width="240" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 6} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatNode x={hip.x} y={hip.y} rx={12} ry={9} active={has('glutes')} pulse={pulse} />
        <HeatSegment a={shoulder} b={hip} width={11} active={has('core')} pulse={pulse} />
        {drawLimb(shoulder, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'bird_dog') {
    const fullCycle = (t * 0.48) % 1;
    const p = (1 - Math.cos(((fullCycle * 2) % 1) * Math.PI * 2)) / 2;
    const hip: Joint = { x: 136, y: 196 };
    const shoulder: Joint = { x: 224, y: 196 };
    const head: Joint = { x: 252, y: 186 };
    const plantedKnee: Joint = { x: 136, y: 246 };
    const plantedFoot: Joint = { x: 112, y: 246 };
    const plantedHand: Joint = { x: 224, y: 246 };

    // Extending opposite arm & leg horizontally
    const extHand: Joint = { x: 224 + p * 58, y: 246 - p * 54 };
    const extKnee: Joint = { x: 136 - p * 32, y: 246 - p * 50 };
    const extFoot: Joint = { x: 112 - p * 44, y: 246 - p * 50 };

    return (
      <g>
        <rect x="60" y="250" width="240" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, plantedKnee, 13 * limbScale, '#1E293B')}
        {drawLimb(plantedKnee, plantedFoot, 11 * limbScale, '#334155', '#94A3B8')}
        {drawLimb(hip, extKnee, 13 * limbScale, '#334155')}
        {drawLimb(extKnee, extFoot, 11 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 6} y1={hip.y - 4} x2={shoulder.x - 6} y2={shoulder.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('core') || has('back')} pulse={pulse} />
        <HeatNode x={hip.x} y={hip.y} rx={11} ry={9} active={has('glutes')} pulse={pulse} />
        {drawLimb(shoulder, plantedHand, 10 * limbScale, '#C98D66')}
        {drawLimb(shoulder, extHand, 10 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'mountain_climbers') {
    const s = Math.sin(t * 2.6 * Math.PI * 2);
    const lDrive = Math.max(0, s);
    const rDrive = Math.max(0, -s);
    const hip: Joint = { x: 152, y: 196 };
    const shoulder: Joint = { x: 238, y: 176 };
    const head: Joint = { x: 264, y: 164 };
    const hand: Joint = { x: 246, y: 246 };

    const kneeL: Joint = { x: 118 + lDrive * 74, y: 220 - lDrive * 10 };
    const footL: Joint = { x: 88 + lDrive * 86, y: 246 - lDrive * 12 };
    const kneeR: Joint = { x: 118 + rDrive * 74, y: 220 - rDrive * 10 };
    const footR: Joint = { x: 88 + rDrive * 86, y: 246 - rDrive * 12 };

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, kneeL, 13 * limbScale, '#1E293B')}
        {drawLimb(kneeL, footL, 11 * limbScale, '#334155', '#94A3B8')}
        {drawLimb(hip, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={kneeR} width={10} active={has('quads')} pulse={pulse} />
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 8} y1={hip.y - 3} x2={shoulder.x - 4} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('core') || has('chest')} pulse={pulse} />
        {drawLimb(shoulder, hand, 11 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'power_burpees') {
    const cycle = (t * 0.44) % 1;
    let hip: Joint;
    let shoulder: Joint;
    let head: Joint;
    let footL: Joint;
    let footR: Joint;
    let kneeL: Joint;
    let kneeR: Joint;
    let hand: Joint;

    if (cycle < 0.25) {
      // Squatting down
      const p = cycle / 0.25;
      hip = { x: 170, y: 158 + p * 54 };
      shoulder = { x: 186, y: 102 + p * 82 };
      head = { x: 192, y: 74 + p * 86 };
      footL = { x: 168, y: 252 };
      footR = { x: 192, y: 254 };
      kneeL = { x: 190, y: 206 + p * 12 };
      kneeR = { x: 204, y: 208 + p * 12 };
      hand = { x: 206 + p * 26, y: 152 + p * 94 };
    } else if (cycle < 0.6) {
      // Plank kick-back & hold
      const p = Math.sin(((cycle - 0.25) / 0.35) * Math.PI);
      hip = { x: 168 - p * 8, y: 214 + p * 4 };
      shoulder = { x: 240, y: 186 + p * 14 };
      head = { x: 266, y: 174 + p * 14 };
      footL = { x: 168 - p * 80, y: 247 };
      footR = { x: 180 - p * 84, y: 248 };
      kneeL = { x: (hip.x + footL.x) / 2, y: (hip.y + footL.y) / 2 };
      kneeR = { x: (hip.x + footR.x) / 2, y: (hip.y + footR.y) / 2 };
      hand = { x: 248, y: 247 };
    } else {
      // Snap up & explosive jump
      const p = (cycle - 0.6) / 0.4;
      const jump = Math.sin(p * Math.PI) * 32;
      hip = { x: 178, y: 198 - p * 42 - jump };
      shoulder = { x: 182, y: 154 - p * 54 - jump };
      head = { x: 184, y: 128 - p * 56 - jump };
      footL = { x: 168, y: 252 - jump };
      footR = { x: 192, y: 252 - jump };
      kneeL = { x: 170, y: 210 - jump };
      kneeR = { x: 192, y: 210 - jump };
      hand = { x: 194, y: 204 - p * 160 - jump };
    }

    return (
      <g>
        <rect x="60" y="254" width="240" height="6" rx="3" fill="#1A212E" />
        {drawLimb(hip, kneeL, 13 * limbScale, '#1E293B')}
        {drawLimb(kneeL, footL, 11 * limbScale, '#334155', '#94A3B8')}
        {drawLimb(hip, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={kneeR} width={10} active={has('quads')} pulse={pulse} />
        <HeatNode x={hip.x} y={hip.y} rx={11} ry={9} active={has('glutes')} pulse={pulse} />
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 5} y1={hip.y - 3} x2={shoulder.x + 3} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('core') || has('chest')} pulse={pulse} />
        {drawLimb(shoulder, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'squats') {
    const cycle = (t * 0.68) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const footBack: Joint = { x: 164, y: 252 };
    const footFront: Joint = { x: 192, y: 254 };
    const kneeBack: Joint = { x: 174 + p * 22, y: 204 + p * 6 };
    const kneeFront: Joint = { x: 192 + p * 26, y: 206 + p * 7 };
    const hip: Joint = { x: 172 - p * 36, y: 158 + p * 44 };
    const shoulder: Joint = { x: 178 - p * 10, y: 102 + p * 44 };
    const head: Joint = { x: 184 - p * 4, y: 74 + p * 44 };
    const handFront: Joint = { x: 186 + p * 46, y: 150 - p * 4 };
    const elbowFront: Joint = { x: (shoulder.x + handFront.x) / 2 + 4, y: (shoulder.y + handFront.y) / 2 + 6 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="70" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, kneeBack, 13 * limbScale, '#1E293B')}
        {drawLimb(kneeBack, footBack, 11 * limbScale, '#334155', '#94A3B8')}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y - 4} x2={shoulder.x + 5} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={11} active={has('core')} pulse={pulse} />
        {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
        {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
        {/* Glowing Muscle Heatmap: Quads & Glutes */}
        <HeatSegment a={hip} b={kneeFront} width={11} active={has('quads')} pulse={pulse} />
        <HeatNode x={hip.x - 4} y={hip.y + 2} rx={12} ry={10} active={has('glutes')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        {drawLimb(shoulder, elbowFront, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowFront, handFront, 9 * limbScale, '#D69E76', outfitHex)}
      </g>
    );
  }

  if (exerciseId === 'reverse_lunges') {
    const fullCycle = (t * 0.48) % 1;
    const isLeftBack = fullCycle < 0.5;
    const subCycle = (fullCycle * 2) % 1;
    const p = (1 - Math.cos(subCycle * Math.PI * 2)) / 2;

    const hip: Joint = { x: 182, y: 158 + p * 34 };
    const shoulder: Joint = { x: 182, y: 102 + p * 34 };
    const head: Joint = { x: 186, y: 74 + p * 34 };

    const frontFoot: Joint = { x: 204, y: 254 };
    const frontKnee: Joint = { x: 206 + p * 18, y: 205 + p * 6 };
    const backFoot: Joint = { x: 174 - p * 56, y: 252 };
    const backKnee: Joint = { x: 176 - p * 30, y: 204 + p * 38 };

    const frontLegColor = isLeftBack ? '#475569' : '#334155';
    const backLegColor = isLeftBack ? '#1E293B' : '#334155';

    const handL: Joint = { x: 162 - p * 8, y: 146 + p * 26 };
    const handR: Joint = { x: 202 + p * 12, y: 146 + p * 22 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="92" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, backKnee, 13 * limbScale, backLegColor)}
        {drawLimb(backKnee, backFoot, 11 * limbScale, backLegColor, '#94A3B8')}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 5} y1={hip.y - 4} x2={shoulder.x + 5} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hip, frontKnee, 14 * limbScale, frontLegColor)}
        {drawLimb(frontKnee, frontFoot, 12 * limbScale, frontLegColor, outfitHex)}
        {/* Muscle Heatmap: Glutes, Quads, Calves */}
        <HeatNode x={hip.x} y={hip.y} rx={12} ry={9} active={has('glutes')} pulse={pulse} />
        <HeatSegment a={hip} b={frontKnee} width={10} active={has('quads')} pulse={pulse} />
        <HeatSegment a={frontKnee} b={frontFoot} width={8} active={has('calves')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        {drawLimb(shoulder, handL, 9.5 * limbScale, '#C98D66')}
        {drawLimb(shoulder, handR, 10 * limbScale, '#D69E76', outfitHex)}
      </g>
    );
  }

  if (exerciseId === 'high_knees') {
    const s = Math.sin(t * 2.4 * Math.PI * 2);
    const lLift = Math.max(0, s);
    const rLift = Math.max(0, -s);
    const hop = -Math.abs(s) * 7;

    const hipL: Joint = { x: 168, y: 158 + hop };
    const hipR: Joint = { x: 192, y: 158 + hop };
    const shoulderL: Joint = { x: 160, y: 102 + hop };
    const shoulderR: Joint = { x: 200, y: 102 + hop };
    const head: Joint = { x: 180, y: 74 + hop };

    const kneeL: Joint = { x: 164, y: 205 - lLift * 52 };
    const footL: Joint = { x: 164, y: 252 - lLift * 62 };
    const kneeR: Joint = { x: 196, y: 205 - rLift * 52 };
    const footR: Joint = { x: 196, y: 252 - rLift * 62 };

    const elbowL: Joint = { x: 146, y: 132 - rLift * 8 };
    const handL: Joint = { x: 144, y: 152 - rLift * 36 };
    const elbowR: Joint = { x: 214, y: 132 - lLift * 8 };
    const handR: Joint = { x: 216, y: 152 - lLift * 36 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="64" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={106 + hop} x2="180" y2={154 + hop} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={136 + hop} rx={12} ry={16} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={10} active={has('quads')} pulse={pulse} />
        <HeatSegment a={hipR} b={kneeR} width={10} active={has('quads')} pulse={pulse} />
        <HeatSegment a={kneeL} b={footL} width={8} active={has('calves')} pulse={pulse} />
        <HeatSegment a={kneeR} b={footR} width={8} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'standing_arm_jacks') {
    const fullCycle = (t * 0.72) % 1;
    const isLeftStep = fullCycle < 0.5;
    const p = (1 - Math.cos(((fullCycle * 2) % 1) * Math.PI * 2)) / 2;

    const hipL: Joint = { x: 168, y: 158 };
    const hipR: Joint = { x: 192, y: 158 };
    const shoulderL: Joint = { x: 158, y: 102 };
    const shoulderR: Joint = { x: 202, y: 102 };
    const head: Joint = { x: 180, y: 74 };

    const footL: Joint = { x: isLeftStep ? 164 - p * 34 : 164, y: 252 };
    const kneeL: Joint = { x: (hipL.x + footL.x) / 2, y: 205 };
    const footR: Joint = { x: !isLeftStep ? 196 + p * 34 : 196, y: 252 };
    const kneeR: Joint = { x: (hipR.x + footR.x) / 2, y: 205 };

    const armDeg = 100 - p * 172;
    const armRad = (armDeg * Math.PI) / 180;
    const armLen = 54;
    const handL: Joint = { x: shoulderL.x - Math.cos(armRad) * armLen, y: shoulderL.y + Math.sin(armRad) * armLen };
    const handR: Joint = { x: shoulderR.x + Math.cos(armRad) * armLen, y: shoulderR.y + Math.sin(armRad) * armLen };

    return (
      <g>
        <ellipse cx="180" cy="258" rx={62 + p * 22} ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="106" x2="180" y2="154" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={134} rx={12} ry={16} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, handL, 10 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatSegment a={shoulderL} b={handL} width={7} active={has('arms')} pulse={pulse} />
        <HeatSegment a={shoulderR} b={handR} width={7} active={has('arms')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'standing_calf_raises') {
    const cycle = (t * 0.72) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const rise = -p * 12;

    const hipL: Joint = { x: 168, y: 158 + rise };
    const hipR: Joint = { x: 192, y: 158 + rise };
    const shoulderL: Joint = { x: 158, y: 102 + rise };
    const shoulderR: Joint = { x: 202, y: 102 + rise };
    const head: Joint = { x: 180, y: 74 + rise };
    const kneeL: Joint = { x: 166, y: 206 + rise };
    const kneeR: Joint = { x: 194, y: 206 + rise };
    const footL: Joint = { x: 166, y: 252 + rise * 0.5 };
    const footR: Joint = { x: 194, y: 252 + rise * 0.5 };

    const handL: Joint = { x: 146, y: 104 + rise - p * 48 };
    const handR: Joint = { x: 214, y: 104 + rise - p * 48 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="56" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={106 + rise} x2="180" y2={154 + rise} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={kneeL} b={footL} width={9} active={has('calves')} pulse={pulse} />
        <HeatSegment a={kneeR} b={footR} width={9} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulderL, handL, 10 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_rolls') {
    // Circular shoulder rolls + gentle side-to-side neck tilt
    const angle = t * 2.4;
    const rollX = Math.cos(angle) * 5.5;
    const rollY = Math.sin(angle) * 5.5;
    const neckTilt = Math.sin(t * 1.4) * 5;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 156 + rollX * 0.5, y: 104 + rollY };
    const shoulderR: Joint = { x: 204 - rollX * 0.5, y: 104 + rollY };
    const head: Joint = { x: 180 + neckTilt, y: 74 + Math.abs(neckTilt) * 0.2 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };
    const handL: Joint = { x: 146 + rollX * 0.8, y: 152 + rollY };
    const handR: Joint = { x: 214 - rollX * 0.8, y: 152 + rollY };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="60" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={108 + rollY} x2="180" y2="156" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, handL, 10 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 10 * limbScale, '#D69E76', outfitHex)}
        {/* Muscle Heatmap: Shoulders & Neck/Upper Back */}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={10} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={10} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={180} y={96 + rollY * 0.4} rx={11} ry={8} active={has('back')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_neck_rolls') {
    const dir = (t % 10) < 5 ? 1 : -1;
    const angle = t * 1.9 * dir;
    const head: Joint = {
      x: 180 + Math.cos(angle) * 9.5,
      y: 74 + Math.sin(angle) * 5.5,
    };

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 156, y: 105 };
    const shoulderR: Joint = { x: 204, y: 105 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };
    const handL: Joint = { x: 148, y: 158 };
    const handR: Joint = { x: 212, y: 158 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="58" ry="9" fill="#090B0F" opacity="0.7" />
        <ellipse cx="180" cy="74" rx="19" ry="12" fill="none" stroke={outfitHex} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.45" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="109" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, handL, 10 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={180} y={96} rx={12} ry={9} active={has('back')} pulse={pulse} />
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={9.5} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={9.5} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_shoulder_rolls') {
    const angle = t * 2.6;
    const rollX = Math.cos(angle) * 6.5;
    const rollY = Math.sin(angle) * 8;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 155 + rollX * 0.6, y: 104 + rollY };
    const shoulderR: Joint = { x: 205 - rollX * 0.6, y: 104 + rollY };
    const head: Joint = { x: 180, y: 74 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };
    const elbowL: Joint = { x: 146 + rollX * 0.7, y: 136 + rollY * 0.9 };
    const elbowR: Joint = { x: 214 - rollX * 0.7, y: 136 + rollY * 0.9 };
    const handL: Joint = { x: 148 + rollX * 0.6, y: 166 + rollY * 0.7 };
    const handR: Joint = { x: 212 - rollX * 0.6, y: 166 + rollY * 0.7 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="60" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={108 + rollY * 0.5} x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={11} ry={9.5} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={11} ry={9.5} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={180} y={108 + rollY * 0.4} rx={15} ry={10} active={has('back')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_arm_circles') {
    const dir = (t % 10) < 5 ? 1 : -1;
    const angle = t * 2.8 * dir;
    const cy = Math.sin(angle) * 20;
    const cx = Math.cos(angle) * 11;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 155, y: 105 };
    const shoulderR: Joint = { x: 205, y: 105 };
    const head: Joint = { x: 180, y: 74 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };

    const handL: Joint = { x: 96 + cx, y: 104 + cy };
    const handR: Joint = { x: 264 - cx, y: 104 + cy };
    const elbowL: Joint = { x: (shoulderL.x + handL.x) / 2, y: (shoulderL.y + handL.y) / 2 };
    const elbowR: Joint = { x: (shoulderR.x + handR.x) / 2, y: (shoulderR.y + handR.y) / 2 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="64" ry="9" fill="#090B0F" opacity="0.7" />
        <ellipse cx="96" cy="104" rx="13" ry="20" fill="none" stroke={outfitHex} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.45" />
        <ellipse cx="264" cy="104" rx="13" ry="20" fill="none" stroke={outfitHex} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.45" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="109" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={10} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={10} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatSegment a={shoulderL} b={handL} width={7} active={has('arms')} pulse={pulse} />
        <HeatSegment a={shoulderR} b={handR} width={7} active={has('arms')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_wrist_ankle') {
    const wristAngle = t * 3.8;
    const isLeftLeg = (t % 8) < 4;
    const ankleAngle = t * 3.4;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 155, y: 105 };
    const shoulderR: Joint = { x: 205, y: 105 };
    const head: Joint = { x: 180, y: 74 };

    const kneeL: Joint = { x: 164, y: isLeftLeg ? 198 : 208 };
    const kneeR: Joint = { x: 196, y: !isLeftLeg ? 198 : 208 };
    const footL: Joint = isLeftLeg
      ? { x: 162 + Math.cos(ankleAngle) * 7, y: 236 + Math.sin(ankleAngle) * 6 }
      : { x: 164, y: 252 };
    const footR: Joint = !isLeftLeg
      ? { x: 198 + Math.cos(ankleAngle) * 7, y: 236 + Math.sin(ankleAngle) * 6 }
      : { x: 196, y: 252 };

    const elbowL: Joint = { x: 142, y: 136 };
    const elbowR: Joint = { x: 218, y: 136 };
    const handL: Joint = { x: 136 + Math.cos(wristAngle) * 8, y: 120 + Math.sin(wristAngle) * 8 };
    const handR: Joint = { x: 224 - Math.cos(wristAngle) * 8, y: 120 + Math.sin(wristAngle) * 8 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="58" ry="9" fill="#090B0F" opacity="0.7" />
        <circle cx="136" cy="120" r="11" fill="none" stroke={outfitHex} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.45" />
        <circle cx="224" cy="120" r="11" fill="none" stroke={outfitHex} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.45" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="109" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={kneeL} b={footL} width={8.5} active={has('calves')} pulse={pulse} />
        <HeatSegment a={kneeR} b={footR} width={8.5} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={elbowL} b={handL} width={7.5} active={has('arms')} pulse={pulse} />
        <HeatSegment a={elbowR} b={handR} width={7.5} active={has('arms')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_torso_twists') {
    const twist = Math.sin(t * 2.2);
    const hipL: Joint = { x: 164, y: 162 };
    const hipR: Joint = { x: 196, y: 162 };
    const shoulderSpan = 24 - Math.abs(twist) * 8;
    const shoulderCx = 180 + twist * 7;
    const shoulderL: Joint = { x: shoulderCx - shoulderSpan, y: 105 };
    const shoulderR: Joint = { x: shoulderCx + shoulderSpan, y: 105 };
    const head: Joint = { x: 180 + twist * 5, y: 75 };
    const kneeL: Joint = { x: 158, y: 208 };
    const kneeR: Joint = { x: 202, y: 208 };
    const footL: Joint = { x: 154, y: 252 };
    const footR: Joint = { x: 206, y: 252 };

    const elbowL: Joint = { x: shoulderL.x - 16 + twist * 22, y: 122 + twist * 4 };
    const elbowR: Joint = { x: shoulderR.x + 16 + twist * 22, y: 122 - twist * 4 };
    const handL: Joint = { x: 180 + twist * 28 - 10, y: 126 };
    const handR: Joint = { x: 180 + twist * 28 + 10, y: 126 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="68" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1={shoulderCx} y1="109" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180 + twist * 3} y={136} rx={15} ry={16} active={has('core') || has('back')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_hip_circles') {
    const dir = (t % 10) < 5 ? 1 : -1;
    const angle = t * 2.1 * dir;
    const hx = Math.cos(angle) * 16;
    const hy = Math.sin(angle) * 7;

    const hipL: Joint = { x: 167 + hx, y: 162 + hy };
    const hipR: Joint = { x: 193 + hx, y: 162 + hy };
    const shoulderL: Joint = { x: 156 - hx * 0.25, y: 105 };
    const shoulderR: Joint = { x: 204 - hx * 0.25, y: 105 };
    const head: Joint = { x: 180 - hx * 0.3, y: 74 };
    const kneeL: Joint = { x: 162 + hx * 0.45, y: 208 };
    const kneeR: Joint = { x: 198 + hx * 0.45, y: 208 };
    const footL: Joint = { x: 156, y: 252 };
    const footR: Joint = { x: 204, y: 252 };

    const elbowL: Joint = { x: 136, y: 136 };
    const elbowR: Joint = { x: 224, y: 136 };
    const handL: Joint = { x: hipL.x - 4, y: hipL.y - 2 };
    const handR: Joint = { x: hipR.x + 4, y: hipR.y - 2 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="68" ry="9" fill="#090B0F" opacity="0.7" />
        <ellipse cx="180" cy="162" rx="28" ry="10" fill="none" stroke={outfitHex} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.45" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1={(shoulderL.x + shoulderR.x) / 2} y1="109" x2={180 + hx} y2={158 + hy} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180 + hx} y={160 + hy} rx={19} ry={12} active={has('glutes') || has('core')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_cat_cow') {
    const wave = Math.sin(t * 1.5); // +1 = Cat (arched upward), -1 = Cow (dipped spine, chest/head up)
    const spineMidY = 186 - wave * 18;
    const knee: Joint = { x: 124, y: 244 };
    const foot: Joint = { x: 84, y: 246 };
    const hip: Joint = { x: 122, y: 186 - wave * 5 };
    const shoulder: Joint = { x: 224, y: 186 - wave * 4 };
    const hand: Joint = { x: 226, y: 245 };
    const head: Joint = { x: 252 - wave * 4, y: 174 + wave * 16 };

    return (
      <g>
        <rect x="58" y="250" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        {/* Curved spine alternating convex Cat & concave Cow */}
        <path
          d={`M ${hip.x} ${hip.y} Q ${(hip.x + shoulder.x) / 2} ${spineMidY} ${shoulder.x} ${shoulder.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={24 * limbScale}
          strokeLinecap="round"
        />
        <path
          d={`M ${hip.x + 6} ${hip.y - 3} Q ${(hip.x + shoulder.x) / 2} ${spineMidY - 4} ${shoulder.x - 4} ${shoulder.y - 3}`}
          fill="none"
          stroke={outfitHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <HeatNode x={(hip.x + shoulder.x) / 2} y={spineMidY - 2} rx={24} ry={11} active={has('back') || has('core')} pulse={pulse} />
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        {drawLimb(shoulder, hand, 10.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'warmup_side_bends') {
    const sway = Math.sin(t * 1.55); // positive = bend right, negative = bend left
    const leanX = sway * 16;
    const dropY = Math.abs(sway) * 6;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 156 + leanX, y: 105 + dropY + sway * 6 };
    const shoulderR: Joint = { x: 204 + leanX, y: 105 + dropY - sway * 6 };
    const head: Joint = { x: 180 + leanX * 1.25, y: 75 + dropY };
    const kneeL: Joint = { x: 165, y: 208 };
    const kneeR: Joint = { x: 195, y: 208 };
    const footL: Joint = { x: 162, y: 252 };
    const footR: Joint = { x: 198, y: 252 };

    // Left arm reaches overhead when bending right (sway > 0); Right arm reaches overhead when bending left
    const leftTop = sway >= 0 ? sway : 0;
    const rightTop = sway < 0 ? -sway : 0;
    const handL: Joint = {
      x: leftTop > 0.05 ? shoulderL.x + 12 + leftTop * 26 : 148 + leanX * 0.4,
      y: leftTop > 0.05 ? shoulderL.y - leftTop * 56 : 158 + Math.max(0, -sway) * 20,
    };
    const handR: Joint = {
      x: rightTop > 0.05 ? shoulderR.x - 12 - rightTop * 26 : 212 + leanX * 0.4,
      y: rightTop > 0.05 ? shoulderR.y - rightTop * 56 : 158 + Math.max(0, sway) * 20,
    };
    const elbowL: Joint = {
      x: (shoulderL.x + handL.x) / 2 - leftTop * 12,
      y: (shoulderL.y + handL.y) / 2 - leftTop * 6,
    };
    const elbowR: Joint = {
      x: (shoulderR.x + handR.x) / 2 + rightTop * 12,
      y: (shoulderR.y + handR.y) / 2 - rightTop * 6,
    };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="62" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1={(shoulderL.x + shoulderR.x) / 2} y1={(shoulderL.y + shoulderR.y) / 2 + 4} x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180 + leanX * 0.45} y={136} rx={15} ry={16} active={has('core') || has('back')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'warmup_march_in_place') {
    const s = Math.sin(t * 1.75 * Math.PI * 2);
    const lDrive = Math.max(0, s);
    const rDrive = Math.max(0, -s);

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 156, y: 105 };
    const shoulderR: Joint = { x: 204, y: 105 };
    const head: Joint = { x: 180, y: 75 };

    const kneeL: Joint = { x: 164, y: 208 - lDrive * 34 };
    const footL: Joint = { x: 163, y: 252 - lDrive * 36 };
    const kneeR: Joint = { x: 196, y: 208 - rDrive * 34 };
    const footR: Joint = { x: 197, y: 252 - rDrive * 36 };

    const elbowL: Joint = { x: 145, y: 135 - rDrive * 8 };
    const handL: Joint = { x: 147, y: 156 - rDrive * 24 };
    const elbowR: Joint = { x: 215, y: 135 - lDrive * 8 };
    const handR: Joint = { x: 213, y: 156 - lDrive * 24 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="60" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="109" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={136} rx={12} ry={15} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={9.5} active={has('quads')} pulse={pulse} />
        <HeatSegment a={hipR} b={kneeR} width={9.5} active={has('quads')} pulse={pulse} />
        <HeatSegment a={kneeL} b={footL} width={7.5} active={has('calves')} pulse={pulse} />
        <HeatSegment a={kneeR} b={footR} width={7.5} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'cooldown_child_pose') {
    // Deep breathing Child's Pose on the gym mat (kneeling folded forward, arms stretched)
    const breath = (1 - Math.cos(t * 1.4)) / 2; // Slow 4.5s calming breath cycle
    const ribRise = breath * 5;
    const foot: Joint = { x: 84, y: 247 };
    const knee: Joint = { x: 142, y: 247 };
    const hip: Joint = { x: 108, y: 214 - ribRise * 0.3 };
    const shoulder: Joint = { x: 192, y: 222 - ribRise };
    const head: Joint = { x: 204, y: 235 - ribRise * 0.4 };
    const hand: Joint = { x: 266, y: 247 };

    return (
      <g>
        <rect x="56" y="250" width="248" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {/* Calming breath ring aura */}
        <ellipse
          cx="166"
          cy={226 - ribRise * 0.5}
          rx={62 + breath * 14}
          ry={24 + breath * 6}
          fill="none"
          stroke="#22D3EE"
          strokeWidth="1.4"
          opacity={0.18 + breath * 0.25}
        />
        {/* Lower legs resting on mat */}
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#334155', outfitHex)}
        {/* Rounded relaxing back/torso */}
        <path
          d={`M ${hip.x} ${hip.y} Q ${(hip.x + shoulder.x) / 2} ${hip.y - 16 - ribRise} ${shoulder.x} ${shoulder.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={24 * limbScale}
          strokeLinecap="round"
        />
        <path
          d={`M ${hip.x + 8} ${hip.y - 4} Q ${(hip.x + shoulder.x) / 2} ${hip.y - 18 - ribRise} ${shoulder.x - 4} ${shoulder.y - 3}`}
          fill="none"
          stroke={outfitHex}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Muscle Heatmap: Back & Shoulders */}
        <HeatSegment a={hip} b={shoulder} width={13} active={has('back')} pulse={pulse} />
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={8} active={has('shoulders')} pulse={pulse} />
        {/* Extended Arms forward */}
        {drawLimb(shoulder, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'dumbbell_bicep_curls' || exerciseId === 'hammer_curls') {
    const isHammer = exerciseId === 'hammer_curls';
    const cycle = (t * 0.68) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 155, y: 104 };
    const shoulderR: Joint = { x: 205, y: 104 };
    const head: Joint = { x: 180, y: 74 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };

    const elbowL: Joint = { x: 147, y: 144 };
    const elbowR: Joint = { x: 213, y: 144 };
    const handL: Joint = { x: 144 + p * 6, y: 184 - p * 68 };
    const handR: Joint = { x: 216 - p * 6, y: 184 - p * 68 };
    const dbAngleL = isHammer ? 85 - p * 22 : 10 - p * 12;
    const dbAngleR = isHammer ? -85 + p * 22 : -10 + p * 12;

    return (
      <g>
        <ellipse cx="180" cy="258" rx="64" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="108" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 11 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 10 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 11 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulderL} b={elbowL} width={9} active={has('arms')} pulse={pulse} />
        <HeatSegment a={shoulderR} b={elbowR} width={9} active={has('arms')} pulse={pulse} />
        <HeatSegment a={elbowL} b={handL} width={7} active={has('arms')} pulse={pulse} />
        <HeatSegment a={elbowR} b={handR} width={7} active={has('arms')} pulse={pulse} />
        {drawDumbbell(handL.x, handL.y, dbAngleL, 0.9, outfitHex)}
        {drawDumbbell(handR.x, handR.y, dbAngleR, 0.9, outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'overhead_tricep_extension') {
    const cycle = (t * 0.66) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 156, y: 106 };
    const shoulderR: Joint = { x: 204, y: 106 };
    const head: Joint = { x: 180, y: 80 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };

    const elbowL: Joint = { x: 162, y: 62 };
    const elbowR: Joint = { x: 198, y: 62 };
    const handY = 24 + (1 - p) * 52;
    const handL: Joint = { x: 174, y: handY };
    const handR: Joint = { x: 186, y: handY };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="62" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="110" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {/* Vertical shared dumbbell */}
        {drawDumbbell(180, handY - 2, 90, 1.05, outfitHex)}
        {drawLimb(shoulderL, elbowL, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulderL} b={elbowL} width={9} active={has('arms')} pulse={pulse} />
        <HeatSegment a={shoulderR} b={elbowR} width={9} active={has('arms')} pulse={pulse} />
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'tricep_kickbacks') {
    const cycle = (t * 0.7) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const hip: Joint = { x: 152, y: 162 };
    const shoulder: Joint = { x: 204, y: 118 };
    const head: Joint = { x: 226, y: 102 };
    const knee: Joint = { x: 166, y: 208 };
    const foot: Joint = { x: 160, y: 252 };

    // Upper arm stays pinned/locked parallel against the torso; only the forearm pivots backward
    const elbow: Joint = { x: 184, y: 146 };
    const forearmAngle = Math.PI * 0.5 + p * (Math.PI * 0.56);
    const forearmLen = 46;
    const hand: Joint = {
      x: elbow.x + Math.cos(forearmAngle) * forearmLen,
      y: elbow.y + Math.sin(forearmAngle) * forearmLen,
    };

    return (
      <g>
        <ellipse cx="176" cy="258" rx="68" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 5} y1={hip.y - 3} x2={shoulder.x + 2} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(shoulder, elbow, 11.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 10 * limbScale, '#D69E76', outfitHex)}
        {/* Glowing orange highlight strictly on the Triceps (posterior upper arm belly) */}
        <HeatSegment
          a={{ x: shoulder.x - 4, y: shoulder.y + 1 }}
          b={{ x: elbow.x - 3, y: elbow.y - 4 }}
          width={8.5}
          active={has('arms')}
          pulse={pulse}
        />
        {drawDumbbell(hand.x, hand.y, 18 - p * 18, 0.92, outfitHex)}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'dumbbell_floor_press') {
    const cycle = (t * 0.68) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const head: Joint = { x: 86, y: 232 };
    const shoulder: Joint = { x: 116, y: 240 };
    const hip: Joint = { x: 178, y: 243 };
    const knee: Joint = { x: 224, y: 196 };
    const foot: Joint = { x: 254, y: 247 };

    const elbow: Joint = { x: 116, y: 245 - p * 32 };
    const hand: Joint = { x: 118, y: 204 - p * 44 };

    return (
      <g>
        <rect x="58" y="250" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={23 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 4} y1={shoulder.y - 4} x2={hip.x - 4} y2={hip.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={shoulder.x + 10} y={shoulder.y - 8} rx={13} ry={9} active={has('chest')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 11 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={9} active={has('arms')} pulse={pulse} />
        {drawDumbbell(hand.x, hand.y - 2, 0, 0.98, outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'dumbbell_flyes') {
    const cycle = (t * 0.64) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2; // 0 = open wide, 1 = hugged above chest

    // Semi-top angled view on mat so wide chest fly arc is clearly visible
    const head: Joint = { x: 180, y: 84 };
    const shoulderL: Joint = { x: 152, y: 122 };
    const shoulderR: Joint = { x: 208, y: 122 };
    const hipL: Joint = { x: 162, y: 192 };
    const hipR: Joint = { x: 198, y: 192 };
    const kneeL: Joint = { x: 158, y: 230 };
    const kneeR: Joint = { x: 202, y: 230 };
    const footL: Joint = { x: 156, y: 252 };
    const footR: Joint = { x: 204, y: 252 };

    const handL: Joint = { x: 96 + p * 74, y: 136 - p * 44 };
    const handR: Joint = { x: 264 - p * 74, y: 136 - p * 44 };
    const elbowL: Joint = { x: (shoulderL.x + handL.x) / 2 - 6 * (1 - p), y: (shoulderL.y + handL.y) / 2 + 10 };
    const elbowR: Joint = { x: (shoulderR.x + handR.x) / 2 + 6 * (1 - p), y: (shoulderR.y + handR.y) / 2 + 10 };

    return (
      <g>
        <rect x="128" y="64" width="104" height="194" rx="14" fill="#141923" stroke="#252E40" strokeWidth="1.5" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="126" x2="180" y2="186" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={140} rx={22} ry={12} active={has('chest')} pulse={pulse} />
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawDumbbell(handL.x, handL.y, 90 - p * 18, 0.88, outfitHex)}
        {drawDumbbell(handR.x, handR.y, -90 + p * 18, 0.88, outfitHex)}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'dumbbell_shoulder_press') {
    const cycle = (t * 0.68) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 155, y: 106 };
    const shoulderR: Joint = { x: 205, y: 106 };
    const head: Joint = { x: 180, y: 78 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };

    const elbowL: Joint = { x: 132 + p * 18, y: 108 - p * 44 };
    const elbowR: Joint = { x: 228 - p * 18, y: 108 - p * 44 };
    const handL: Joint = { x: 132 + p * 22, y: 78 - p * 48 };
    const handR: Joint = { x: 228 - p * 22, y: 78 - p * 48 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="62" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="110" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={9.5} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={9.5} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatSegment a={elbowL} b={handL} width={7} active={has('arms')} pulse={pulse} />
        <HeatSegment a={elbowR} b={handR} width={7} active={has('arms')} pulse={pulse} />
        {drawDumbbell(handL.x, handL.y - 2, -6, 0.9, outfitHex)}
        {drawDumbbell(handR.x, handR.y - 2, 6, 0.9, outfitHex)}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'lateral_raises') {
    const cycle = (t * 0.66) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const hipL: Joint = { x: 168, y: 162 };
    const hipR: Joint = { x: 192, y: 162 };
    const shoulderL: Joint = { x: 155, y: 106 };
    const shoulderR: Joint = { x: 205, y: 106 };
    const head: Joint = { x: 180, y: 76 };
    const kneeL: Joint = { x: 166, y: 208 };
    const kneeR: Joint = { x: 194, y: 208 };
    const footL: Joint = { x: 164, y: 252 };
    const footR: Joint = { x: 196, y: 252 };

    const angle = (82 - p * 80) * (Math.PI / 180);
    const armLen = 58;
    const handL: Joint = { x: shoulderL.x - Math.cos(angle) * armLen, y: shoulderL.y + Math.sin(angle) * armLen };
    const handR: Joint = { x: shoulderR.x + Math.cos(angle) * armLen, y: shoulderR.y + Math.sin(angle) * armLen };
    const elbowL: Joint = { x: (shoulderL.x + handL.x) / 2, y: (shoulderL.y + handL.y) / 2 + 4 };
    const elbowR: Joint = { x: (shoulderR.x + handR.x) / 2, y: (shoulderR.y + handR.y) / 2 + 4 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="64" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="110" x2="180" y2="158" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={10} ry={9} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={10} ry={9} active={has('shoulders')} pulse={pulse} />
        {drawDumbbell(handL.x, handL.y, 75 - p * 75, 0.88, outfitHex)}
        {drawDumbbell(handR.x, handR.y, -75 + p * 75, 0.88, outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'bent_over_rows') {
    const cycle = (t * 0.68) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const hip: Joint = { x: 146, y: 162 };
    const shoulder: Joint = { x: 206, y: 122 };
    const head: Joint = { x: 228, y: 106 };
    const knee: Joint = { x: 162, y: 208 };
    const foot: Joint = { x: 158, y: 252 };

    const hand: Joint = { x: 208 - p * 28, y: 196 - p * 44 };
    const elbow: Joint = { x: 206 - p * 42, y: 158 - p * 38 };

    return (
      <g>
        <ellipse cx="178" cy="258" rx="70" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 5} y1={hip.y - 3} x2={shoulder.x + 2} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={14} active={has('back')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 11 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={8.5} active={has('arms')} pulse={pulse} />
        {drawDumbbell(hand.x, hand.y + 2, 0, 0.96, outfitHex)}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'goblet_squats') {
    const cycle = (t * 0.65) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;

    const footBack: Joint = { x: 164, y: 252 };
    const footFront: Joint = { x: 192, y: 254 };
    const kneeBack: Joint = { x: 174 + p * 22, y: 204 + p * 6 };
    const kneeFront: Joint = { x: 192 + p * 26, y: 206 + p * 7 };
    const hip: Joint = { x: 172 - p * 34, y: 158 + p * 44 };
    const shoulder: Joint = { x: 180 - p * 8, y: 102 + p * 44 };
    const head: Joint = { x: 186 - p * 2, y: 74 + p * 44 };
    const handFront: Joint = { x: shoulder.x + 24, y: shoulder.y + 18 };
    const elbowFront: Joint = { x: shoulder.x + 8, y: shoulder.y + 34 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="70" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, kneeBack, 13 * limbScale, '#1E293B')}
        {drawLimb(kneeBack, footBack, 11 * limbScale, '#334155', '#94A3B8')}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y - 4} x2={shoulder.x + 5} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={11} active={has('core')} pulse={pulse} />
        {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
        {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={kneeFront} width={11} active={has('quads')} pulse={pulse} />
        <HeatNode x={hip.x - 4} y={hip.y + 2} rx={12} ry={10} active={has('glutes')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        {drawDumbbell(handFront.x + 4, handFront.y, 90, 0.95, outfitHex)}
        {drawLimb(shoulder, elbowFront, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowFront, handFront, 9 * limbScale, '#D69E76', outfitHex)}
      </g>
    );
  }

  if (exerciseId === 'dumbbell_lunges') {
    const fullCycle = (t * 0.48) % 1;
    const isLeftBack = fullCycle < 0.5;
    const subCycle = (fullCycle * 2) % 1;
    const p = (1 - Math.cos(subCycle * Math.PI * 2)) / 2;

    const hip: Joint = { x: 182, y: 158 + p * 34 };
    const shoulder: Joint = { x: 182, y: 102 + p * 34 };
    const head: Joint = { x: 186, y: 74 + p * 34 };

    const frontFoot: Joint = { x: 204, y: 254 };
    const frontKnee: Joint = { x: 206 + p * 18, y: 205 + p * 6 };
    const backFoot: Joint = { x: 174 - p * 56, y: 252 };
    const backKnee: Joint = { x: 176 - p * 30, y: 204 + p * 38 };

    const frontLegColor = isLeftBack ? '#475569' : '#334155';
    const backLegColor = isLeftBack ? '#1E293B' : '#334155';

    const handL: Joint = { x: 168, y: shoulder.y + 62 };
    const handR: Joint = { x: 196, y: shoulder.y + 62 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="92" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, backKnee, 13 * limbScale, backLegColor)}
        {drawLimb(backKnee, backFoot, 11 * limbScale, backLegColor, '#94A3B8')}
        {drawLimb(shoulder, handL, 9.5 * limbScale, '#C98D66')}
        {drawDumbbell(handL.x, handL.y, 0, 0.88, outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 5} y1={hip.y - 4} x2={shoulder.x + 5} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hip, frontKnee, 14 * limbScale, frontLegColor)}
        {drawLimb(frontKnee, frontFoot, 12 * limbScale, frontLegColor, outfitHex)}
        <HeatNode x={hip.x} y={hip.y} rx={12} ry={9} active={has('glutes')} pulse={pulse} />
        <HeatSegment a={hip} b={frontKnee} width={10} active={has('quads')} pulse={pulse} />
        <HeatSegment a={frontKnee} b={frontFoot} width={8} active={has('calves')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
        {drawLimb(shoulder, handR, 10 * limbScale, '#D69E76', outfitHex)}
        {drawDumbbell(handR.x, handR.y, 0, 0.92, outfitHex)}
      </g>
    );
  }

  if (exerciseId === 'russian_twists') {
    const cycle = (t * 0.72) % 1;
    const twist = Math.sin(cycle * Math.PI * 2); // -1 to +1
    const hip: Joint = { x: 162, y: 230 };
    const shoulder: Joint = { x: 126, y: 176 };
    const head: Joint = { x: 112, y: 148 };
    const knee: Joint = { x: 214, y: 192 };
    const foot: Joint = { x: 248, y: 232 };
    const hands: Joint = {
      x: 158 + twist * 22,
      y: 196 + Math.abs(twist) * 14,
    };
    const elbow: Joint = {
      x: (shoulder.x + hands.x) / 2 - twist * 8,
      y: (shoulder.y + hands.y) / 2 + 10,
    };

    return (
      <g>
        <rect x="60" y="250" width="240" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={(hip.x + shoulder.x) / 2 + 4} y={(hip.y + shoulder.y) / 2} rx={15} ry={13} active={has('core')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
        {drawLimb(elbow, hands, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={hands.x} cy={hands.y} r="6.5" fill={outfitHex} opacity="0.85" />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'bicycle_crunches') {
    const cycle = (t * 0.8) % 1;
    const phaseA = Math.sin(cycle * Math.PI * 2); // -1..1
    const hip: Joint = { x: 158, y: 242 };
    const shoulder: Joint = { x: 102, y: 224 - Math.abs(phaseA) * 14 };
    const head: Joint = { x: 78, y: 208 - Math.abs(phaseA) * 14 };

    const tuckA = (phaseA + 1) / 2;
    const kneeA: Joint = { x: 194 - tuckA * 40, y: 214 - tuckA * 22 };
    const footA: Joint = { x: 248 - tuckA * 68, y: 222 - tuckA * 18 };
    const kneeB: Joint = { x: 154 + tuckA * 44, y: 194 + tuckA * 22 };
    const footB: Joint = { x: 184 + tuckA * 68, y: 204 + tuckA * 18 };
    const elbow: Joint = { x: 124 + Math.abs(phaseA) * 24, y: 200 - Math.abs(phaseA) * 10 };

    return (
      <g>
        <rect x="60" y="250" width="240" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, kneeB, 13 * limbScale, '#1E293B')}
        {drawLimb(kneeB, footB, 11 * limbScale, '#334155', '#94A3B8')}
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={23 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 6} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={shoulder} b={hip} width={14} active={has('core')} pulse={pulse} />
        {drawLimb(hip, kneeA, 14 * limbScale, '#334155')}
        {drawLimb(kneeA, footA, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulder, elbow, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(elbow, head, 8.5 * limbScale, '#D69E76')}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'cobra_stretch') {
    const cycle = (t * 0.4) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const foot: Joint = { x: 84, y: 245 };
    const knee: Joint = { x: 124, y: 245 };
    const hip: Joint = { x: 164, y: 243 };
    const shoulder: Joint = { x: 220, y: 222 - p * 36 };
    const head: Joint = { x: 236, y: 198 - p * 42 };
    const hand: Joint = { x: 222, y: 246 };
    const elbow: Joint = { x: (shoulder.x + hand.x) / 2 - 8 * (1 - p), y: (shoulder.y + hand.y) / 2 };

    return (
      <g>
        <rect x="60" y="250" width="240" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <path
          d={`M ${hip.x} ${hip.y} Q ${(hip.x + shoulder.x) / 2 + 8} ${hip.y - 2}, ${shoulder.x} ${shoulder.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={22 * limbScale}
          strokeLinecap="round"
        />
        <HeatSegment a={hip} b={shoulder} width={11} active={has('back') || has('core')} pulse={pulse} />
        <HeatNode x={shoulder.x - 4} y={shoulder.y + 4} rx={11} ry={9} active={has('chest')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'dumbbell_deadlifts') {
    const cycle = (t * 0.55) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const ankle: Joint = { x: 184, y: 252 };
    const knee: Joint = { x: 188 - p * 4, y: 204 };
    const hip: Joint = { x: 176 - p * 26, y: 156 + p * 12 };
    const shoulder: Joint = { x: 180 + p * 36, y: 100 + p * 48 };
    const head: Joint = { x: 184 + p * 48, y: 72 + p * 54 };
    const hand: Joint = { x: shoulder.x - 2 + p * 6, y: shoulder.y + 62 - p * 2 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="68" ry="8" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 14 * limbScale, '#1E293B')}
        {drawLimb(knee, ankle, 12 * limbScale, '#334155', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x - 4} y1={hip.y - 4} x2={shoulder.x - 4} y2={shoulder.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('back') || has('core')} pulse={pulse} />
        <HeatNode x={hip.x} y={hip.y} rx={12} ry={10} active={has('glutes')} pulse={pulse} />
        {drawLimb(shoulder, hand, 10 * limbScale, '#D69E76', outfitHex)}
        {drawDumbbell(hand.x, hand.y, 0, 1.05, outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'renegade_rows') {
    const fullCycle = (t * 0.6) % 1;
    const isNearPull = fullCycle < 0.5;
    const subCycle = (fullCycle * 2) % 1;
    const p = (1 - Math.cos(subCycle * Math.PI * 2)) / 2;

    const foot: Joint = { x: 76, y: 246 };
    const knee: Joint = { x: 122, y: 222 };
    const hip: Joint = { x: 168, y: 198 };
    const shoulder: Joint = { x: 244, y: 174 };
    const head: Joint = { x: 274, y: 164 };
    const baseHand: Joint = { x: 244, y: 244 };
    const pullHand: Joint = { x: 244 - p * 26, y: 244 - p * 54 };
    const pullElbow: Joint = { x: 240 - p * 34, y: 210 - p * 44 };

    return (
      <g>
        <rect x="60" y="250" width="240" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(shoulder, isNearPull ? baseHand : pullHand, 9.5 * limbScale, '#C98D66')}
        {drawDumbbell(isNearPull ? baseHand.x : pullHand.x, isNearPull ? baseHand.y : pullHand.y, 0, 0.9, outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y - 4} x2={shoulder.x - 4} y2={shoulder.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('core') || has('back')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        {isNearPull ? (
          <>
            {drawLimb(shoulder, pullElbow, 10 * limbScale, '#D69E76')}
            {drawLimb(pullElbow, pullHand, 9.5 * limbScale, '#D69E76', outfitHex)}
            {drawDumbbell(pullHand.x, pullHand.y, 0, 0.98, outfitHex)}
          </>
        ) : (
          <>
            {drawLimb(shoulder, baseHand, 10 * limbScale, '#D69E76', outfitHex)}
            {drawDumbbell(baseHand.x, baseHand.y, 0, 0.98, outfitHex)}
          </>
        )}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'dumbbell_thrusters') {
    const cycle = (t * 0.62) % 1;
    // First half: squat down; second half: stand + press overhead
    const squatP = cycle < 0.5 ? Math.sin(cycle * 2 * Math.PI) : 0;
    const pressP = cycle >= 0.5 ? Math.sin((cycle - 0.5) * 2 * Math.PI) : 0;

    const hipL: Joint = { x: 168, y: 158 + squatP * 40 };
    const hipR: Joint = { x: 192, y: 158 + squatP * 40 };
    const shoulderL: Joint = { x: 156, y: 102 + squatP * 42 };
    const shoulderR: Joint = { x: 204, y: 102 + squatP * 42 };
    const head: Joint = { x: 180, y: 74 + squatP * 42 };
    const kneeL: Joint = { x: 156 - squatP * 14, y: 205 + squatP * 14 };
    const kneeR: Joint = { x: 204 + squatP * 14, y: 205 + squatP * 14 };
    const footL: Joint = { x: 152, y: 252 };
    const footR: Joint = { x: 208, y: 252 };

    const handL: Joint = { x: 150 - pressP * 4, y: shoulderL.y - 6 - pressP * 46 };
    const handR: Joint = { x: 210 + pressP * 4, y: shoulderR.y - 6 - pressP * 46 };
    const elbowL: Joint = { x: 146, y: (shoulderL.y + handL.y) / 2 + 12 * (1 - pressP) };
    const elbowR: Joint = { x: 214, y: (shoulderR.y + handR.y) / 2 + 12 * (1 - pressP) };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="68" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={(shoulderL.y + hipL.y) / 2 + 4} rx={12} ry={14} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={9} active={has('quads')} pulse={pulse} />
        <HeatSegment a={hipR} b={kneeR} width={9} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        {drawDumbbell(handL.x, handL.y, 0, 0.92, outfitHex)}
        {drawDumbbell(handR.x, handR.y, 0, 0.92, outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'dumbbell_pullovers') {
    const cycle = (t * 0.55) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const head: Joint = { x: 102, y: 234 };
    const shoulder: Joint = { x: 128, y: 238 };
    const hip: Joint = { x: 196, y: 242 };
    const knee: Joint = { x: 234, y: 196 };
    const foot: Joint = { x: 258, y: 246 };

    const angle = (-Math.PI / 2) - p * (Math.PI * 0.44);
    const armLen = 58;
    const hand: Joint = {
      x: shoulder.x + Math.cos(angle) * armLen,
      y: shoulder.y + Math.sin(angle) * armLen,
    };
    const elbow: Joint = {
      x: (shoulder.x + hand.x) / 2 + 5,
      y: (shoulder.y + hand.y) / 2 - 4,
    };

    return (
      <g>
        <rect x="60" y="250" width="240" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 6} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatNode x={shoulder.x + 14} y={shoulder.y - 4} rx={13} ry={9} active={has('chest') || has('back')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={7} active={has('arms')} pulse={pulse} />
        {drawDumbbell(hand.x, hand.y, 90 - p * 75, 1.0, outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'surya_namaskar') {
    // Smooth 4-stage Sun Salutation cycle: Prayer -> Arch Up -> Forward Fold -> Low Cobra/Extension
    const raw = (t * 0.24) % 1;
    const smooth = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
    let hipY = 158;
    let shX = 180;
    let shY = 104;
    let headX = 180;
    let headY = 76;
    let handX = 194;
    let handY = 114;
    let footBackX = 178;
    let footBackY = 252;
    let kneeX = 180;
    let kneeY = 205;

    if (raw < 0.28) {
      const p = smooth(raw / 0.28);
      hipY = 158 - p * 4;
      shX = 180 - p * 6;
      shY = 104 - p * 4;
      headX = 180 - p * 10;
      headY = 76 - p * 6;
      handX = 194 - p * 12;
      handY = 114 - p * 68; // Sweep overhead
    } else if (raw < 0.56) {
      const p = smooth((raw - 0.28) / 0.28);
      hipY = 154 + p * 6;
      shX = 174 + p * 42;
      shY = 100 + p * 82; // Fold forward
      headX = 170 + p * 54;
      headY = 70 + p * 130;
      handX = 182 + p * 36;
      handY = 46 + p * 198; // Reach toward mat
    } else if (raw < 0.82) {
      const p = smooth((raw - 0.56) / 0.26);
      hipY = 160 + p * 74;
      shX = 216 + p * 22;
      shY = 182 - p * 4;
      headX = 224 + p * 24;
      headY = 200 - p * 50; // Lift chest into Cobra/Lunge arc
      handX = 218 + p * 22;
      handY = 244;
      footBackX = 178 - p * 92;
      footBackY = 252 - p * 4;
      kneeX = 180 - p * 44;
      kneeY = 205 + p * 34;
    } else {
      const p = smooth((raw - 0.82) / 0.18);
      hipY = 234 - p * 76;
      shX = 238 - p * 58;
      shY = 178 - p * 74;
      headX = 248 - p * 68;
      headY = 150 - p * 74;
      handX = 240 - p * 46;
      handY = 244 - p * 130;
      footBackX = 86 + p * 92;
      footBackY = 248 + p * 4;
      kneeX = 136 + p * 44;
      kneeY = 239 - p * 34;
    }

    const hip: Joint = { x: 174, y: hipY };
    const shoulder: Joint = { x: shX, y: shY };
    const head: Joint = { x: headX, y: headY };
    const hand: Joint = { x: handX, y: handY };
    const elbow: Joint = { x: (shoulder.x + hand.x) / 2 + 6, y: (shoulder.y + hand.y) / 2 + 4 };
    const knee: Joint = { x: kneeX, y: kneeY };
    const foot: Joint = { x: footBackX, y: footBackY };

    return (
      <g>
        <circle cx="180" cy="148" r="78" fill="#FBBF24" opacity="0.06" />
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={(shoulder.x + hip.x) / 2} y={(shoulder.y + hip.y) / 2} rx={11} ry={13} active={has('core') || has('back')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={knee} width={8} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'vrikshasana') {
    const sway = Math.sin(t * 1.1) * 2.2;
    const breath = (1 - Math.cos(t * 1.2)) / 2;
    const hipL: Joint = { x: 170 + sway * 0.4, y: 152 };
    const hipR: Joint = { x: 190 + sway * 0.4, y: 152 };
    const shoulderL: Joint = { x: 160 + sway * 0.8, y: 98 - breath * 2 };
    const shoulderR: Joint = { x: 200 + sway * 0.8, y: 98 - breath * 2 };
    const head: Joint = { x: 180 + sway, y: 69 - breath * 2 };

    // Standing left leg + bent right tree leg
    const kneeL: Joint = { x: 178, y: 202 };
    const footL: Joint = { x: 180, y: 252 };
    const kneeR: Joint = { x: 226, y: 184 };
    const footR: Joint = { x: 184, y: 178 };

    // Arms joined gracefully overhead in Namaste
    const elbowL: Joint = { x: 146 + sway, y: 66 };
    const elbowR: Joint = { x: 214 + sway, y: 66 };
    const handL: Joint = { x: 177 + sway, y: 34 - breath * 2 };
    const handR: Joint = { x: 183 + sway, y: 34 - breath * 2 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="44" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1={180 + sway * 0.6} y1={shoulderL.y + 4} x2={180 + sway * 0.4} y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180 + sway * 0.5} y={130} rx={11} ry={13} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={8} active={has('quads')} pulse={pulse} />
        <HeatSegment a={kneeL} b={footL} width={7} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'adho_mukha_svanasana') {
    const breathe = (1 - Math.cos(t * 1.25)) / 2;
    const pedal = Math.sin(t * 1.4) * 4;
    const hand: Joint = { x: 92, y: 244 };
    const shoulder: Joint = { x: 136, y: 176 + breathe * 3 };
    const hip: Joint = { x: 186, y: 108 - breathe * 4 };
    const knee: Joint = { x: 230, y: 176 + pedal * 0.4 };
    const foot: Joint = { x: 274, y: 244 - Math.abs(pedal) * 0.5 };
    const head: Joint = { x: 122, y: 194 + breathe * 2 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 2} y1={shoulder.y - 3} x2={hip.x - 2} y2={hip.y + 2} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={shoulder} b={hip} width={10} active={has('back')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={knee} b={foot} width={7} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulder, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="14" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'trikonasana') {
    const sway = (1 - Math.cos(t * 1.15)) / 2;
    const hipL: Joint = { x: 166, y: 158 };
    const hipR: Joint = { x: 194, y: 158 };
    const footL: Joint = { x: 118, y: 252 };
    const footR: Joint = { x: 242, y: 252 };
    const kneeL: Joint = { x: 142, y: 205 };
    const kneeR: Joint = { x: 218, y: 205 };

    // Lateral lean left into Triangle Pose
    const lean = 0.72 + sway * 0.28;
    const shoulderL: Joint = { x: 156 - lean * 28, y: 112 + lean * 64 };
    const shoulderR: Joint = { x: 200 - lean * 44, y: 112 + lean * 24 };
    const head: Joint = { x: 174 - lean * 58, y: 84 + lean * 66 };
    const handL: Joint = { x: 122, y: 208 + lean * 16 };
    const elbowL: Joint = { x: (shoulderL.x + handL.x) / 2, y: (shoulderL.y + handL.y) / 2 };
    const handR: Joint = { x: shoulderR.x, y: shoulderR.y - 62 };
    const elbowR: Joint = { x: shoulderR.x, y: shoulderR.y - 31 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="84" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1={(shoulderL.x + shoulderR.x) / 2} y1={(shoulderL.y + shoulderR.y) / 2} x2="180" y2="156" stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={162} y={154} rx={14} ry={10} active={has('core') || has('back')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={8} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'virabhadrasana') {
    const breath = (1 - Math.cos(t * 1.1)) / 2;
    const sink = breath * 4;
    const hipL: Joint = { x: 166, y: 168 + sink };
    const hipR: Joint = { x: 194, y: 168 + sink };
    const kneeL: Joint = { x: 116, y: 198 + sink * 0.5 };
    const footL: Joint = { x: 114, y: 252 };
    const kneeR: Joint = { x: 226, y: 210 + sink * 0.4 };
    const footR: Joint = { x: 258, y: 252 };

    const shoulderL: Joint = { x: 158, y: 112 + sink };
    const shoulderR: Joint = { x: 202, y: 112 + sink };
    const head: Joint = { x: 180, y: 82 + sink };
    const elbowL: Joint = { x: 124, y: 112 + sink };
    const handL: Joint = { x: 92, y: 112 + sink };
    const elbowR: Joint = { x: 236, y: 112 + sink };
    const handR: Joint = { x: 268, y: 112 + sink };

    return (
      <g>
        <ellipse cx="184" cy="258" rx="92" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={9} active={has('quads')} pulse={pulse} />
        <HeatNode x={180} y={hipL.y} rx={15} ry={9} active={has('glutes')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'pranayama') {
    const breathe = (1 - Math.cos(t * 1.1)) / 2;
    const chestLift = breathe * 3.5;
    const shoulderL: Joint = { x: 156 - breathe * 2, y: 162 - chestLift };
    const shoulderR: Joint = { x: 204 + breathe * 2, y: 162 - chestLift };
    const hipL: Joint = { x: 162, y: 226 };
    const hipR: Joint = { x: 198, y: 226 };
    const head: Joint = { x: 180, y: 132 - chestLift };

    const kneeL: Joint = { x: 126, y: 240 };
    const footL: Joint = { x: 176, y: 244 };
    const kneeR: Joint = { x: 234, y: 240 };
    const footR: Joint = { x: 184, y: 244 };

    const elbowL: Joint = { x: 144, y: 198 - chestLift * 0.4 };
    const handL: Joint = { x: 128, y: 232 };
    const elbowR: Joint = { x: 216, y: 198 - chestLift * 0.4 };
    const handR: Joint = { x: 232, y: 232 };

    return (
      <g>
        {/* Calm Breathing Concentric Aura */}
        <circle cx="180" cy="184" r={38 + breathe * 24} fill="#22D3EE" opacity={0.14 - breathe * 0.06} />
        <circle cx="180" cy="184" r={24 + breathe * 16} fill="none" stroke="#22D3EE" strokeWidth="1.5" opacity={0.35 - breathe * 0.15} />
        <rect x="68" y="248" width="224" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={188 - chestLift * 0.5} rx={15 + breathe * 2} ry={14 + breathe * 2} active={has('chest') || has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'bhujangasana') {
    const lift = (1 - Math.cos(t * 1.15)) / 2;
    const hip: Joint = { x: 186, y: 238 };
    const knee: Joint = { x: 234, y: 242 };
    const foot: Joint = { x: 282, y: 244 };
    const shoulder: Joint = { x: 132 - lift * 6, y: 204 - lift * 22 };
    const head: Joint = { x: 112 - lift * 8, y: 178 - lift * 26 };
    const hand: Joint = { x: 124, y: 244 };
    const elbow: Joint = { x: 132, y: (shoulder.y + hand.y) / 2 + 4 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path
          d={`M ${shoulder.x} ${shoulder.y} Q ${(shoulder.x + hip.x) / 2} ${hip.y - 6} ${hip.x} ${hip.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={22 * limbScale}
          strokeLinecap="round"
        />
        <path
          d={`M ${shoulder.x} ${shoulder.y - 2} Q ${(shoulder.x + hip.x) / 2} ${hip.y - 8} ${hip.x} ${hip.y - 2}`}
          fill="none"
          stroke={outfitHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <HeatNode x={(shoulder.x + hip.x) / 2 + 6} y={hip.y - 8} rx={14} ry={9} active={has('back') || has('core')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulder, elbow, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'balasana') {
    const breathe = (1 - Math.cos(t * 1.1)) / 2;
    const hip: Joint = { x: 224, y: 214 - breathe * 2 };
    const knee: Joint = { x: 196, y: 242 };
    const foot: Joint = { x: 256, y: 244 };
    const shoulder: Joint = { x: 148, y: 222 - breathe * 3 };
    const head: Joint = { x: 128, y: 232 - breathe * 2 };
    const elbow: Joint = { x: 114, y: 236 };
    const hand: Joint = { x: 82, y: 242 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <path
          d={`M ${shoulder.x} ${shoulder.y} Q ${(shoulder.x + hip.x) / 2} ${shoulder.y - 18 - breathe * 4} ${hip.x} ${hip.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={22 * limbScale}
          strokeLinecap="round"
        />
        <path
          d={`M ${shoulder.x} ${shoulder.y - 4} Q ${(shoulder.x + hip.x) / 2} ${shoulder.y - 22 - breathe * 4} ${hip.x} ${hip.y - 4}`}
          fill="none"
          stroke={outfitHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <HeatNode x={(shoulder.x + hip.x) / 2} y={shoulder.y - 10} rx={16} ry={10} active={has('back') || has('glutes')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="14" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'naukasana') {
    const hover = Math.sin(t * 1.6) * 3;
    const hip: Joint = { x: 180, y: 230 };
    const shoulder: Joint = { x: 138, y: 176 + hover * 0.5 };
    const head: Joint = { x: 120, y: 150 + hover * 0.5 };
    const knee: Joint = { x: 220, y: 188 - hover * 0.5 };
    const foot: Joint = { x: 256, y: 152 - hover };
    const elbow: Joint = { x: 172, y: 176 + hover * 0.4 };
    const hand: Joint = { x: 206, y: 174 + hover * 0.4 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 2} y1={shoulder.y - 2} x2={hip.x - 2} y2={hip.y - 2} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={(shoulder.x + hip.x) / 2 + 4} y={(shoulder.y + hip.y) / 2 + 4} rx={12} ry={12} active={has('core')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={knee} width={8} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'dhanurasana') {
    const rock = Math.sin(t * 1.4) * 3.5;
    const pull = (1 - Math.cos(t * 1.2)) / 2;
    const hip: Joint = { x: 178, y: 234 };
    const shoulder: Joint = { x: 130, y: 194 - pull * 8 + rock * 0.6 };
    const head: Joint = { x: 112, y: 166 - pull * 8 + rock * 0.6 };
    const knee: Joint = { x: 224, y: 228 - pull * 6 - rock * 0.4 };
    const foot: Joint = { x: 234, y: 170 - pull * 8 - rock * 0.6 };
    const elbow: Joint = { x: 176, y: 184 - pull * 6 };
    const hand: Joint = { x: 230, y: 172 - pull * 8 - rock * 0.6 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path
          d={`M ${shoulder.x} ${shoulder.y} Q ${hip.x} ${hip.y + 8} ${knee.x} ${knee.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={22 * limbScale}
          strokeLinecap="round"
        />
        <path
          d={`M ${shoulder.x} ${shoulder.y - 2} Q ${hip.x} ${hip.y + 4} ${knee.x} ${knee.y - 2}`}
          fill="none"
          stroke={outfitHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <HeatNode x={hip.x} y={hip.y - 4} rx={14} ry={10} active={has('back') || has('core')} pulse={pulse} />
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulder, elbow, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'setu_bandhasana') {
    const lift = (1 - Math.cos(t * 1.15)) / 2;
    const head: Joint = { x: 102, y: 238 };
    const shoulder: Joint = { x: 132, y: 238 };
    const hip: Joint = { x: 186, y: 228 - lift * 36 };
    const knee: Joint = { x: 230, y: 192 - lift * 12 };
    const foot: Joint = { x: 244, y: 244 };
    const hand: Joint = { x: 194, y: 244 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 4} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={hip.x} y={hip.y} rx={14} ry={10} active={has('glutes') || has('back')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={knee} width={8} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulder, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="14" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'kapalbhati_pranayama') {
    const snap = Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.85)), 2);
    const bellyPull = snap * 4.5;
    const shoulderL: Joint = { x: 156, y: 162 - snap * 1.5 };
    const shoulderR: Joint = { x: 204, y: 162 - snap * 1.5 };
    const hipL: Joint = { x: 162, y: 226 };
    const hipR: Joint = { x: 198, y: 226 };
    const head: Joint = { x: 180, y: 132 - snap * 1.5 };

    const kneeL: Joint = { x: 126, y: 240 };
    const footL: Joint = { x: 176, y: 244 };
    const kneeR: Joint = { x: 234, y: 240 };
    const footR: Joint = { x: 184, y: 244 };

    const elbowL: Joint = { x: 144, y: 198 };
    const handL: Joint = { x: 128, y: 232 };
    const elbowR: Joint = { x: 216, y: 198 };
    const handR: Joint = { x: 232, y: 232 };

    return (
      <g>
        {/* Crisp Kapalbhati Exhale Detox Pulse */}
        <circle cx="180" cy="186" r={28 + snap * 22} fill="#22D3EE" opacity={0.18 - snap * 0.08} />
        <circle cx="180" cy={112 - snap * 14} r={6 + snap * 8} fill="none" stroke="#22D3EE" strokeWidth="1.5" opacity={0.55 - snap * 0.45} />
        <rect x="68" y="248" width="224" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x - bellyPull * 0.4} ${hipR.y} L ${hipL.x + bellyPull * 0.4} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={200} rx={14 - bellyPull * 0.6} ry={13} active={has('core') || has('chest')} pulse={Math.max(pulse, snap)} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'womens_sumo_squats') {
    const cycle = (t * 0.68) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const drop = p * 44;
    const hipL: Joint = { x: 164, y: 158 + drop };
    const hipR: Joint = { x: 196, y: 158 + drop };
    const shoulderL: Joint = { x: 156, y: 102 + drop };
    const shoulderR: Joint = { x: 204, y: 102 + drop };
    const head: Joint = { x: 180, y: 74 + drop };
    const kneeL: Joint = { x: 132 - p * 12, y: 206 + p * 12 };
    const kneeR: Joint = { x: 228 + p * 12, y: 206 + p * 12 };
    const footL: Joint = { x: 120, y: 252 };
    const footR: Joint = { x: 240, y: 252 };
    const elbowL: Joint = { x: 148, y: 126 + drop };
    const elbowR: Joint = { x: 212, y: 126 + drop };
    const handL: Joint = { x: 174, y: 118 + drop };
    const handR: Joint = { x: 186, y: 118 + drop };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="76" ry="9" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={hipL.y - 4} rx={16} ry={12} active={has('glutes') || has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={9.5} active={has('quads')} pulse={pulse} />
        <HeatSegment a={hipR} b={kneeR} width={9.5} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'womens_wall_pushups') {
    const cycle = (t * 0.7) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const lean = p * 22;
    const foot: Joint = { x: 132, y: 252 };
    const knee: Joint = { x: 146 + lean * 0.35, y: 208 };
    const hip: Joint = { x: 162 + lean * 0.65, y: 162 + p * 4 };
    const shoulder: Joint = { x: 188 + lean, y: 108 + p * 6 };
    const head: Joint = { x: 200 + lean, y: 80 + p * 6 };
    const hand: Joint = { x: 250, y: 112 };
    const elbow: Joint = { x: (shoulder.x + hand.x) / 2 - p * 12, y: 118 + p * 10 };

    return (
      <g>
        {/* Sturdy wall surface */}
        <rect x="252" y="42" width="12" height="216" rx="4" fill="#1F2937" stroke="#334155" strokeWidth="1.5" />
        <ellipse cx="144" cy="258" rx="44" ry="8" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 13 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11.5 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 3} y1={hip.y - 3} x2={shoulder.x + 2} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={shoulder.x - 4} y={shoulder.y + 8} rx={12} ry={9} active={has('chest')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={8.5} active={has('arms')} pulse={pulse} />
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'womens_side_leg_raises') {
    const cycle = (t * 0.78) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const head: Joint = { x: 96, y: 214 };
    const shoulder: Joint = { x: 120, y: 228 };
    const hip: Joint = { x: 184, y: 238 };
    const bottomFoot: Joint = { x: 268, y: 244 };
    const topKnee: Joint = { x: 228, y: 234 - p * 34 };
    const topFoot: Joint = { x: 270, y: 236 - p * 68 };
    const elbow: Joint = { x: 108, y: 244 };
    const hand: Joint = { x: 158, y: 244 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={hip.x} y1={hip.y + 3} x2={bottomFoot.x} y2={bottomFoot.y} stroke="#1E293B" strokeWidth={12 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={20 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 2} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={hip.x} y={hip.y - 4} rx={14} ry={10} active={has('glutes') || has('core')} pulse={pulse} />
        {drawLimb(hip, topKnee, 13.5 * limbScale, '#334155')}
        {drawLimb(topKnee, topFoot, 11.5 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={topKnee} width={9} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 9 * limbScale, '#D69E76')}
        {drawLimb(shoulder, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'womens_tricep_dips') {
    const cycle = (t * 0.72) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const drop = p * 32;
    const hip: Joint = { x: 174, y: 186 + drop };
    const shoulder: Joint = { x: 168, y: 128 + drop };
    const head: Joint = { x: 170, y: 98 + drop };
    const knee: Joint = { x: 222, y: 194 + drop * 0.35 };
    const foot: Joint = { x: 244, y: 252 };
    const hand: Joint = { x: 148, y: 178 };
    const elbow: Joint = { x: 144 - p * 10, y: 152 + drop * 0.65 };

    return (
      <g>
        {/* Sturdy chair behind trainer */}
        <rect x="86" y="178" width="70" height="10" rx="4" fill="#1F2937" stroke="#334155" strokeWidth="1.5" />
        <rect x="92" y="188" width="10" height="68" rx="3" fill="#1A212E" />
        <rect x="142" y="188" width="10" height="68" rx="3" fill="#1A212E" />
        <rect x="86" y="122" width="10" height="60" rx="3" fill="#1F2937" />
        <ellipse cx="194" cy="258" rx="74" ry="8" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 2} y1={hip.y - 4} x2={shoulder.x + 2} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        {drawLimb(shoulder, elbow, 10 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={9} active={has('arms')} pulse={pulse} />
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders') || has('chest')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'womens_standing_oblique_crunches') {
    const s = Math.sin(t * 1.45 * Math.PI * 2);
    const lCrunch = Math.max(0, s);
    const rCrunch = Math.max(0, -s);
    const tilt = (rCrunch - lCrunch) * 12;

    const hipL: Joint = { x: 168, y: 158 };
    const hipR: Joint = { x: 192, y: 158 };
    const shoulderL: Joint = { x: 158 + tilt * 0.6, y: 102 + lCrunch * 10 };
    const shoulderR: Joint = { x: 202 + tilt * 0.6, y: 102 + rCrunch * 10 };
    const head: Joint = { x: 180 + tilt * 0.7, y: 74 + (lCrunch + rCrunch) * 6 };

    const kneeL: Joint = { x: 164 - lCrunch * 26, y: 205 - lCrunch * 58 };
    const footL: Joint = { x: 164 - lCrunch * 18, y: 252 - lCrunch * 64 };
    const kneeR: Joint = { x: 196 + rCrunch * 26, y: 205 - rCrunch * 58 };
    const footR: Joint = { x: 196 + rCrunch * 18, y: 252 - rCrunch * 64 };

    const elbowL: Joint = { x: 140 - lCrunch * 4, y: 84 + lCrunch * 34 };
    const handL: Joint = { x: head.x - 12, y: head.y - 2 };
    const elbowR: Joint = { x: 220 + rCrunch * 4, y: 84 + rCrunch * 34 };
    const handR: Joint = { x: head.x + 12, y: head.y - 2 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="56" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={106} x2="180" y2={154} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={165} y={136} rx={10} ry={15} active={has('core')} pulse={pulse} />
        <HeatNode x={195} y={136} rx={10} ry={15} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={8.5} active={has('quads')} pulse={pulse} />
        <HeatSegment a={hipR} b={kneeR} width={8.5} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'womens_dead_bug') {
    const s = Math.sin(t * 2.1);
    const extA = Math.max(0, s);
    const extB = Math.max(0, -s);
    const head: Joint = { x: 96, y: 234 };
    const shoulder: Joint = { x: 126, y: 238 };
    const hip: Joint = { x: 190, y: 240 };

    const kneeFront: Joint = { x: 194 + extA * 38, y: 192 + extA * 34 };
    const footFront: Joint = { x: 232 + extA * 44, y: 192 + extA * 40 };
    const kneeBack: Joint = { x: 194 + extB * 38, y: 192 + extB * 34 };
    const footBack: Joint = { x: 232 + extB * 44, y: 192 + extB * 40 };

    const handFront: Joint = { x: 128 - extB * 44, y: 184 + extB * 44 };
    const handBack: Joint = { x: 128 - extA * 44, y: 184 + extA * 44 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, kneeBack, 13 * limbScale, '#1E293B')}
        {drawLimb(kneeBack, footBack, 11 * limbScale, '#334155', '#94A3B8')}
        {drawLimb(shoulder, handBack, 9 * limbScale, '#B57F58')}
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 2} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={(shoulder.x + hip.x) / 2} y={232} rx={18} ry={10} active={has('core')} pulse={pulse} />
        {drawLimb(hip, kneeFront, 14 * limbScale, '#334155')}
        {drawLimb(kneeFront, footFront, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={kneeFront} width={8.5} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulder, handFront, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'womens_heel_touches') {
    const side = Math.sin(t * 1.5 * Math.PI * 2);
    const shoulderL: Joint = { x: 148 + side * 14, y: 174 + Math.max(0, -side) * 10 };
    const shoulderR: Joint = { x: 212 + side * 14, y: 174 + Math.max(0, side) * 10 };
    const head: Joint = { x: 180 + side * 10, y: 148 };
    const hipL: Joint = { x: 162, y: 220 };
    const hipR: Joint = { x: 198, y: 220 };
    const kneeL: Joint = { x: 146, y: 188 };
    const footL: Joint = { x: 144, y: 244 };
    const kneeR: Joint = { x: 214, y: 188 };
    const footR: Joint = { x: 216, y: 244 };
    const handL: Joint = { x: 136 + side * 16, y: 222 + Math.max(0, -side) * 16 };
    const handR: Joint = { x: 224 + side * 16, y: 222 + Math.max(0, side) * 16 };

    return (
      <g>
        <rect x="64" y="248" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1={180 + side * 6} y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={165} y={196} rx={10} ry={14} active={has('core')} pulse={pulse} />
        <HeatNode x={195} y={196} rx={10} ry={14} active={has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulderL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'womens_pelvic_tilts') {
    const cycle = (t * 0.65) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const head: Joint = { x: 88, y: 234 };
    const shoulder: Joint = { x: 118, y: 239 };
    const midSpine: Joint = { x: 152, y: 234 + p * 6 };
    const hip: Joint = { x: 184, y: 239 - p * 10 };
    const knee: Joint = { x: 228, y: 192 };
    const foot: Joint = { x: 252, y: 246 };
    const hand: Joint = { x: 168, y: 245 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path
          d={`M ${shoulder.x} ${shoulder.y} Q ${midSpine.x} ${midSpine.y} ${hip.x} ${hip.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={22 * limbScale}
          strokeLinecap="round"
        />
        <path
          d={`M ${shoulder.x + 2} ${shoulder.y - 3} Q ${midSpine.x} ${midSpine.y - 3} ${hip.x - 2} ${hip.y - 3}`}
          fill="none"
          stroke={outfitHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <HeatNode x={hip.x - 8} y={hip.y - 4} rx={15} ry={10} active={has('core') || has('glutes') || has('back')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(shoulder, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'womens_butterfly_pose') {
    const flutter = (1 - Math.cos(t * 2.4)) / 2;
    const shoulderL: Joint = { x: 158, y: 164 };
    const shoulderR: Joint = { x: 202, y: 164 };
    const hipL: Joint = { x: 162, y: 224 };
    const hipR: Joint = { x: 198, y: 224 };
    const head: Joint = { x: 180, y: 134 };

    const kneeL: Joint = { x: 120, y: 230 + flutter * 11 };
    const kneeR: Joint = { x: 240, y: 230 + flutter * 11 };
    const footCenter: Joint = { x: 180, y: 244 };
    const elbowL: Joint = { x: 148, y: 200 };
    const elbowR: Joint = { x: 212, y: 200 };
    const handL: Joint = { x: 173, y: 240 };
    const handR: Joint = { x: 187, y: 240 };

    return (
      <g>
        <circle cx="180" cy="196" r={38 + flutter * 16} fill="#22D3EE" opacity={0.14 - flutter * 0.04} />
        <rect x="68" y="248" width="224" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={shoulderL.y + 4} x2="180" y2={hipL.y - 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={224} rx={18} ry={10} active={has('glutes') || has('core')} pulse={pulse} />
        {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
        {drawLimb(kneeL, footCenter, 12 * limbScale, '#475569', outfitHex)}
        {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
        {drawLimb(kneeR, footCenter, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hipL} b={kneeL} width={8.5} active={has('quads')} pulse={pulse} />
        <HeatSegment a={hipR} b={kneeR} width={8.5} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'womens_legs_up_wall') {
    const breathe = (1 - Math.cos(t * 1.1)) / 2;
    const head: Joint = { x: 112, y: 234 - breathe * 1.5 };
    const shoulder: Joint = { x: 142, y: 238 - breathe * 2 };
    const hip: Joint = { x: 214, y: 238 };
    const knee: Joint = { x: 222, y: 158 };
    const foot: Joint = { x: 224, y: 84 };
    const hand: Joint = { x: 178, y: 226 - breathe * 3 };

    return (
      <g>
        <circle cx="180" cy="176" r={36 + breathe * 18} fill="#22D3EE" opacity={0.14 - breathe * 0.05} />
        {/* Restorative wall */}
        <rect x="234" y="56" width="12" height="196" rx="4" fill="#1F2937" stroke="#334155" strokeWidth="1.5" />
        <rect x="58" y="248" width="204" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 2} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={hip.x} y={hip.y - 4} rx={12} ry={10} active={has('glutes') || has('back')} pulse={pulse} />
        {drawLimb(hip, knee, 14 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={knee} b={foot} width={8} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulder, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  // 30-Min Express Combos: 11 dedicated SVG postures + heatmaps
  if (exerciseId === 'express_wide_pushups') {
    const cycle = (t * 0.72) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const foot: Joint = { x: 86, y: 246 };
    const hip: Joint = { x: 166 + p * 2, y: 215 + p * 21 };
    const shoulder: Joint = { x: 244 + p * 4, y: 186 + p * 38 };
    const head: Joint = { x: 268 + p * 5, y: 173 + p * 40 };
    const hand: Joint = { x: 256, y: 247 };
    const elbow: Joint = { x: 246 - p * 26, y: 216 + p * 8 };
    const knee: Joint = { x: (foot.x + hip.x) / 2, y: (foot.y + hip.y) / 2 };

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 13 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11 * limbScale, '#334155', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 8} y1={hip.y - 3} x2={shoulder.x - 4} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={shoulder.x - 10} y={shoulder.y + 6} rx={14} ry={9} active={has('chest')} pulse={pulse} />
        <HeatSegment a={shoulder} b={hip} width={11} active={has('core')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 11 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={8.5} active={has('arms')} pulse={pulse} />
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_pike_pushups') {
    const cycle = (t * 0.65) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const foot: Joint = { x: 96, y: 247 };
    const knee: Joint = { x: 132, y: 186 };
    const hip: Joint = { x: 168, y: 120 + p * 8 };
    const shoulder: Joint = { x: 224 + p * 6, y: 174 + p * 26 };
    const head: Joint = { x: 244 + p * 8, y: 198 + p * 28 };
    const hand: Joint = { x: 248, y: 247 };
    const elbow: Joint = { x: 228 - p * 14, y: 212 + p * 14 };

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 13 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11.5 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y + 4} x2={shoulder.x - 4} y2={shoulder.y - 2} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={shoulder.x} y={shoulder.y} rx={10} ry={10} active={has('shoulders') || has('chest')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatSegment a={shoulder} b={elbow} width={8.5} active={has('arms')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_shoulder_taps') {
    const tap = Math.sin(t * 1.4 * Math.PI * 2);
    const liftArm = Math.max(0, Math.abs(tap));
    const foot: Joint = { x: 86, y: 247 };
    const knee: Joint = { x: 126, y: 231 };
    const hip: Joint = { x: 166, y: 215 };
    const shoulder: Joint = { x: 242, y: 186 };
    const head: Joint = { x: 268, y: 173 };
    const plantedHand: Joint = { x: 248, y: 247 };
    const tapHand: Joint = { x: 248 - liftArm * 12, y: 247 - liftArm * 56 };

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 13 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11.5 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 6} y1={hip.y - 3} x2={shoulder.x - 4} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('core')} pulse={pulse} />
        {drawLimb(shoulder, plantedHand, 10 * limbScale, '#C98D66', '#94A3B8')}
        {drawLimb(shoulder, tapHand, 10 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders') || has('arms')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_plank_jacks') {
    const jack = (1 - Math.cos(((t * 1.8) % 1) * Math.PI * 2)) / 2;
    const hopY = -Math.sin(jack * Math.PI) * 10;
    const footA: Joint = { x: 88 - jack * 10, y: 247 + hopY };
    const footB: Joint = { x: 96 + jack * 14, y: 244 + hopY };
    const hip: Joint = { x: 168, y: 214 + hopY * 0.4 };
    const shoulder: Joint = { x: 242, y: 186 };
    const head: Joint = { x: 268, y: 173 };
    const hand: Joint = { x: 248, y: 247 };

    return (
      <g>
        <rect x="64" y="250" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, footA, 12.5 * limbScale, '#1E293B', '#94A3B8')}
        {drawLimb(hip, footB, 13 * limbScale, '#334155', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 6} y1={hip.y - 3} x2={shoulder.x - 4} y2={shoulder.y + 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={13} active={has('core')} pulse={pulse} />
        <HeatSegment a={hip} b={footB} width={7} active={has('calves')} pulse={pulse} />
        {drawLimb(shoulder, hand, 10.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={9} ry={9} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_flutter_kicks') {
    const k = Math.sin(t * 6.5);
    const lLift = Math.max(0, k) * 26;
    const rLift = Math.max(0, -k) * 26;
    const head: Joint = { x: 84, y: 226 };
    const shoulder: Joint = { x: 114, y: 236 };
    const hip: Joint = { x: 178, y: 240 };
    const footL: Joint = { x: 268, y: 234 - lLift };
    const footR: Joint = { x: 268, y: 234 - rLift };
    const hand: Joint = { x: 174, y: 246 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, footL, 12.5 * limbScale, '#1E293B', '#94A3B8')}
        {drawLimb(hip, footR, 13 * limbScale, '#334155', outfitHex)}
        <HeatSegment a={hip} b={footR} width={8.5} active={has('quads')} pulse={pulse} />
        <line x1={shoulder.x} y1={shoulder.y} x2={hip.x} y2={hip.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={shoulder.x + 2} y1={shoulder.y - 3} x2={hip.x - 4} y2={hip.y - 3} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={(shoulder.x + hip.x) / 2} y={233} rx={18} ry={10} active={has('core')} pulse={pulse} />
        {drawLimb(shoulder, hand, 9 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={-1} />
      </g>
    );
  }

  if (exerciseId === 'express_superman_hold') {
    const cycle = (t * 0.55) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const lift = 6 + p * 18;
    const hip: Joint = { x: 168, y: 242 };
    const shoulder: Joint = { x: 222, y: 236 - lift };
    const head: Joint = { x: 248, y: 222 - lift * 1.15 };
    const hand: Joint = { x: 286, y: 214 - lift * 1.35 };
    const knee: Joint = { x: 120, y: 238 - lift * 0.6 };
    const foot: Joint = { x: 76, y: 228 - lift * 1.15 };

    return (
      <g>
        <rect x="58" y="248" width="244" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 13.5 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11.5 * limbScale, '#475569', outfitHex)}
        <path
          d={`M ${hip.x} ${hip.y} Q 196 244 ${shoulder.x} ${shoulder.y}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={21 * limbScale}
          strokeLinecap="round"
        />
        <HeatNode x={190} y={232 - lift * 0.4} rx={20} ry={10} active={has('back') || has('glutes')} pulse={pulse} />
        {drawLimb(shoulder, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_side_planks') {
    const breath = Math.sin(t * 2.2) * 2.5;
    const foot: Joint = { x: 88, y: 245 };
    const knee: Joint = { x: 130, y: 222 - breath * 0.4 };
    const hip: Joint = { x: 174, y: 198 - breath };
    const shoulder: Joint = { x: 236, y: 170 - breath * 0.6 };
    const head: Joint = { x: 264, y: 158 - breath * 0.6 };
    const elbow: Joint = { x: 236, y: 244 };
    const forearmHand: Joint = { x: 264, y: 244 };
    const topHand: Joint = { x: 228, y: 108 - breath };

    return (
      <g>
        <rect x="64" y="248" width="232" height="8" rx="4" fill="#1A212E" stroke="#2D3748" strokeWidth="1" />
        {drawLimb(hip, knee, 13.5 * limbScale, '#334155')}
        {drawLimb(knee, foot, 11.5 * limbScale, '#475569', outfitHex)}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={22 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y + 4} x2={shoulder.x - 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={(hip.x + shoulder.x) / 2} y={(hip.y + shoulder.y) / 2 + 5} rx={18} ry={10} active={has('core') || has('glutes')} pulse={pulse} />
        {drawLimb(shoulder, elbow, 10.5 * limbScale, '#D69E76')}
        {drawLimb(elbow, forearmHand, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulder, topHand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulder.x} y={shoulder.y} rx={8.5} ry={8.5} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="14.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={14.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_split_squats') {
    const cycle = (t * 0.65) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const drop = p * 36;
    const hip: Joint = { x: 178, y: 158 + drop };
    const shoulder: Joint = { x: 180, y: 102 + drop };
    const head: Joint = { x: 184, y: 74 + drop };
    const frontKnee: Joint = { x: 214 + p * 8, y: 204 + p * 6 };
    const frontFoot: Joint = { x: 218, y: 252 };
    const backKnee: Joint = { x: 140, y: 204 + p * 36 };
    const backFoot: Joint = { x: 112, y: 250 };
    const hand: Joint = { x: 180, y: 144 + drop };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="84" ry="9" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, backKnee, 13 * limbScale, '#1E293B')}
        {drawLimb(backKnee, backFoot, 11 * limbScale, '#334155', '#94A3B8')}
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={hip.x} y={hip.y} rx={12} ry={9} active={has('glutes') || has('core')} pulse={pulse} />
        {drawLimb(hip, frontKnee, 14 * limbScale, '#334155')}
        {drawLimb(frontKnee, frontFoot, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={frontKnee} width={10} active={has('quads')} pulse={pulse} />
        {drawLimb(shoulder, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_wall_sit') {
    const breath = Math.sin(t * 2.1) * 1.5;
    const hip: Joint = { x: 142, y: 196 };
    const shoulder: Joint = { x: 142, y: 136 + breath * 0.5 };
    const head: Joint = { x: 144, y: 106 + breath * 0.5 };
    const knee: Joint = { x: 208, y: 196 };
    const foot: Joint = { x: 210, y: 252 };
    const hand: Joint = { x: 194, y: 146 };

    return (
      <g>
        <rect x="116" y="50" width="12" height="206" rx="4" fill="#1F2937" stroke="#334155" strokeWidth="1.5" />
        <ellipse cx="180" cy="258" rx="64" ry="8" fill="#090B0F" opacity="0.7" />
        {drawLimb(hip, knee, 14.5 * limbScale, '#334155')}
        {drawLimb(knee, foot, 12 * limbScale, '#475569', outfitHex)}
        <HeatSegment a={hip} b={knee} width={11} active={has('quads')} pulse={pulse} />
        <HeatNode x={hip.x} y={hip.y} rx={12} ry={9} active={has('glutes')} pulse={pulse} />
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} stroke="#1E293B" strokeWidth={24 * limbScale} strokeLinecap="round" />
        <line x1={hip.x + 4} y1={hip.y - 4} x2={shoulder.x + 4} y2={shoulder.y + 4} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatSegment a={hip} b={shoulder} width={10} active={has('core')} pulse={pulse} />
        {drawLimb(shoulder, hand, 9.5 * limbScale, '#D69E76', outfitHex)}
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={1} />
      </g>
    );
  }

  if (exerciseId === 'express_wall_angels') {
    const cycle = (t * 0.55) % 1;
    const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
    const shoulderL: Joint = { x: 158, y: 102 };
    const shoulderR: Joint = { x: 202, y: 102 };
    const hipL: Joint = { x: 168, y: 158 };
    const hipR: Joint = { x: 192, y: 158 };
    const head: Joint = { x: 180, y: 74 };
    const elbowL: Joint = { x: 126 + p * 8, y: 106 - p * 36 };
    const elbowR: Joint = { x: 234 - p * 8, y: 106 - p * 36 };
    const handL: Joint = { x: 122 + p * 14, y: 72 - p * 36 };
    const handR: Joint = { x: 238 - p * 14, y: 72 - p * 36 };

    return (
      <g>
        <rect x="136" y="48" width="88" height="206" rx="10" fill="#121824" stroke="#253042" strokeWidth="1" opacity="0.55" />
        <ellipse cx="180" cy="258" rx="54" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1={106} x2="180" y2={154} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180} y={118} rx={16} ry={12} active={has('back') || has('core')} pulse={pulse} />
        {drawLimb(hipL, { x: 166, y: 252 }, 13.5 * limbScale, '#334155', outfitHex)}
        {drawLimb(hipR, { x: 194, y: 252 }, 13.5 * limbScale, '#334155', outfitHex)}
        {drawLimb(shoulderL, elbowL, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowL, handL, 9 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, elbowR, 9.5 * limbScale, '#D69E76')}
        {drawLimb(elbowR, handR, 9 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  if (exerciseId === 'express_thoracic_twists') {
    const twist = Math.sin(t * 1.45);
    const hipL: Joint = { x: 166, y: 158 };
    const hipR: Joint = { x: 194, y: 158 };
    const shoulderL: Joint = { x: 156 + twist * 12, y: 102 };
    const shoulderR: Joint = { x: 204 + twist * 12, y: 102 };
    const head: Joint = { x: 180 + twist * 7, y: 74 };
    const handL: Joint = { x: 122 + twist * 22, y: 98 - Math.max(0, -twist) * 26 };
    const handR: Joint = { x: 238 + twist * 22, y: 98 - Math.max(0, twist) * 26 };

    return (
      <g>
        <ellipse cx="180" cy="258" rx="54" ry="8" fill="#090B0F" opacity="0.7" />
        <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <line x1={180 + twist * 6} y1={106} x2="180" y2={154} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
        <HeatNode x={180 + twist * 4} y={128} rx={15} ry={14} active={has('back') || has('core')} pulse={pulse} />
        {drawLimb(hipL, { x: 166, y: 252 }, 13.5 * limbScale, '#334155', outfitHex)}
        {drawLimb(hipR, { x: 194, y: 252 }, 13.5 * limbScale, '#334155', outfitHex)}
        {drawLimb(shoulderL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
        {drawLimb(shoulderR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
        <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
        <circle cx={head.x} cy={head.y} r="15.5" fill="#D69E76" />
        <HairCap cx={head.x} cy={head.y} r={15.5} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
      </g>
    );
  }

  // Default: Jumping Jacks
  const cycle = (t * 1.15) % 1;
  const p = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
  const hop = -Math.sin(p * Math.PI) * 12;

  const hipL: Joint = { x: 168, y: 158 + hop };
  const hipR: Joint = { x: 192, y: 158 + hop };
  const shoulderL: Joint = { x: 158, y: 102 + hop };
  const shoulderR: Joint = { x: 202, y: 102 + hop };
  const head: Joint = { x: 180, y: 74 + hop };

  const kneeSpread = 12 + p * 22;
  const footSpread = 12 + p * 38;
  const kneeL: Joint = { x: 180 - kneeSpread, y: 205 + hop * 0.6 };
  const footL: Joint = { x: 180 - footSpread, y: 252 + hop * 0.3 };
  const kneeR: Joint = { x: 180 + kneeSpread, y: 205 + hop * 0.6 };
  const footR: Joint = { x: 180 + footSpread, y: 252 + hop * 0.3 };

  const armDeg = 100 - p * 172;
  const armRad = (armDeg * Math.PI) / 180;
  const armLen = 54;
  const handL: Joint = { x: shoulderL.x - Math.cos(armRad) * armLen, y: shoulderL.y + Math.sin(armRad) * armLen };
  const handR: Joint = { x: shoulderR.x + Math.cos(armRad) * armLen, y: shoulderR.y + Math.sin(armRad) * armLen };
  const elbowL: Joint = { x: (shoulderL.x + handL.x) / 2 - 4 * Math.sin(p * Math.PI), y: (shoulderL.y + handL.y) / 2 };
  const elbowR: Joint = { x: (shoulderR.x + handR.x) / 2 + 4 * Math.sin(p * Math.PI), y: (shoulderR.y + handR.y) / 2 };

  return (
    <g>
      <ellipse cx="180" cy="258" rx={58 + p * 26} ry="9" fill="#090B0F" opacity="0.7" />
      <path d={`M ${shoulderL.x} ${shoulderL.y} L ${shoulderR.x} ${shoulderR.y} L ${hipR.x} ${hipR.y} L ${hipL.x} ${hipL.y} Z`} fill="#1E293B" stroke="#334155" strokeWidth="2" />
      <line x1="180" y1={106 + hop} x2="180" y2={154 + hop} stroke={outfitHex} strokeWidth="3" strokeLinecap="round" />
      <HeatNode x={180} y={134 + hop} rx={13} ry={16} active={has('core')} pulse={pulse} />
      {drawLimb(hipL, kneeL, 14 * limbScale, '#334155')}
      {drawLimb(kneeL, footL, 12 * limbScale, '#475569', outfitHex)}
      {drawLimb(hipR, kneeR, 14 * limbScale, '#334155')}
      {drawLimb(kneeR, footR, 12 * limbScale, '#475569', outfitHex)}
      {/* Full-body muscle heatmap */}
      <HeatSegment a={hipL} b={kneeL} width={9} active={has('quads')} pulse={pulse} />
      <HeatSegment a={hipR} b={kneeR} width={9} active={has('quads')} pulse={pulse} />
      <HeatSegment a={kneeL} b={footL} width={7} active={has('calves')} pulse={pulse} />
      <HeatSegment a={kneeR} b={footR} width={7} active={has('calves')} pulse={pulse} />
      {drawLimb(shoulderL, elbowL, 10 * limbScale, '#D69E76')}
      {drawLimb(elbowL, handL, 9.5 * limbScale, '#D69E76', outfitHex)}
      {drawLimb(shoulderR, elbowR, 10 * limbScale, '#D69E76')}
      {drawLimb(elbowR, handR, 9.5 * limbScale, '#D69E76', outfitHex)}
      <HeatNode x={shoulderL.x} y={shoulderL.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
      <HeatNode x={shoulderR.x} y={shoulderR.y} rx={8} ry={8} active={has('shoulders')} pulse={pulse} />
      <HeatSegment a={shoulderL} b={elbowL} width={7} active={has('arms')} pulse={pulse} />
      <HeatSegment a={shoulderR} b={elbowR} width={7} active={has('arms')} pulse={pulse} />
      <circle cx={head.x} cy={head.y} r="16" fill="#D69E76" />
      <HairCap cx={head.x} cy={head.y} r={16} hairstyle={customization.hairstyle} outfitHex={outfitHex} dir={0} />
    </g>
  );
}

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
}: AnimatedTrainerProps) {
  const [animTime, setAnimTime] = useState(0);
  const [cameraAngle, setCameraAngle] = useState(() =>
    FRONT_NATIVE_EXERCISES.has(exerciseId) ? 0 : 270,
  );
  const [isRotationPaused, setIsRotationPaused] = useState(false);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    setCameraAngle(FRONT_NATIVE_EXERCISES.has(exerciseId) ? 0 : 270);
  }, [exerciseId]);

  useEffect(() => {
    let raf = 0;
    const step = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
        if (!isPaused) {
          setAnimTime((prev) => prev + dt);
        }
        if (!isRotationPaused && !isStageLocked) {
          setCameraAngle((prev) => (prev + dt * 28) % 360);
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
  const isFrontNative =
    isStageLocked || isDanceParty || visualState === 'explaining' || FRONT_NATIVE_EXERCISES.has(exerciseId);

  let useOrthogonal = false;
  let viewYawDeg = 0;
  let isMirrored = false;
  let isRearArc = false;

  if (isDanceParty) {
    viewYawDeg = !isRotationPaused ? Math.sin(animTime * 0.9) * 14 : 0;
  } else if (normAngle <= 45 || normAngle >= 315) {
    // Front quadrant
    useOrthogonal = !isFrontNative;
    viewYawDeg = normAngle > 180 ? normAngle - 360 : normAngle;
  } else if (normAngle <= 135) {
    // Right side quadrant
    useOrthogonal = isFrontNative;
    viewYawDeg = normAngle - 90;
  } else if (normAngle <= 225) {
    // Rear quadrant
    useOrthogonal = !isFrontNative;
    viewYawDeg = normAngle - 180;
    isMirrored = true;
    isRearArc = true;
  } else {
    // Left side quadrant (225°..315° -> Left Side Profile at 270°)
    useOrthogonal = isFrontNative;
    viewYawDeg = normAngle - 270;
    isMirrored = true;
  }

  const rad = (normAngle * Math.PI) / 180;
  const orbitDotX = 180 + Math.sin(rad) * 108;
  const orbitDotY = 258 + Math.cos(rad) * 14;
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

        <button
          type="button"
          onClick={onOpenCustomize}
          className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-[#161C28] px-3 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#C6FF00]/50 hover:text-[#F2F5F8] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
        >
          <Palette className="h-3.5 w-3.5 text-[#C6FF00]" />
          <span>{customizeLabel}</span>
          {!isPro && <Lock className="h-3 w-3 text-[#9CA3AF]" aria-hidden="true" />}
        </button>
      </div>

      {/* Main Character Stage (Tap anywhere on the animated trainer to pause/resume rotation) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center justify-center px-4 pb-1 pt-1">
        <button
          type="button"
          onClick={handleToggleRotation}
          disabled={isStageLocked}
          aria-pressed={!isRotationPaused}
          aria-label={isRotationPaused ? rotationLockedBadge : rotationAutoBadge}
          title={rotationTapHint}
          className={`group relative flex w-full items-center justify-center rounded-2xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
            isStageLocked ? 'cursor-default' : 'cursor-pointer hover:bg-white/[0.02]'
          }`}
        >
          <svg
            viewBox="0 0 360 280"
            className={`h-[224px] w-full sm:h-[268px] lg:h-[285px] transition-opacity ${
              isStageLocked ? 'opacity-20 blur-[2px] pointer-events-none' : ''
            }`}
            role="img"
            aria-label={
              isStageLocked
                ? lockedTitle ?? 'Pro subscription required'
                : visualState === 'explaining'
                  ? 'Trainer speaking posture tips'
                  : `Trainer demonstrating ${exerciseId}`
            }
          >
            <defs>
              <linearGradient id="muscle-heat-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF3B1F" />
                <stop offset="100%" stopColor="#FF8A00" />
              </linearGradient>
              <filter id="muscle-heat-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* 360° Studio Turntable Orbit Ring */}
            <ellipse
              cx="180"
              cy="258"
              rx="108"
              ry="14"
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <circle cx="180" cy="272" r="2" fill="rgba(255,255,255,0.22)" />
            <circle cx="180" cy="244" r="2" fill="rgba(255,255,255,0.16)" />
            <circle cx="72" cy="258" r="2" fill="rgba(255,255,255,0.18)" />
            <circle cx="288" cy="258" r="2" fill="rgba(255,255,255,0.18)" />
            <circle
              cx={orbitDotX}
              cy={orbitDotY}
              r="4.2"
              fill={isRotationPaused ? '#FBBF24' : stageAccent}
              stroke="#090B0F"
              strokeWidth="1.2"
            />

            <g
              style={{
                transformOrigin: '180px 150px',
                transform: `perspective(860px) rotateY(${viewYawDeg.toFixed(1)}deg)`,
                opacity: isRearArc ? 0.92 : 1,
              }}
            >
              <g transform={isMirrored ? 'translate(360, 0) scale(-1, 1)' : undefined}>
                <CoachAvatarContext.Provider
                  value={{
                    selfieAvatar: customization.selfieAvatar ?? null,
                    selfieZoom: customization.selfieZoom ?? 1,
                    isSpeaking: telemetry.active && !isMuted && !isStageLocked,
                    voiceLevel: telemetry.level,
                  }}
                >
                  {isDanceParty ? (
                    <FreestyleDanceTrainerView
                      telemetry={telemetry}
                      t={animTime}
                      bpm={activeBeatBpm}
                      customization={customization}
                      outfitHex={outfitHex}
                    />
                  ) : isStageLocked || visualState === 'explaining' ? (
                    useOrthogonal && !isStageLocked ? (
                      <OrthogonalTrainerView
                        isExplaining={true}
                        exerciseId={exerciseId}
                        activeMuscles={activeMuscles}
                        customization={customization}
                        outfitHex={outfitHex}
                        t={animTime}
                      />
                    ) : (
                      <ExplainingTrainerView
                        telemetry={
                          isStageLocked ? { active: false, level: 0, viseme: 'rest', charRatio: 0 } : telemetry
                        }
                        t={isStageLocked ? 0 : animTime}
                        customization={customization}
                        outfitHex={outfitHex}
                      />
                    )
                  ) : useOrthogonal ? (
                    <OrthogonalTrainerView
                      isExplaining={false}
                      exerciseId={exerciseId}
                      activeMuscles={activeMuscles}
                      customization={customization}
                      outfitHex={outfitHex}
                      t={animTime}
                    />
                  ) : (
                    <WorkoutTrainerView
                      exerciseId={exerciseId}
                      activeMuscles={activeMuscles}
                      customization={customization}
                      outfitHex={outfitHex}
                      t={animTime}
                    />
                  )}
                </CoachAvatarContext.Provider>
              </g>
            </g>
          </svg>
        </button>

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
          {/* Mini Mouth-Sync Indicator Icon */}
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

          {/* 14-Bar Real-Time Voice Wave */}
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

        {/* Muscle Heatmap Active Indicator */}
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
