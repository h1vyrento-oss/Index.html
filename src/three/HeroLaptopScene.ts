import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type HeroCameraPreset = 'overview' | 'screen' | 'nodes' | 'orbit';

export interface HeroSceneHandle {
  setPreset: (preset: HeroCameraPreset) => void;
  setLidOpenFactor: (value: number) => void;
  setScrollProgress: (value: number) => void;
  setPaused: (paused: boolean) => void;
  resetCamera: () => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const x = -width / 2;
  const y = -height / 2;
  const s = new THREE.Shape();
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

function createLaptopScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#07080D');
  bg.addColorStop(0.55, '#0D1018');
  bg.addColorStop(1, '#09090D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle radial gold glow
  const radial = ctx.createRadialGradient(540, 320, 20, 540, 320, 380);
  radial.addColorStop(0, 'rgba(212, 175, 55, 0.20)');
  radial.addColorStop(0.5, 'rgba(212, 175, 55, 0.05)');
  radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, 1024, 640);

  // Fine architectural grid
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  for (let y = 0; y <= 640; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Top chrome bar
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(0, 0, 1024, 58);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.18)';
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.lineTo(1024, 58);
  ctx.stroke();

  ctx.fillStyle = '#F5DB8C';
  ctx.font = '600 20px "Outfit", sans-serif';
  ctx.fillText('H1 VYRENTO', 38, 36);

  ctx.fillStyle = 'rgba(242,240,234,0.58)';
  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillText('STUDIO ARCHITECTURE  ·  EDGE MESH  ·  GLOBAL DEPLOY', 560, 34);

  // Left editorial card
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  ctx.fillRect(38, 92, 320, 490);
  ctx.strokeStyle = 'rgba(212,175,55,0.16)';
  ctx.strokeRect(38, 92, 320, 490);

  ctx.fillStyle = '#D4AF37';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText('01. ACTIVE DEPLOYMENT', 62, 134);

  ctx.fillStyle = '#F2F0EA';
  ctx.font = '600 32px "Outfit", sans-serif';
  ctx.fillText('Cinematic', 62, 184);
  ctx.fillText('Cloud Web', 62, 222);

  ctx.fillStyle = 'rgba(182, 186, 198, 0.85)';
  ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Real-time 3D staging synced', 62, 268);
  ctx.fillText('across six global edge zones.', 62, 290);

  const metrics = [
    ['FRAME BUDGET', '16.2 ms'],
    ['LIGHTHOUSE', '98 / 100'],
    ['EDGE NODES', '06 ACTIVE'],
    ['LOAD TIME', '0.84 s'],
  ];
  metrics.forEach(([label, val], idx) => {
    const yy = 352 + idx * 54;
    ctx.fillStyle = 'rgba(156,160,173,0.75)';
    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillText(label, 62, yy);
    ctx.fillStyle = idx === 0 || idx === 3 ? '#F5DB8C' : '#F2F0EA';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(val, 195, yy + 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(62, yy + 18);
    ctx.lineTo(334, yy + 18);
    ctx.stroke();
  });

  // Right topology visualization
  const nodes: [number, number, string][] = [
    [680, 320, 'CORE'],
    [495, 195, 'FRA'],
    [855, 185, 'TYO'],
    [905, 365, 'SIN'],
    [775, 515, 'DXB'],
    [515, 485, 'IAD'],
  ];

  // Connecting arcs
  ctx.strokeStyle = 'rgba(212,175,55,0.52)';
  ctx.lineWidth = 2;
  for (let i = 1; i < nodes.length; i++) {
    const [x1, y1] = nodes[0];
    const [x2, y2] = nodes[i];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 42, x2, y2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(245,219,140,0.22)';
  ctx.lineWidth = 1.25;
  for (let i = 1; i < nodes.length; i++) {
    const next = nodes[(i % (nodes.length - 1)) + 1];
    ctx.beginPath();
    ctx.moveTo(nodes[i][0], nodes[i][1]);
    ctx.lineTo(next[0], next[1]);
    ctx.stroke();
  }

  // Draw concentric orbit rings
  ctx.strokeStyle = 'rgba(212,175,55,0.14)';
  ctx.lineWidth = 1;
  [120, 210].forEach((r) => {
    ctx.beginPath();
    ctx.arc(680, 320, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Draw nodes
  nodes.forEach(([x, y, label], idx) => {
    const radius = idx === 0 ? 28 : 13;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, radius * 2.4);
    glow.addColorStop(0, 'rgba(245,219,140,0.55)');
    glow.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0D1018';
    ctx.strokeStyle = idx === 0 ? '#F5DB8C' : '#D4AF37';
    ctx.lineWidth = idx === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F2F0EA';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText(label, x - (idx === 0 ? 15 : 10), y + (idx === 0 ? 4 : 28));
  });

  // Bottom golden waveform bar
  ctx.strokeStyle = 'rgba(245,219,140,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 398; x <= 986; x += 6) {
    const t = (x - 398) / 588;
    const y = 576 - Math.sin(t * Math.PI * 7) * 14 - Math.cos(t * Math.PI * 3) * 8;
    if (x === 398) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  const half = size / 2;

  // Radial fade mask feel using lines with opacity
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Concentric architectural rings
  [140, 270, 400].forEach((r, idx) => {
    ctx.strokeStyle = idx === 1 ? 'rgba(245, 219, 140, 0.32)' : 'rgba(212, 175, 55, 0.16)';
    ctx.lineWidth = idx === 1 ? 2 : 1;
    ctx.beginPath();
    ctx.arc(half, half, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Soft vignette fade to transparent edges
  const mask = ctx.createRadialGradient(half, half, 90, half, half, half);
  mask.addColorStop(0, 'rgba(0,0,0,0)');
  mask.addColorStop(0.65, 'rgba(0,0,0,0.2)');
  mask.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.88)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0.42)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function mountHeroLaptopScene(container: HTMLDivElement): HeroSceneHandle {
  const isSoftwareGl = detectSoftwareGl();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070709');
  scene.fog = new THREE.FogExp2('#070709', 0.042);

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(4.8, 3.3, 6.9);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Studio Environment Reflection (RoomEnvironment)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  // Balanced Warm/Cool 3-point Lighting Rig
  const hemiLight = new THREE.HemisphereLight('#bfd3f2', '#1b150b', 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff1d2', 2.4);
  keyLight.position.set(5.5, 8.5, 5.2);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.camera.left = -6;
  keyLight.shadow.camera.right = 6;
  keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.bottom = -6;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#d4af37', 1.65);
  rimLight.position.set(-5.8, 3.6, -4.5);
  scene.add(rimLight);

  const screenBounce = new THREE.PointLight('#f5db8c', 2.2, 8.5, 1.8);
  screenBounce.position.set(0, 1.6, 0.9);
  scene.add(screenBounce);

  // Orbit Controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.minDistance = 4.2;
  controls.maxDistance = 13.5;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.target.set(0.35, 0.9, 0);

  let presetActive = false;
  controls.addEventListener('start', () => {
    presetActive = false;
  });

  // Shared PBR Materials (varied roughness & metalness >= 0.25 across adjacent parts)
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: '#1b1d24',
    metalness: 0.88,
    roughness: 0.26,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
  });

  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: '#d4af37',
    metalness: 0.96,
    roughness: 0.16,
    anisotropy: 0.7,
  });

  const keycapMat = new THREE.MeshStandardMaterial({
    color: '#0e1016',
    metalness: 0.18,
    roughness: 0.62,
  });

  const trackpadMat = new THREE.MeshPhysicalMaterial({
    color: '#14171f',
    metalness: 0.35,
    roughness: 0.14,
    clearcoat: 0.9,
  });

  const glassBezelMat = new THREE.MeshPhysicalMaterial({
    color: '#0a0b0f',
    metalness: 0.1,
    roughness: 0.08,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    clearcoat: 1.0,
  });

  const screenTex = createLaptopScreenTexture(maxAniso);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: new THREE.Color('#f5db8c'),
    emissiveMap: screenTex,
    emissiveIntensity: 0.92,
    roughness: 0.22,
    metalness: 0.08,
  });

  // --- Ground Architectural Grid & Contact Shadow ---
  const floorGridTex = createFloorGridTexture(maxAniso);
  const floorGridMat = new THREE.MeshBasicMaterial({
    map: floorGridTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const floorGrid = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), floorGridMat);
  floorGrid.rotation.x = -Math.PI / 2;
  floorGrid.position.y = 0;
  scene.add(floorGrid);

  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 5.2), shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  scene.add(contactShadow);

  // --- Composite Multi-Part 3D Flagship Laptop ---
  const heroRig = new THREE.Group();
  heroRig.position.set(0.55, 0.42, 0);
  scene.add(heroRig);

  const laptopGroup = new THREE.Group();
  heroRig.add(laptopGroup);

  // 1. Base chassis (extruded beveled deck)
  const baseShape = createRoundedRectShape(3.9, 2.65, 0.14);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  baseGeo.rotateX(Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, titaniumMat);
  baseMesh.position.y = 0.14;
  baseMesh.castShadow = !isSoftwareGl;
  baseMesh.receiveShadow = !isSoftwareGl;
  laptopGroup.add(baseMesh);

  // 2. Gold perimeter accent band
  const trimShape = createRoundedRectShape(3.95, 2.7, 0.15);
  const trimHole = createRoundedRectShape(3.84, 2.59, 0.12);
  trimShape.holes.push(trimHole);
  const trimGeo = new THREE.ExtrudeGeometry(trimShape, {
    depth: 0.022,
    bevelEnabled: false,
  });
  trimGeo.rotateX(Math.PI / 2);
  const trimMesh = new THREE.Mesh(trimGeo, goldTrimMat);
  trimMesh.position.y = 0.115;
  laptopGroup.add(trimMesh);

  // 3. Keyboard recessed deck plate
  const wellGeo = new THREE.BoxGeometry(3.38, 0.012, 1.24);
  const wellMesh = new THREE.Mesh(
    wellGeo,
    new THREE.MeshStandardMaterial({ color: '#090a0e', roughness: 0.78, metalness: 0.25 }),
  );
  wellMesh.position.set(0, 0.163, -0.32);
  laptopGroup.add(wellMesh);

  // 4. Instanced chiclet keys (60 keys)
  const keyGeo = new THREE.BoxGeometry(0.185, 0.024, 0.165);
  const rows = 5;
  const cols = 14;
  const keysInstanced = new THREE.InstancedMesh(keyGeo, keycapMat, rows * cols);
  let kIdx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      _dummy.position.set(-1.46 + c * 0.224, 0.175, -0.78 + r * 0.22);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(r === 4 && c >= 4 && c <= 8 ? 1.15 : 1, 1, 1);
      _dummy.updateMatrix();
      keysInstanced.setMatrixAt(kIdx++, _dummy.matrix);
    }
  }
  keysInstanced.instanceMatrix.needsUpdate = true;
  keysInstanced.computeBoundingSphere();
  laptopGroup.add(keysInstanced);

  // 5. Recessed Trackpad + gold hairline border
  const trackpadMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.008, 0.76), trackpadMat);
  trackpadMesh.position.set(0, 0.166, 0.78);
  laptopGroup.add(trackpadMesh);

  const trackpadEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 0.01, 0.78)),
    new THREE.LineBasicMaterial({ color: '#d4af37', transparent: true, opacity: 0.35 }),
  );
  trackpadEdges.position.set(0, 0.168, 0.78);
  laptopGroup.add(trackpadEdges);

  // 6. Dual-knuckle titanium hinge
  const hingeGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.75, 24);
  hingeGeo.rotateZ(Math.PI / 2);
  const hingeMesh = new THREE.Mesh(hingeGeo, goldTrimMat);
  hingeMesh.position.set(0, 0.165, -1.32);
  laptopGroup.add(hingeMesh);

  // 7. Lid Hinge Pivot Group (rotates open/closed smoothly)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.165, -1.32);
  laptopGroup.add(lidPivot);

  const lidShape = createRoundedRectShape(3.9, 2.52, 0.12);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  const lidMesh = new THREE.Mesh(lidGeo, titaniumMat);
  lidMesh.position.set(0, 1.28, -0.075);
  lidMesh.castShadow = !isSoftwareGl;
  lidPivot.add(lidMesh);

  // Gold edge trim on lid back
  const lidGoldBar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.06, 0.015), goldTrimMat);
  lidGoldBar.position.set(0, 1.28, -0.1);
  lidPivot.add(lidGoldBar);

  // Live emissive display screen
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.56, 2.22), screenMat);
  screenMesh.position.set(0, 1.28, 0.022);
  lidPivot.add(screenMesh);

  // Smoked protective glass overlay (separate renderOrder)
  const bezelGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 2.36), glassBezelMat);
  bezelGlass.position.set(0, 1.28, 0.028);
  bezelGlass.renderOrder = 2;
  lidPivot.add(bezelGlass);

  // Gold subtle under-glow halo ring beneath laptop
  const coreHalo = new THREE.Mesh(
    new THREE.RingGeometry(2.35, 2.41, 64),
    new THREE.MeshBasicMaterial({
      color: '#d4af37',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.34,
    }),
  );
  coreHalo.rotation.x = -Math.PI / 2;
  coreHalo.position.set(0, -0.39, 0);
  heroRig.add(coreHalo);

  // --- Futuristic Orbiting Cloud Nodes & Glowing Data Streams ---
  const nodeConfigs = [
    { pos: new THREE.Vector3(-3.1, 1.55, -0.8), scale: 1.0 },
    { pos: new THREE.Vector3(3.15, 2.05, -1.1), scale: 1.1 },
    { pos: new THREE.Vector3(3.35, 1.05, 1.4), scale: 0.85 },
    { pos: new THREE.Vector3(-2.6, 2.55, -2.1), scale: 0.92 },
    { pos: new THREE.Vector3(0.4, 3.35, -2.4), scale: 1.05 },
    { pos: new THREE.Vector3(-2.75, 0.85, 1.75), scale: 0.78 },
  ];

  const nodeGroups: THREE.Group[] = [];
  const nodeBaseY: number[] = [];
  const streamCurves: THREE.CatmullRomCurve3[] = [];
  const streamShaderMaterials: THREE.ShaderMaterial[] = [];

  const nodeCoreGeo = new THREE.OctahedronGeometry(0.18, 0);
  const nodeRingGeo = new THREE.TorusGeometry(0.32, 0.018, 12, 40);
  const nodeCapGeo = new THREE.CylinderGeometry(0.12, 0.16, 0.05, 6);

  const nodeCoreMat = new THREE.MeshStandardMaterial({
    color: '#f5db8c',
    emissive: '#d4af37',
    emissiveIntensity: 1.1,
    roughness: 0.18,
    metalness: 0.6,
  });

  const streamVertexShader = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const streamFragmentShader = /* glsl */ `
    uniform float uTime;
    uniform float uOffset;
    varying vec2 vUv;
    void main() {
      float travel = fract(vUv.x * 2.5 - uTime * 0.42 + uOffset);
      float pulse = smoothstep(0.0, 0.16, travel) * smoothstep(0.42, 0.16, travel);
      vec3 baseCol = vec3(0.83, 0.69, 0.22);
      vec3 glowCol = vec3(0.99, 0.90, 0.62);
      vec3 col = mix(baseCol, glowCol, pulse);
      float alpha = 0.20 + pulse * 0.78;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  const originHub = new THREE.Vector3(0, 1.4, -0.35);

  nodeConfigs.forEach((cfg, idx) => {
    const group = new THREE.Group();
    group.position.copy(cfg.pos);
    group.scale.setScalar(cfg.scale);

    const core = new THREE.Mesh(nodeCoreGeo, nodeCoreMat);
    const ring = new THREE.Mesh(nodeRingGeo, goldTrimMat);
    ring.rotation.x = Math.PI / 2;
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.01, 10, 48),
      titaniumMat,
    );
    outerRing.rotation.set(0.6, idx * 0.4, 0);
    const cap = new THREE.Mesh(nodeCapGeo, titaniumMat);
    cap.position.y = -0.22;

    group.add(core, ring, outerRing, cap);
    heroRig.add(group);
    nodeGroups.push(group);
    nodeBaseY.push(cfg.pos.y);

    // Curved data stream arc linking node to laptop screen hub
    const mid = originHub.clone().lerp(cfg.pos, 0.5);
    mid.y += 0.75 + (idx % 2) * 0.45;
    const curve = new THREE.CatmullRomCurve3([originHub.clone(), mid, cfg.pos.clone()]);
    streamCurves.push(curve);

    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.014, 6, false);
    const streamMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOffset: { value: idx * 0.19 },
      },
      vertexShader: streamVertexShader,
      fragmentShader: streamFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    streamShaderMaterials.push(streamMat);
    heroRig.add(new THREE.Mesh(tubeGeo, streamMat));
  });

  // Racing instanced gold data packets along curves
  const packetCount = streamCurves.length * 6;
  const packetGeo = new THREE.SphereGeometry(0.036, 8, 8);
  const packetMat = new THREE.MeshBasicMaterial({
    color: '#ffe79e',
    transparent: true,
    opacity: 0.95,
  });
  const packetsMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
  packetsMesh.frustumCulled = false;
  heroRig.add(packetsMesh);

  // Subtle ambient gold dust points surrounding hero
  const dustCount = isSoftwareGl ? 120 : 240;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 2.8 + Math.random() * 8.5;
    dustPositions[i * 3] = Math.cos(angle) * rad;
    dustPositions[i * 3 + 1] = 0.2 + Math.random() * 5.2;
    dustPositions[i * 3 + 2] = Math.sin(angle) * rad;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#f5db8c',
    size: 0.045,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Interactive State
  let lidOpenTarget = 0.92; // 0 = closed, 1 = wide open
  let lidOpenCurrent = 0.92;
  let scrollProgress = 0;
  let paused = prefersReducedMotion;
  let pointerX = 0;
  let pointerY = 0;

  const PRESETS: Record<HeroCameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
    overview: { pos: [4.8, 3.3, 6.9], target: [0.35, 0.9, 0] },
    screen: { pos: [0.55, 2.05, 4.1], target: [0.55, 1.55, -0.9] },
    nodes: { pos: [-4.9, 3.9, 6.2], target: [0.2, 1.55, -0.6] },
    orbit: { pos: [6.4, 2.4, -3.9], target: [0.4, 1.1, -0.1] },
  };

  function setPreset(preset: HeroCameraPreset) {
    const p = PRESETS[preset];
    _targetPos.set(...p.pos);
    _targetLook.set(...p.target);
    presetActive = true;
  }

  function onPointerMove(e: PointerEvent) {
    const rect = container.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  function onResize() {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // Context loss resilience
  function onContextLost(e: Event) {
    e.preventDefault();
  }
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  // Animation loop with software WebGL pacing
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let disposed = false;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!paused) {
      elapsed += delta;
    }

    // Smooth lid angle transition combined slightly with scroll
    const scrollAdjustedLid = THREE.MathUtils.clamp(lidOpenTarget - scrollProgress * 0.25, 0.15, 1.0);
    lidOpenCurrent = THREE.MathUtils.damp(lidOpenCurrent, scrollAdjustedLid, 6, delta);
    // -1.45 rad (closed forward) -> -0.22 rad (open back elegantly)
    lidPivot.rotation.x = THREE.MathUtils.lerp(-1.42, -0.22, lidOpenCurrent);

    // Subtle hero levitation & scroll tilt
    heroRig.position.y = 0.42 + Math.sin(elapsed * 1.15) * 0.075 - scrollProgress * 0.25;
    heroRig.rotation.y = THREE.MathUtils.damp(
      heroRig.rotation.y,
      pointerX * 0.12 - scrollProgress * 0.22,
      3.5,
      delta,
    );
    heroRig.rotation.x = THREE.MathUtils.damp(heroRig.rotation.x, pointerY * 0.045, 3.5, delta);

    // Animate cloud nodes & ring rotations
    nodeGroups.forEach((grp, idx) => {
      grp.position.y = nodeBaseY[idx] + Math.sin(elapsed * 1.4 + idx * 1.15) * 0.12;
      grp.children[0].rotation.y = elapsed * 0.6 + idx;
      grp.children[2].rotation.z = elapsed * 0.35 + idx * 0.5;
    });

    // Update glowing stream GLSL shader time
    streamShaderMaterials.forEach((mat) => {
      mat.uniforms.uTime.value = elapsed;
    });

    // Move instanced data packets smoothly along arcs
    for (let i = 0; i < packetCount; i++) {
      const curveIdx = i % streamCurves.length;
      const lane = Math.floor(i / streamCurves.length);
      const t = (elapsed * 0.28 + lane * 0.165 + curveIdx * 0.09) % 1;
      streamCurves[curveIdx].getPointAt(t, _vecA);
      _dummy.position.copy(_vecA);
      const pulseScale = 0.7 + Math.sin(t * Math.PI) * 0.65;
      _dummy.scale.setScalar(pulseScale);
      _dummy.updateMatrix();
      packetsMesh.setMatrixAt(i, _dummy.matrix);
    }
    packetsMesh.instanceMatrix.needsUpdate = true;

    dustPoints.rotation.y = elapsed * 0.028;
    coreHalo.rotation.z = elapsed * 0.16;

    // Smooth camera preset transition
    if (presetActive) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.2, delta);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 4.2, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 4.2, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 4.2, delta);

      if (camera.position.distanceTo(_targetPos) < 0.02) {
        presetActive = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setPreset,
    setLidOpenFactor(value: number) {
      lidOpenTarget = THREE.MathUtils.clamp(value, 0.15, 1.0);
    },
    setScrollProgress(value: number) {
      scrollProgress = THREE.MathUtils.clamp(value, 0, 1);
    },
    setPaused(nextPaused: boolean) {
      paused = nextPaused;
    },
    resetCamera() {
      setPreset('overview');
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      screenTex.dispose();
      floorGridTex.dispose();
      shadowTex.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
          else m?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
