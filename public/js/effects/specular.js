// Buttons whose edge catches the light, with a highlight that glides towards the pointer.
//
// Ported to plain JavaScript from the "Specular Button" component by React Bits
// (https://reactbits.dev), Copyright (c) 2026 David Haz, MIT + Commons Clause.
// The full licence is in vendor/react-bits-LICENSE.md. Keep both notices with this file.
//
// One WebGL context lights every button: each is drawn on a shared canvas, then copied to its own.
import { $$, reducedMotion } from '../util.js';

const PAD = 14, REACH = 220, IDLE = 0.42, SHINE = 10 / 360, FADE = 34 / 360, THICKNESS = 1.3;

const VERTEX = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCenter, uHalf, uEntry, uWindow;
uniform float uRadius, uPx, uSpot, uIntensity, uThickness;
uniform vec3 uLine, uBase;
out vec4 result;

float roundedBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

// How far round the outline a point is, 0 to 1
float loopPosition(vec2 p, vec2 b, float r) {
  vec2 inner = b - r, a = abs(p), q = a - inner;
  float arc = 1.5707963 * r, quarter = inner.x + inner.y + arc;
  float s = q.x > 0.0 && q.y > 0.0 ? inner.y + atan(q.y, q.x) * r : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
  if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
  else if (p.y < 0.0) s = 4.0 * quarter - s;
  return s / max(4.0 * quarter, 0.0001);
}
float lobe(float position, float center) { return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, abs(fract(position - center + 0.5) - 0.5)); }

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = roundedBox(p, uHalf, uRadius), position = loopPosition(p, uHalf, uRadius);
  float key = lobe(position, uSpot), back = lobe(position, uSpot + 0.5), streak = key + back * 0.45;
  float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.35), outer = 1.0 - smoothstep(-0.6, 0.6, d);
  float band = smoothstep(-width - 0.6, -width + 0.6, d) * outer, hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * outer;
  vec2 pool = (p - uEntry) / (uHalf.y * vec2(1.6, 1.1));
  float glow = streak * 0.2 * exp(-abs(d + width * 0.5) / (5.0 * uPx)) + outer * 0.1 * exp(-dot(pool, pool));
  float light = clamp((band * streak + glow) * uIntensity, 0.0, 1.0);
  result = vec4(uLine, 1.0) * light + vec4(uBase, 1.0) * hair * 0.6 * (1.0 - light);
}`;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const wrap = (value) => value - Math.floor(value);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255);

/** The same outline position as the shader, for the pointer. */
function loopPosition(x, y, halfX, halfY, r) {
  const innerX = halfX - r, innerY = halfY - r, arc = (Math.PI / 2) * r, quarter = innerX + innerY + arc;
  const ax = Math.abs(x), ay = Math.abs(y), qx = ax - innerX, qy = ay - innerY;
  let s = qx > 0 && qy > 0 ? innerY + Math.atan2(qy, qx) * r : qx > qy ? Math.min(ay, innerY) : innerY + arc + innerX - Math.min(ax, innerX);
  if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
  else if (y < 0) s = 4 * quarter - s;
  return wrap(s / Math.max(4 * quarter, 0.0001));
}

/** The reverse: where on the outline a position is. */
function rimPoint(position, halfX, halfY, r) {
  const innerX = halfX - r, innerY = halfY - r, arc = (Math.PI / 2) * r, quarter = innerX + innerY + arc;
  let s = wrap(position) * 4 * quarter, signX = 1, signY = 1;
  if (s > 3 * quarter) { s = 4 * quarter - s; signY = -1; }
  else if (s > 2 * quarter) { s -= 2 * quarter; signX = signY = -1; }
  else if (s > quarter) { s = 2 * quarter - s; signX = -1; }
  if (s <= innerY) return [halfX * signX, s * signY];
  if (s <= innerY + arc) { const angle = (s - innerY) / Math.max(r, 0.0001); return [(innerX + Math.cos(angle) * r) * signX, (innerY + Math.sin(angle) * r) * signY]; }
  return [(innerX - (s - innerY - arc)) * signX, halfY * signY];
}

function createPainter() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  let uniform;
  const setup = () => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    uniform = Object.fromEntries(['uCenter', 'uHalf', 'uEntry', 'uWindow', 'uRadius', 'uPx', 'uSpot', 'uIntensity', 'uThickness', 'uLine', 'uBase'].map((name) => [name, gl.getUniformLocation(program, name)]));
    gl.useProgram(program); gl.bindVertexArray(gl.createVertexArray()); gl.uniform1f(uniform.uThickness, THICKNESS);
    return true;
  };
  if (!setup()) return null;

  function paint(light) {
    const { width, height, ratio, radius, spot, level, press } = light, out = light.canvas;
    // Only ever grows, so buttons of different sizes don't keep resizing it.
    if (canvas.width < out.width) canvas.width = out.width;
    if (canvas.height < out.height) canvas.height = out.height;
    gl.viewport(0, 0, out.width, out.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const [x, y] = rimPoint(spot, width / 2, height / 2, radius), length = Math.max(Math.hypot(x, y), 0.0001), pull = 1 - Math.min(0.175 * height, length) / length;
    gl.uniform2f(uniform.uCenter, out.width / 2, out.height / 2); gl.uniform2f(uniform.uHalf, (width / 2) * ratio, (height / 2) * ratio);
    gl.uniform2f(uniform.uEntry, x * pull * ratio, y * pull * ratio); gl.uniform2f(uniform.uWindow, SHINE + press * 0.06, FADE);
    gl.uniform1f(uniform.uRadius, radius * ratio); gl.uniform1f(uniform.uPx, ratio); gl.uniform1f(uniform.uSpot, spot); gl.uniform1f(uniform.uIntensity, level + press * 0.8);
    gl.uniform3fv(uniform.uLine, light.line); gl.uniform3fv(uniform.uBase, light.base);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    light.pen.clearRect(0, 0, out.width, out.height);
    light.pen.drawImage(canvas, 0, canvas.height - out.height, out.width, out.height, 0, 0, out.width, out.height);
  }
  return { canvas, setup, paint };
}

export function initSpecular(selector = '.button, .ask-toggle') {
  const painter = createPainter();
  if (!painter) return;                                     // the plain borders stay
  const pointer = { x: 0, y: 0, known: false };
  const lights = new Map();
  let raf = 0, last = 0, lost = false;

  const wake = () => { if (!raf && !lost) raf = requestAnimationFrame(frame); };
  const rest = ({ width, height, radius }) => { const inset = radius * (1 - Math.SQRT1_2); return loopPosition(inset - width / 2, height / 2 - inset, width / 2, height / 2, radius); };

  /** Where the highlight should head, and how strongly the pointer pulls it. */
  function aim(light) {
    if (!pointer.known || light.button.disabled || reducedMotion.matches) return null;
    const box = light.button.getBoundingClientRect(), scale = box.width / light.width || 1, halfX = light.width / 2, halfY = light.height / 2;
    const x = (pointer.x - box.left - box.width / 2) / scale, y = (box.top + box.height / 2 - pointer.y) / scale;
    const distance = Math.hypot(Math.max(Math.abs(x) - halfX, 0), Math.max(Math.abs(y) - halfY, 0));
    const t = clamp(1 - distance / REACH, 0, 1), near = t * t * (3 - 2 * t);
    if (!near) return null;
    const nearest = loopPosition(x, y, halfX, halfY, light.radius);
    if (distance > 0) return { spot: nearest, near };
    // Over the button the light settles back to its corner and only sways, so it doesn't race round the edge.
    const depth = clamp(Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / (halfY * 0.8), 0, 1);
    const sway = rest(light) - (x / halfX) * 0.06 - (y / halfY) * 0.02, offset = sway - nearest - Math.round(sway - nearest);
    return { spot: wrap(nearest + offset * depth * depth * (3 - 2 * depth)), near };
  }

  function frame(now) {
    raf = 0;
    if (lost) return;
    const delta = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    let busy = false;
    for (const light of lights.values()) {
      if (!light.visible || light.width < 2) continue;
      const target = aim(light), level = IDLE + (1 - IDLE) * (target?.near ?? 0);
      let turn = (target?.spot ?? rest(light)) - light.spot; turn -= Math.round(turn);
      const moving = Math.abs(turn) > 0.0002 || Math.abs(level - light.level) > 0.001 || light.press > 0.002;
      if (!moving && !light.stale) continue;
      light.spot = wrap(light.spot + turn * (1 - Math.exp(-delta * 8)));
      light.level += (level - light.level) * (1 - Math.exp(-delta * 7));
      light.press *= Math.exp(-delta * 5); light.stale = false;
      painter.paint(light); busy ||= moving;
    }
    if (busy) wake(); else last = 0;
  }

  const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => measure(lights.get(target))));
  const views = new IntersectionObserver((entries) => { entries.forEach((entry) => { lights.get(entry.target).visible = entry.isIntersecting; }); wake(); });

  function measure(light) {
    const { button, canvas } = light, first = light.width < 2;
    light.width = button.offsetWidth; light.height = button.offsetHeight; light.ratio = Math.min(devicePixelRatio || 1, 3);
    if (light.width < 2) return;
    light.radius = Math.min(parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0, light.width / 2, light.height / 2);
    canvas.width = Math.round((light.width + PAD * 2) * light.ratio); canvas.height = Math.round((light.height + PAD * 2) * light.ratio);
    canvas.style.width = `${light.width + PAD * 2}px`; canvas.style.height = `${light.height + PAD * 2}px`;
    if (first) light.spot = rest(light);
    light.stale = true; wake();
  }

  $$(selector).forEach((button) => {
    const canvas = document.createElement('canvas'), style = getComputedStyle(button);
    canvas.className = 'edge-light'; canvas.setAttribute('aria-hidden', 'true');
    const light = { button, canvas, pen: canvas.getContext('2d'), line: rgb(style.getPropertyValue('--edge')), base: rgb(style.getPropertyValue('--edge-rest')), width: 0, height: 0, ratio: 1, radius: 0, spot: 0, level: IDLE, press: 0, visible: false, stale: true };
    lights.set(button, light);
    button.append(canvas); button.classList.add('is-lit');
    // Forms swap a button's text while they send, which would drop the canvas with it.
    new MutationObserver(() => { if (canvas.parentNode !== button) button.append(canvas); }).observe(button, { childList: true });
    button.addEventListener('pointerdown', () => { if (!button.disabled && !reducedMotion.matches) { light.press = 1; wake(); } });
    sizes.observe(button); views.observe(button);
  });

  const track = (event) => { Object.assign(pointer, { x: event.clientX, y: event.clientY, known: true }); wake(); };
  const release = (event) => { if (event.pointerType !== 'mouse') { pointer.known = false; wake(); } };
  addEventListener('pointermove', track, { passive: true }); addEventListener('pointerdown', track, { passive: true });
  addEventListener('pointerup', release, { passive: true }); addEventListener('pointercancel', release, { passive: true });
  addEventListener('scroll', () => { if (pointer.known) wake(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.known = false; wake(); });

  painter.canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); lost = true; lights.forEach(({ button }) => button.classList.remove('is-lit')); });
  painter.canvas.addEventListener('webglcontextrestored', () => { lost = !painter.setup(); if (!lost) { lights.forEach((light) => { light.stale = true; light.button.classList.add('is-lit'); }); wake(); } });
}
