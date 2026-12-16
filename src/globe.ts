import {
  AdditiveBlending,
  BackSide,
  Color,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
} from 'three';
import type { AtlasEntry } from './atlas';
import { config } from './config';

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Slot = { lat: number; lon: number; w: number; phrase: number; land: boolean };

function layout(
  rowH: number,
  entries: AtlasEntry[],
  isLand: (lat: number, lon: number) => boolean,
  choicesAt: (lat: number, lon: number) => number[],
) {
  const rand = mulberry32(7);
  const pick = (choices: number[]) => choices[Math.floor(rand() * choices.length)];
  const rows = Math.floor(Math.PI / rowH);
  const h = Math.PI / rows;
  const slots: Slot[] = [];
  for (let row = 0; row < rows; row++) {
    const lat = -Math.PI / 2 + (row + 0.5) * h;
    const cos = Math.cos(lat);
    const start = rand() * 2 * Math.PI;
    let used = 0;
    while (true) {
      let choices = choicesAt(lat, start + used + (h * 1.5) / cos);
      let phrase = pick(choices);
      let w = h * entries[phrase].aspect;
      // The phrase belongs to whichever country its center ends up in.
      const atCenter = choicesAt(lat, start + used + w / cos / 2);
      if (atCenter !== choices) {
        choices = atCenter;
        phrase = pick(choices);
        w = h * entries[phrase].aspect;
      }
      const dLon = w / cos;
      if (used + dLon > 2 * Math.PI) break;
      const lon = start + used + dLon / 2;
      slots.push({ lat, lon, w, phrase, land: isLand(lat, lon) });
      used += dLon;
    }
  }
  return { slots, h };
}

const vertexShader = /* glsl */ `
  attribute vec3 aSlot;   // lat, lon, width
  attribute vec4 aUv;
  attribute vec2 aInfo;   // reveal order, land
  uniform float uHeight;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vLand;

  void main() {
    float shown = smoothstep(aInfo.x, aInfo.x + 0.04, uProgress);
    float lat = aSlot.x + position.y * uHeight;
    float lon = aSlot.y + position.x * aSlot.z / cos(aSlot.x);
    vec3 n = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    vec3 p = n * (1.0 + (1.0 - shown) * 0.06);
    vec4 world = modelMatrix * vec4(p, 1.0);
    float facing = dot(normalize(mat3(modelMatrix) * n), normalize(cameraPosition - world.xyz));
    vAlpha = shown * smoothstep(0.0, 0.35, facing);
    vLand = aInfo.y;
    vUv = aUv.xy + uv * aUv.zw;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uLand;
  uniform vec3 uOcean;
  uniform vec2 uOpacity;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vLand;

  void main() {
    float ink = texture2D(uMap, vUv).a;
    float a = ink * vAlpha * mix(uOpacity.y, uOpacity.x, vLand);
    if (a < 0.004) discard;
    gl_FragColor = vec4(mix(uOcean, uLand, vLand), a);
    #include <colorspace_fragment>
  }
`;

export function createGlobe(
  texture: Texture,
  entries: AtlasEntry[],
  isLand: (lat: number, lon: number) => boolean,
  choicesAt: (lat: number, lon: number) => number[],
  target: number,
) {
  // One dry run to measure, then scale the row height to land near the target count.
  const guess = Math.sqrt((4 * Math.PI) / (target * 4.5));
  const dry = layout(guess, entries, isLand, choicesAt);
  const { slots, h } = layout(
    guess * Math.sqrt(dry.slots.length / target),
    entries,
    isLand,
    choicesAt,
  );

  const rand = mulberry32(42);
  const slot = new Float32Array(slots.length * 3);
  const uv = new Float32Array(slots.length * 4);
  const info = new Float32Array(slots.length * 2);
  const orders: number[] = [];

  slots.forEach((s, i) => {
    const order = rand() * 0.96;
    slot.set([s.lat, s.lon, s.w], i * 3);
    uv.set(entries[s.phrase].uv, i * 4);
    info.set([order, s.land ? 1 : 0], i * 2);
    orders.push(order);
  });

  const plane = new PlaneGeometry(1, 1, 4, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute('position', plane.getAttribute('position'));
  geometry.setAttribute('uv', plane.getAttribute('uv'));
  geometry.setAttribute('aSlot', new InstancedBufferAttribute(slot, 3));
  geometry.setAttribute('aUv', new InstancedBufferAttribute(uv, 4));
  geometry.setAttribute('aInfo', new InstancedBufferAttribute(info, 2));
  geometry.instanceCount = slots.length;

  const { colors, text } = config;
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: texture },
      uHeight: { value: h },
      uProgress: { value: 0 },
      uLand: { value: new Color(colors.land) },
      uOcean: { value: new Color(colors.ocean) },
      uOpacity: { value: [text.landOpacity, text.oceanOpacity] },
    },
  });

  const words = new Mesh(geometry, material);
  words.frustumCulled = false;

  const core = new Mesh(
    new SphereGeometry(0.996, 160, 120),
    new MeshBasicMaterial({ color: colors.core }),
  );

  const atmosphere = new Mesh(
    new SphereGeometry(1.055, 96, 64),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uColor: { value: new Color(colors.atmosphere) } },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vWorld;
        void main() {
          vNormal = normalize(mat3(modelMatrix) * normal);
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vWorld;
        void main() {
          float d = -dot(normalize(vNormal), normalize(cameraPosition - vWorld));
          float glow = pow(clamp(d / 0.32, 0.0, 1.0), 2.8);
          gl_FragColor = vec4(uColor, glow * 0.55);
          #include <colorspace_fragment>
        }
      `,
    }),
  );

  const group = new Group();
  group.add(core, words, atmosphere);

  orders.sort((a, b) => a - b);
  const countBelow = (sorted: number[], value: number) => {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sorted[mid] < value) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  return {
    group,
    totalSentences: slots.length,
    /** progress: 0..1. Returns how many phrases are visible. */
    setProgress(progress: number) {
      material.uniforms.uProgress.value = progress;
      const edge = progress >= 1 ? 1.01 : progress - 0.02;
      return countBelow(orders, edge);
    },
  };
}
