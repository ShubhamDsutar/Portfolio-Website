// About: a vinyl record whose grooves rise into a mountain range.
import { mountStage, THREE, COLOR, canvasTexture } from './stage.js';
import { RoundedBoxGeometry } from '../../vendor/three.js';

// The same ridges exist in GLSL (for the surface) and JS (so the needle can ride them).
const RIDGES = [
  [2.1, 1.3, 0.4, 0.5], [-1.7, 2.6, 1.9, 0.42], [4.6, -2.2, 3.1, 0.2], [2.9, 5.3, 0.7, 0.17], [-7.9, 3.4, 5.2, 0.09], [6.3, 8.8, 2.2, 0.07], [13.7, -9.1, 4.4, 0.035]
];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function heightAt(x, z) {
  const r = Math.hypot(x, z);
  let h = 0;
  for (const [kx, kz, phase, amp] of RIDGES) h += amp * Math.pow(1 - Math.abs(Math.sin(x * kx + z * kz + phase)), 1.6);
  const mask = smooth(0.62, 1.1, r) * (1 - smooth(1.52, 1.86, r));
  return Math.pow(h, 1.5) * 0.62 * mask;
}
const glslRidges = RIDGES.map(([kx, kz, p, a]) => `h += ${a.toFixed(3)} * pow(1.0 - abs(sin(p.x * ${kx.toFixed(3)} + p.y * ${kz.toFixed(3)} + ${p.toFixed(3)})), 1.6);`).join('\n    ');

const vertexShader = `
  varying vec3 vPos; varying vec3 vNormalW; varying vec3 vView; varying float vHeight; varying vec2 vFlat;
  float height(vec2 p) {
    float r = length(p); float h = 0.0;
    ${glslRidges}
    float mask = smoothstep(0.62, 1.1, r) * (1.0 - smoothstep(1.52, 1.86, r));
    return pow(h, 1.5) * 0.62 * mask;
  }
  void main() {
    vec2 p = position.xz; float e = 0.006;
    float h = height(p);
    vec3 n = normalize(vec3(height(p - vec2(e, 0.0)) - height(p + vec2(e, 0.0)), 2.0 * e, height(p - vec2(0.0, e)) - height(p + vec2(0.0, e))));
    vec4 world = modelMatrix * vec4(position.x, h, position.z, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * n); vPos = world.xyz; vHeight = h; vFlat = p;
    vView = cameraPosition - world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
const fragmentShader = `
  varying vec3 vPos; varying vec3 vNormalW; varying vec3 vView; varying float vHeight; varying vec2 vFlat;
  uniform vec3 uLow, uMid, uHigh, uNeedle; uniform float uGlow;
  void main() {
    float r = length(vFlat);
    vec3 n = normalize(vNormalW), v = normalize(vView);
    float g = r * 44.0;
    float w = fwidth(g);
    float d = abs(fract(g) - 0.5);
    float line = (1.0 - smoothstep(0.5 - w * 1.4 - 0.10, 0.5, 1.0 - d)) ;
    line = smoothstep(0.5 - 0.07 - w, 0.5 - 0.02, d);
    line *= clamp(1.25 - w * 1.3, 0.12, 1.0);
    float rise = smoothstep(0.0, 0.62, vHeight);
    vec3 tint = mix(uLow, uMid, smoothstep(0.0, 0.4, rise));
    tint = mix(tint, uHigh, smoothstep(0.4, 0.85, rise));
    vec3 key = normalize(vec3(-0.5, 0.75, 0.35)), back = normalize(vec3(0.7, 0.35, -0.6));
    float diffuse = max(dot(n, key), 0.0), rim = max(dot(n, back), 0.0);
    // Pressed vinyl catches light in streaks that point away from the spindle.
    vec3 radial = normalize(vec3(vPos.x, 0.0, vPos.z)); vec3 tangent = normalize(cross(vec3(0.0, 1.0, 0.0), radial));
    vec3 h1 = normalize(key + v), h2 = normalize(back + v);
    float streak = pow(max(1.0 - pow(abs(dot(tangent, h1)), 2.0), 0.0), 60.0) + pow(max(1.0 - pow(abs(dot(tangent, h2)), 2.0), 0.0), 60.0);
    vec3 base = vec3(0.012, 0.013, 0.022) + vec3(0.05, 0.05, 0.085) * diffuse + uLow * 0.06 * rim;
    base += uLow * streak * 0.12 * (1.0 - rise);
    vec3 color = base + tint * line * (0.16 + rise * 1.0 + streak * 0.35);
    color += tint * rise * 0.05;
    float near = exp(-dot(vPos.xz - uNeedle.xz, vPos.xz - uNeedle.xz) * 26.0);
    color += uHigh * near * uGlow * (0.18 + line * 1.4);
    float edge = smoothstep(1.985, 1.96, r);
    gl_FragColor = vec4(color, edge);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function mountRecord(host) {
  return mountStage(host, {
    fov: 30, exposure: 1.1, environment: 0.75, dragLimitX: 0.45,
    build({ scene, camera, renderer, pointer, spin }) {
      const rig = new THREE.Group(); scene.add(rig);
      const platter = new THREE.Group(); platter.position.y = 0.16; rig.add(platter);

      const geometry = new THREE.RingGeometry(0.6, 2, 360, 150).rotateX(-Math.PI / 2);
      const colour = (hex) => new THREE.Color(hex);
      const uniforms = { uLow: { value: colour(COLOR.blue) }, uMid: { value: colour(COLOR.ice) }, uHigh: { value: colour(COLOR.accent) }, uNeedle: { value: new THREE.Vector3() }, uGlow: { value: 1 } };
      platter.add(new THREE.Mesh(geometry, new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: THREE.DoubleSide })));

      const vinyl = new THREE.MeshPhysicalMaterial({ color: '#0a0b12', metalness: 0.2, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.2 });
      const metal = new THREE.MeshPhysicalMaterial({ color: '#d9dbe0', metalness: 1, roughness: 0.24 });
      const darkMetal = new THREE.MeshPhysicalMaterial({ color: '#3a3d44', metalness: 0.9, roughness: 0.35 });
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.05, 128, 1, false), vinyl); rim.position.y = -0.032; platter.add(rim);

      // Centre label.
      const label = canvasTexture(512, 512, renderer);
      const paint = () => {
        const g = label.draw;
        g.fillStyle = COLOR.accent; g.fillRect(0, 0, 512, 512);
        g.fillStyle = COLOR.night; g.textAlign = 'center';
        g.font = '600 66px "Geist", sans-serif'; g.fillText('Side A', 256, 158);
        g.font = '500 30px "Geist", sans-serif'; g.fillText('Trails and records', 256, 352);
        g.fillText('33⅓ rpm', 256, 394);
        g.lineWidth = 3; g.strokeStyle = 'rgba(15,16,18,.5)'; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
        label.texture.needsUpdate = true;
      };
      paint(); document.fonts?.load('600 66px "Geist"').then(paint).catch(() => {});
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.02, 96), [darkMetal, new THREE.MeshStandardMaterial({ map: label.texture, roughness: 0.6, metalness: 0, envMapIntensity: 0.5 }), darkMetal]);
      disc.position.y = 0.006; platter.add(disc);
      const spindle = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 6, 20), metal); spindle.position.y = 0.06; platter.add(spindle);

      // Plinth.
      const plinth = new THREE.Mesh(new RoundedBoxGeometry(5.1, 0.34, 4.5, 6, 0.15), new THREE.MeshPhysicalMaterial({ color: '#1b1d21', metalness: 0.4, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.3 }));
      plinth.position.set(0.32, -0.1, 0); rig.add(plinth);
      for (const [x, tint] of [[2.25, COLOR.accent], [2.52, '#4a4e57']]) {
        const button = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 32), new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: x < 2.4 ? 0.9 : 0, roughness: 0.4 }));
        button.position.set(x, 0.09, 1.86); rig.add(button);
      }

      // Tonearm, pivoting at the back right.
      const pivot = new THREE.Group(); pivot.position.set(2.36, 0.52, -1.5); rig.add(pivot);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.5, 48), darkMetal); post.position.set(2.36, 0.28, -1.5); rig.add(post);
      const needle = new THREE.Vector3(1.24, 0, 0.62);
      const reach = new THREE.Vector3(needle.x - pivot.position.x, 0, needle.z - pivot.position.z);
      const armLength = reach.length();
      const arm = new THREE.Group(); pivot.add(arm);
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, -0.5), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 0.02, armLength * 0.55), new THREE.Vector3(0, 0, armLength - 0.12)]);
      arm.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.032, 14), metal));
      const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 40).rotateX(Math.PI / 2), darkMetal); weight.position.z = -0.44; arm.add(weight);
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 20), metal); arm.add(hub);
      const head = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.08, 0.3, 4, 0.03), new THREE.MeshPhysicalMaterial({ color: COLOR.accent, metalness: 0.3, roughness: 0.3, clearcoat: 1 })); head.position.set(0, -0.02, armLength); arm.add(head);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.1, 12).rotateX(Math.PI), metal); tip.position.set(0, -0.1, armLength + 0.06); arm.add(tip);
      const yaw = Math.atan2(reach.x, reach.z);
      const spark = new THREE.PointLight(COLOR.accent, 1.6, 1.6); rig.add(spark);
      const keyLight = new THREE.DirectionalLight('#ffffff', 1.2); keyLight.position.set(-3, 5, 3); scene.add(keyLight);

      let pitch = 0;
      return {
        resize(w, h) {
          const wide = w / h;
          const distance = wide < 0.95 ? 13.4 : wide < 1.25 ? 12.2 : 10.6;
          camera.position.set(-0.2, distance * 0.52, distance * 0.84);
          camera.lookAt(0.2, 0.1, 0);
        },
        frame(time, delta) {
          platter.rotation.y = 0.9 - time * 0.24;
          rig.rotation.set(spin.x + pointer.easedY * -0.05, -0.36 + spin.y + pointer.easedX * 0.12, 0);
          // Undo the platter's turn to find which bit of mountain sits under the needle.
          const cos = Math.cos(-platter.rotation.y), sin = Math.sin(-platter.rotation.y);
          const x = needle.x * cos + needle.z * sin, z = -needle.x * sin + needle.z * cos;
          const surface = platter.position.y + heightAt(x, z);
          const goal = -Math.asin((surface + 0.15 - pivot.position.y) / armLength);
          pitch = delta && pitch ? pitch + (goal - pitch) * (1 - Math.exp(-delta * 16)) : goal;
          arm.rotation.set(pitch, 0, 0); pivot.rotation.y = yaw;
          spark.position.set(needle.x, surface + 0.12, needle.z);
          uniforms.uNeedle.value.set(needle.x, 0, needle.z).applyMatrix4(rig.matrixWorld);
          uniforms.uGlow.value = 0.85 + Math.sin(time * 3.1) * 0.15;
        }
      };
    }
  });
}
