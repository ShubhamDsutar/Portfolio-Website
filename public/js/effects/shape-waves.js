// Footer: a field of small shapes with the site owner's name left open in the middle of it.
//
// Ported to plain JavaScript and WebGL2 from the "Shape Waves" component by React Bits
// (https://reactbits.dev), Copyright (c) 2026 David Haz, MIT + Commons Clause.
// The full licence is in vendor/react-bits-LICENSE.md. Keep both notices with this file.
// Noise: classic Perlin noise by Stefan Gustavson (MIT).
import { reducedMotion } from '../util.js';

const STEP = 1 / 60, INTRO_END = 1.66, INTRO_SECONDS = 1.9;
const SHOWN = 0.91;   // how much of the letters' height is visible; the rest is cut off by the bottom of the page

const VERTEX = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution; uniform vec2 uGrid; uniform float uCell, uTop, uTime, uIntro;
uniform vec3 uColor, uHover; uniform sampler2D uMask, uCharge;
out vec4 result;
const vec2 SEED = vec2(12.9898, 78.233);

vec3 mod289(vec3 x) { return x - floor(x / 289.0) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x / 289.0) * 289.0; }
vec4 permute(vec4 x) { return mod289((x * 34.0 + 10.0) * x); }
vec4 invSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float noise(vec3 P) {
  vec3 i0 = mod289(floor(P)), i1 = mod289(floor(P) + 1.0), f0 = fract(P), f1 = f0 - 1.0;
  vec4 ixy = permute(permute(vec4(i0.x, i1.x, i0.x, i1.x)) + vec4(i0.yy, i1.yy));
  vec4 a = permute(ixy + i0.z), b = permute(ixy + i1.z);
  vec4 gx0 = a / 7.0, gy0 = fract(floor(gx0) / 7.0) - 0.5; gx0 = fract(gx0);
  vec4 gz0 = 0.5 - abs(gx0) - abs(gy0), s0 = step(gz0, vec4(0.0));
  gx0 -= s0 * (step(0.0, gx0) - 0.5); gy0 -= s0 * (step(0.0, gy0) - 0.5);
  vec4 gx1 = b / 7.0, gy1 = fract(floor(gx1) / 7.0) - 0.5; gx1 = fract(gx1);
  vec4 gz1 = 0.5 - abs(gx1) - abs(gy1), s1 = step(gz1, vec4(0.0));
  gx1 -= s1 * (step(0.0, gx1) - 0.5); gy1 -= s1 * (step(0.0, gy1) - 0.5);
  vec3 g000 = vec3(gx0.x, gy0.x, gz0.x), g100 = vec3(gx0.y, gy0.y, gz0.y), g010 = vec3(gx0.z, gy0.z, gz0.z), g110 = vec3(gx0.w, gy0.w, gz0.w);
  vec3 g001 = vec3(gx1.x, gy1.x, gz1.x), g101 = vec3(gx1.y, gy1.y, gz1.y), g011 = vec3(gx1.z, gy1.z, gz1.z), g111 = vec3(gx1.w, gy1.w, gz1.w);
  vec4 n0 = invSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= n0.x; g010 *= n0.y; g100 *= n0.z; g110 *= n0.w;
  vec4 n1 = invSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= n1.x; g011 *= n1.y; g101 *= n1.z; g111 *= n1.w;
  vec4 low = vec4(dot(g000, f0), dot(g100, vec3(f1.x, f0.yz)), dot(g010, vec3(f0.x, f1.y, f0.z)), dot(g110, vec3(f1.xy, f0.z)));
  vec4 high = vec4(dot(g001, vec3(f0.xy, f1.z)), dot(g101, vec3(f1.x, f0.y, f1.z)), dot(g011, vec3(f0.x, f1.yz)), dot(g111, f1));
  vec3 f = f0 * f0 * f0 * (f0 * (f0 * 6.0 - 15.0) + 10.0);
  vec4 nz = mix(low, high, f.z); vec2 ny = mix(nz.xy, nz.zw, f.y);
  return 2.2 * mix(ny.x, ny.y, f.x);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float triangle(vec2 point, vec2 q) {
  vec2 p = vec2(abs(point.x), point.y);
  vec2 a = p - q * clamp(dot(p, q) / dot(q, q), 0.0, 1.0), b = p - q * vec2(clamp(p.x / q.x, 0.0, 1.0), 1.0);
  float s = -sign(q.y);
  vec2 d = min(vec2(dot(a, a), s * (p.x * q.y - p.y * q.x)), vec2(dot(b, b), s * (p.y - q.y)));
  return -sqrt(d.x) * sign(d.y);
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);   // y runs down, like the page
  vec2 cell = floor((pixel - vec2(0.0, uTop)) / uCell);
  if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= uGrid.x || cell.y >= uGrid.y) discard;
  vec2 center = vec2(0.0, uTop) + (cell + 0.5) * uCell;
  if (texture(uMask, center / uResolution).r > 0.5) discard;            // inside a letter
  vec2 local = (pixel - center) / (uCell * 0.5);

  float field = (noise(vec3(center / (32.0 * uCell) + SEED, uTime)) + 0.5 * noise(vec3(center / (16.0 * uCell) + SEED * 2.0, uTime * 2.0))) / 1.5;
  float tone = clamp((field * 0.5 + 0.5 - 0.54) * 2.8 + 0.5, 0.0, 1.0);
  float charge = texelFetch(uCharge, ivec2(cell), 0).r;
  int shape = 2 - (int(min(tone, 0.999) * 3.0) + int(min(charge, 0.999) * 3.0)) % 3;

  float size = 0.72, front = 0.0;
  if (uIntro < ${INTRO_END.toFixed(2)}) {
    float radial = length(center / uResolution * 2.0 - 1.0) * 0.7071;
    float spread = radial + noise(vec3(center / uResolution * vec2(3.2, 2.4) + SEED, 4.7)) * 0.3 + hash(cell) * 0.16 + 0.3;
    float band = 0.2 * (0.6 + 0.8 * hash(cell + vec2(17.0, 9.0)));
    float t = clamp((uIntro - spread) / band, 0.0, 1.0);
    if (t <= 0.0) discard;
    float back = t - 1.0;
    size = max(size * (1.0 + 2.70158 * back * back * back + 1.70158 * back * back), 0.02);
    front = 1.0 - smoothstep(0.0, 1.0, abs(uIntro - spread) / band);
  }
  float d = shape == 0 ? max(abs(local.x), abs(local.y)) - size * 0.88 : shape == 1 ? length(local) - size : triangle(vec2(local.x, local.y + size), vec2(size, 2.0 * size));
  float aa = 2.0 / uCell, alpha = smoothstep(aa, -aa, d);
  vec3 tint = mix(uColor, uHover, max(smoothstep(0.03, 0.38, charge), front * 0.5));
  result = vec4(tint * alpha, alpha);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function mountShapeWaves(host, { text, color = '#5d616a', hoverColor = '#6b9bff', fontWeight = 700 }) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return false;                                   // the plain text name stays

  const family = getComputedStyle(host).fontFamily;
  const ink = document.createElement('canvas'), pen = ink.getContext('2d', { willReadFrequently: false });
  let program, uniform, maskTexture, chargeTexture;
  let cols = 1, rows = 1, cell = 9, top = 0, ratio = 1;
  let heights = new Float32Array(1), previous = new Float32Array(1), charges = new Uint8Array(1);
  let rippling = false, backlog = 0, raf = 0, last = 0, time = 3, intro = reducedMotion.matches ? INTRO_END : -1, visible = false, lost = false;
  const pointer = { x: 0, y: 0, at: 0, inside: false };

  function setup() {
    const compile = (type, source) => { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); return shader; };
    program = gl.createProgram();
    const parts = [compile(gl.VERTEX_SHADER, VERTEX), compile(gl.FRAGMENT_SHADER, FRAGMENT)];
    parts.forEach((shader) => gl.attachShader(program, shader));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(parts[1]) || gl.getProgramInfoLog(program) || 'shader failed');
    uniform = Object.fromEntries(['uResolution', 'uGrid', 'uCell', 'uTop', 'uTime', 'uIntro', 'uColor', 'uHover', 'uMask', 'uCharge'].map((name) => [name, gl.getUniformLocation(program, name)]));
    const texture = (unit, filter) => {
      const handle = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, handle);
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      return handle;
    };
    maskTexture = texture(0, gl.LINEAR); chargeTexture = texture(1, gl.NEAREST);
    gl.useProgram(program);
    gl.uniform1i(uniform.uMask, 0); gl.uniform1i(uniform.uCharge, 1);
    gl.uniform3fv(uniform.uColor, rgb(color)); gl.uniform3fv(uniform.uHover, rgb(hoverColor));
    gl.bindVertexArray(gl.createVertexArray());
    gl.clearColor(0, 0, 0, 0);
  }

  function uploadCharges() {
    gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, charges);
  }

  /** Sizes the field so the name spans the whole window and its feet sink below the page's edge. */
  function layout() {
    const width = host.clientWidth;
    if (!width || lost) return;
    const column = width - Math.max(10, width * 0.018) * 2;
    pen.font = `${fontWeight} 100px ${family}`;
    if ('letterSpacing' in pen) pen.letterSpacing = '0px';
    const box = pen.measureText(text);
    const font = (column / (box.actualBoundingBoxLeft + box.actualBoundingBoxRight)) * 100;
    const glyph = (font * (box.actualBoundingBoxAscent + box.actualBoundingBoxDescent)) / 100;
    const above = Math.max(44, glyph * 0.62);
    const height = Math.round(above + glyph * SHOWN);
    host.style.height = `${height}px`; host.style.setProperty('--fade', `${Math.round(above + glyph * 0.3)}px`);

    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    const wanted = Math.min(10, Math.max(ratio >= 2 ? 2.25 : 3, glyph / 21));
    cols = Math.max(1, Math.round(width / wanted)); cell = canvas.width / cols; rows = Math.ceil(canvas.height / cell);   // the last row runs off the bottom with the letters
    heights = new Float32Array(cols * rows); previous = new Float32Array(cols * rows); charges = new Uint8Array(cols * rows); rippling = false;

    ink.width = canvas.width; ink.height = canvas.height;
    pen.fillStyle = '#000'; pen.fillRect(0, 0, ink.width, ink.height);
    pen.font = `${fontWeight} ${font * ratio}px ${family}`; pen.fillStyle = '#fff'; pen.textBaseline = 'alphabetic';
    const drawn = pen.measureText(text);
    pen.fillText(text, (ink.width + drawn.actualBoundingBoxLeft - drawn.actualBoundingBoxRight) / 2, above * ratio + drawn.actualBoundingBoxAscent);
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
    uploadCharges();
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  }

  function splash(x, y, strength) {
    const sigma = Math.max(0.8, (56 * ratio) / cell / 2), reach = Math.ceil(sigma * 2.5);
    const cx = (x * ratio) / cell - 0.5, cy = (y * ratio - top) / cell - 0.5;
    for (let row = Math.max(0, Math.floor(cy - reach)); row <= Math.min(rows - 1, Math.ceil(cy + reach)); row++)
      for (let col = Math.max(0, Math.floor(cx - reach)); col <= Math.min(cols - 1, Math.ceil(cx + reach)); col++) {
        const i = row * cols + col;
        heights[i] = Math.min(1.2, heights[i] + strength * Math.exp(-((col - cx) ** 2 + (row - cy) ** 2) / (2 * sigma * sigma)));
      }
    rippling = true; wake();
  }

  /** One step of a damped wave across the grid. Returns the tallest point left. */
  function ripple() {
    let peak = 0;
    for (let row = 0; row < rows; row++) {
      const base = row * cols, up = (row ? row - 1 : 0) * cols, down = (row < rows - 1 ? row + 1 : row) * cols;
      for (let col = 0; col < cols; col++) {
        const i = base + col, h = heights[i];
        const spread = heights[base + (col ? col - 1 : 0)] + heights[base + (col < cols - 1 ? col + 1 : col)] + heights[up + col] + heights[down + col] - 4 * h;
        const next = (h + (h - previous[i]) * 0.955 + 0.3 * spread) * 0.984;
        previous[i] = next;
        const level = next < 0 ? 0 : next > 1 ? 1 : next;
        charges[i] = level * 255; if (level > peak) peak = level;
      }
    }
    [heights, previous] = [previous, heights];
    return peak;
  }

  function frame(now) {
    raf = 0;
    if (lost || !visible || document.hidden) { last = 0; return; }
    const delta = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    const still = reducedMotion.matches;
    if (!still) time += delta * 0.1;
    if (intro >= 0 && intro < INTRO_END) intro = still ? INTRO_END : Math.min(INTRO_END, intro + (delta / INTRO_SECONDS) * INTRO_END);
    if (rippling) {
      backlog = Math.min(backlog + delta, STEP * 4);
      let peak = 1;
      while (backlog >= STEP) { backlog -= STEP; peak = ripple(); }
      if (peak < 0.01) { heights.fill(0); previous.fill(0); charges.fill(0); rippling = false; }
      uploadCharges();
    }
    gl.uniform2f(uniform.uResolution, canvas.width, canvas.height); gl.uniform2f(uniform.uGrid, cols, rows);
    gl.uniform1f(uniform.uCell, cell); gl.uniform1f(uniform.uTop, top); gl.uniform1f(uniform.uTime, time); gl.uniform1f(uniform.uIntro, Math.max(0, intro));
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  setup();
  host.append(canvas); host.classList.add('is-live');
  new ResizeObserver(layout).observe(host);
  document.fonts?.load(`${fontWeight} 32px ${family}`).then(layout).catch(() => {});
  new IntersectionObserver((entries) => {
    const entry = entries.at(-1);
    visible = entry.isIntersecting;
    // The shapes spread out from the middle the first time the name is properly on screen.
    if (intro < 0 && entry.intersectionRatio > 0.35) intro = 0;
    if (visible) wake();
  }, { threshold: [0, 0.36] }).observe(host);
  document.addEventListener('visibilitychange', wake);

  const place = (event) => { const box = host.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  host.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const [x, y] = place(event), now = performance.now();
    const speed = pointer.inside ? (Math.hypot(x - pointer.x, y - pointer.y) / Math.max(8, now - pointer.at)) * 1000 : 0;
    splash(x, y, Math.min(1, 0.3 + speed * 0.0007) * 0.85);
    Object.assign(pointer, { x, y, at: now, inside: true });
  });
  host.addEventListener('pointerleave', () => { pointer.inside = false; });
  host.addEventListener('pointerdown', (event) => { if (!reducedMotion.matches) splash(...place(event), 1.1); });
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); lost = true; host.classList.remove('is-live'); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; setup(); host.classList.add('is-live'); layout(); });
  return true;
}
