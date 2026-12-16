import './style.css';
import { Color, PerspectiveCamera, Scene, Vector2, WebGLRenderTarget, WebGLRenderer } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { buildAtlas } from './atlas';
import { config } from './config';
import { createControls } from './controls';
import { createGlobe } from './globe';
import { countryCode } from './countries';
import { createCountryLookup, createLandMask, loadWorld } from './landmask';
import { createMusic } from './music';
import { createSearch } from './search';
import { allPhrases, homePhrases, phrasePicker } from './words';
import { feature } from 'topojson-client';

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const root = document.documentElement.style;
root.setProperty('--background', config.colors.background);
root.setProperty('--accent', config.colors.accent);

const { copy } = config;
document.querySelectorAll<HTMLElement>('[data-copy]').forEach((el) => {
  el.textContent = copy[el.dataset.copy as 'counter'];
});
$('#quote').textContent = copy.quote.join('\n');
$('#hint').textContent = mobile ? copy.hintMobile : copy.hintDesktop;
$('#status').textContent = copy.loading;

async function start() {
  const renderer = new WebGLRenderer({
    canvas: $<HTMLCanvasElement>('#scene'),
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));

  const world = await loadWorld();
  const isLand = createLandMask(world);
  const { maxTextureSize } = renderer.capabilities;
  const { texture, entries, fontPx } = buildAtlas(
    allPhrases,
    Math.min(mobile ? 2048 : 4096, maxTextureSize),
    Math.min(mobile ? 4096 : 6144, maxTextureSize),
    mobile ? 56 : 112,
  );
  if (import.meta.env.DEV) console.debug(`atlas: ${allPhrases.length} phrases at ${fontPx}px`);

  const indexCache = new Map<string[], number[]>();
  const toIndexes = (list: string[]) => {
    let indexes = indexCache.get(list);
    if (!indexes) {
      indexes = list.map((p) => allPhrases.indexOf(p));
      indexCache.set(list, indexes);
    }
    return indexes;
  };
  const home = toIndexes(homePhrases);
  const byCountry = feature(world, world.objects.countries).features.map((f) => {
    const code = countryCode(f.properties.name);
    return code === 'ID' ? () => homePhrases : phrasePicker(code);
  });
  const countryAt = createCountryLookup(world);
  const choicesAt = (lat: number, lon: number) => {
    const picker = isLand(lat, lon) ? byCountry[countryAt(lat, lon)] : undefined;
    return picker ? toIndexes(picker(lat, lon)) : home;
  };
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const globe = createGlobe(
    texture,
    entries,
    isLand,
    choicesAt,
    mobile ? config.count.mobile : config.count.desktop,
  );

  const scene = new Scene();
  scene.background = new Color(config.colors.background);
  scene.add(globe.group);
  const camera = new PerspectiveCamera(config.camera.fov, 1, 0.005, 50);
  const controls = createControls(camera, renderer.domElement, reducedMotion);

  let composer: EffectComposer | null = null;
  if (mobile ? config.bloom.mobile : config.bloom.desktop) {
    const { strength, radius, threshold } = config.bloom;
    composer = new EffectComposer(renderer, new WebGLRenderTarget(1, 1, { samples: 4 }));
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new Vector2(1, 1), strength, radius, threshold));
    composer.addPass(new OutputPass());
  }

  const resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setSize(w, h, false);
    composer?.setPixelRatio(renderer.getPixelRatio());
    composer?.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    controls.resize(camera.aspect, h);
  };
  addEventListener('resize', resize);
  resize();

  const fmt = new Intl.NumberFormat('en-US');
  const sentences = $('#count-sentences');
  const quote = $('#quote');
  $('#total-sentences').textContent = `/ ${fmt.format(globe.totalSentences)}`;

  const search = createSearch(world, scene, controls);

  if (import.meta.env.DEV) Object.assign(window, { __terramor: { controls, globe, camera } });

  let last = performance.now();
  let elapsed = reducedMotion ? config.intro.duration : 0;
  renderer.setAnimationLoop((now: number) => {
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
    last = now;
    elapsed += dt;

    const linear = Math.min(elapsed / config.intro.duration, 1);
    const progress = 1 - Math.pow(1 - linear, 2);
    const s = globe.setProgress(progress);
    sentences.textContent = fmt.format(s);
    search.update(dt);

    const zoom = controls.update(dt);
    quote.classList.toggle('show', linear === 1 && zoom < 0.3 && !search.active);

    if (composer) composer.render();
    else renderer.render(scene, camera);
  });

  document.body.classList.add('ready');
  createMusic($<HTMLButtonElement>('#music'));
}

start().catch((err) => {
  console.error(err);
  $('#status').textContent = copy.error;
});
