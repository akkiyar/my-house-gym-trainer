import { ChangeEvent, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Camera, RotateCcw, ShieldCheck, Video, X, ZoomIn } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import {
  CoachCustomization,
  CoachGender,
  CoachHairstyle,
  CoachOutfitColor,
  LanguageCode,
} from '../types/workout';

interface CustomizeCoachDrawerProps {
  isOpen: boolean;
  language: LanguageCode;
  customization: CoachCustomization;
  onChange: (next: CoachCustomization) => void;
  onClose: () => void;
}

const AVATAR_SIZE = 256;

export function CustomizeCoachDrawer({
  isOpen,
  language,
  customization,
  onChange,
  onClose,
}: CustomizeCoachDrawerProps) {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const captureInputRef = useRef<HTMLInputElement | null>(null);
  const rawPreviewId = useId();
  const previewClipId = `drawer-selfie-clip-${rawPreviewId.replace(/:/g, '')}`;

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen((prev) => (prev ? false : prev));
    setIsStartingCamera((prev) => (prev ? false : prev));
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopCameraStream();
      setCameraError((prev) => (prev !== null ? null : prev));
    }
    return () => {
      stopCameraStream();
    };
  }, [isOpen, stopCameraStream]);

  useEffect(() => {
    if (isCameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {
        // autoplay may resolve lazily
      });
    }
  }, [isCameraOpen]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const selfieAvatar = customization.selfieAvatar ?? null;
  const selfieZoom = Math.max(1, Math.min(2.2, customization.selfieZoom ?? 1));

  const handleOpenLiveCamera = async () => {
    setCameraError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraError(pack.ui.selfieCameraError);
      return;
    }

    stopCameraStream();
    setIsStartingCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 480 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      setIsStartingCamera(false);
    } catch {
      stopCameraStream();
      setCameraError(pack.ui.selfieCameraError);
    }
  };

  const handleTakeSelfie = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const side = Math.min(vw, vh);
    const sx = (vw - side) / 2;
    const sy = (vh - side) / 2;

    // Mirror horizontally to match natural front-camera preview
    ctx.save();
    ctx.translate(AVATAR_SIZE, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    stopCameraStream();
    onChange({
      ...customization,
      selfieAvatar: dataUrl,
      selfieZoom: customization.selfieZoom ?? 1,
    });
  };

  const handleCameraCaptureInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const side = Math.min(iw, ih);
        const sx = (iw - side) / 2;
        const sy = (ih - side) / 2;

        ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        setCameraError(null);
        stopCameraStream();
        onChange({
          ...customization,
          selfieAvatar: dataUrl,
          selfieZoom: customization.selfieZoom ?? 1,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleResetToDefaultCoach = () => {
    stopCameraStream();
    setCameraError(null);
    onChange({
      ...customization,
      selfieAvatar: null,
      selfieZoom: 1,
    });
  };

  const genders: { key: CoachGender; label: string }[] = [
    { key: 'male', label: pack.ui.genderMale },
    { key: 'female', label: pack.ui.genderFemale },
  ];

  const outfitColors: { key: CoachOutfitColor; label: string; swatch: string }[] = [
    { key: 'neon_green', label: pack.ui.colorNeonGreen, swatch: '#C6FF00' },
    { key: 'electric_blue', label: pack.ui.colorElectricBlue, swatch: '#38BDF8' },
    { key: 'crimson_red', label: pack.ui.colorCrimsonRed, swatch: '#FB7185' },
  ];

  const hairstyles: { key: CoachHairstyle; label: string }[] = [
    { key: 'fade', label: pack.ui.hairFade },
    { key: 'ponytail', label: pack.ui.hairPonytail },
    { key: 'buzz', label: pack.ui.hairBuzz },
    { key: 'crop', label: pack.ui.hairCrop },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-coach-title"
    >
      <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-none sm:rounded-l-3xl border-t sm:border-t-0 sm:border-l border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl flex flex-col justify-between max-h-[88vh] sm:max-h-full overflow-y-auto">
        <div>
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
            <h2 id="customize-coach-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
              {pack.ui.customizeTitle}
            </h2>
            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                onClose();
              }}
              aria-label={pack.ui.closeLabel}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#9CA3AF] hover:text-[#F2F5F8] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 space-y-6">
            {/* Live Selfie Avatar Section (Front Camera Only - Zero Gallery Upload) */}
            <div className="rounded-2xl border border-cyan-400/25 bg-[#090B0F] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#F2F5F8]">{pack.ui.selfieSectionTitle}</p>
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              </div>

              <p className="text-xs leading-relaxed text-[#9CA3AF]">{pack.ui.selfiePrivacyNote}</p>

              {/* Live Front Camera Stream Preview */}
              {isCameraOpen ? (
                <div className="space-y-2.5">
                  <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-full border-2 border-[#38BDF8] bg-black shadow-lg">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="h-full w-full -scale-x-100 object-cover"
                    />
                    {/* Sweatband Placement Guide Overlay */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 top-7 h-2 rounded-full bg-[#38BDF8]/80 shadow"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleTakeSelfie}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] px-3 text-xs font-bold text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
                    >
                      <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{pack.ui.selfieTakeAction}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCameraStream}
                      className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 bg-[#131720] px-3 text-xs font-semibold text-[#CBD5E1] hover:bg-[#1A202D] cursor-pointer"
                    >
                      {pack.ui.selfieCancelCamera}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Live Coach Head Preview when Selfie is active */}
                  {selfieAvatar && (
                    <div className="flex flex-col items-center gap-2.5 rounded-xl border border-white/10 bg-[#10141D] p-3">
                      <svg viewBox="0 0 110 110" className="h-24 w-24" aria-hidden="true">
                        <defs>
                          <clipPath id={previewClipId}>
                            <circle cx="55" cy="55" r="38" />
                          </clipPath>
                        </defs>
                        <circle cx="55" cy="55" r="38" fill="#151B26" />
                        <image
                          href={selfieAvatar}
                          x={55 - 38 * selfieZoom}
                          y={55 - 38 * selfieZoom}
                          width={76 * selfieZoom}
                          height={76 * selfieZoom}
                          preserveAspectRatio="xMidYMid slice"
                          clipPath={`url(#${previewClipId})`}
                        />
                        <circle cx="55" cy="55" r="38" fill="none" stroke="#38BDF8" strokeWidth="2" />
                        {/* Blue Sweatband */}
                        <path
                          d="M 19 34 Q 55 24 91 34"
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 29 30 Q 55 24 81 30"
                          fill="none"
                          stroke="#BAE6FD"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          opacity="0.85"
                        />
                        {/* Headset + Mic Indicator */}
                        <circle cx="94" cy="55" r="5.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
                        <path
                          d="M 93 60 Q 86 80 68 83"
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <rect
                          x="40"
                          y="77"
                          width="30"
                          height="12"
                          rx="6"
                          fill="#090B0F"
                          fillOpacity="0.9"
                          stroke="#C6FF00"
                          strokeWidth="1.2"
                        />
                        {[4, 8, 10, 7, 4].map((h, i) => (
                          <line
                            key={i}
                            x1={47 + i * 4}
                            y1={83 - h / 2}
                            x2={47 + i * 4}
                            y2={83 + h / 2}
                            stroke="#C6FF00"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        ))}
                      </svg>

                      {/* Zoom Adjustment Slider */}
                      <div className="w-full space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="selfie-zoom-slider"
                            className="flex items-center gap-1.5 font-semibold text-[#CBD5E1]"
                          >
                            <ZoomIn className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                            <span>{pack.ui.selfieZoomLabel}</span>
                          </label>
                          <span className="font-mono font-bold text-[#C6FF00] tabular-nums">
                            {selfieZoom.toFixed(2)}×
                          </span>
                        </div>
                        <input
                          id="selfie-zoom-slider"
                          type="range"
                          min={1}
                          max={2.2}
                          step={0.05}
                          value={selfieZoom}
                          onChange={(e) =>
                            onChange({
                              ...customization,
                              selfieZoom: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#C6FF00] cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  {/* Strict Front Camera Buttons (No Gallery Uploads) */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={isStartingCamera}
                      onClick={() => void handleOpenLiveCamera()}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#38BDF8] px-3.5 text-xs font-bold text-[#090B0F] transition-colors hover:bg-[#7DD3FC] disabled:opacity-60 cursor-pointer"
                    >
                      <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{selfieAvatar ? pack.ui.selfieRetakeCamera : pack.ui.selfieOpenCamera}</span>
                    </button>

                    {/* Strict Front-Camera Capture Fallback (capture="user" only) */}
                    <input
                      ref={captureInputRef}
                      type="file"
                      accept="image/*"
                      capture="user"
                      onChange={handleCameraCaptureInput}
                      className="sr-only"
                      aria-label={pack.ui.selfieCaptureFallback}
                    />
                    {cameraError && (
                      <div className="space-y-2 rounded-xl border border-amber-400/30 bg-amber-400/10 p-2.5">
                        <p className="text-[11px] leading-relaxed text-amber-200">{cameraError}</p>
                        <button
                          type="button"
                          onClick={() => captureInputRef.current?.click()}
                          className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-amber-300/40 bg-[#131720] px-3 text-xs font-semibold text-amber-200 hover:bg-[#1A202D] cursor-pointer"
                        >
                          <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{pack.ui.selfieCaptureFallback}</span>
                        </button>
                      </div>
                    )}

                    {selfieAvatar && (
                      <button
                        type="button"
                        onClick={handleResetToDefaultCoach}
                        className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#131720] px-3 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-rose-400/40 hover:text-rose-200 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{pack.ui.selfieResetCoachAction}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Coach Gender / Appearance */}
            <div>
              <p className="text-xs font-semibold text-[#9CA3AF]">{pack.ui.coachBuildLabel}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {genders.map((g) => {
                  const active = customization.gender === g.key;
                  return (
                    <button
                      key={g.key}
                      type="button"
                      onClick={() => onChange({ ...customization, gender: g.key })}
                      aria-pressed={active}
                      className={`min-h-[46px] rounded-xl border px-3 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#C6FF00]'
                          : 'border-white/10 bg-[#131720] text-[#CBD5E1] hover:bg-[#1A202D]'
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Outfit Color */}
            <div>
              <p className="text-xs font-semibold text-[#9CA3AF]">{pack.ui.outfitColorLabel}</p>
              <div className="mt-2 space-y-2">
                {outfitColors.map((c) => {
                  const active = customization.outfitColor === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => onChange({ ...customization, outfitColor: c.key })}
                      aria-pressed={active}
                      className={`flex min-h-[46px] w-full items-center justify-between rounded-xl border px-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C6FF00] bg-[#18202C] text-[#F2F5F8]'
                          : 'border-white/10 bg-[#131720] text-[#CBD5E1] hover:bg-[#1A202D]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 rounded-full border border-white/20"
                          style={{ backgroundColor: c.swatch }}
                        />
                        <span>{c.label}</span>
                      </span>
                      {active && <span className="text-xs text-[#C6FF00]">●</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hairstyle */}
            <div>
              <p className="text-xs font-semibold text-[#9CA3AF]">{pack.ui.hairstyleLabel}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {hairstyles.map((h) => {
                  const active = customization.hairstyle === h.key;
                  return (
                    <button
                      key={h.key}
                      type="button"
                      onClick={() => onChange({ ...customization, hairstyle: h.key })}
                      aria-pressed={active}
                      className={`min-h-[46px] rounded-xl border px-3 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#C6FF00]'
                          : 'border-white/10 bg-[#131720] text-[#CBD5E1] hover:bg-[#1A202D]'
                      }`}
                    >
                      {h.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopCameraStream();
            onClose();
          }}
          className="mt-6 flex min-h-[50px] w-full items-center justify-center rounded-xl bg-[#C6FF00] text-sm font-bold text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
        >
          {pack.ui.closeLabel}
        </button>
      </div>
    </div>
  );
}
