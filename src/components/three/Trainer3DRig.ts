import * as THREE from 'three';
import { CoachCustomization, HairStyleCompat } from './rigCompat';
import { MuscleHeatmapTargets, RigPose, Vec3 } from './types';

export interface RigUpdateParams {
  pose: RigPose;
  muscles: MuscleHeatmapTargets;
  animTime: number;
  isSpeaking: boolean;
  voiceLevel: number;
  isPaused: boolean;
  customization: CoachCustomization;
  outfitHex: string;
}

const _tmpV = new THREE.Vector3();
const _ikS = new THREE.Vector3();
const _ikT = new THREE.Vector3();
const _ikDir = new THREE.Vector3();
const _ikU = new THREE.Vector3();
const _ikPole = new THREE.Vector3();
const _ikBend = new THREE.Vector3();
const _ikE = new THREE.Vector3();
const _ikV1 = new THREE.Vector3();
const _ikV2 = new THREE.Vector3();
const _downAxis = new THREE.Vector3(0, -1, 0);
const _qParent = new THREE.Quaternion();
const _qTarget = new THREE.Quaternion();
const _qTmp = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);
const _targetColor = new THREE.Color();
const HEAT_LOW = new THREE.Color('#FF3B1F');
const HEAT_HIGH = new THREE.Color('#FF9E00');

function makeRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(3, 5, 10, 0.72)');
  grad.addColorStop(0.5, 'rgba(3, 5, 10, 0.34)');
  grad.addColorStop(1, 'rgba(3, 5, 10, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFabricTexture(topHex: string, midHex: string, botHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  // Smooth athletic compression gradient (NO harsh boxy grid lines!)
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.52, midHex);
  grad.addColorStop(1, botHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal tonal contour sheen for sculpted compression depth
  const sheen = ctx.createLinearGradient(0, 0, size, 0);
  sheen.addColorStop(0, 'rgba(10, 16, 28, 0.14)');
  sheen.addColorStop(0.28, 'rgba(148, 163, 184, 0.06)');
  sheen.addColorStop(0.5, 'rgba(226, 232, 240, 0.09)');
  sheen.addColorStop(0.72, 'rgba(148, 163, 184, 0.06)');
  sheen.addColorStop(1, 'rgba(10, 16, 28, 0.14)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSoftHeatAlphaTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);
  // Soft vertical tapered strip (zero harsh round belly circle!)
  const gx = ctx.createLinearGradient(0, 0, w, 0);
  gx.addColorStop(0.0, 'rgba(255,255,255,0)');
  gx.addColorStop(0.28, 'rgba(255,255,255,0.68)');
  gx.addColorStop(0.5, 'rgba(255,255,255,1.0)');
  gx.addColorStop(0.72, 'rgba(255,255,255,0.68)');
  gx.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = gx;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const gy = ctx.createLinearGradient(0, 0, 0, h);
  gy.addColorStop(0.0, 'rgba(255,255,255,0)');
  gy.addColorStop(0.22, 'rgba(255,255,255,0.85)');
  gy.addColorStop(0.5, 'rgba(255,255,255,1.0)');
  gy.addColorStop(0.78, 'rgba(255,255,255,0.85)');
  gy.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = gy;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function makeMatTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#172030';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 6; y < h; y += 8) {
    for (let x = 6; x < w; x += 8) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
  // Subtle alignment guides
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 16, w - 36, h - 32);
  ctx.beginPath();
  ctx.moveTo(28, h / 2);
  ctx.lineTo(w - 28, h / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w / 2, 22);
  ctx.lineTo(w / 2, h - 22);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWallTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#273449');
  grad.addColorStop(0.55, '#1e293b');
  grad.addColorStop(1, '#141c2b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural panel seams
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 2;
  for (let y = 96; y < h; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.stroke();

  // Subtle micro plaster speckle
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let i = 0; i < 650; i++) {
    const px = (i * 73) % w;
    const py = (i * 197) % h;
    ctx.fillRect(px, py, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTaperedLimbGeometry(
  length: number,
  topR: number,
  midR: number,
  botR: number,
  midOffset = 0.36,
  radialSegments = 18,
): THREE.LatheGeometry {
  // Lathe profile runs from y = 0 (top joint center) down to y = -length (bottom joint center)
  // Top and bottom radii tuck nicely inside joint spheres so zero gaps ever appear.
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0001, 0),
    new THREE.Vector2(topR * 0.92, -length * 0.02),
    new THREE.Vector2(topR, -length * 0.1),
    new THREE.Vector2(THREE.MathUtils.lerp(topR, midR, 0.65), -length * (midOffset * 0.6)),
    new THREE.Vector2(midR, -length * midOffset),
    new THREE.Vector2(THREE.MathUtils.lerp(midR, botR, 0.52), -length * THREE.MathUtils.lerp(midOffset, 0.85, 0.5)),
    new THREE.Vector2(botR * 1.06, -length * 0.86),
    new THREE.Vector2(botR, -length * 0.96),
    new THREE.Vector2(botR * 0.86, -length * 0.99),
    new THREE.Vector2(0.0001, -length),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

function createTorsoLathe(
  height: number,
  ptsNorm: Array<[number, number]>,
  radialSegments = 24,
  scaleX = 1.0,
  scaleZ = 0.72,
): THREE.LatheGeometry {
  const pts = ptsNorm.map(([r, y]) => new THREE.Vector2(r, y * height));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.scale(scaleX, 1, scaleZ);
  geo.computeVertexNormals();
  return geo;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function sculptAsymmetricTorso(
  geo: THREE.BufferGeometry,
  frontZScale: number,
  backZScale: number,
  gluteBulge = 0,
  gluteCenterY = 0,
  gluteSigmaY = 0.08,
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const zNorm = r > 1e-4 ? z / r : 0;
    // Smooth C1 transition across z = 0 so there is zero sharp side seam or dark pinching
    const backT = smoothstep(0.24, -0.24, zNorm);
    let mult = THREE.MathUtils.lerp(frontZScale, backZScale, backT);
    if (gluteBulge > 0) {
      const gluteMask = Math.pow(smoothstep(-0.08, -0.58, zNorm), 1.4);
      const dy = (y - gluteCenterY) / gluteSigmaY;
      mult += gluteBulge * gluteMask * Math.exp(-dy * dy);
    }
    z *= mult;
    pos.setZ(i, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Tailors pelvis/shorts geometry with a smooth C1 front-to-back blend (zero dark side-pinching)
 * so the front sits flat and flush from the waist belt into the solid pants, while rounded
 * glute volume stays strictly behind the body center plane (z < 0).
 */
function flattenFrontPelvis(
  geo: THREE.BufferGeometry,
  frontZScale: number,
  backZScale: number,
  gluteBulge: number,
  gluteCenterY: number,
  gluteSigmaY: number,
) {
  sculptAsymmetricTorso(geo, frontZScale, backZScale, gluteBulge, gluteCenterY, gluteSigmaY);
}

/**
 * Pure-math exact barycentric lookup returning the front (+Z) surface coordinate of a
 * sculpted torso BufferGeometry so front V-neck, zipper, and side-stripes hug flush with
 * zero floating or clipping on both male and female bodies (works headless in Node too).
 */
function sampleTorsoFrontZ(geo: THREE.BufferGeometry, x: number, y: number): number {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const idx = geo.index;
  const triCount = idx ? idx.count / 3 : pos.count / 3;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  let bestZ = -Infinity;
  let nearestZ = 0;
  let nearestD2 = Infinity;

  for (let t = 0; t < triCount; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    if (a.z < -0.005 && b.z < -0.005 && c.z < -0.005) continue;

    const denom = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
    if (Math.abs(denom) > 1e-8) {
      const w0 = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / denom;
      const w1 = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / denom;
      const w2 = 1 - w0 - w1;
      if (w0 >= -0.01 && w1 >= -0.01 && w2 >= -0.01) {
        const z = w0 * a.z + w1 * b.z + w2 * c.z;
        if (z > bestZ) bestZ = z;
      }
    }

    const cx = (a.x + b.x + c.x) / 3;
    const cy = (a.y + b.y + c.y) / 3;
    const cz = (a.z + b.z + c.z) / 3;
    if (cz >= 0) {
      const d2 = (cx - x) * (cx - x) + (cy - y) * (cy - y);
      if (d2 < nearestD2) {
        nearestD2 = d2;
        nearestZ = cz;
      }
    }
  }
  return Number.isFinite(bestZ) ? bestZ : nearestZ;
}

function sampleTorsoSideX(geo: THREE.BufferGeometry, y: number, side: 1 | -1): number {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  let bestX = 0;
  let minDy = Infinity;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (Math.abs(pz) > 0.032) continue;
    if (side > 0 ? px < 0 : px > 0) continue;
    const dy = Math.abs(py - y);
    if (dy < minDy - 0.004) {
      minDy = dy;
      bestX = px;
    } else if (Math.abs(dy - minDy) <= 0.004 && Math.abs(px) > Math.abs(bestX)) {
      bestX = px;
    }
  }
  return bestX;
}

/**
 * Adds unmistakable front-only athletic compression suit details (crisp V-neck notch,
 * angled V-collar trim, vertical front sports zipper + metallic pull tab, and outer
 * athletic side-stripes) conformed flush to the given chest mesh. Back remains plain.
 */
function buildChestFrontSuitDetails(
  chestMesh: THREE.Mesh,
  skinMat: THREE.Material,
  accentMat: THREE.Material,
  metalMat: THREE.Material,
  darkTrimMat: THREE.Material,
  vHalfWidth: number,
  vTopY: number,
  vApexY: number,
  zipBotY: number,
  sideMinY: number,
  sideMaxY: number,
  highNeck = false,
  seamMat?: THREE.Material,
) {
  const geo = chestMesh.geometry;
  const trimMat = seamMat ?? accentMat;

  if (!highNeck) {
    // 1. Crisp front V-neck skin notch (Male coach only — narrow tailored geometric V)
    const cols = 10;
    const rows = 8;
    const vVerts: number[] = [];
    const vIndices: number[] = [];
    for (let r = 0; r <= rows; r++) {
      const t = r / rows; // 0 = apex (bottom), 1 = top collar edge
      const y = THREE.MathUtils.lerp(vApexY, vTopY, t);
      const halfW = vHalfWidth * Math.pow(t, 0.96);
      for (let c = 0; c <= cols; c++) {
        const u = (c / cols) * 2 - 1;
        const x = u * halfW;
        const z = sampleTorsoFrontZ(geo, x, y) + 0.0022;
        vVerts.push(x, y, z);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i0 = r * (cols + 1) + c;
        const i1 = i0 + 1;
        const i2 = i0 + (cols + 1);
        const i3 = i2 + 1;
        vIndices.push(i0, i1, i3, i0, i3, i2);
      }
    }
    const vNeckGeo = new THREE.BufferGeometry();
    vNeckGeo.setAttribute('position', new THREE.Float32BufferAttribute(vVerts, 3));
    vNeckGeo.setIndex(vIndices);
    vNeckGeo.computeVertexNormals();
    const vNeckMesh = new THREE.Mesh(vNeckGeo, skinMat);
    vNeckMesh.receiveShadow = true;
    chestMesh.add(vNeckMesh);

    // 2. Crisp V-collar trim rails hugging both diagonal edges of the V-neck
    ([-1, 1] as const).forEach((side) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const y = THREE.MathUtils.lerp(vApexY, vTopY, t);
        const x = side * vHalfWidth * Math.pow(t, 0.96);
        pts.push(new THREE.Vector3(x, y, sampleTorsoFrontZ(geo, x, y) + 0.0038));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0046, 8, false), accentMat);
      chestMesh.add(rail);
    });
  } else {
    // 1b. Modest full-coverage high-neck / mock-neck collar seam hugging the upper chest/collarbone
    const seamY = vTopY - 0.018;
    const seamPts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) {
      const u = (k / 10) * 2 - 1;
      const x = u * 0.088;
      const y = seamY - (1 - u * u) * 0.01;
      seamPts.push(new THREE.Vector3(x, y, sampleTorsoFrontZ(geo, x, y) + 0.0022));
    }
    chestMesh.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 16, 0.0024, 6, false), trimMat),
    );
  }

  // 3. Clean vertical front sports zipper (male) or delicate darker-green contour seams (female high-neck)
  const zipTopY = highNeck ? vTopY - 0.004 : vApexY + 0.002;
  const zipPtsBack: THREE.Vector3[] = [];
  const zipPtsCore: THREE.Vector3[] = [];
  for (let k = 0; k <= 12; k++) {
    const y = THREE.MathUtils.lerp(zipBotY, zipTopY, k / 12);
    const z = sampleTorsoFrontZ(geo, 0, y);
    zipPtsBack.push(new THREE.Vector3(0, y, z + 0.0018));
    zipPtsCore.push(new THREE.Vector3(0, y, z + 0.004));
  }
  if (highNeck) {
    chestMesh.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zipPtsBack), 20, 0.0024, 6, false), trimMat),
    );
    // Subtle dark-green princess contour seams accentuating the feminine athletic silhouette
    ([-1, 1] as const).forEach((side) => {
      const contourPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        const y = THREE.MathUtils.lerp(zipBotY + 0.002, vTopY - 0.048, t);
        const x = side * THREE.MathUtils.lerp(0.056, 0.088, Math.pow(t, 0.85));
        contourPts.push(new THREE.Vector3(x, y, sampleTorsoFrontZ(geo, x, y) + 0.0016));
      }
      chestMesh.add(
        new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(contourPts), 16, 0.0021, 6, false), trimMat),
      );
    });
  } else {
    const zipBack = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zipPtsBack), 20, 0.0052, 6, false),
      darkTrimMat,
    );
    chestMesh.add(zipBack);
    const zipCore = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zipPtsCore), 20, 0.0022, 6, false),
      metalMat,
    );
    chestMesh.add(zipCore);

    // Subtle metallic zipper pull tab right at top of closed zipper
    const pullY = vApexY - 0.009;
    const pullTab = new THREE.Mesh(new THREE.BoxGeometry(0.0085, 0.018, 0.005), metalMat);
    pullTab.position.set(0, pullY, sampleTorsoFrontZ(geo, 0, pullY) + 0.0064);
    chestMesh.add(pullTab);
  }

  // 4. Subtle athletic side-seam stripes running vertically along outer torso edges
  ([-1, 1] as const).forEach((side) => {
    const sidePts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) {
      const y = THREE.MathUtils.lerp(sideMinY, sideMaxY, k / 10);
      const sx = sampleTorsoSideX(geo, y, side);
      sidePts.push(new THREE.Vector3(sx + side * 0.002, y, 0.0));
    }
    const stripe = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sidePts), 18, highNeck ? 0.003 : 0.004, 6, false),
      trimMat,
    );
    chestMesh.add(stripe);
  });
}

function createDumbbellMesh(
  metalMat: THREE.Material,
  rubberMat: THREE.Material,
  accentMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  // Knurled grip handle oriented along X axis (matching natural fist grip)
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 12), metalMat);
  handle.rotation.z = Math.PI / 2;
  handle.castShadow = true;
  g.add(handle);

  const plateGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.056, 6);
  const collarGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.024, 10);
  const stripeGeo = new THREE.TorusGeometry(0.055, 0.006, 6, 6);

  [-0.125, 0.125].forEach((xPos) => {
    const plate = new THREE.Mesh(plateGeo, rubberMat);
    plate.rotation.z = Math.PI / 2;
    plate.position.x = xPos;
    plate.castShadow = true;
    g.add(plate);

    const collar = new THREE.Mesh(collarGeo, metalMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = xPos > 0 ? xPos - 0.036 : xPos + 0.036;
    g.add(collar);

    const stripe = new THREE.Mesh(stripeGeo, accentMat);
    stripe.rotation.y = Math.PI / 2;
    stripe.position.x = xPos > 0 ? xPos + 0.029 : xPos - 0.029;
    g.add(stripe);
  });

  return g;
}

function createSneakerGroup(
  upperMat: THREE.Material,
  soleMat: THREE.Material,
  accentMat: THREE.Material,
  sockMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Sock / ankle collar
  const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.068, 14), sockMat);
  ankle.position.set(0, -0.016, 0.002);
  ankle.castShadow = true;
  g.add(ankle);

  // Midsole + rubber outsole (flat bottom sitting right at y = -0.095)
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.032, 0.245), soleMat);
  sole.position.set(0, -0.079, 0.058);
  sole.castShadow = true;
  sole.receiveShadow = true;
  g.add(sole);

  // Rounded toe cap sole
  const toeSole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 14), soleMat);
  toeSole.position.set(0, -0.079, 0.18);
  g.add(toeSole);

  // Sculpted upper vamp
  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.115, 6, 12), upperMat);
  upper.rotation.x = Math.PI / 2;
  upper.scale.set(1.06, 0.86, 1);
  upper.position.set(0, -0.048, 0.088);
  upper.castShadow = true;
  g.add(upper);

  // Heel counter
  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 10), upperMat);
  heel.scale.set(0.96, 0.9, 1.08);
  heel.position.set(0, -0.045, -0.018);
  heel.castShadow = true;
  g.add(heel);

  // High-contrast athletic stripe along sides
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.013, 0.115), accentMat);
  stripe.position.set(0, -0.05, 0.068);
  g.add(stripe);

  return g;
}

function setEuler(obj: THREE.Object3D, v?: Vec3) {
  if (!v) {
    obj.rotation.set(0, 0, 0);
    return;
  }
  obj.rotation.set(v[0], v[1], v[2], 'XYZ');
}

export class Trainer3DRig {
  public readonly group = new THREE.Group();
  public readonly root = new THREE.Group();
  public readonly matGroup = new THREE.Group();
  public readonly benchGroup = new THREE.Group();
  public readonly wallBackGroup = new THREE.Group();
  public readonly wallFrontGroup = new THREE.Group();
  public readonly contactShadow: THREE.Mesh;

  // Articulated hierarchy
  private readonly pelvisGroup = new THREE.Group();
  private readonly spineLowerGroup = new THREE.Group();
  private readonly spineUpperGroup = new THREE.Group();
  private readonly neckGroup = new THREE.Group();
  private readonly headGroup = new THREE.Group();

  private readonly shoulderL = new THREE.Group();
  private readonly elbowL = new THREE.Group();
  private readonly wristL = new THREE.Group();
  private readonly shoulderR = new THREE.Group();
  private readonly elbowR = new THREE.Group();
  private readonly wristR = new THREE.Group();

  private readonly hipL = new THREE.Group();
  private readonly kneeL = new THREE.Group();
  private readonly ankleL = new THREE.Group();
  private readonly hipR = new THREE.Group();
  private readonly kneeR = new THREE.Group();
  private readonly ankleR = new THREE.Group();

  // Dumbbells
  private readonly dumbbellL: THREE.Group;
  private readonly dumbbellR: THREE.Group;
  private readonly gobletAnchorGroup = new THREE.Group();
  private readonly gobletDumbbell: THREE.Group;
  private readonly gobletCupL = new THREE.Object3D();
  private readonly gobletCupR = new THREE.Object3D();

  // Facial animation refs
  private readonly mouthMesh: THREE.Mesh;
  private readonly eyeLids: THREE.Mesh[] = [];
  private readonly hairGroups: Record<HairStyleCompat, THREE.Group> = {
    fade: new THREE.Group(),
    buzz: new THREE.Group(),
    crop: new THREE.Group(),
    ponytail: new THREE.Group(),
  };
  private readonly selfieDisc: THREE.Mesh;
  private readonly selfieMat: THREE.MeshBasicMaterial;
  private currentSelfieUrl: string | null = null;
  private selfieTex: THREE.Texture | null = null;
  private readonly femaleFaceExtras: THREE.Object3D[] = [];
  private readonly maleFaceExtras: THREE.Object3D[] = [];

  // Materials
  private readonly skinMat: THREE.MeshPhysicalMaterial;
  private readonly tankMat: THREE.MeshStandardMaterial;
  private readonly femaleTopMat: THREE.MeshStandardMaterial;
  private readonly femaleLeggingMat: THREE.MeshStandardMaterial;
  private readonly femaleSeamMat: THREE.MeshStandardMaterial;
  private readonly shortsMat: THREE.MeshStandardMaterial;
  private readonly accentMat: THREE.MeshStandardMaterial;
  private readonly whiteTrimMat: THREE.MeshStandardMaterial;
  private readonly shoeUpperMat: THREE.MeshStandardMaterial;
  private readonly shoeSoleMat: THREE.MeshStandardMaterial;
  private readonly hairMat: THREE.MeshStandardMaterial;
  private readonly metalMat: THREE.MeshStandardMaterial;
  private readonly rubberMat: THREE.MeshStandardMaterial;
  private readonly matTrimMat: THREE.MeshStandardMaterial;

  // Wall materials (opacity softly fades when between camera & trainer)
  private readonly wallBackMat: THREE.MeshStandardMaterial;
  private readonly wallFrontMat: THREE.MeshStandardMaterial;

  // Heat-overlay materials per muscle group (unlit translucent glow — never looks tan!)
  private readonly heatMats: Record<keyof MuscleHeatmapTargets, THREE.MeshBasicMaterial>;
  private readonly heatMeshes: Record<keyof MuscleHeatmapTargets, THREE.Mesh[]>;

  // Gender-proportioned meshes
  private readonly hipSocketMeshes: THREE.Mesh[] = [];
  private readonly shoulderCapMeshes: THREE.Mesh[] = [];
  private readonly pelvisMeshMale: THREE.Mesh;
  private readonly pelvisMeshFemale: THREE.Mesh;
  private readonly abdomenMeshMale: THREE.Mesh;
  private readonly abdomenMeshFemale: THREE.Mesh;
  private readonly chestMeshMale: THREE.Mesh;
  private readonly chestMeshFemale: THREE.Mesh;
  private readonly maleSuitExtras: THREE.Object3D[] = [];
  private readonly femaleSuitExtras: THREE.Object3D[] = [];
  private readonly legGarmentMeshes: THREE.Mesh[] = [];
  private readonly legStripeMeshes: THREE.Mesh[] = [];
  private readonly thighStripeMeshes: Array<{ mesh: THREE.Mesh; side: 1 | -1 }> = [];

  // Categorized contact markers for exact flush floor/mat grounding
  private readonly groundMarkers: THREE.Object3D[] = [];
  private readonly footMarkersL: THREE.Object3D[] = [];
  private readonly footMarkersR: THREE.Object3D[] = [];
  private readonly handsToesMarkers: THREE.Object3D[] = [];
  private readonly supineMarkers: THREE.Object3D[] = [];
  private readonly proneStomachMarkers: THREE.Object3D[] = [];
  private readonly sitMarkers: THREE.Object3D[] = [];
  private currentCameraYaw = 0;
  private currentGender: 'male' | 'female' = 'male';
  private currentOutfitHex = '';
  private currentHair: HairStyleCompat | null = null;

  private readonly disposables: Array<{ dispose: () => void }> = [];

  // Segment lengths (meters, total standing athlete height ~1.76m)
  private readonly spineLowerLen = 0.23;
  private readonly spineUpperLen = 0.29;
  private readonly upperArmLen = 0.30;
  private readonly forearmLen = 0.26;
  private readonly thighLen = 0.43;
  private readonly shinLen = 0.42;

  constructor(outfitHex = '#C6FF00', initialGender: 'male' | 'female' = 'male') {
    this.group.add(this.root);

    // Procedural PBR textures (male charcoal/navy compression suit; female full light green suit + darker-green seams)
    const tankTex = makeFabricTexture('#182336', '#121b2a', '#0e1522');
    const femaleTopTex = makeFabricTexture('#4ade80', '#34d399', '#2bc285');
    const femaleLeggingTex = makeFabricTexture('#42d97b', '#31c98a', '#26b67c');
    const shortsTex = makeFabricTexture('#141c2a', '#0f1622', '#0c111b');
    const matTex = makeMatTexture();
    const shadowTex = makeRadialShadowTexture();
    const heatAlphaTex = makeSoftHeatAlphaTexture();
    this.disposables.push(tankTex, femaleTopTex, femaleLeggingTex, shortsTex, matTex, shadowTex, heatAlphaTex);

    // Shared high-contrast athletic materials
    this.skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2a072,
      roughness: 0.56,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xffd7b8),
    });

    this.tankMat = new THREE.MeshStandardMaterial({
      map: tankTex,
      color: 0xdce6f5,
      roughness: 0.66,
      metalness: 0.08,
      transparent: false,
      opacity: 1.0,
      depthWrite: true,
    });

    this.femaleTopMat = new THREE.MeshStandardMaterial({
      map: femaleTopTex,
      color: 0xffffff,
      roughness: 0.64,
      metalness: 0.04,
      transparent: false,
      opacity: 1.0,
      depthWrite: true,
    });

    this.femaleLeggingMat = new THREE.MeshStandardMaterial({
      map: femaleLeggingTex,
      color: 0xffffff,
      roughness: 0.68,
      metalness: 0.04,
      transparent: false,
      opacity: 1.0,
      depthWrite: true,
    });

    this.femaleSeamMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.62,
      metalness: 0.06,
      transparent: false,
      opacity: 1.0,
    });

    this.shortsMat = new THREE.MeshStandardMaterial({
      map: shortsTex,
      color: 0xd3dceb,
      roughness: 0.78,
      metalness: 0.04,
      transparent: false,
      opacity: 1.0,
      depthWrite: true,
    });

    this.accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(outfitHex),
      emissive: new THREE.Color(outfitHex),
      emissiveIntensity: 0.22,
      roughness: 0.42,
      metalness: 0.1,
    });

    this.whiteTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.62,
      metalness: 0.05,
    });

    this.shoeUpperMat = new THREE.MeshStandardMaterial({
      color: 0x253042,
      roughness: 0.66,
      metalness: 0.08,
    });

    this.shoeSoleMat = new THREE.MeshStandardMaterial({
      color: 0xdce3ec,
      roughness: 0.52,
      metalness: 0.02,
    });

    this.hairMat = new THREE.MeshStandardMaterial({
      color: 0x1d1a1a,
      roughness: 0.76,
      metalness: 0.05,
    });

    this.metalMat = new THREE.MeshStandardMaterial({
      color: 0xbac4d0,
      roughness: 0.24,
      metalness: 0.88,
    });

    this.rubberMat = new THREE.MeshStandardMaterial({
      color: 0x141a24,
      roughness: 0.72,
      metalness: 0.14,
    });

    this.matTrimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(outfitHex),
      emissive: new THREE.Color(outfitHex),
      emissiveIntensity: 0.14,
      roughness: 0.58,
      metalness: 0.1,
    });

    this.selfieMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.FrontSide,
    });

    this.disposables.push(
      this.skinMat,
      this.tankMat,
      this.femaleTopMat,
      this.femaleLeggingMat,
      this.femaleSeamMat,
      this.shortsMat,
      this.accentMat,
      this.whiteTrimMat,
      this.shoeUpperMat,
      this.shoeSoleMat,
      this.hairMat,
      this.metalMat,
      this.rubberMat,
      this.matTrimMat,
      this.selfieMat,
    );

    // Muscle Heatmap materials (subtle unlit translucent orange-red glow over clothing/limbs — NEVER tan!)
    const makeHeatMat = () => {
      const m = new THREE.MeshBasicMaterial({
        color: 0xff4b24,
        alphaMap: heatAlphaTex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      this.disposables.push(m);
      return m;
    };

    this.heatMats = {
      chest: makeHeatMat(),
      shoulders: makeHeatMat(),
      arms: makeHeatMat(),
      core: makeHeatMat(),
      quads: makeHeatMat(),
      glutes: makeHeatMat(),
      calves: makeHeatMat(),
      back: makeHeatMat(),
    };
    this.heatMeshes = {
      chest: [],
      shoulders: [],
      arms: [],
      core: [],
      quads: [],
      glutes: [],
      calves: [],
      back: [],
    };

    // === 1. GROUNDED HORIZONTAL EXERCISE MAT ===
    const matBaseMat = new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.88, metalness: 0.03 });
    this.disposables.push(matBaseMat);
    const matBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.032, 2.38),
      matBaseMat,
    );
    matBase.position.y = 0.016;
    matBase.receiveShadow = true;
    matBase.castShadow = true;
    this.matGroup.add(matBase);

    const matBorder = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.012, 2.41), this.matTrimMat);
    matBorder.position.y = 0.008;
    matBorder.receiveShadow = true;
    this.matGroup.add(matBorder);

    const matStripe = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.003, 2.15), this.matTrimMat);
    matStripe.position.y = 0.033;
    this.matGroup.add(matStripe);

    this.matGroup.visible = false;
    this.group.add(this.matGroup);

    // === 1B. STUDIO 3D PROPS (Gym Bench & Architectural Walls) ===
    const wallTex = makeWallTexture();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.36, metalness: 0.72 });
    const benchPadMat = new THREE.MeshStandardMaterial({ color: 0x171e2b, roughness: 0.62, metalness: 0.08 });
    this.wallBackMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.86,
      metalness: 0.04,
      transparent: true,
      opacity: 0.96,
    });
    this.wallFrontMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.12,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.disposables.push(wallTex, steelMat, benchPadMat, this.wallBackMat, this.wallFrontMat);

    // Solid 3D Gym Bench / Chair (front edge at z = -0.18, top pad surface at EXACT y = 0.44)
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.068, 0.42), benchPadMat);
    pad.position.set(0, 0.406, -0.39);
    pad.castShadow = true;
    pad.receiveShadow = true;
    this.benchGroup.add(pad);

    const padTrim = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.014, 0.014), this.matTrimMat);
    padTrim.position.set(0, 0.408, -0.178);
    this.benchGroup.add(padTrim);

    const legFrameGeo = new THREE.BoxGeometry(0.055, 0.372, 0.055);
    const footCapGeo = new THREE.BoxGeometry(0.078, 0.02, 0.078);
    [
      [-0.35, -0.25],
      [0.35, -0.25],
      [-0.35, -0.53],
      [0.35, -0.53],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legFrameGeo, steelMat);
      leg.position.set(lx, 0.186, lz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      this.benchGroup.add(leg);

      const foot = new THREE.Mesh(footCapGeo, this.rubberMat);
      foot.position.set(lx, 0.01, lz);
      this.benchGroup.add(foot);
    });

    const crossbarL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.32), steelMat);
    crossbarL.position.set(-0.35, 0.12, -0.39);
    this.benchGroup.add(crossbarL);
    const crossbarR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.32), steelMat);
    crossbarR.position.set(0.35, 0.12, -0.39);
    this.benchGroup.add(crossbarR);
    const crossbarMid = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.042, 0.045), steelMat);
    crossbarMid.position.set(0, 0.14, -0.39);
    this.benchGroup.add(crossbarMid);

    this.benchGroup.visible = false;
    this.group.add(this.benchGroup);

    // Architectural Back Wall (front surface flush at z = -0.26)
    const backWallMesh = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.18, 0.08), this.wallBackMat);
    backWallMesh.position.set(0, 1.09, -0.3);
    backWallMesh.receiveShadow = true;
    backWallMesh.castShadow = true;
    this.wallBackGroup.add(backWallMesh);

    const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.085, 0.092), steelMat);
    backBaseboard.position.set(0, 0.0425, -0.298);
    this.wallBackGroup.add(backBaseboard);

    const backEdgeL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 2.18, 0.092), steelMat);
    backEdgeL.position.set(-0.86, 1.09, -0.298);
    this.wallBackGroup.add(backEdgeL);
    const backEdgeR = new THREE.Mesh(new THREE.BoxGeometry(0.022, 2.18, 0.092), steelMat);
    backEdgeR.position.set(0.86, 1.09, -0.298);
    this.wallBackGroup.add(backEdgeR);

    const backTopTrim = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.014, 0.094), this.matTrimMat);
    backTopTrim.position.set(0, 2.18, -0.298);
    this.wallBackGroup.add(backTopTrim);

    this.wallBackGroup.visible = false;
    this.group.add(this.wallBackGroup);

    // Sleek Framed Front Studio Wall (inner face flush at z = +0.54; fades transparent from front 0°!)
    const frontWallPane = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.08, 0.036), this.wallFrontMat);
    frontWallPane.position.set(0, 1.04, 0.558);
    this.wallFrontGroup.add(frontWallPane);

    const frontBase = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.055, 0.06), steelMat);
    frontBase.position.set(0, 0.0275, 0.558);
    this.wallFrontGroup.add(frontBase);
    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.035, 0.06), this.matTrimMat);
    frontTop.position.set(0, 2.09, 0.558);
    this.wallFrontGroup.add(frontTop);
    const frontPostL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.1, 0.06), steelMat);
    frontPostL.position.set(-0.75, 1.05, 0.558);
    this.wallFrontGroup.add(frontPostL);
    const frontPostR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.1, 0.06), steelMat);
    frontPostR.position.set(0.75, 1.05, 0.558);
    this.wallFrontGroup.add(frontPostR);

    this.wallFrontGroup.visible = false;
    this.group.add(this.wallFrontGroup);

    // Soft studio radial contact shadow
    const shadowGeo = new THREE.PlaneGeometry(2.1, 2.1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    });
    this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.y = 0.002;
    this.group.add(this.contactShadow);
    this.disposables.push(shadowGeo, shadowMat);

    // === 2. SEAMLESS UNIFIED ATHLETIC COMPRESSION GYM SUIT ===
    this.root.add(this.pelvisGroup);
    this.pelvisGroup.position.set(0, 0.94, 0);

    // Flat tailored compression suit dark-trim material (waistband, zipper track, collar base)
    const suitTrimMat = new THREE.MeshStandardMaterial({
      color: 0x0b1019,
      roughness: 0.62,
      metalness: 0.14,
      transparent: false,
      opacity: 1.0,
    });
    this.disposables.push(suitTrimMat);

    // Male slim, straight athletic V-taper track-pants waist/hips with compact natural trouser rise (no bulky box!)
    const pelvisGeoMale = createTorsoLathe(
      0.195,
      [
        [0.001, -0.58],
        [0.062, -0.52],
        [0.106, -0.34],
        [0.123, -0.1],
        [0.127, 0.16],
        [0.128, 0.4],
        [0.128, 0.56],
        [0.001, 0.6],
      ],
      28,
      1.02,
      0.64,
    );
    flattenFrontPelvis(pelvisGeoMale, 0.78, 0.8, 0, 0, 0.06);
    this.pelvisMeshMale = new THREE.Mesh(pelvisGeoMale, this.shortsMat);
    this.pelvisMeshMale.castShadow = true;
    this.pelvisMeshMale.receiveShadow = true;
    this.pelvisGroup.add(this.pelvisMeshMale);

    // Female slim, flat-front full-length light green athletic leggings pelvis base
    const pelvisGeoFemale = createTorsoLathe(
      0.2,
      [
        [0.001, -0.45],
        [0.138, -0.34],
        [0.144, -0.04],
        [0.134, 0.32],
        [0.118, 0.56],
        [0.001, 0.6],
      ],
      28,
      1.03,
      0.63,
    );
    flattenFrontPelvis(pelvisGeoFemale, 0.72, 0.8, 0, 0, 0.06);
    this.pelvisMeshFemale = new THREE.Mesh(pelvisGeoFemale, this.femaleLeggingMat);
    this.pelvisMeshFemale.castShadow = true;
    this.pelvisMeshFemale.receiveShadow = true;
    this.pelvisGroup.add(this.pelvisMeshFemale);

    // Seamless, parallel flush longline transition blending female light green top flatly over hips into leggings
    const femaleLonglineGeo = createTorsoLathe(
      0.1,
      [
        [0.1418, 0.0],
        [0.1382, 0.26],
        [0.1346, 0.52],
        [0.1266, 0.76],
        [0.1186, 1.0],
      ],
      28,
      1.033,
      0.633,
    );
    flattenFrontPelvis(femaleLonglineGeo, 0.722, 0.802, 0, 0, 0.06);
    const femaleLonglineHem = new THREE.Mesh(femaleLonglineGeo, this.femaleTopMat);
    femaleLonglineHem.position.y = 0.012;
    femaleLonglineHem.castShadow = true;
    femaleLonglineHem.receiveShadow = true;
    this.pelvisGroup.add(femaleLonglineHem);
    this.femaleSuitExtras.push(femaleLonglineHem);

    // Sleek flat low-profile compression waistband seams matched per gender
    const addWaistAndHipTrim = (
      isFemale: boolean,
      waistR: number,
      waistScaleX: number,
      waistScaleZ: number,
      hipStripeX: number,
      includeWaistband: boolean,
    ) => {
      const target = isFemale ? this.femaleSuitExtras : this.maleSuitExtras;
      const stripeMat = isFemale ? this.femaleSeamMat : this.accentMat;
      if (includeWaistband) {
        const wbGeo = new THREE.TorusGeometry(waistR, 0.005, 8, 32);
        wbGeo.rotateX(Math.PI / 2);
        wbGeo.scale(waistScaleX, 1.65, waistScaleZ);
        flattenFrontPelvis(wbGeo, 0.76, 0.82, 0, 0, 0.05);
        wbGeo.computeVertexNormals();
        const wb = new THREE.Mesh(wbGeo, suitTrimMat);
        wb.position.y = 0.095;
        this.pelvisGroup.add(wb);
        target.push(wb);

        const wlGeo = new THREE.TorusGeometry(waistR + 0.0006, 0.0022, 6, 32);
        wlGeo.rotateX(Math.PI / 2);
        wlGeo.scale(waistScaleX, 1.0, waistScaleZ);
        flattenFrontPelvis(wlGeo, 0.77, 0.83, 0, 0, 0.05);
        wlGeo.computeVertexNormals();
        const wl = new THREE.Mesh(wlGeo, this.accentMat);
        wl.position.y = 0.102;
        this.pelvisGroup.add(wl);
        target.push(wl);
      }

      ([-1, 1] as const).forEach((side) => {
        const hs = new THREE.Mesh(
          new THREE.BoxGeometry(isFemale ? 0.0044 : 0.0065, isFemale ? 0.172 : 0.168, isFemale ? 0.007 : 0.01),
          stripeMat,
        );
        hs.position.set(side * hipStripeX, isFemale ? -0.004 : 0.01, 0);
        this.pelvisGroup.add(hs);
        target.push(hs);
      });
    };
    addWaistAndHipTrim(false, 0.128, 1.02, 0.64, 0.131, true);
    addWaistAndHipTrim(true, 0.119, 1.03, 0.63, 0.144, false);

    // Back, prone stomach & seated bottom markers on pelvis for exact floor/mat grounding
    this.addGroundMarker(this.pelvisGroup, 0, -0.01, -0.072, 'supine');
    this.addGroundMarker(this.pelvisGroup, 0, -0.01, 0.118, 'prone_stomach');
    this.addGroundMarker(this.pelvisGroup, 0, -0.12, 0.0, 'sit');

    // --- Lower Spine (Gender-Tailored Flat Midsection & Natural Waist Taper) ---
    this.pelvisGroup.add(this.spineLowerGroup);
    this.spineLowerGroup.position.set(0, 0.08, 0);

    const buildAbdomenSuit = (
      pts: Array<[number, number]>,
      scaleX: number,
      scaleZ: number,
      frontZScale: number,
      backZScale: number,
      mat: THREE.Material,
      isFemale: boolean,
    ): THREE.Mesh => {
      const geo = createTorsoLathe(this.spineLowerLen + 0.06, pts, 28, scaleX, scaleZ);
      sculptAsymmetricTorso(geo, frontZScale, backZScale);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = -0.02;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.spineLowerGroup.add(mesh);

      const seamMat = isFemale ? this.femaleSeamMat : this.accentMat;

      // Continuing vertical front sports zipper (male) or delicate darker-green center seam (female)
      const zipBackPts: THREE.Vector3[] = [];
      const zipCorePts: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const y = THREE.MathUtils.lerp(0.036, 0.258, k / 8);
        const z = sampleTorsoFrontZ(geo, 0, y);
        zipBackPts.push(new THREE.Vector3(0, y, z + 0.0018));
        zipCorePts.push(new THREE.Vector3(0, y, z + 0.0038));
      }
      if (isFemale) {
        mesh.add(
          new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zipBackPts), 14, 0.0022, 6, false), seamMat),
        );
        // Subtle darker-green princess contour seams accentuating the natural waist taper
        ([-1, 1] as const).forEach((side) => {
          const contourPts: THREE.Vector3[] = [];
          for (let k = 0; k <= 8; k++) {
            const t = k / 8;
            const y = THREE.MathUtils.lerp(0.034, 0.258, t);
            const waistIn = Math.sin(t * Math.PI) * 0.012;
            const x = side * (THREE.MathUtils.lerp(0.064, 0.056, t) - waistIn);
            contourPts.push(new THREE.Vector3(x, y, sampleTorsoFrontZ(geo, x, y) + 0.0016));
          }
          mesh.add(
            new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(contourPts), 14, 0.0021, 6, false), seamMat),
          );
        });
      } else {
        mesh.add(
          new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zipBackPts), 14, 0.0046, 6, false), suitTrimMat),
        );
        mesh.add(
          new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zipCorePts), 14, 0.002, 6, false), this.metalMat),
        );
      }

      // Continuing athletic side-stripes along outer flanks
      ([-1, 1] as const).forEach((side) => {
        const sidePts: THREE.Vector3[] = [];
        for (let k = 0; k <= 8; k++) {
          const y = THREE.MathUtils.lerp(0.034, 0.258, k / 8);
          const sx = sampleTorsoSideX(geo, y, side);
          sidePts.push(new THREE.Vector3(sx + side * 0.002, y, 0));
        }
        mesh.add(
          new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sidePts), 12, isFemale ? 0.0028 : 0.0036, 6, false), seamMat),
        );
      });

      // Subtle twin vertical core highlight strips flanking the center zipper (zero round belly circle!)
      ([-1, 1] as const).forEach((side) => {
        const corePanel = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.13), this.heatMats.core);
        const midY = 0.138;
        const fx = side * 0.034;
        const fz = sampleTorsoFrontZ(geo, fx, midY) + 0.0026;
        corePanel.position.set(fx, midY, fz);
        corePanel.rotation.y = side * 0.24;
        corePanel.visible = false;
        mesh.add(corePanel);
        this.heatMeshes.core.push(corePanel);
      });

      return mesh;
    };

    // Male trim flat charcoal/navy midsection
    this.abdomenMeshMale = buildAbdomenSuit(
      [
        [0.001, 0],
        [0.128, 0.04],
        [0.124, 0.35],
        [0.132, 0.72],
        [0.142, 0.96],
        [0.001, 1.0],
      ],
      1.02,
      0.64,
      0.78,
      0.8,
      this.tankMat,
      false,
    );

    // Female fitted waist-tapered full light green athletic suit midsection
    this.abdomenMeshFemale = buildAbdomenSuit(
      [
        [0.001, 0],
        [0.121, 0.04],
        [0.106, 0.36],
        [0.114, 0.72],
        [0.123, 0.96],
        [0.001, 1.0],
      ],
      0.99,
      0.63,
      0.78,
      0.82,
      this.femaleTopMat,
      true,
    );

    // Prone stomach marker on lower abdomen
    this.addGroundMarker(this.spineLowerGroup, 0, 0.1, 0.105, 'prone_stomach');

    // --- Upper Spine (Male Charcoal/Navy V-Neck Compression Top vs. Female Teal/Emerald High-Neck Longline Top) ---
    this.spineLowerGroup.add(this.spineUpperGroup);
    this.spineUpperGroup.position.set(0, this.spineLowerLen, 0);

    const chestGeoMale = createTorsoLathe(
      this.spineUpperLen + 0.08,
      [
        [0.001, 0],
        [0.14, 0.04],
        [0.156, 0.28],
        [0.176, 0.64],
        [0.168, 0.84],
        [0.105, 0.96],
        [0.001, 1.0],
      ],
      28,
      1.07,
      0.66,
    );
    sculptAsymmetricTorso(chestGeoMale, 0.86, 0.8);
    this.chestMeshMale = new THREE.Mesh(chestGeoMale, this.tankMat);
    this.chestMeshMale.position.y = -0.04;
    this.chestMeshMale.castShadow = true;
    this.chestMeshMale.receiveShadow = true;
    this.spineUpperGroup.add(this.chestMeshMale);
    buildChestFrontSuitDetails(
      this.chestMeshMale,
      this.skinMat,
      this.accentMat,
      this.metalMat,
      suitTrimMat,
      0.056,
      0.344,
      0.244,
      0.042,
      0.042,
      0.292,
      false,
    );

    // Female natural athletic torso in sporty teal/emerald high-neck compression top
    const chestGeoFemale = createTorsoLathe(
      this.spineUpperLen + 0.075,
      [
        [0.001, 0],
        [0.121, 0.04],
        [0.136, 0.3],
        [0.146, 0.62],
        [0.132, 0.84],
        [0.088, 0.96],
        [0.001, 1.0],
      ],
      28,
      0.98,
      0.67,
    );
    sculptAsymmetricTorso(chestGeoFemale, 0.86, 0.82);
    this.chestMeshFemale = new THREE.Mesh(chestGeoFemale, this.femaleTopMat);
    this.chestMeshFemale.position.y = -0.04;
    this.chestMeshFemale.castShadow = true;
    this.chestMeshFemale.receiveShadow = true;
    this.spineUpperGroup.add(this.chestMeshFemale);
    buildChestFrontSuitDetails(
      this.chestMeshFemale,
      this.skinMat,
      this.accentMat,
      this.metalMat,
      suitTrimMat,
      0.048,
      0.336,
      0.26,
      0.042,
      0.042,
      0.285,
      true,
      this.femaleSeamMat,
    );

    // Male low-profile collar ring hugging neck base
    const maleCollar = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.008, 10, 28), suitTrimMat);
    maleCollar.rotation.x = Math.PI / 2;
    maleCollar.scale.set(1.03, 0.98, 1.0);
    maleCollar.position.set(0, 0.312, 0.0);
    this.spineUpperGroup.add(maleCollar);
    this.maleSuitExtras.push(maleCollar);

    // Female modest high-neck / mock-neck collar covering chest & collarbone up to base of neck
    const femaleMockNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.077, 0.056, 24),
      this.femaleTopMat,
    );
    femaleMockNeck.position.set(0, 0.318, 0.0);
    femaleMockNeck.scale.set(1.02, 1.0, 0.94);
    femaleMockNeck.castShadow = true;
    this.spineUpperGroup.add(femaleMockNeck);
    this.femaleSuitExtras.push(femaleMockNeck);

    const femaleMockTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.0625, 0.0032, 8, 28),
      this.femaleSeamMat,
    );
    femaleMockTrim.rotation.x = Math.PI / 2;
    femaleMockTrim.scale.set(1.02, 0.94, 1.0);
    femaleMockTrim.position.set(0, 0.344, 0.0);
    this.spineUpperGroup.add(femaleMockTrim);
    this.femaleSuitExtras.push(femaleMockTrim);

    // Gender-fitted armhole trims matching shoulder widths cleanly
    ([-1, 1] as const).forEach((side) => {
      const mArmhole = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.0046, 8, 22), this.accentMat);
      mArmhole.rotation.y = Math.PI / 2;
      mArmhole.scale.set(0.84, 1.12, 1.0);
      mArmhole.position.set(side * 0.162, 0.2, 0.0);
      this.spineUpperGroup.add(mArmhole);
      this.maleSuitExtras.push(mArmhole);

      const fArmhole = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.0034, 8, 22), this.femaleSeamMat);
      fArmhole.rotation.y = Math.PI / 2;
      fArmhole.scale.set(0.82, 1.08, 1.0);
      fArmhole.position.set(side * 0.136, 0.204, 0.0);
      this.spineUpperGroup.add(fArmhole);
      this.femaleSuitExtras.push(fArmhole);
    });

    // Chest & upper-back markers for prone/supine grounding
    this.addGroundMarker(this.spineUpperGroup, 0, 0.16, 0.126, 'auto');
    this.addGroundMarker(this.spineUpperGroup, 0, 0.16, -0.082, 'supine');

    // Single vertical goblet dumbbell cupped between both hands just in front of the chest
    this.gobletAnchorGroup.position.set(0, 0.1, 0.312);
    this.gobletAnchorGroup.visible = false;
    this.spineUpperGroup.add(this.gobletAnchorGroup);

    this.gobletDumbbell = createDumbbellMesh(this.metalMat, this.rubberMat, this.accentMat);
    this.gobletDumbbell.rotation.set(0, 0, Math.PI / 2);
    this.gobletDumbbell.scale.setScalar(1.12);
    this.gobletAnchorGroup.add(this.gobletDumbbell);

    // Hand cupping targets tucked directly underneath the left (+X) & right (-X) edges of the top hex plate
    this.gobletCupL.position.set(0.066, 0.102, 0.008);
    this.gobletCupR.position.set(-0.066, 0.102, 0.008);
    this.gobletAnchorGroup.add(this.gobletCupL);
    this.gobletAnchorGroup.add(this.gobletCupR);

    // --- Neck (firmly embedded into traps & skull base) ---
    this.spineUpperGroup.add(this.neckGroup);
    this.neckGroup.position.set(0, 0.275, 0.0);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.054, 0.068, 0.145, 16),
      this.skinMat,
    );
    neckMesh.position.y = 0.052;
    neckMesh.castShadow = true;
    this.neckGroup.add(neckMesh);

    // --- Head & Realistic Face ---
    this.neckGroup.add(this.headGroup);
    this.headGroup.position.set(0, 0.125, 0.008);

    // Skull cranium
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), this.skinMat);
    cranium.scale.set(0.92, 1.06, 1.0);
    cranium.position.set(0, 0.082, -0.004);
    cranium.castShadow = true;
    cranium.receiveShadow = true;
    this.headGroup.add(cranium);

    // Sculpted jaw / chin
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.084, 18, 14), this.skinMat);
    jaw.scale.set(0.94, 0.92, 0.92);
    jaw.position.set(0, 0.025, 0.02);
    jaw.castShadow = true;
    this.headGroup.add(jaw);

    // Subtle beard/jaw shadow for male coach
    const stubbleMat = new THREE.MeshStandardMaterial({
      color: 0x5c3c2d,
      roughness: 0.92,
      transparent: true,
      opacity: 0.16,
    });
    const stubble = new THREE.Mesh(new THREE.SphereGeometry(0.0848, 14, 10), stubbleMat);
    stubble.scale.set(0.93, 0.62, 0.9);
    stubble.position.set(0, 0.012, 0.025);
    this.headGroup.add(stubble);
    this.maleFaceExtras.push(stubble);
    this.disposables.push(stubbleMat);

    // Ears
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), this.skinMat);
      ear.scale.set(0.5, 1.25, 0.78);
      ear.position.set(side * 0.102, 0.072, -0.008);
      this.headGroup.add(ear);
    });

    // Sculpted nose
    const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.028, 4, 8), this.skinMat);
    nose.rotation.x = 0.25;
    nose.position.set(0, 0.068, 0.108);
    this.headGroup.add(nose);

    // Eyes (sclera + iris + catchlight + animated blink eyelids)
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.2 });
    const gleamMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const browMat = new THREE.MeshStandardMaterial({ color: 0x171414, roughness: 0.75 });
    this.disposables.push(scleraMat, irisMat, gleamMat, browMat);

    [-0.036, 0.036].forEach((x) => {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), scleraMat);
      sclera.scale.set(1.15, 0.85, 0.6);
      sclera.position.set(x, 0.088, 0.092);
      this.headGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), irisMat);
      iris.position.set(x, 0.088, 0.1);
      this.headGroup.add(iris);

      const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 6, 6), gleamMat);
      gleam.position.set(x + 0.0035, 0.091, 0.108);
      this.headGroup.add(gleam);

      const eyelid = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.014), this.skinMat);
      eyelid.position.set(x, 0.095, 0.099);
      eyelid.scale.y = 0.08;
      this.headGroup.add(eyelid);
      this.eyeLids.push(eyelid);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.008, 0.012), browMat);
      brow.position.set(x, 0.112, 0.098);
      brow.rotation.z = x > 0 ? -0.1 : 0.1;
      this.headGroup.add(brow);

      // Subtle feminine upper lash accent
      const lash = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.0045, 0.008), browMat);
      lash.position.set(x, 0.097, 0.102);
      lash.rotation.z = x > 0 ? -0.08 : 0.08;
      this.headGroup.add(lash);
      this.femaleFaceExtras.push(lash);
    });

    // Animated lip-synced mouth
    const mouthMat = new THREE.MeshStandardMaterial({ color: 0x994a44, roughness: 0.48 });
    this.mouthMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.024, 6, 10), mouthMat);
    this.mouthMesh.rotation.z = Math.PI / 2;
    this.mouthMesh.position.set(0, 0.028, 0.094);
    this.headGroup.add(this.mouthMesh);
    this.disposables.push(mouthMat);

    // Wireless coach headset + mic boom
    const headsetMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.5 });
    const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 12), headsetMat);
    earPod.rotation.z = Math.PI / 2;
    earPod.position.set(0.11, 0.072, -0.004);
    this.headGroup.add(earPod);

    const micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.11, 8), this.metalMat);
    micBoom.rotation.set(0.28, 0, -1.15);
    micBoom.position.set(0.072, 0.044, 0.056);
    this.headGroup.add(micBoom);

    const micTip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), this.accentMat);
    micTip.position.set(0.028, 0.024, 0.092);
    this.headGroup.add(micTip);
    this.disposables.push(headsetMat);

    // Athletic sweatband / headband wrapping cranium cleanly
    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.014, 10, 28), this.accentMat);
    headband.rotation.x = Math.PI / 2 + 0.16;
    headband.scale.set(0.95, 1.02, 1.0);
    headband.position.set(0, 0.132, -0.002);
    this.headGroup.add(headband);

    // Optional front circular selfie disc (shown only when user uploads a custom selfie)
    this.selfieDisc = new THREE.Mesh(new THREE.CircleGeometry(0.095, 28), this.selfieMat);
    this.selfieDisc.position.set(0, 0.076, 0.112);
    this.selfieDisc.visible = false;
    this.headGroup.add(this.selfieDisc);

    // Build all 4 3D hairstyles (all anchored to headGroup so they NEVER detach!)
    const capGeo = new THREE.SphereGeometry(0.1155, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const addBaseHairCap = (target: THREE.Group, scaleY = 1.02, yOff = 0.088) => {
      const cap = new THREE.Mesh(capGeo, this.hairMat);
      cap.scale.set(0.94, scaleY, 1.02);
      cap.position.set(0, yOff, -0.012);
      cap.rotation.x = -0.14;
      cap.castShadow = true;
      target.add(cap);
    };

    // fade
    addBaseHairCap(this.hairGroups.fade, 1.04, 0.09);
    const fadeTop = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 12), this.hairMat);
    fadeTop.scale.set(1.02, 0.56, 1.14);
    fadeTop.position.set(0, 0.175, 0.004);
    this.hairGroups.fade.add(fadeTop);

    // buzz
    addBaseHairCap(this.hairGroups.buzz, 0.99, 0.086);

    // crop (fuller textured bob/crop)
    addBaseHairCap(this.hairGroups.crop, 1.08, 0.09);
    const cropBack = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), this.hairMat);
    cropBack.scale.set(1.04, 1.18, 0.85);
    cropBack.position.set(0, 0.056, -0.068);
    this.hairGroups.crop.add(cropBack);

    // ponytail (sleek base + sporty accent tie + slightly higher athletic ponytail visible across angles)
    addBaseHairCap(this.hairGroups.ponytail, 1.05, 0.09);
    const ponyTie = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 18), this.accentMat);
    ponyTie.rotation.x = Math.PI / 2 - 0.65;
    ponyTie.position.set(0, 0.172, -0.096);
    this.hairGroups.ponytail.add(ponyTie);
    const ponyTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.175, 6, 12), this.hairMat);
    ponyTail.rotation.x = 0.6;
    ponyTail.position.set(0, 0.125, -0.156);
    ponyTail.castShadow = true;
    this.hairGroups.ponytail.add(ponyTail);

    Object.values(this.hairGroups).forEach((hg) => this.headGroup.add(hg));

    // Head back marker for supine grounding
    this.addGroundMarker(this.headGroup, 0, 0.09, -0.11, 'supine');

    // === 3. SEAMLESS ARMS (Left = +X, Right = -X) ===
    const buildArm = (
      side: 1 | -1,
      shoulderPivot: THREE.Group,
      elbowPivot: THREE.Group,
      wristPivot: THREE.Group,
    ): THREE.Group => {
      this.spineUpperGroup.add(shoulderPivot);
      shoulderPivot.position.set(side * 0.212, 0.205, 0);

      // Blended deltoid contour tucked smoothly into torso armhole & upper arm (NO floating ball!)
      const deltCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 16), this.skinMat);
      deltCap.position.set(side * -0.022, -0.008, 0);
      deltCap.scale.set(0.94, 1.14, 0.92);
      deltCap.castShadow = true;
      shoulderPivot.add(deltCap);
      this.shoulderCapMeshes.push(deltCap);

      // Soft feathered shoulder heatmap glow shell
      const shHeat = new THREE.Mesh(new THREE.SphereGeometry(0.067, 14, 12), this.heatMats.shoulders);
      shHeat.position.set(side * -0.022, -0.008, 0);
      shHeat.scale.set(0.96, 1.16, 0.94);
      shoulderPivot.add(shHeat);
      this.heatMeshes.shoulders.push(shHeat);

      // Sculpted bare upper arm (bicep/tricep taper)
      const upperArmGeo = createTaperedLimbGeometry(this.upperArmLen, 0.058, 0.056, 0.044, 0.42, 16);
      const upperArm = new THREE.Mesh(upperArmGeo, this.skinMat);
      upperArm.castShadow = true;
      upperArm.receiveShadow = true;
      shoulderPivot.add(upperArm);

      // Upper arm heatmap glow sleeve (biceps & triceps visible from ALL angles!)
      const armHeatGeo = createTaperedLimbGeometry(this.upperArmLen * 0.8, 0.062, 0.0615, 0.049, 0.45, 16);
      const armHeat = new THREE.Mesh(armHeatGeo, this.heatMats.arms);
      armHeat.position.y = -this.upperArmLen * 0.08;
      shoulderPivot.add(armHeat);
      this.heatMeshes.arms.push(armHeat);

      // Elbow spherical joint cap (connects upper arm & forearm seamlessly!)
      shoulderPivot.add(elbowPivot);
      elbowPivot.position.set(0, -this.upperArmLen, 0);
      const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), this.skinMat);
      elbowCap.castShadow = true;
      elbowPivot.add(elbowCap);
      this.addGroundMarker(elbowPivot, 0, -0.02, -0.02, 'hands_toes');
      this.supineMarkers.push(elbowPivot.children[elbowPivot.children.length - 1]);

      // Forearm
      const forearmGeo = createTaperedLimbGeometry(this.forearmLen, 0.045, 0.044, 0.031, 0.28, 16);
      const forearm = new THREE.Mesh(forearmGeo, this.skinMat);
      forearm.castShadow = true;
      forearm.receiveShadow = true;
      elbowPivot.add(forearm);

      // High-contrast neon/white dual-stripe athletic wrist wrap
      const wrapNeon = new THREE.Mesh(new THREE.CylinderGeometry(0.0345, 0.033, 0.042, 14), this.accentMat);
      wrapNeon.position.y = -this.forearmLen + 0.03;
      elbowPivot.add(wrapNeon);
      const wrapWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.0355, 0.0345, 0.012, 14), this.whiteTrimMat);
      wrapWhite.position.y = -this.forearmLen + 0.03;
      elbowPivot.add(wrapWhite);

      // Wrist & sculpted hand
      elbowPivot.add(wristPivot);
      wristPivot.position.set(0, -this.forearmLen, 0);

      const palm = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.048, 6, 10), this.skinMat);
      palm.scale.set(0.86, 1.0, 1.12);
      palm.position.set(0, -0.042, 0.006);
      palm.castShadow = true;
      wristPivot.add(palm);

      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.028, 4, 8), this.skinMat);
      thumb.rotation.set(0.35, 0, side * -0.5);
      thumb.position.set(side * -0.024, -0.036, 0.026);
      wristPivot.add(thumb);

      this.addGroundMarker(wristPivot, 0, -0.072, 0, 'hands_toes');

      // Attached 3D Hex Dumbbell inside hand pivot
      const db = createDumbbellMesh(this.metalMat, this.rubberMat, this.accentMat);
      db.position.set(0, -0.056, 0.012);
      db.visible = false;
      wristPivot.add(db);
      return db;
    };

    this.dumbbellL = buildArm(1, this.shoulderL, this.elbowL, this.wristL);
    this.dumbbellR = buildArm(-1, this.shoulderR, this.elbowR, this.wristR);

    // === 4. SEAMLESS LEGS (Left = +X, Right = -X) ===
    const buildLeg = (
      side: 1 | -1,
      hipPivot: THREE.Group,
      kneePivot: THREE.Group,
      anklePivot: THREE.Group,
    ) => {
      this.pelvisGroup.add(hipPivot);
      hipPivot.position.set(side * 0.105, -0.06, 0);

      // Tucked internal hip seal hidden strictly behind slim flat pelvis front (zero protruding ovals!)
      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), this.shortsMat);
      hipBall.position.set(side * -0.012, 0.016, -0.015);
      hipBall.scale.set(0.84, 0.96, 0.8);
      hipBall.castShadow = false;
      hipPivot.add(hipBall);
      this.hipSocketMeshes.push(hipBall);
      this.legGarmentMeshes.push(hipBall);

      // Thigh (100% solid opaque full-length track pants/leggings flush beneath slim flat pelvis)
      const thighGeo = createTaperedLimbGeometry(this.thighLen, 0.064, 0.061, 0.05, 0.34, 18);
      const thigh = new THREE.Mesh(thighGeo, this.shortsMat);
      thigh.castShadow = true;
      thigh.receiveShadow = true;
      hipPivot.add(thigh);
      this.legGarmentMeshes.push(thigh);

      // Male-only slim upper-thigh trouser blend closing the inner seam cleanly without adding hip bulk
      const maleUpperThighGeo = createTaperedLimbGeometry(0.24, 0.065, 0.061, 0.05, 0.34, 18);
      maleUpperThighGeo.scale(1.0, 1.0, 0.9);
      const maleUpperThigh = new THREE.Mesh(maleUpperThighGeo, this.shortsMat);
      maleUpperThigh.position.set(side * -0.009, 0.012, -0.002);
      maleUpperThigh.castShadow = true;
      maleUpperThigh.receiveShadow = true;
      hipPivot.add(maleUpperThigh);
      this.maleSuitExtras.push(maleUpperThigh);

      // Subtle side athletic seam stripe down thigh
      const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(0.0068, this.thighLen * 0.84, 0.011), this.accentMat);
      sideStripe.position.set(side * 0.059, -this.thighLen * 0.44, 0);
      hipPivot.add(sideStripe);
      this.legStripeMeshes.push(sideStripe);
      this.thighStripeMeshes.push({ mesh: sideStripe, side });

      // Quads heatmap mesh retained for bookkeeping but kept invisible so pants stay 100% solid opaque
      const quadHeat = new THREE.Mesh(
        createTaperedLimbGeometry(this.thighLen * 0.76, 0.084, 0.076, 0.052, 0.38, 16),
        this.heatMats.quads,
      );
      quadHeat.position.set(0, -this.thighLen * 0.12, 0.01);
      quadHeat.scale.set(0.95, 1, 1.03);
      quadHeat.visible = false;
      hipPivot.add(quadHeat);
      this.heatMeshes.quads.push(quadHeat);

      // Seamless knee joint cap covered by solid opaque track pants/leggings (for both male & female!)
      hipPivot.add(kneePivot);
      kneePivot.position.set(0, -this.thighLen, 0);

      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), this.shortsMat);
      kneeCap.scale.set(0.92, 0.98, 0.94);
      kneeCap.castShadow = true;
      kneeCap.receiveShadow = true;
      kneePivot.add(kneeCap);
      this.legGarmentMeshes.push(kneeCap);
      this.addGroundMarker(kneePivot, 0, -0.04, 0.045);

      // Solid opaque lower leg / calf pant sleeve extending all the way down to the ankle/sneaker collar
      const shinGeo = createTaperedLimbGeometry(this.shinLen, 0.058, 0.06, 0.041, 0.28, 16);
      const pantShin = new THREE.Mesh(shinGeo, this.shortsMat);
      pantShin.castShadow = true;
      pantShin.receiveShadow = true;
      kneePivot.add(pantShin);
      this.legGarmentMeshes.push(pantShin);

      // Continuing subtle outer leg stripe down track pant/legging calf
      const calfStripe = new THREE.Mesh(new THREE.BoxGeometry(0.007, this.shinLen * 0.78, 0.012), this.accentMat);
      calfStripe.position.set(side * 0.052, -this.shinLen * 0.42, 0);
      kneePivot.add(calfStripe);
      this.legStripeMeshes.push(calfStripe);

      // Tailored jogger ribbed ankle cuff right above the sneaker collar
      const joggerCuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.044, 0.046, 16),
        this.shortsMat,
      );
      joggerCuff.position.y = -this.shinLen + 0.022;
      joggerCuff.castShadow = true;
      joggerCuff.receiveShadow = true;
      kneePivot.add(joggerCuff);
      this.legGarmentMeshes.push(joggerCuff);

      // Calves heatmap mesh retained for bookkeeping but kept invisible so pants stay 100% solid opaque
      const calfHeat = new THREE.Mesh(
        createTaperedLimbGeometry(this.shinLen * 0.56, 0.059, 0.062, 0.042, 0.35, 14),
        this.heatMats.calves,
      );
      calfHeat.position.set(0, -this.shinLen * 0.16, -0.008);
      calfHeat.visible = false;
      kneePivot.add(calfHeat);
      this.heatMeshes.calves.push(calfHeat);

      // Ankle & multi-part training sneaker
      kneePivot.add(anklePivot);
      anklePivot.position.set(0, -this.shinLen, 0);
      const shoe = createSneakerGroup(this.shoeUpperMat, this.shoeSoleMat, this.accentMat, this.whiteTrimMat);
      anklePivot.add(shoe);

      // Heel & toe grounding markers right on the outsole bottom (y = -0.095)
      const footCat = side === 1 ? 'footL' : 'footR';
      this.addGroundMarker(anklePivot, 0, -0.095, -0.04, footCat);
      this.addGroundMarker(anklePivot, 0, -0.095, 0.19, footCat);
      // Toe tip marker for planks/push-ups/mountain climbers
      this.addGroundMarker(anklePivot, 0, -0.088, 0.21, 'hands_toes');
    };

    buildLeg(1, this.hipL, this.kneeL, this.ankleL);
    buildLeg(-1, this.hipR, this.kneeR, this.ankleR);

    // Apply initial gender + outfit styling
    this.applyOutfit(outfitHex);
    this.applyGender(initialGender);
  }

  private addGroundMarker(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    category: 'auto' | 'footL' | 'footR' | 'hands_toes' | 'supine' | 'prone_stomach' | 'sit' = 'auto',
  ) {
    const marker = new THREE.Object3D();
    marker.position.set(x, y, z);
    parent.add(marker);
    this.groundMarkers.push(marker);
    if (category === 'footL') this.footMarkersL.push(marker);
    else if (category === 'footR') this.footMarkersR.push(marker);
    else if (category === 'hands_toes') this.handsToesMarkers.push(marker);
    else if (category === 'supine') this.supineMarkers.push(marker);
    else if (category === 'prone_stomach') this.proneStomachMarkers.push(marker);
    else if (category === 'sit') this.sitMarkers.push(marker);
  }

  public setCameraYaw(yawRad: number) {
    this.currentCameraYaw = yawRad;
  }

  /**
   * Analytical 3D 2-bone arm IK: pins palm tip strictly to fixed world-space (tx, ty, tz)
   * with 0.000m sliding, drifting, or floating regardless of spine arch or elbow bend.
   */
  private solveArmPinIK(
    shoulder: THREE.Group,
    elbow: THREE.Group,
    targetWorld: Vec3,
    poleWorld: Vec3,
  ) {
    if (!shoulder.parent) return;
    shoulder.parent.updateMatrixWorld(true);
    shoulder.getWorldPosition(_ikS);
    _ikT.set(targetWorld[0], targetWorld[1], targetWorld[2]);

    const baseL1 = this.upperArmLen;
    const baseL2 = this.forearmLen + 0.072; // includes palm contact tip offset
    const sx = shoulder.scale.x;
    const sy = shoulder.scale.y;
    const sz = shoulder.scale.z;

    _ikDir.subVectors(_ikT, _ikS);
    const rawDist = _ikDir.length();
    if (rawDist < 1e-4) return;
    _ikU.copy(_ikDir).divideScalar(rawDist);

    _ikPole.set(poleWorld[0], poleWorld[1], poleWorld[2]).sub(_ikS);
    const proj = _ikPole.dot(_ikU);
    _ikBend.copy(_ikPole).addScaledVector(_ikU, -proj);
    if (_ikBend.lengthSq() < 1e-5) {
      _ikBend.set(0, 0, -1);
    }
    _ikBend.normalize();

    shoulder.parent.getWorldQuaternion(_qParent);

    // Multi-pass exact solve compensating shoulder non-uniform X/Z scale & shear on the bent forearm
    const L1 = this.upperArmLen;
    let L2 = baseL2;
    const invQParent = _qParent.clone().invert();
    const localForearm = new THREE.Vector3();
    for (let pass = 0; pass < 6; pass++) {
      const d = THREE.MathUtils.clamp(rawDist, Math.abs(L1 - L2) + 0.025, L1 + L2 - 0.002);
      const cosA = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
      const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

      _ikE.copy(_ikS).addScaledVector(_ikU, L1 * cosA).addScaledVector(_ikBend, L1 * sinA);

      _ikV1.subVectors(_ikE, _ikS).normalize();
      _ikV2.subVectors(_ikT, _ikE).normalize();

      _qTarget.setFromUnitVectors(_downAxis, _ikV1);
      shoulder.quaternion.copy(invQParent).multiply(_qTarget);
      shoulder.updateMatrixWorld(true);

      shoulder.getWorldQuaternion(_qTmp);
      if (Math.abs(sx - sy) > 1e-3 || Math.abs(sz - sy) > 1e-3) {
        // Express desired world forearm direction in shoulder-local unscaled space to cancel shear
        localForearm.copy(_ikV2).applyQuaternion(_qTmp.clone().invert());
        localForearm.set(localForearm.x / sx, localForearm.y / sy, localForearm.z / sz).normalize();
        const scaleLen = Math.sqrt(
          (localForearm.x * sx) * (localForearm.x * sx) +
          (localForearm.y * sy) * (localForearm.y * sy) +
          (localForearm.z * sz) * (localForearm.z * sz),
        );
        if (scaleLen > 0.1) L2 = baseL2 * scaleLen;
      }
    }

    if (Math.abs(sx - sy) > 1e-3 || Math.abs(sz - sy) > 1e-3) {
      localForearm.copy(_ikV2).applyQuaternion(_qTmp.clone().invert());
      localForearm.set(localForearm.x / sx, localForearm.y / sy, localForearm.z / sz).normalize();
      elbow.quaternion.setFromUnitVectors(_downAxis, localForearm);
    } else {
      _qTarget.setFromUnitVectors(_downAxis, _ikV2);
      elbow.quaternion.copy(_qTmp).invert().multiply(_qTarget);
    }
    elbow.updateMatrixWorld(true);
  }

  /**
   * Analytical 2-bone 3D Leg IK (Law of Cosines) that locks the ankle strictly at a fixed
   * world-space (x, y, z) floor target so sneakers NEVER slide sideways, forward/back, or vertically during squats.
   */
  private solveLegPinIK(
    hip: THREE.Group,
    knee: THREE.Group,
    targetWorld: Vec3,
    poleWorld: Vec3,
  ) {
    if (!hip.parent) return;
    hip.parent.updateMatrixWorld(true);
    hip.getWorldPosition(_ikS);
    _ikT.set(targetWorld[0], targetWorld[1], targetWorld[2]);

    const L1 = this.thighLen;
    const L2 = this.shinLen;

    _ikDir.subVectors(_ikT, _ikS);
    const rawDist = _ikDir.length();
    if (rawDist < 1e-4) return;
    const d = THREE.MathUtils.clamp(rawDist, Math.abs(L1 - L2) + 0.05, L1 + L2 - 0.002);
    _ikU.copy(_ikDir).divideScalar(rawDist);

    const cosA = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    _ikPole.set(poleWorld[0], poleWorld[1], poleWorld[2]).sub(_ikS);
    const proj = _ikPole.dot(_ikU);
    _ikBend.copy(_ikPole).addScaledVector(_ikU, -proj);
    if (_ikBend.lengthSq() < 1e-5) {
      _ikBend.set(0, 0, 1);
    }
    _ikBend.normalize();

    _ikE.copy(_ikS).addScaledVector(_ikU, L1 * cosA).addScaledVector(_ikBend, L1 * sinA);

    _ikV1.subVectors(_ikE, _ikS).normalize();
    _ikV2.subVectors(_ikT, _ikE).normalize();

    hip.parent.getWorldQuaternion(_qParent);
    _qTarget.setFromUnitVectors(_downAxis, _ikV1);
    hip.quaternion.copy(_qParent).invert().multiply(_qTarget);
    hip.updateMatrixWorld(true);

    hip.getWorldQuaternion(_qTmp);
    _qTarget.setFromUnitVectors(_downAxis, _ikV2);
    knee.quaternion.copy(_qTmp).invert().multiply(_qTarget);
    knee.updateMatrixWorld(true);
  }

  private levelAnkleFlat(ankle: THREE.Object3D, worldYaw: number) {
    if (!ankle.parent) return;
    ankle.parent.getWorldQuaternion(_qParent);
    _qTarget.setFromAxisAngle(_yAxis, worldYaw);
    ankle.quaternion.copy(_qParent).invert().multiply(_qTarget);
  }

  private applyOutfit(outfitHex: string) {
    if (this.currentOutfitHex === outfitHex) return;
    this.currentOutfitHex = outfitHex;
    const c = new THREE.Color(outfitHex);
    this.accentMat.color.copy(c);
    this.accentMat.emissive.copy(c);
    this.matTrimMat.color.copy(c);
    this.matTrimMat.emissive.copy(c);
  }

  private applyGender(gender: 'male' | 'female') {
    this.currentGender = gender;
    const isFemale = gender === 'female';

    // Body proportion tuning (distinct athletic silhouettes for male vs. female)
    this.pelvisMeshMale.visible = !isFemale;
    this.pelvisMeshFemale.visible = isFemale;
    this.abdomenMeshMale.visible = !isFemale;
    this.abdomenMeshFemale.visible = isFemale;
    this.chestMeshMale.visible = !isFemale;
    this.chestMeshFemale.visible = isFemale;

    this.maleSuitExtras.forEach((o) => {
      o.visible = !isFemale;
    });
    this.femaleSuitExtras.forEach((o) => {
      o.visible = isFemale;
    });

    this.femaleFaceExtras.forEach((o) => {
      o.visible = isFemale;
    });
    this.maleFaceExtras.forEach((o) => {
      o.visible = !isFemale;
    });

    // Distinct natural athletic shoulder/arm & hip proportions (female hipX 0.105 untouched; male brought slightly closer for seamless trousers)
    const shoulderX = isFemale ? 0.172 : 0.212;
    this.shoulderL.position.x = shoulderX;
    this.shoulderR.position.x = -shoulderX;
    const armScale = isFemale ? 0.84 : 1.02;
    this.shoulderL.scale.set(armScale, 1, armScale);
    this.shoulderR.scale.set(armScale, 1, armScale);

    const hipX = isFemale ? 0.105 : 0.068;
    this.hipL.position.x = hipX;
    this.hipR.position.x = -hipX;
    this.thighStripeMeshes.forEach(({ mesh, side }) => {
      mesh.position.x = side * (isFemale ? 0.059 : 0.062);
    });

    // Subtle warmer skin tone & sleek dark navy/slate compression suit tint (male unchanged)
    this.skinMat.color.setHex(isFemale ? 0xe5a57a : 0xde9a6b);
    this.tankMat.color.setHex(isFemale ? 0xd0ddef : 0xdce6f5);

    // Full-length opaque leggings/pants + contour stripes per gender
    const legMat = isFemale ? this.femaleLeggingMat : this.shortsMat;
    const legStripeMat = isFemale ? this.femaleSeamMat : this.accentMat;
    this.legGarmentMeshes.forEach((m) => {
      m.material = legMat;
    });
    this.legStripeMeshes.forEach((m) => {
      m.material = legStripeMat;
    });

    this.shoulderCapMeshes.forEach((m) => {
      m.scale.set(isFemale ? 0.82 : 0.94, isFemale ? 1.05 : 1.14, isFemale ? 0.84 : 0.92);
    });
    this.hipSocketMeshes.forEach((m) => {
      m.scale.set(isFemale ? 0.86 : 0.82, 0.94, 0.8);
    });
  }

  private applyHair(hairstyle: HairStyleCompat, gender: 'male' | 'female') {
    const effective: HairStyleCompat =
      hairstyle === 'ponytail'
        ? 'ponytail'
        : gender === 'female' && hairstyle === 'fade'
          ? 'ponytail'
          : hairstyle;
    if (this.currentHair === effective) return;
    this.currentHair = effective;
    (Object.keys(this.hairGroups) as HairStyleCompat[]).forEach((key) => {
      this.hairGroups[key].visible = key === effective;
    });
  }

  private applySelfie(url: string | null) {
    if (this.currentSelfieUrl === url) return;
    this.currentSelfieUrl = url;
    if (this.selfieTex) {
      this.selfieTex.dispose();
      this.selfieTex = null;
    }
    if (!url) {
      this.selfieDisc.visible = false;
      return;
    }
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        if (this.currentSelfieUrl !== url) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        this.selfieTex = tex;
        this.selfieMat.map = tex;
        this.selfieMat.needsUpdate = true;
        this.selfieDisc.visible = true;
      },
      undefined,
      () => {
        this.selfieDisc.visible = false;
      },
    );
  }

  public update(params: RigUpdateParams) {
    const { pose, muscles, animTime, isSpeaking, voiceLevel, customization, outfitHex } = params;

    this.applyOutfit(outfitHex);
    if (this.currentGender !== customization.gender) {
      this.applyGender(customization.gender);
    }
    this.applyHair(customization.hairstyle, customization.gender);
    this.applySelfie(customization.selfieAvatar ?? null);

    // Toggle grounded horizontal exercise mat
    const matOn = Boolean(pose.showMat);
    this.matGroup.visible = matOn;
    const floorTopY = matOn ? 0.032 : 0.0;

    // Toggle 3D studio props (bench / centered bench / vertical walls) & smartly fade wall blocking camera view
    const prop = pose.prop ?? 'none';
    this.benchGroup.visible = prop === 'bench' || prop === 'bench_center';
    this.benchGroup.position.z = prop === 'bench_center' ? 0.39 : 0.0;
    this.wallBackGroup.visible = prop === 'wall_back';
    this.wallFrontGroup.visible = prop === 'wall_front';

    // cosYaw > 0 means camera is on the +Z front side; < 0 means camera is on the -Z rear side
    const cosYaw = Math.cos(this.currentCameraYaw);
    if (this.wallFrontGroup.visible) {
      const targetFrontOp = cosYaw > 0.25 ? THREE.MathUtils.lerp(0.45, 0.14, (cosYaw - 0.25) / 0.75) : 0.62;
      this.wallFrontMat.opacity = THREE.MathUtils.lerp(this.wallFrontMat.opacity, targetFrontOp, 0.18);
    }
    if (this.wallBackGroup.visible) {
      const targetBackOp = cosYaw < -0.25 ? THREE.MathUtils.lerp(0.88, 0.22, (-cosYaw - 0.25) / 0.75) : 0.96;
      this.wallBackMat.opacity = THREE.MathUtils.lerp(this.wallBackMat.opacity, targetBackOp, 0.18);
    }

    // Apply hierarchical bone rotations (zero detachment guaranteed by scene-graph parenting!)
    setEuler(this.pelvisGroup, pose.pelvisRot);
    setEuler(this.spineLowerGroup, pose.spineLower);
    setEuler(this.spineUpperGroup, pose.spineUpper);
    setEuler(this.neckGroup, pose.neck);
    setEuler(this.headGroup, pose.head);

    setEuler(this.shoulderL, pose.shoulderL);
    setEuler(this.elbowL, pose.elbowL);
    setEuler(this.wristL, pose.wristL);

    setEuler(this.shoulderR, pose.shoulderR);
    setEuler(this.elbowR, pose.elbowR);
    setEuler(this.wristR, pose.wristR);

    setEuler(this.hipL, pose.hipL);
    setEuler(this.kneeL, pose.kneeL);
    setEuler(this.ankleL, pose.ankleL);

    setEuler(this.hipR, pose.hipR);
    setEuler(this.kneeR, pose.kneeR);
    setEuler(this.ankleR, pose.ankleR);

    // Attached 3D dumbbells
    this.dumbbellL.visible = Boolean(pose.showDumbbellL);
    this.dumbbellR.visible = Boolean(pose.showDumbbellR);
    this.gobletAnchorGroup.visible = Boolean(pose.showGobletDumbbell);
    if (pose.dumbbellRotL) setEuler(this.dumbbellL, pose.dumbbellRotL);
    else this.dumbbellL.rotation.set(0, 0, 0);
    if (pose.dumbbellRotR) setEuler(this.dumbbellR, pose.dumbbellRotR);
    else this.dumbbellR.rotation.set(0, 0, 0);

    // Reset pelvis local position before leveling ankles & computing exact floor contact
    const ox = pose.pelvisOffset?.[0] ?? 0;
    const oy = pose.pelvisOffset?.[1] ?? 0;
    const oz = pose.pelvisOffset?.[2] ?? 0;
    this.pelvisGroup.position.set(ox, 0.94 + oy, oz);
    this.root.position.set(0, 0, 0);
    this.root.updateMatrixWorld(true);

    // True 2-bone analytical Leg Pin IK: weld both sneakers strictly onto fixed (x, floorY, z) coordinates during squats!
    if (pose.pinFootTargets) {
      const pf = pose.pinFootTargets;
      const ankYL = floorTopY + 0.095 + pf.L[1];
      const ankYR = floorTopY + 0.095 + pf.R[1];
      this.solveLegPinIK(
        this.hipL,
        this.kneeL,
        [pf.L[0], ankYL, pf.L[2]],
        pf.poleL ?? [pf.L[0] + 0.14, ankYL + 0.45, pf.L[2] + 0.72],
      );
      this.solveLegPinIK(
        this.hipR,
        this.kneeR,
        [pf.R[0], ankYR, pf.R[2]],
        pf.poleR ?? [pf.R[0] - 0.14, ankYR + 0.45, pf.R[2] + 0.72],
      );
      this.root.updateMatrixWorld(true);
    }

    // Exact world-space sneaker sole leveling so planted feet are 100% flat on floor/mat (y=0)
    const footLock = pose.footLock ?? 'none';
    const baseYaw = pose.pelvisRot[1] ?? 0;
    if (footLock === 'both_flat' || footLock === 'left_flat') {
      this.levelAnkleFlat(this.ankleL, baseYaw + (pose.footYawL ?? 0));
    }
    if (footLock === 'both_flat' || footLock === 'right_flat') {
      this.levelAnkleFlat(this.ankleR, baseYaw + (pose.footYawR ?? 0));
    }
    if (footLock !== 'none') {
      this.root.updateMatrixWorld(true);
    }

    // Choose exact contact marker set based on exercise biomechanics
    const groundMode = pose.groundMode ?? 'auto';
    let minWorldY = Infinity;
    const scanMarkers = (list: THREE.Object3D[]) => {
      for (let i = 0; i < list.length; i++) {
        list[i].getWorldPosition(_tmpV);
        if (_tmpV.y < minWorldY) minWorldY = _tmpV.y;
      }
    };

    if (groundMode === 'feet') {
      scanMarkers(this.footMarkersL);
      scanMarkers(this.footMarkersR);
    } else if (groundMode === 'left_foot') {
      scanMarkers(this.footMarkersL);
    } else if (groundMode === 'right_foot') {
      scanMarkers(this.footMarkersR);
    } else if (groundMode === 'hands_toes') {
      scanMarkers(this.handsToesMarkers);
    } else if (groundMode === 'back_hips') {
      scanMarkers(this.supineMarkers);
    } else if (groundMode === 'prone_stomach') {
      scanMarkers(this.proneStomachMarkers);
    } else if (groundMode === 'glutes_sit') {
      scanMarkers(this.sitMarkers);
    } else {
      scanMarkers(this.groundMarkers);
    }

    if (Number.isFinite(minWorldY)) {
      // Anchor to bench top (elevatedHeight) or floor/mat top (floorTopY) + explicit jump lift
      const supportTopY = pose.elevatedHeight !== undefined ? pose.elevatedHeight : floorTopY;
      const jumpLift = pose.jumpHeight && pose.jumpHeight > 0 ? pose.jumpHeight : 0;
      this.root.position.y = supportTopY - minWorldY + jumpLift + (pose.groundOffsetY ?? 0);
      this.root.updateMatrixWorld(true);
    }

    // True 2-bone analytical Arm Pin IK: lock palms strictly onto fixed (x, floor/bench y, z)!
    if (pose.pinHandTargets) {
      const pt = pose.pinHandTargets;
      const targetYL = floorTopY + pt.L[1];
      const targetYR = floorTopY + pt.R[1];
      this.solveArmPinIK(
        this.shoulderL,
        this.elbowL,
        [pt.L[0], targetYL, pt.L[2]],
        pt.poleL ?? [pt.L[0] + 0.35, targetYL + 0.55, pt.L[2] - 0.35],
      );
      this.solveArmPinIK(
        this.shoulderR,
        this.elbowR,
        [pt.R[0], targetYR, pt.R[2]],
        pt.poleR ?? [pt.R[0] - 0.35, targetYR + 0.55, pt.R[2] - 0.35],
      );
    }

    // Goblet hold: keep the single vertical dumbbell strictly upright in front of the chest & cup both palms underneath its top plate
    if (pose.showGobletDumbbell) {
      this.spineUpperGroup.getWorldQuaternion(_qParent);
      _qTarget.setFromAxisAngle(_yAxis, baseYaw);
      this.gobletAnchorGroup.quaternion.copy(_qParent).invert().multiply(_qTarget);
      this.gobletAnchorGroup.updateMatrixWorld(true);

      this.gobletCupL.getWorldPosition(_tmpV);
      this.solveArmPinIK(
        this.shoulderL,
        this.elbowL,
        [_tmpV.x, _tmpV.y, _tmpV.z],
        [_tmpV.x + 0.14, _tmpV.y - 0.42, _tmpV.z - 0.06],
      );
      this.gobletCupR.getWorldPosition(_tmpV);
      this.solveArmPinIK(
        this.shoulderR,
        this.elbowR,
        [_tmpV.x, _tmpV.y, _tmpV.z],
        [_tmpV.x - 0.14, _tmpV.y - 0.42, _tmpV.z - 0.06],
      );
    }

    // HARD MATHEMATICAL FLOOR BOUNDARY (y >= floorTopY) — ZERO ground clipping across ANY joint/shoe/hand!
    let lowestBodyY = Infinity;
    for (let i = 0; i < this.groundMarkers.length; i++) {
      this.groundMarkers[i].getWorldPosition(_tmpV);
      if (_tmpV.y < lowestBodyY) lowestBodyY = _tmpV.y;
    }
    if (Number.isFinite(lowestBodyY) && lowestBodyY < floorTopY) {
      this.root.position.y += floorTopY - lowestBodyY;
      this.root.updateMatrixWorld(true);
    }

    // Center contact shadow beneath pelvis X/Z
    this.pelvisGroup.getWorldPosition(_tmpV);
    const shadowScale = Math.max(0.55, 1.0 - (pose.jumpHeight ?? 0) * 1.15);
    this.contactShadow.position.set(_tmpV.x, floorTopY + 0.002, _tmpV.z);
    this.contactShadow.scale.set((matOn ? 0.9 : 0.72) * shadowScale, (matOn ? 1.15 : 0.72) * shadowScale, 1);

    // Blink & speaking mouth animation
    const blinkCycle = animTime % 3.8;
    const blinkScale = blinkCycle > 3.64 ? 1.0 : 0.08;
    for (let i = 0; i < this.eyeLids.length; i++) {
      this.eyeLids[i].scale.y = blinkScale;
    }
    const mouthOpen = isSpeaking ? Math.max(0.25, Math.min(1.0, voiceLevel * 1.15)) : 0.14;
    this.mouthMesh.scale.set(1.0 + mouthOpen * 0.15, 0.55 + mouthOpen * 0.95, 1.0);

    // Subtle, clean active muscle highlights strictly on working arms, shoulders, core & legs (no torso/glute/chest glow circles)
    const pulse = 0.5 + 0.5 * Math.sin(animTime * 4.6);
    _targetColor.copy(HEAT_LOW).lerp(HEAT_HIGH, pulse * 0.45);
    const keys = Object.keys(this.heatMats) as Array<keyof MuscleHeatmapTargets>;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const mat = this.heatMats[key];
      const allowZone =
        key === 'arms' || key === 'shoulders' || key === 'core' || key === 'quads' || key === 'calves';
      const active = allowZone && muscles[key];
      const peakOp = key === 'quads' || key === 'calves' ? 0.095 : 0.115;
      const targetOpacity = active ? peakOp * (0.72 + 0.28 * pulse) : 0.0;
      mat.opacity = allowZone ? THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.22) : 0.0;
      mat.color.copy(_targetColor);
      const isVisible = allowZone && mat.opacity > 0.015;
      const list = this.heatMeshes[key];
      for (let j = 0; j < list.length; j++) {
        list[j].visible = isVisible;
      }
    }
  }

  public dispose() {
    if (this.selfieTex) {
      this.selfieTex.dispose();
      this.selfieTex = null;
    }
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    });
    for (let i = 0; i < this.disposables.length; i++) {
      this.disposables[i].dispose();
    }
  }
}
