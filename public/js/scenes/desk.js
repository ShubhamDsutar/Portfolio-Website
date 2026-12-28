// Uses: the workstation, modelled in code. The keyboard presses along with the visitor's.
import { mountStage, THREE, COLOR, canvasTexture, spring } from './stage.js';
import { RoundedBoxGeometry } from '../../vendor/three.js';

const CODE = [
  [['// the sea on the landing screen', 'c']],
  [['const ', 'k'], ['water', 'v'], [' = (', 'p'], ['x', 'v'], [', ', 'p'], ['y', 'v'], [', ', 'p'], ['time', 'v'], [') => {', 'p']],
  [['  const ', 'k'], ['roll', 'v'], [' = ', 'p'], ['sin', 'f'], ['(x * ', 'p'], ['0.09', 'n'], [' + time);', 'p']],
  [['  const ', 'k'], ['cross', 'v'], [' = ', 'p'], ['sin', 'f'], ['(y * ', 'p'], ['0.18', 'n'], [' - time);', 'p']],
  [['  const ', 'k'], ['drift', 'v'], [' = ', 'p'], ['cos', 'f'], ['(x / ', 'p'], ['23', 'n'], [');', 'p']],
  [['', 'p']],
  [['  return ', 'k'], ['(roll + cross + drift)', 'p']],
  [['    * ', 'p'], ['2.5', 'n'], [';', 'p']],
  [['};', 'p']],
  [['', 'p']],
  [['ship', 'f'], ['(', 'p'], ['water', 'v'], [', { ', 'p'], ['care', 'v'], [': ', 'p'], ['true', 'k'], [' });', 'p']]
];
const INK = { c: '#6d727c', k: '#8fb3ff', v: '#f0f1f3', p: '#a6abb5', n: '#c5d6ff', f: '#a9b0bd' };
const TOTAL = CODE.flat().reduce((sum, [text]) => sum + text.length, 0) + CODE.length;
const MONO = '"Cascadia Code", "SF Mono", Consolas, "DejaVu Sans Mono", monospace';
const KEY_ROWS = ['1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];

export function mountDesk(host) {
  return mountStage(host, {
    fov: 27, exposure: 1.05, environment: 0.7, dragLimitX: 0.22,
    build({ scene, camera, renderer, pointer, spin, requestRender, reduced }) {
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
      const desk = new THREE.Group(); scene.add(desk);
      const material = (color, options = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0.2, ...options });
      const shell = material('#2e3137', { metalness: 0.85, roughness: 0.34 });
      const silver = material('#b4b8c0', { metalness: 0.8, roughness: 0.42, envMapIntensity: 0.6 });
      const black = material('#0b0c0e', { roughness: 0.25, clearcoat: 0.8 });
      const box = (w, h, d, r, mat, x, y, z, parent = desk) => {
        const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat);
        mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
      };

      box(10, 0.18, 4.6, 0.08, material('#1c1e22', { roughness: 0.72, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.6, envMapIntensity: 0.55 }), 0, -0.09, 0);
      box(6.1, 0.03, 2.05, 0.012, material('#2e3137', { roughness: 0.95, metalness: 0 }), -0.35, 0.016, 1.05);

      // Monitor
      box(4.7, 2.72, 0.13, 0.06, shell, -0.7, 1.95, -0.95);
      box(4.62, 2.64, 0.02, 0.01, black, -0.7, 1.95, -0.882);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.2, 32), silver); neck.position.set(-0.7, 0.62, -1.1); neck.castShadow = true; desk.add(neck);
      box(1.7, 0.06, 0.95, 0.028, silver, -0.7, 0.035, -1.0);
      const main = canvasTexture(1408, 800, renderer);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.48, 2.5), new THREE.MeshBasicMaterial({ map: main.texture, toneMapped: false }));
      screen.position.set(-0.7, 1.95, -0.868); desk.add(screen);

      // Laptop, angled in from the right
      const laptop = new THREE.Group(); laptop.position.set(2.95, 0, 0.35); laptop.rotation.y = -0.42; desk.add(laptop);
      box(2.35, 0.09, 1.6, 0.04, silver, 0, 0.05, 0, laptop);
      box(2.05, 0.012, 0.72, 0.005, black, 0, 0.096, -0.24, laptop);
      box(0.8, 0.008, 0.46, 0.003, material('#9da1a9', { metalness: 0.9, roughness: 0.4 }), 0, 0.097, 0.46, laptop);
      const lid = new THREE.Group(); lid.position.set(0, 0.09, -0.78); lid.rotation.x = -0.3; laptop.add(lid);
      box(2.35, 1.52, 0.055, 0.025, silver, 0, 0.76, 0, lid);
      box(2.28, 1.45, 0.012, 0.005, black, 0, 0.76, 0.026, lid);
      const side = canvasTexture(1024, 640, renderer);
      const sideScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 1.35), new THREE.MeshBasicMaterial({ map: side.texture, toneMapped: false }));
      sideScreen.position.set(0, 0.76, 0.036); lid.add(sideScreen);

      // Keyboard
      const keyboard = new THREE.Group(); keyboard.position.set(-0.95, 0.03, 1.12); keyboard.rotation.x = 0.05; desk.add(keyboard);
      box(3.35, 0.14, 1.24, 0.06, shell, 0, 0.09, 0, keyboard);
      const slots = [];
      const pitch = 0.232;
      const rows = [
        { keys: ['escape', ...KEY_ROWS[0], 'backspace'], widths: { backspace: 1 } },
        { keys: ['tab', ...KEY_ROWS[1], '\\'], widths: {} },
        { keys: ['capslock', ...KEY_ROWS[2], 'enter'], widths: { capslock: 1.25, enter: 1.75 } },
        { keys: ['shift', ...KEY_ROWS[3], 'shiftright'], widths: { shift: 1.75, shiftright: 2.25 } },
        { keys: ['control', 'meta', 'alt', ' ', 'altgraph', 'fn'], widths: { control: 1.5, meta: 1.25, alt: 1.25, ' ': 6.5, altgraph: 1.75, fn: 1.75 } }
      ];
      rows.forEach((row, r) => {
        let x = -7 * pitch;
        row.keys.forEach((name) => { const u = row.widths[name] || 1; slots.push({ name, u, x: x + (u * pitch) / 2, z: (r - 2) * pitch, value: 0, velocity: 0, held: 0 }); x += u * pitch; });
      });
      const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.14), material('#ffffff', { roughness: 0.55, metalness: 0.05 }), slots.length);
      keys.castShadow = true; keys.frustumCulled = false; keyboard.add(keys);
      const tone = new THREE.Color();
      slots.forEach((slot, i) => keys.setColorAt(i, tone.set(slot.name === 'escape' || slot.name === 'enter' ? COLOR.accent : slot.name === ' ' ? COLOR.blue : slot.name.length > 1 ? '#6a6e77' : COLOR.ice)));
      const matrix = new THREE.Matrix4(), position = new THREE.Vector3(), upright = new THREE.Quaternion(), scale = new THREE.Vector3();

      // Mouse
      const mouse = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), material(COLOR.ice, { roughness: 0.38, clearcoat: 0.5 }));
      mouse.scale.set(0.2, 0.15, 0.33); mouse.position.set(1.35, 0.032, 1.2); mouse.rotation.y = -0.12; mouse.castShadow = true; desk.add(mouse);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.016, 10, 24).rotateY(Math.PI / 2), material(COLOR.accent)); wheel.position.set(1.375, 0.155, 1.02); desk.add(wheel);

      // Coffee
      const mug = new THREE.Group(); mug.position.set(-3.75, 0, 0.75); mug.rotation.y = 3.6; desk.add(mug);
      const profile = [[0, 0], [0.26, 0], [0.31, 0.03], [0.33, 0.1], [0.34, 0.62], [0.325, 0.65], [0.3, 0.62], [0.29, 0.1], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y));
      const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), material(COLOR.accent, { metalness: 0, roughness: 0.32, clearcoat: 1, side: THREE.DoubleSide })); cup.castShadow = cup.receiveShadow = true; mug.add(cup);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 16, 40, Math.PI * 1.15).rotateZ(-Math.PI * 0.575), cup.material); handle.position.set(0.32, 0.34, 0); handle.castShadow = true; mug.add(handle);
      const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.3, 48).rotateX(-Math.PI / 2), material('#2a130c', { roughness: 0.12, clearcoat: 1 })); coffee.position.y = 0.54; mug.add(coffee);
      const steam = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.25, 1, 1), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec2 vUv; uniform float uTime;
          void main(){ float y = vUv.y; float a = 0.0;
            for (int i = 0; i < 3; i++) { float f = float(i);
              float x = 0.32 + f * 0.18 + sin(y * (5.0 + f) - uTime * (1.1 + f * 0.2) + f * 2.1) * 0.09 * (0.3 + y);
              a += exp(-pow((vUv.x - x) * (15.0 - y * 7.0), 2.0)) * 0.34; }
            a *= smoothstep(0.0, 0.16, y) * (1.0 - smoothstep(0.35, 1.0, y));
            gl_FragColor = vec4(vec3(0.86, 0.84, 1.0), a * 0.5); }`
      }));
      steam.position.set(-3.75, 1.2, 0.75); desk.add(steam);

      // A few records leaning on the monitor side of the desk
      [COLOR.ice, COLOR.accent, COLOR.blue].forEach((tint, i) => {
        const sleeve = canvasTexture(256, 256, renderer); const g = sleeve.draw;
        g.fillStyle = tint; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#141518'; g.lineWidth = 7;
        for (let k = 0; k < 9; k++) { g.beginPath(); if (i === 0) g.arc(128, 256, 24 + k * 24, Math.PI, 0); else if (i === 1) { g.moveTo(0, 30 + k * 28); g.bezierCurveTo(80, k * 28 - 30, 170, 90 + k * 28, 256, 20 + k * 28); } else g.rect(128 - k * 15, 128 - k * 15, k * 30, k * 30); g.stroke(); }
        const cover = material('#ffffff', { map: sleeve.texture, metalness: 0, roughness: 0.6 }); const spine = material(tint, { metalness: 0, roughness: 0.7 });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.32, 0.05), [spine, spine, spine, spine, cover, spine]);
        mesh.position.set(-3.85 + i * 0.17, 0.64, -1.45 + i * 0.13); mesh.rotation.set(-0.16, 0.24 - i * 0.05, 0); mesh.castShadow = mesh.receiveShadow = true; desk.add(mesh);
      });

      // Light
      const sun = new THREE.DirectionalLight('#eef3ff', 2.3); sun.position.set(-4, 7, 5); sun.castShadow = true;
      sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -4, near: 1, far: 18 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
      scene.add(sun);
      const glowA = new THREE.PointLight(COLOR.blue, 8, 6); glowA.position.set(-0.7, 1.5, 0.5); desk.add(glowA);
      const glowB = new THREE.PointLight(COLOR.accent, 3.5, 4); glowB.position.set(2.6, 0.9, 1.3); desk.add(glowB);

      // Screens
      let drawnChars = -1, typed = '', blink = false, visitorUntil = 0;
      function drawEditor(chars, caret) {
        const g = main.draw; g.fillStyle = '#121316'; g.fillRect(0, 0, 1408, 800);
        g.fillStyle = '#1a1c20'; g.fillRect(0, 0, 1408, 64); g.fillRect(0, 64, 250, 736);
        ['#8fb3ff', '#a9b0bd', '#dfe2e8'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(36 + i * 30, 32, 8, 0, 7); g.fill(); });
        g.textBaseline = 'middle'; g.font = `24px ${MONO}`; g.fillStyle = '#dfe2e8'; g.fillText('waves.js', 284, 33);
        ['public', '  index.html', '  waves.js', '  desk.js', '  record.js', 'server', '  app.js', '  assistant.js'].forEach((name, i) => { g.fillStyle = i === 2 ? '#ffffff' : '#868b95'; if (i === 2) { g.fillStyle = '#2b2e35'; g.fillRect(0, 88 + i * 40, 250, 40); g.fillStyle = '#fff'; } g.font = `20px ${MONO}`; g.fillText(name, 22, 108 + i * 40); });
        g.font = `29px ${MONO}`; const cw = g.measureText('m').width; let left = chars, cx = 342, cy = 112;
        CODE.forEach((line, row) => {
          const y = 112 + row * 55; g.fillStyle = '#4d515b'; g.fillText(String(row + 1).padStart(2), 276, y);
          if (left <= 0) return;
          let x = 342; for (const [text, kind] of line) { const part = text.slice(0, Math.max(0, left)); g.fillStyle = INK[kind]; g.fillText(part, x, y); x += part.length * cw; left -= text.length; if (left <= 0) break; }
          left -= 1; cx = x; cy = y;
        });
        if (caret) { g.fillStyle = '#8fb3ff'; g.fillRect(cx + 3, cy - 20, 4, 40); }
        main.texture.needsUpdate = true;
      }
      function drawTerminal(caret) {
        const g = side.draw; g.fillStyle = '#121316'; g.fillRect(0, 0, 1024, 640); g.textBaseline = 'middle'; g.font = `38px ${MONO}`;
        const cw = g.measureText('m').width;
        g.fillStyle = '#a9b0bd'; g.fillText('visitor session', 48, 76); g.fillStyle = '#b9bdc6';
        g.fillText('Type to begin.', 48, 142);
        g.fillStyle = '#8fb3ff'; g.fillText('>', 48, 236);
        const perLine = Math.floor(840 / cw); const lines = [];
        for (let i = 0; i <= typed.length; i += perLine) lines.push(typed.slice(i, i + perLine));
        const shown = lines.slice(-6); g.fillStyle = '#ffffff'; shown.forEach((line, i) => g.fillText(line, 100, 236 + i * 60));
        if (caret) { g.fillStyle = '#8fb3ff'; g.fillRect(100 + shown[shown.length - 1].length * cw + 3, 214 + (shown.length - 1) * 60, 20, 42); }
        side.texture.needsUpdate = true;
      }
      drawEditor(TOTAL, true); drawTerminal(true);

      let distance = 12;
      const find = (key) => slots.find((slot) => slot.name === key);
      const tap = (key, hold) => { const slot = find(key); if (slot) slot.held = hold; };
      window.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.('input, textarea, select, [contenteditable], dialog, .is-open')) return;
        const rect = host.getBoundingClientRect(); if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const key = event.key.toLowerCase(); if (!find(key)) return;
        const midSentence = typed && performance.now() < visitorUntil;   // only then does Space type instead of scroll
        if (key === ' ' && midSentence && !event.target.closest?.('button, a')) event.preventDefault();
        tap(key, 0.14); visitorUntil = performance.now() + 5000;
        if (event.key.length === 1 && (event.key !== ' ' || midSentence)) typed += event.key;
        else if (event.key === 'Backspace') typed = typed.slice(0, -1);
        else if (event.key === 'Enter') typed = '';
        typed = typed.slice(-160); drawTerminal(true); requestRender();
      });

      return {
        resize(w, h) {
          const ratio = w / h; distance = ratio > 1.7 ? 11.8 : ratio > 1.25 ? 13.2 : 16.2;
          },
        frame(time, delta) {
          // The camera pulls in to the desk as the section scrolls into place.
          const box = host.getBoundingClientRect(), away = reduced ? 0 : Math.min(1, Math.max(0, (box.top + box.height * 0.5) / window.innerHeight - 0.5) * 1.5);
          const near = distance * (1 + away * 0.16);
          camera.position.set(-away * 1.4, near * 0.32 + 0.9 + away * 0.6, near * 0.94); camera.lookAt(-0.1, 1.0, 0);
          desk.rotation.set(spin.x * 0.6 + pointer.easedY * -0.03, 0.16 + spin.y + pointer.easedX * 0.1 + Math.sin(time * 0.25) * 0.03, 0);
          steam.rotation.y = -desk.rotation.y; steam.material.uniforms.uTime.value = time;
          // Type, pause on the finished file, start over.
          const cycle = (time * 15) % (TOTAL + 130);
          const chars = time === 0 ? TOTAL : Math.min(TOTAL, Math.floor(cycle));
          const nowBlink = Math.floor(time * 2) % 2 === 0;
          if (chars !== drawnChars || nowBlink !== blink) {
            if (chars !== drawnChars && chars < TOTAL && performance.now() > visitorUntil) {
              const text = CODE.map((line) => line.map(([t]) => t).join('')).join('\n'); const letter = (text[chars] || '').toLowerCase(); tap(letter === '\n' ? 'enter' : letter, 0.09);
            }
            drawnChars = chars; drawEditor(chars, nowBlink || chars < TOTAL); if (nowBlink !== blink) drawTerminal(nowBlink); blink = nowBlink;
          }
          slots.forEach((slot, i) => {
            slot.held = Math.max(0, slot.held - delta);
            const press = spring(slot, slot.held > 0 ? -0.05 : 0, 900, 38, delta);
            position.set(slot.x, 0.2 + press, slot.z); scale.set(slot.u * pitch - 0.026, 0.11, pitch - 0.026);
            keys.setMatrixAt(i, matrix.compose(position, upright, scale));
          });
          keys.instanceMatrix.needsUpdate = true;
        }
      };
    }
  });
}
