// The sea on the landing screen: waves rolling in from a glowing horizon.
//
// Ported to plain JavaScript from the "Gradient Waves" component by React Bits
// (https://reactbits.dev), Copyright (c) 2026 David Haz, MIT + Commons Clause.
// The full licence is in vendor/react-bits-LICENSE.md. Keep both notices with this file.
//
// Different from the original: it draws below full resolution and drops further if frames run
// slow, so it stays smooth on slower machines.
import { reducedMotion } from '../util.js';

const MAX_SWELLS = 4, SWELL_SECONDS = 3.2, SWELL_GAIN = 2.8, SWELL_WIDTH = 8;
const INTRO_SECONDS = 2.6, CAMERA = 30, STEPS = 64;
const DETAIL = [0.8, 0.6, 0.5, 0.4];        // canvas pixels per CSS pixel, best first

const VERTEX = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uClock;
uniform float uAmplitude;
uniform float uWaveScale;
uniform float uWaveRatio;
uniform float uSwell;
uniform float uTurbulence;
uniform float uHeight;
uniform float uTilt;
uniform float uZoom;
uniform vec2 uLook;
uniform float uFogDepth;
uniform float uBrightness;
uniform float uOpacity;
uniform float uGrain;
uniform vec3 uHorizon;
uniform vec3 uWave;
uniform vec3 uCrest;
uniform vec3 uSun;
uniform float uRelief;
uniform float uSheen;
uniform float uSteps;
uniform float uStride;
uniform vec3 uIntro;
uniform vec3 uSwells[${MAX_SWELLS}];
uniform float uSwellWidth;
out vec4 outColor;

const float FAR = 4000.0;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 surface(vec2 xy) {
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(uTime / 0.130, uTime / 0.810, uTime / 0.200, uTime / 0.710);
  float a = xy.x + tc.x;
  float swellPhase = (xy.y + a) / 20.0 + tc.y;
  float bend = uSwell * cos(swellPhase) / 20.0;
  float mx = a + uSwell * sin(swellPhase);
  float crossPhase = xy.x / 23.0 + tc.w;
  float my = xy.y - tc.z + uTurbulence * cos(crossPhase);
  float twist = -uTurbulence * sin(crossPhase) / 23.0;
  float cx = cos(mx * freq.x);
  float cy = cos(my * freq.y);
  float rise = 1.0;
  if (uIntro.z > 0.0) rise = mix(1.0, smoothstep(uIntro.y * 0.45, uIntro.y * 1.6, xy.x), uIntro.z);
  float amp = uAmplitude * rise;
  float h = (sin(mx * freq.x) + sin(my * freq.y)) * amp + uHeight;
  float dx = amp * (freq.x * cx * (1.0 + bend) + freq.y * cy * twist);
  float dy = amp * (freq.x * cx * bend + freq.y * cy);
  for (int k = 0; k < ${MAX_SWELLS}; k++) {
    vec3 sw = uSwells[k];
    if (sw.z <= 0.0) continue;
    float u = (xy.x - sw.x) / uSwellWidth;
    float v = (xy.y - sw.y) / (uSwellWidth * 3.5);
    float bump = sw.z * exp(-u * u - v * v);
    h += bump;
    dx += bump * (-2.0 * u / uSwellWidth);
    dy += bump * (-2.0 * v / (uSwellWidth * 3.5));
  }
  return vec3(h, dx, dy);
}

float march(vec3 origin, vec3 dir) {
  float dist = 0.0;
  for (int i = 0; i < 128; i++) {
    if (float(i) >= uSteps) break;
    float gap = origin.z + dist * dir.z - surface(origin.xy + dist * dir.xy).x;
    if (abs(gap) < 0.002 * dist + 0.01) break;
    dist += uStride * gap;
    if (!(abs(dist) < FAR)) return FAR;
  }
  return dist;
}

void main() {
  float c;
  float s;
  float vfov = (3.14159 / 2.3) / max(uZoom, 0.05);
  vec3 cam = vec3(0.0, 0.0, ${CAMERA.toFixed(1)});
  vec2 uv = gl_FragCoord.xy / uResolution - 0.5;
  uv.x *= uResolution.x / uResolution.y;
  uv.y *= -1.0;

  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot);
  s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  dir = mat3(nuv.x, -nuv.y, 0.0, nuv.y, nuv.x, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt + uLook.y);
  s = sin(uTilt + uLook.y);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
  c = cos(uLook.x);
  s = sin(uLook.x);
  dir = mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0) * dir;

  float dist = march(cam, dir);
  vec3 pos = cam + dist * dir;
  vec3 field = surface(pos.xy);
  vec3 view = -dir;

  float crest = clamp((field.x - uHeight) / max(2.0 * uAmplitude, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec3 body = mix(uWave, uCrest, smoothstep(0.45, 1.0, crest) * 0.5);
  vec3 normal = normalize(vec3(-field.yz * (1.0 + 1.5 * uRelief), 1.0));
  float diffuse = clamp(dot(normal, uSun) * 0.5 + 0.5, 0.0, 1.0);
  float lightness = mix(1.0, diffuse * diffuse * (3.0 - 2.0 * diffuse), uRelief);
  float sheen = pow(clamp(dot(normal, normalize(uSun + view)), 0.0, 1.0), 14.0) * uSheen * (0.4 + 0.6 * uRelief);
  float rim = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.0);

  float haze = 1.0 - exp(-dist / (uFogDepth * 5.0));
  float alpha = 1.0 - smoothstep(0.35, 1.0, haze);
  vec3 lit = mix(uHorizon * 0.18, body, lightness) + uCrest * sheen;
  lit = mix(lit, uHorizon, rim * 0.15 * uRelief);
  vec3 col = mix(lit, uHorizon, smoothstep(0.0, 1.0, haze)) * 0.85 * uBrightness;

  float reveal = uIntro.x;
  col = clamp(col, 0.0, 1.0);
  float grain = (hash(gl_FragCoord.xy + fract(uClock) * 64.0) - 0.5) * uGrain;
  alpha = clamp(alpha * (1.0 + grain), 0.0, 1.0) * reveal * uOpacity;
  outColor = vec4(col * alpha, alpha);
}`;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Which way the camera looks through a point of the picture (0 to 1 across and down). */
function rayAt(px, py, aspect, look, { tilt, zoom }) {
  const across = (px - 0.5) * aspect, down = py - 0.5, length = Math.hypot(across, down), turn = (Math.PI / 2.3 / zoom) * length;
  const nx = length > 1e-5 ? across / length : 1, ny = length > 1e-5 ? down / length : 0;
  let x = -ny * Math.sin(turn), y = -nx * Math.sin(turn), z = -Math.cos(turn);
  const cp = Math.cos(tilt + look[1]), sp = Math.sin(tilt + look[1]);
  [x, z] = [cp * x - sp * z, sp * x + cp * z];
  const cy = Math.cos(look[0]), sy = Math.sin(look[0]);
  [x, y] = [cy * x - sy * y, sy * x + cy * y];
  return [x, y, z];
}

export function mountGradientWaves(host, options = {}) {
  const s = {
    horizonColor: '#5227ff', waveColor: '#ff9ffc', crestColor: '#ffffff', speed: 0.4, amplitude: 2.5, waveScale: 0.6, waveRatio: 0.9,
    swell: 35, turbulence: 20, tilt: 64, zoom: 1, height: 5.5, fogDepth: 15, relief: 1, lightAngle: 120, sheen: 0, brightness: 1,
    grain: 0.2, parallax: 0.5, steer: 0.6, ...options
  };
  s.tilt = (s.tilt * Math.PI) / 180; s.lightAngle = (s.lightAngle * Math.PI) / 180;

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return false;                                   // the still picture stays

  let u;
  function setup() {
    const program = gl.createProgram();
    const parts = [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].map(([type, source]) => {
      const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); return shader;
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(parts[1]) || 'shader failed');
    u = new Proxy({}, { get: (known, name) => (known[name] ??= gl.getUniformLocation(program, name)) });
    gl.useProgram(program); gl.bindVertexArray(gl.createVertexArray());
    for (const [name, value] of Object.entries({ uAmplitude: s.amplitude, uWaveScale: s.waveScale, uWaveRatio: s.waveRatio, uSwell: s.swell, uTurbulence: s.turbulence, uHeight: s.height, uTilt: s.tilt, uZoom: s.zoom, uFogDepth: s.fogDepth, uBrightness: s.brightness, uOpacity: 1, uGrain: s.grain, uRelief: s.relief, uSheen: s.sheen, uSteps: STEPS, uSwellWidth: SWELL_WIDTH })) gl.uniform1f(u[name], value);
    gl.uniform3fv(u.uHorizon, rgb(s.horizonColor)); gl.uniform3fv(u.uWave, rgb(s.waveColor)); gl.uniform3fv(u.uCrest, rgb(s.crestColor));
  }

  const slope = s.amplitude * ((s.waveScale / 7) * (1 + s.swell / 20) + ((s.waveScale * s.waveRatio) / 3) * (1 + s.turbulence / 23));
  const pointer = { x: 0.5, y: 0.5, inside: false }, look = [0, 0], lean = [0, 0], swellData = new Float32Array(MAX_SWELLS * 3);
  let swells = [], width = 0, height = 0, detail = 1, time = 6, clock = 0, last = 0, raf = 0, visible = false, lost = false, slow = 0, frames = 0;

  function fit() {
    const ratio = DETAIL[detail];
    canvas.width = Math.max(1, Math.round(width * ratio)); canvas.height = Math.max(1, Math.round(height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw() {
    const still = reducedMotion.matches, progress = still ? 1 : clamp(clock / INTRO_SECONDS, 0, 1);
    const shown = Math.min(1, progress / 0.22), t = Math.max(0, (progress - 0.1) / 0.9), eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const settle = clamp((progress - 0.75) / 0.25, 0, 1);
    const angle = s.lightAngle + lean[0] * s.steer * 2, altitude = 0.52 - lean[1] * s.steer * 0.7;
    let peak = 0;
    swellData.fill(0);
    swells.forEach((swell, index) => {
      const age = clock - swell.at, lift = s.amplitude * SWELL_GAIN * (1 - Math.exp(-age / 0.25)) * (1 - age / SWELL_SECONDS) ** 1.6;
      swellData.set([swell.x - age * 12, swell.y, lift], index * 3); peak = Math.max(peak, lift);
    });
    gl.uniform2f(u.uResolution, canvas.width, canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uClock, clock); gl.uniform2f(u.uLook, look[0], look[1]);
    gl.uniform3f(u.uSun, Math.cos(altitude) * Math.cos(angle), Math.cos(altitude) * Math.sin(angle), Math.sin(altitude));
    // Calm water first, then the waves rise from the horizon towards you.
    gl.uniform3f(u.uIntro, shown * shown * (3 - 2 * shown), 160 * (3 / 160) ** eased, 1 - settle * settle * (3 - 2 * settle));
    gl.uniform3fv(u.uSwells, swellData); gl.uniform1f(u.uStride, 0.9 / Math.max(1, (slope + (peak * 0.86) / SWELL_WIDTH) / 1.5));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(now) {
    raf = 0;
    if (lost || !visible || document.hidden) { last = 0; return; }
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0; last = now;
    clock += delta;
    if (reducedMotion.matches) { draw(); return; }
    time += delta * s.speed;
    // Judge speed over half a second at a time, once the page has settled, and give up detail if needed.
    if (clock > 1 && delta) { frames += 1; slow += delta; if (slow > 0.6) { if (slow / frames > 0.024 && detail < DETAIL.length - 1) { detail += 1; fit(); } slow = frames = 0; } }
    const turn = 1 - Math.exp(-delta / 0.45), swing = 1 - Math.exp(-delta / 0.6), px = pointer.inside ? pointer.x - 0.5 : 0, py = pointer.inside ? pointer.y - 0.5 : 0;
    look[0] += (px * s.parallax * 0.35 - look[0]) * turn; look[1] += (py * s.parallax * 0.18 - look[1]) * turn;
    lean[0] += (px - lean[0]) * swing; lean[1] += (-py - lean[1]) * swing;
    swells = swells.filter((swell) => clock - swell.at < SWELL_SECONDS);
    draw();
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  setup();
  host.append(canvas); host.classList.add('is-live');
  new ResizeObserver(() => { width = host.clientWidth; height = host.clientHeight; if (width) { fit(); wake(); } }).observe(host);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); else pointer.inside = false; }, { rootMargin: '-160px 0px 0px' }).observe(host);   // the last strip of water is too dark to see
  document.addEventListener('visibilitychange', wake);

  const place = (event) => { const box = host.getBoundingClientRect(), x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height; return { x, y, inside: x >= 0 && x <= 1 && y >= 0 && y <= 1 }; };
  addEventListener('pointermove', (event) => { if (visible && event.pointerType !== 'touch') Object.assign(pointer, place(event)); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.inside = false; });
  // A click on open water sends a swell in from that spot.
  host.parentElement.addEventListener('pointerdown', (event) => {
    if (event.button || reducedMotion.matches || event.target.closest('a, button, .stage')) return;
    const at = place(event), ray = rayAt(at.x, at.y, width / height, look, s);
    if (!at.inside || ray[2] > -0.02) return;
    const travel = (CAMERA - s.height) / -ray[2];
    swells = [...swells, { x: ray[0] * travel, y: ray[1] * travel, at: clock }].slice(-MAX_SWELLS);
  });
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); lost = true; host.classList.remove('is-live'); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; setup(); fit(); host.classList.add('is-live'); wake(); });
  return true;
}
