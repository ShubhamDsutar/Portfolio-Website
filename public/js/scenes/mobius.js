// Hero: a Möbius strip laid with interface tiles. A pulse of light travels along the band
// and needs two laps to come home, because the strip only has one side. On load the tiles
// settle into place in order round the band.
import { mountStage, THREE, COLOR } from './stage.js';
import { RoundedBoxGeometry } from '../../vendor/three.js';

const TAU = Math.PI * 2;
const HALF_WIDTH = 0.5;

function pointOnBand(theta, across, out) {
  const w = across * HALF_WIDTH;
  const r = 1.12 + w * Math.cos(theta / 2);
  return out.set(r * Math.cos(theta), r * Math.sin(theta), w * Math.sin(theta / 2));
}

export function mountMobius(host) {
  return mountStage(host, {
    fov: 30, exposure: 1.05, environment: 1.0, dragLimitX: 1.1,
    build(ctx) {
      const { scene, camera, pointer, spin } = ctx;
      const compact = host.clientWidth < 520;
      const cols = compact ? 84 : 112;
      const rows = compact ? 6 : 8;
      const count = cols * rows;
      const group = new THREE.Group();
      scene.add(group);

      const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.16);
      const material = new THREE.MeshPhysicalMaterial({
        color: '#ffffff', metalness: 0.55, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18,
        envMapIntensity: 1.1
      });
      // Let each instance glow in its own colour.
      const glow = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
      glow.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('aGlow', glow);
      material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute vec3 aGlow;\nvarying vec3 vGlow;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vGlow;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow;');
      };
      const tiles = new THREE.InstancedMesh(geometry, material, count);
      tiles.frustumCulled = false;
      tiles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      group.add(tiles);

      // Resting layout: position, orientation, colour for every tile.
      const palette = [COLOR.cobalt, COLOR.blue, COLOR.ice, COLOR.blue].map((c) => new THREE.Color(c));
      const slate = new THREE.Color(COLOR.slate).multiplyScalar(0.8);
      const accent = new THREE.Color(COLOR.accent);
      const layout = [];
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
      const basis = new THREE.Matrix4();
      const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
      const color = new THREE.Color();
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const theta = (i / cols) * TAU;
        const across = ((j + 0.5) / rows) * 2 - 1;
        const e = 0.004;
        pointOnBand(theta + e, across, a); pointOnBand(theta - e, across, b);
        pointOnBand(theta, across + e, c); pointOnBand(theta, across - e, d);
        const length = (a.distanceTo(b) / (2 * e)) * (TAU / cols);
        const along = a.clone().sub(b).normalize();
        const side = c.clone().sub(d).normalize();
        const normal = new THREE.Vector3().crossVectors(along, side).normalize();
        basis.makeBasis(along, side, normal);
        const n = hash(i * 13.7 + j * 91.3);
        const paletteAt = (theta / TAU) * 4;
        const tint = palette[Math.floor(paletteAt) % 4].clone().lerp(palette[(Math.floor(paletteAt) + 1) % 4], paletteAt % 1);
        const lit = n > 0.88;
        color.copy(slate).lerp(tint, lit ? 0.7 : 0.05 + n * 0.12);
        const spark = lit && hash(i * 7.1 + j * 3.3) > 0.8;      // a few accent tiles, no more
        if (spark) color.copy(accent);
        const index = layout.length;
        tiles.setColorAt(index, color);
        layout.push({
          theta, across, normal, tint: spark ? accent : tint, lit, seed: hash(index + 0.5),
          home: pointOnBand(theta, across, new THREE.Vector3()),
          quaternion: new THREE.Quaternion().setFromRotationMatrix(basis),
          scale: new THREE.Vector3(length * 0.9, ((HALF_WIDTH * 2) / rows) * 0.9, 0.045),
          lift: 0
        });
      }

      const key = new THREE.DirectionalLight('#ffffff', 1.6); key.position.set(-2, 4, 5); scene.add(key);
      const rim = new THREE.PointLight(COLOR.accent, 16, 12); rim.position.set(2.5, -2, -2); scene.add(rim);

      const raycaster = new THREE.Raycaster();
      const plane = new THREE.Plane();
      const cursor = new THREE.Vector3(9, 9, 9), target = new THREE.Vector3(), world = new THREE.Vector3();
      const inverse = new THREE.Matrix4(), matrix = new THREE.Matrix4(), position = new THREE.Vector3(), scale = new THREE.Vector3();
      const forward = new THREE.Vector3();
      const easeOut = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
      const gap = (x, y, period) => { const m = Math.abs(((x - y) % period + period) % period); return Math.min(m, period - m); };

      return {
        resize(w, h) {
          // Far enough back that the whole strip fits, whatever the shape of the stage.
          camera.position.set(0, 0, Math.max(6.7, 7 / (w / h)));
          camera.lookAt(0, 0, 0);
        },
        frame(time, delta) {
          group.rotation.set(-0.62 + spin.x + pointer.easedY * -0.14, -0.34 + spin.y + pointer.easedX * 0.24, 0.35 + time * 0.06);
          group.updateMatrixWorld();

          // Where the pointer meets the plane through the strip's centre, in strip space.
          if (pointer.inside) {
            camera.getWorldDirection(forward);
            plane.setFromNormalAndCoplanarPoint(forward, group.position);
            raycaster.setFromCamera(pointer, camera);
            if (raycaster.ray.intersectPlane(plane, world)) target.copy(world);
          } else target.set(9, 9, 9);
          cursor.lerp(target, 1 - Math.exp(-delta * 9));
          const settle = 1 - Math.exp(-delta * 7);
          const head = time * 0.6 + 0.9;

          for (let i = 0; i < count; i++) {
            const tile = layout[i];
            // Same place, opposite faces: the second lap pushes tiles the other way.
            const near = Math.exp(-Math.pow(gap(tile.theta, head, TAU * 2) * 3.4, 2));
            const far = Math.exp(-Math.pow(gap(tile.theta + TAU, head, TAU * 2) * 3.4, 2));
            world.copy(tile.home).applyMatrix4(group.matrixWorld);
            const dx = world.x - cursor.x, dy = world.y - cursor.y;
            const touch = Math.exp(-(dx * dx + dy * dy) * 9);
            const breathe = Math.sin(time * 1.1 + tile.seed * TAU) * 0.006;
            const goal = (near - far) * 0.09 + breathe + touch * 0.13 * (world.z > 0 ? 1 : 0.4);
            tile.lift += (goal - tile.lift) * settle;
            position.copy(tile.home).addScaledVector(tile.normal, tile.lift);
            scale.copy(tile.scale).multiplyScalar(1 - touch * 0.12);
            // Laid in order round the band, each tile easing down from just above its place.
            const built = ctx.reduced ? 1 : easeOut((time - 0.1 - (tile.theta / TAU) * 1.5 - (tile.across + 1) * 0.12) / 1.1);
            if (built < 1) { position.addScaledVector(tile.normal, (1 - built) * 0.55); scale.multiplyScalar(Math.max(0.001, built)); }
            tiles.setMatrixAt(i, matrix.compose(position, tile.quaternion, scale));
            const pulse = Math.max(near, far);
            const power = touch * 0.35 + (tile.lit ? 0.14 : 0), heat = pulse * (tile.lit ? 1.1 : 0.6);
            glow.setXYZ(i, tile.tint.r * power + accent.r * heat, tile.tint.g * power + accent.g * heat, tile.tint.b * power + accent.b * heat);
          }
          tiles.instanceMatrix.needsUpdate = true;
          glow.needsUpdate = true;
        }
      };
    }
  });
}
