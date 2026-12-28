import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CoachCustomization, ExerciseId, MuscleGroup } from '../../types/workout';
import { computeExercisePose } from './exercisePoses';
import { Trainer3DRig } from './Trainer3DRig';
import { buildMuscleHeatmapTargets } from './types';

export interface ThreeTrainerStageProps {
  mode: 'explaining' | 'dance' | 'workout';
  exerciseId: ExerciseId;
  activeMuscles: MuscleGroup[];
  customization: CoachCustomization;
  outfitHex: string;
  stageAccent: string;
  cameraAngleDeg: number;
  animTime: number;
  isPaused: boolean;
  isSpeaking: boolean;
  voiceLevel: number;
  bpm: number;
  isRotationPaused: boolean;
  isStageLocked?: boolean;
  className?: string;
  ariaLabel?: string;
  onToggleRotation?: () => void;
  onDragYawDelta?: (deltaDeg: number) => void;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ThreeTrainerStage(props: ThreeTrainerStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const [webglFailed, setWebglFailed] = useState(false);

  // Pointer drag-to-orbit vs click-to-toggle tracking
  const dragStateRef = useRef<{ active: boolean; moved: boolean; startX: number; lastX: number }>({
    active: false,
    moved: false,
    startX: 0,
    lastX: 0,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio Environment Map (RoomEnvironment via PMREMGenerator)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    renderer.setSize(width, height, false);

    // Balanced 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(2.4, 4.2, 3.1);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.78);
    fillLight.position.set(-2.8, 2.0, 1.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 1.35);
    rimLight.position.set(-1.2, 2.8, -3.2);
    scene.add(rimLight);

    // Studio Turntable Floor Ring (stays dead-level horizontal at y=0)
    const ringGeo = new THREE.RingGeometry(1.16, 1.185, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const orbitRing = new THREE.Mesh(ringGeo, ringMat);
    orbitRing.rotation.x = -Math.PI / 2;
    orbitRing.position.y = 0.003;
    scene.add(orbitRing);

    // Invisible shadow-receiving studio floor
    const floorGeo = new THREE.CircleGeometry(3.2, 48);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.34 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Orbit indicator dot on the horizontal turntable ring
    const dotGeo = new THREE.SphereGeometry(0.036, 12, 10);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xc6ff00 });
    const orbitDot = new THREE.Mesh(dotGeo, dotMat);
    orbitDot.position.set(0, 0.018, 1.172);
    scene.add(orbitDot);

    // Seamless Connected 3D Athletic Human Rig
    const rig = new Trainer3DRig(propsRef.current.outfitHex, propsRef.current.customization.gender);
    scene.add(rig.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver keeps crisp aspect ratio inside responsive mobile/desktop cards
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 2 || rect.height < 2) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
    });
    ro.observe(container);

    // Smooth camera state (damped every frame)
    let curDist = 2.95;
    let curCamY = 1.18;
    let curTargetY = 0.94;
    let curYaw = THREE.MathUtils.degToRad(propsRef.current.cameraAngleDeg);
    let lastTs = performance.now();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const p = propsRef.current;

      // Compute smooth 3D pose & update seamless connected rig
      const effectiveMode = p.isStageLocked ? 'explaining' : p.mode;
      const effectiveTime = p.isStageLocked ? 0 : p.animTime;
      const pose = computeExercisePose(p.exerciseId, effectiveTime, effectiveMode, {
        isSpeaking: p.isSpeaking && !p.isStageLocked,
        voiceLevel: p.voiceLevel,
        bpm: p.bpm,
        gender: p.customization.gender,
      });

      const muscles = buildMuscleHeatmapTargets(p.isStageLocked ? [] : p.activeMuscles);
      rig.setCameraYaw(curYaw);
      rig.update({
        pose,
        muscles,
        animTime: effectiveTime,
        isSpeaking: p.isSpeaking && !p.isStageLocked,
        voiceLevel: p.voiceLevel,
        isPaused: p.isPaused,
        customization: p.customization,
        outfitHex: p.outfitHex,
      });

      // Automatic close camera framing per pose type so elbows/joints/dumbbells/props stay crystal clear!
      let goalDist = 2.95;
      let goalCamY = 1.22;
      let goalTargetY = 0.94;
      if (p.isStageLocked || effectiveMode === 'explaining') {
        goalDist = 2.38;
        goalCamY = 1.26;
        goalTargetY = 1.1;
      } else if (pose.isLowFloor) {
        // Elevated close angle above the horizontal mat so floor press/push-up elbows pop!
        goalDist = 2.42;
        goalCamY = 1.16;
        goalTargetY = 0.34;
      } else if (pose.isSeated) {
        goalDist = 2.48;
        goalCamY = 0.98;
        goalTargetY = 0.62;
      } else if (pose.prop === 'bench' || pose.prop === 'bench_center') {
        goalDist = 2.72;
        goalCamY = 1.02;
        goalTargetY = 0.62;
      } else if (pose.prop === 'wall_back' || pose.prop === 'wall_front') {
        goalDist = 3.12;
        goalCamY = 1.24;
        goalTargetY = 0.92;
      }

      curDist = THREE.MathUtils.damp(curDist, goalDist, 6, dt);
      curCamY = THREE.MathUtils.damp(curCamY, goalCamY, 6, dt);
      curTargetY = THREE.MathUtils.damp(curTargetY, goalTargetY, 6, dt);

      // Orbit yaw smoothly around dead-level vertical Y axis (mat NEVER tilts!)
      const rawAngle = p.isStageLocked
        ? 0
        : effectiveMode === 'dance' && !p.isRotationPaused
          ? Math.sin(effectiveTime * 0.9) * 14
          : p.cameraAngleDeg;
      const targetYaw = THREE.MathUtils.degToRad(rawAngle);
      let diff = targetYaw - curYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      curYaw += diff * Math.min(1, dt * 10);

      camera.position.set(
        Math.sin(curYaw) * curDist,
        curCamY,
        Math.cos(curYaw) * curDist,
      );
      camera.lookAt(0, curTargetY, 0);

      // Sync orbit indicator dot & color
      orbitDot.position.set(Math.sin(curYaw) * 1.172, 0.02, Math.cos(curYaw) * 1.172);
      dotMat.color.set(p.isRotationPaused ? '#FBBF24' : p.stageAccent);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      rig.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (props.isStageLocked) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      lastX: e.clientX,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || props.isStageLocked) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    dragStateRef.current.lastX = e.clientX;
    if (Math.abs(e.clientX - dragStateRef.current.startX) > 6) {
      dragStateRef.current.moved = true;
    }
    if (dragStateRef.current.moved && props.onDragYawDelta) {
      props.onDragYawDelta(-dx * 0.65);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const wasMoved = dragStateRef.current.moved;
    dragStateRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    if (!wasMoved && !props.isStageLocked && props.onToggleRotation) {
      props.onToggleRotation();
    }
  };

  if (webglFailed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl border border-white/10 bg-[#0C111B] text-xs text-[#9CA3AF] ${props.className ?? ''}`}
        role="img"
        aria-label={props.ariaLabel}
      >
        3D trainer unavailable on this device
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={props.ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`select-none ${props.isStageLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'} ${props.className ?? ''}`}
    />
  );
}
