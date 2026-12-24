// Shared plumbing for every 3D scene: renderer, lighting environment, resizing,
// drag-to-rotate, and an animation loop that only runs while the scene is on screen.
import * as THREE from '../../vendor/three.js';

export { THREE };

// The scenes use the page's own palette: change it in css/site.css and the 3D follows.
const token = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
export const COLOR = {
  night: token('--bg', '#0f1012'), slate: token('--render-dark', '#2a2c31'), cobalt: token('--render-mid', '#4a4e57'),
  blue: token('--render-steel', '#9aa1ad'), ice: token('--render-light', '#e6e8ec'), accent: token('--accent', '#6b9bff')
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** A studio made of coloured softboxes, so glossy surfaces stay neutral with a single accent. */
function studioEnvironment(renderer, intensity = 1) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#04070f');
  const panel = (color, power, w, h, position) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power * intensity), side: THREE.DoubleSide })
    );
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel('#ffffff', 8, 6, 1.4, [0, 7, 2]);
  panel('#ffffff', 2.2, 1, 6, [-3, 1, 7]);
  panel('#dfe3ea', 3.4, 4, 6, [-8, 2, 1]);
  panel(COLOR.accent, 5, 4, 1.2, [5, -5, 4]);
  panel(COLOR.ice, 4, 2, 6, [8, 2, -1]);
  panel(COLOR.cobalt, 7, 7, 3, [0, 1, -8]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.03).texture;
  room.traverse((node) => { node.geometry?.dispose(); node.material?.dispose(); });
  pmrem.dispose();
  return texture;
}

export function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch { return false; }
}

/**
 * Mounts a scene in `host`.
 * build(ctx) sets the scene up and returns { frame(time, delta), resize?(w, h) }.
 */
export function mountStage(host, { fov = 32, exposure = 1, environment = 1, drag = true, dragLimitX = 0.7, build }) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'stage-canvas';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer, environment);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);

  // Pointer in normalised device coordinates, eased for parallax.
  const pointer = { x: 0, y: 0, inside: false, easedX: 0, easedY: 0 };
  const spin = { x: 0, y: 0, vx: 0, vy: 0, dragging: false };
  const ctx = { THREE, host, canvas, renderer, scene, camera, pointer, spin, reduced: reducedMotion.matches, requestRender };
  const parts = build(ctx);

  let width = 0, height = 0, raf = 0, visible = false, last = 0, time = 0, contextLost = false;

  function resize() {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width; height = rect.height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    parts.resize?.(width, height);
    camera.updateProjectionMatrix();
    requestRender();
  }

  function step(now) {
    raf = 0;
    if (contextLost || !width) return;
    const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (!ctx.reduced) time += delta;
    const ease = 1 - Math.exp(-delta * 5);
    pointer.easedX += (pointer.x - pointer.easedX) * ease;
    pointer.easedY += (pointer.y - pointer.easedY) * ease;
    if (!spin.dragging) {
      spin.x += spin.vx; spin.y += spin.vy;
      const damping = Math.exp(-delta * 2.6);
      spin.vx *= damping; spin.vy *= damping;
    }
    spin.x = Math.max(-dragLimitX, Math.min(dragLimitX, spin.x));
    parts.frame(time, delta);
    renderer.render(scene, camera);
    if (!ctx.reduced && visible && !document.hidden) raf = requestAnimationFrame(step);
  }
  function requestRender() { if (!raf && !document.hidden) raf = requestAnimationFrame(step); }

  const trackPointer = (event) => {
    if (event.pointerType === 'touch' && !spin.dragging) return;
    const rect = host.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.inside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
    if (visible && ctx.reduced && pointer.inside) requestRender();
  };
  window.addEventListener('pointermove', trackPointer, { passive: true });

  if (drag) {
    let lastX = 0, lastY = 0;
    host.style.touchAction = 'pan-y';
    host.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || event.target.closest('a, button')) return;
      spin.dragging = true; lastX = event.clientX; lastY = event.clientY; spin.vx = spin.vy = 0;
      host.setPointerCapture(event.pointerId);
      host.classList.add('is-dragging');
    });
    host.addEventListener('pointermove', (event) => {
      if (!spin.dragging) return;
      const dx = (event.clientX - lastX) * 0.008, dy = (event.clientY - lastY) * 0.006;
      lastX = event.clientX; lastY = event.clientY;
      spin.y += dx; spin.x += dy; spin.vy = dx * 0.6; spin.vx = dy * 0.4;
      requestRender();
    });
    const release = () => { spin.dragging = false; host.classList.remove('is-dragging'); };
    host.addEventListener('pointerup', release);
    host.addEventListener('pointercancel', release);
    host.addEventListener('lostpointercapture', release);
  }

  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); contextLost = true; host.classList.remove('is-live'); });
  canvas.addEventListener('webglcontextrestored', () => { contextLost = false; host.classList.add('is-live'); requestRender(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (visible) { last = 0; requestRender(); }
  });
  reducedMotion.addEventListener?.('change', (event) => { ctx.reduced = event.matches; requestRender(); });

  host.appendChild(canvas);
  new ResizeObserver(resize).observe(host);
  resize();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) { last = 0; requestRender(); } else { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '80px' }).observe(host);
  // The CSS illustration underneath stays until the first frame exists.
  renderer.compileAsync(scene, camera).catch(() => {}).finally(() => { host.classList.add('is-live'); requestRender(); });
  return ctx;
}

/** Moves state.value towards goal. Small fixed steps keep it stable however slow the frame was. */
export function spring(state, goal, stiffness, damping, delta) {
  const steps = Math.ceil(delta / 0.006), h = delta / steps;
  for (let i = 0; i < steps; i++) {
    state.velocity += ((goal - state.value) * stiffness - state.velocity * damping) * h;
    state.value += state.velocity * h;
  }
  return state.value;
}

/** Redraws a 2D canvas used as a texture. */
export function canvasTexture(width, height, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return { canvas, draw: canvas.getContext('2d'), texture };
}
