// Toolbox: the daily-driver tools as six mechanical keycaps you can press.
import { mountStage, THREE, COLOR, canvasTexture, spring } from './stage.js';
import { RoundedBoxGeometry } from '../../vendor/three.js';

const CAPS = ['#d3d6dc', '#d3d6dc', '#d3d6dc', '#d3d6dc', COLOR.accent, '#d3d6dc'];

function capGeometry() {
  const geometry = new RoundedBoxGeometry(1, 0.62, 1, 8, 0.12);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const t = (position.getY(i) + 0.31) / 0.62;               // 0 at the skirt, 1 at the top
    const taper = 1 - 0.2 * t;
    const x = position.getX(i) * taper, z = position.getZ(i) * taper - t * 0.03;
    const dish = t > 0.86 ? -0.05 * Math.max(0, 1 - (x * x + z * z) * 6.5) : 0;
    position.setXYZ(i, x, position.getY(i) + dish, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function mountKeycaps(host, { items, onHover, onPress }) {
  return mountStage(host, {
    fov: 26, exposure: 0.9, environment: 0.6, dragLimitX: 0.3,
    build({ scene, camera, renderer, pointer, spin, canvas, requestRender, reduced }) {
      const board = new THREE.Group(); scene.add(board);
      const columns = 3;
      const tray = new THREE.Mesh(new RoundedBoxGeometry(3.75, 0.5, 2.6, 6, 0.2), new THREE.MeshPhysicalMaterial({ color: '#1f2125', metalness: 0.65, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.25 }));
      tray.position.y = -0.42; board.add(tray);
      const strip = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.05, 2.25, 4, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(COLOR.cobalt).multiplyScalar(0.45) }));
      strip.position.y = -0.185; board.add(strip);

      const geometry = capGeometry();
      const keys = items.map((item, index) => {
        const key = new THREE.Group();
        key.position.set((index % columns - 1) * 1.12, 0.14, (Math.floor(index / columns) - 0.5) * 1.12);
        const cap = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({ color: CAPS[index % CAPS.length], roughness: 0.5, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.6, envMapIntensity: 0.55 }));
        cap.userData.index = index;
        key.add(cap);
        const face = canvasTexture(256, 256, renderer);
        const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: face.texture, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
        decal.position.set(0, 0.302, -0.03); key.add(decal);
        const image = new Image();
        image.onload = () => {
          const ratio = (image.naturalWidth || 1) / (image.naturalHeight || 1);
          const w = ratio >= 1 ? 216 : 216 * ratio, h = ratio >= 1 ? 216 / ratio : 216;
          face.draw.drawImage(image, 128 - w / 2, 128 - h / 2, w, h);
          // Print every logo in one ink so the board reads as a set.
          const ink = face.draw.getImageData(0, 0, 256, 256), px = ink.data;
          for (let i = 0; i < px.length; i += 4) { const shade = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255; px[i] = 12 + shade * 190; px[i + 1] = 20 + shade * 195; px[i + 2] = 42 + shade * 205; }
          face.draw.putImageData(ink, 0, 0);
          face.texture.needsUpdate = true; requestRender();
        };
        image.src = item.logo;
        board.add(key);
        return { key, cap, value: reduced ? 0 : 0.5, velocity: 0, held: false, rest: key.position.y };
      });

      const sun = new THREE.DirectionalLight('#ffffff', 1.5); sun.position.set(-3, 6, 3); scene.add(sun);
      const raycaster = new THREE.Raycaster();
      const caps = keys.map((entry) => entry.cap);
      let hovered = -1, dropping = reduced ? 1 : 0;
      const pick = () => { raycaster.setFromCamera(pointer, camera); return raycaster.intersectObjects(caps, false)[0]?.object.userData.index ?? -1; };
      const locate = (event) => { const r = canvas.getBoundingClientRect(); pointer.x = ((event.clientX - r.left) / r.width) * 2 - 1; pointer.y = -(((event.clientY - r.top) / r.height) * 2 - 1); };
      const press = (index) => { if (index < 0) return; keys[index].held = true; onPress?.(index); requestRender(); };
      host.addEventListener('pointerdown', (event) => { locate(event); press(pick()); });
      const lift = () => { keys.forEach((entry) => { entry.held = false; }); requestRender(); };
      window.addEventListener('pointerup', lift); window.addEventListener('pointercancel', lift);

      return {
        resize(w, h) {
          const distance = Math.max(8.1, 8.1 * (1.5 / (w / h)));
          camera.position.set(0, distance * 0.62, distance * 0.79); camera.lookAt(0, -0.1, 0.05);
        },
        frame(time, delta) {
          board.rotation.set(spin.x + pointer.easedY * -0.06, -0.42 + spin.y + pointer.easedX * 0.14 + Math.sin(time * 0.5) * 0.03, 0);
          board.updateMatrixWorld();
          const now = pointer.inside && !spin.dragging ? pick() : pointer.inside ? hovered : -1;
          if (now !== hovered) { hovered = now; onHover?.(hovered); }
          // The caps drop onto the board one by one the first time it's properly on screen.
          if (!dropping && host.getBoundingClientRect().top < window.innerHeight * 0.72) dropping = 0.001;
          if (dropping) dropping += delta;
          keys.forEach((entry, index) => {
            entry.key.visible = dropping > index * 0.09;
            if (!entry.key.visible) return;
            const goal = entry.held ? -0.17 : index === hovered ? 0.07 : 0;
            entry.key.position.y = entry.rest + spring(entry, goal, 420, 34, delta);
          });
        }
      };
    }
  });
}
