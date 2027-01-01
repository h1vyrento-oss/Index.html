import * as THREE from 'three';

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

/**
 * Lightweight full-page background gold particle & depth-parallax field.
 * Reduces particle count on mobile and respects prefers-reduced-motion.
 */
export function mountAmbientGoldField(container: HTMLDivElement): () => void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;
  const isSoftwareGl = detectSoftwareGl();

  const width = Math.max(window.innerWidth, 1);
  const height = Math.max(window.innerHeight, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 80);
  camera.position.z = 16;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const count = isMobile ? 120 : isSoftwareGl ? 140 : 280;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const goldA = new THREE.Color('#d4af37');
  const goldB = new THREE.Color('#f7e3a1');
  const scratch = new THREE.Color();

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
    scratch.copy(goldA).lerp(goldB, Math.random());
    colors[i * 3] = scratch.r;
    colors[i * 3 + 1] = scratch.g;
    colors[i * 3 + 2] = scratch.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // Soft circular particle sprite via procedural canvas
  const sprite = document.createElement('canvas');
  sprite.width = 32;
  sprite.height = 32;
  const ctx = sprite.getContext('2d')!;
  const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,244,204,1)');
  grad.addColorStop(0.45, 'rgba(212,175,55,0.65)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  const spriteTex = new THREE.CanvasTexture(sprite);
  spriteTex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.PointsMaterial({
    size: isMobile ? 0.14 : 0.19,
    map: spriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let scrollY = window.scrollY;
  let pointerX = 0;
  let pointerY = 0;
  let frameId = 0;
  let disposed = false;
  let lastTime = performance.now();
  let elapsed = 0;

  function onScroll() {
    scrollY = window.scrollY;
  }
  function onPointerMove(e: PointerEvent) {
    pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  }
  function onResize() {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize);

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
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 110);
      }
    };
    frameId = window.setTimeout(poll, 6);
  }

  function renderFrame() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!prefersReduced) {
      elapsed += dt;
      points.rotation.y = elapsed * 0.02 + pointerX * 0.08;
      points.rotation.x = Math.sin(elapsed * 0.07) * 0.06 + pointerY * 0.04;
      const scrollNorm = scrollY / Math.max(document.body.scrollHeight - window.innerHeight, 1);
      points.position.y = (scrollNorm - 0.5) * 4.5;
    }

    renderer.render(scene, camera);

    if (prefersReduced) return;
    if (isSoftwareGl) {
      afterDraw(renderFrame);
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }
  }

  renderFrame();

  return () => {
    disposed = true;
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    geo.dispose();
    mat.dispose();
    spriteTex.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };
}
