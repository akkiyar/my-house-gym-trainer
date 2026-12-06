import { createContext, useContext, useId } from 'react';
import { CoachHairstyle } from '../types/workout';

export interface CoachAvatarContextValue {
  selfieAvatar: string | null;
  selfieZoom: number;
  isSpeaking: boolean;
  voiceLevel: number;
}

export const CoachAvatarContext = createContext<CoachAvatarContextValue>({
  selfieAvatar: null,
  selfieZoom: 1,
  isSpeaking: false,
  voiceLevel: 0,
});

export function HairCap({
  cx,
  cy,
  r = 16,
  hairstyle,
  outfitHex,
  dir = 0,
}: {
  cx: number;
  cy: number;
  r?: number;
  hairstyle: CoachHairstyle;
  outfitHex: string;
  dir?: -1 | 0 | 1;
}) {
  const { selfieAvatar, selfieZoom, isSpeaking, voiceLevel } = useContext(CoachAvatarContext);
  const rawId = useId();
  const clipId = `coach-head-clip-${rawId.replace(/:/g, '')}`;

  if (selfieAvatar) {
    const zoom = Math.max(1, Math.min(2.2, selfieZoom || 1));
    const earSign = dir === -1 ? -1 : 1;
    const barMultipliers = [0.55, 1.0, 0.7];

    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={r} />
          </clipPath>
        </defs>

        {/* Voice-reactive aura ring when speaking */}
        {isSpeaking && (
          <circle
            cx={cx}
            cy={cy}
            r={r + 1.6}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={1.2 + voiceLevel * 1.1}
            opacity={0.55 + voiceLevel * 0.4}
          />
        )}

        {/* Base circular avatar container */}
        <circle cx={cx} cy={cy} r={r} fill="#151B26" />

        {/* Clipped Live Selfie inside Coach Head Circle */}
        <image
          href={selfieAvatar}
          x={cx - r * zoom}
          y={cy - r * zoom}
          width={r * 2 * zoom}
          height={r * 2 * zoom}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />

        {/* Subtle Avatar Border */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={isSpeaking ? '#C6FF00' : '#38BDF8'}
          strokeWidth={isSpeaking ? 1.4 : 1.1}
          opacity="0.9"
        />

        {/* Blue Sweatband over forehead */}
        <path
          d={`M ${cx - r * 0.92} ${cy - r * 0.42} Q ${cx} ${cy - r * 0.62} ${cx + r * 0.92} ${cy - r * 0.42}`}
          fill="none"
          stroke="#38BDF8"
          strokeWidth={Math.max(2.8, r * 0.22)}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r * 0.52} ${cy - r * 0.51} Q ${cx} ${cy - r * 0.58} ${cx + r * 0.52} ${cy - r * 0.51}`}
          fill="none"
          stroke="#BAE6FD"
          strokeWidth={Math.max(0.9, r * 0.06)}
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Wireless Coach Headset */}
        <circle
          cx={cx + earSign * r * 0.96}
          cy={cy + r * 0.04}
          r={Math.max(2.2, r * 0.17)}
          fill="#0F172A"
          stroke="#38BDF8"
          strokeWidth="1.1"
        />
        <path
          d={`M ${cx + earSign * r * 0.92} ${cy + r * 0.14} Q ${cx + earSign * r * 0.72} ${cy + r * 0.66} ${cx + earSign * r * 0.22} ${cy + r * 0.68}`}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={Math.max(1.2, r * 0.09)}
          strokeLinecap="round"
        />
        <circle
          cx={cx + earSign * r * 0.2}
          cy={cy + r * 0.68}
          r={Math.max(1.6, r * 0.12)}
          fill={isSpeaking ? '#C6FF00' : '#38BDF8'}
        />

        {/* Animated Talking / Voice Indicator over lower edge */}
        {isSpeaking && (
          <g>
            <rect
              x={cx - r * 0.34}
              y={cy + r * 0.56}
              width={r * 0.68}
              height={r * 0.32}
              rx={r * 0.16}
              fill="#090B0F"
              fillOpacity="0.85"
              stroke="#38BDF8"
              strokeWidth="0.8"
            />
            {barMultipliers.map((mult, idx) => {
              const barH = Math.max(r * 0.08, r * (0.1 + voiceLevel * 0.16 * mult));
              const bx = cx + (idx - 1) * (r * 0.16);
              return (
                <line
                  key={idx}
                  x1={bx}
                  y1={cy + r * 0.72 - barH / 2}
                  x2={bx}
                  y2={cy + r * 0.72 + barH / 2}
                  stroke="#C6FF00"
                  strokeWidth={Math.max(1.1, r * 0.08)}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}
      </g>
    );
  }

  return (
    <g>
      {hairstyle === 'ponytail' && (
        <path
          d={
            dir === 1
              ? `M ${cx - r * 0.7} ${cy - r * 0.5} Q ${cx - r * 1.5} ${cy - r * 0.7} ${cx - r * 1.3} ${cy + r * 0.55}`
              : dir === -1
                ? `M ${cx + r * 0.7} ${cy - r * 0.5} Q ${cx + r * 1.5} ${cy - r * 0.7} ${cx + r * 1.3} ${cy + r * 0.55}`
                : `M ${cx + r * 0.55} ${cy - r * 0.8} Q ${cx + r * 1.45} ${cy - r * 0.9} ${cx + r * 1.3} ${cy + r * 0.25}`
          }
          fill="none"
          stroke="#141821"
          strokeWidth={r * 0.55}
          strokeLinecap="round"
        />
      )}
      {hairstyle === 'crop' && (
        <path
          d={`M ${cx - r * 0.95} ${cy - r * 0.35} Q ${cx} ${cy - r * 1.55} ${cx + r * 0.95} ${cy - r * 0.35}`}
          fill="#141821"
        />
      )}
      {hairstyle === 'buzz' ? (
        <path
          d={`M ${cx - r * 0.88} ${cy - r * 0.38} Q ${cx} ${cy - r * 1.22} ${cx + r * 0.88} ${cy - r * 0.38}`}
          fill="#141821"
        />
      ) : (
        <path
          d={`M ${cx - r * 0.95} ${cy - r * 0.35} Q ${cx} ${cy - r * 1.38} ${cx + r * 0.95} ${cy - r * 0.35}`}
          fill="#141821"
        />
      )}
      <line
        x1={cx - r * 0.82}
        y1={cy - r * 0.32}
        x2={cx + r * 0.82}
        y2={cy - r * 0.28}
        stroke={outfitHex}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </g>
  );
}
