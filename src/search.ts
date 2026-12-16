import { geoArea, geoCentroid, geoDistance, geoInterpolate } from 'd3-geo';
import {
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  type Scene,
} from 'three';
import { feature } from 'topojson-client';
import { config } from './config';
import { countryCode, normalize } from './countries';
import { phrasesFor } from './words';
import type { createControls } from './controls';
import type { WorldTopology } from './landmask';

const DEG = Math.PI / 180;

const EXTRA: Record<string, string[]> = {
  US: ['usa', 'us', 'amerika', 'america'],
  GB: ['uk', 'inggris', 'england', 'britania'],
  NL: ['belanda', 'holland'],
  JP: ['jepang'],
  KR: ['korea selatan', 'korsel'],
  KP: ['korea utara', 'korut'],
  AE: ['uae', 'dubai'],
  SA: ['arab saudi'],
  CN: ['cina', 'tiongkok'],
};

type Ring = [number, number][];
type Place = { name: string; code?: string; keys: string[]; polygons: Ring[][] };

function buildPlaces(topo: WorldTopology): Place[] {
  const en = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
  const id = new Intl.DisplayNames(['id'], { type: 'region', fallback: 'none' });
  return feature(topo, topo.objects.countries).features.flatMap((f) => {
    const g = f.geometry;
    if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') return [];
    const polygons = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as Ring[][];
    const atlasName = f.properties.name;
    const code = countryCode(atlasName);
    const local = (code && id.of(code)) || atlasName;
    const names = [local, atlasName, (code && en.of(code)) || '', ...((code && EXTRA[code]) || [])];
    return [{ name: local, code, keys: [...new Set(names.filter(Boolean).map(normalize))], polygons }];
  });
}

function find(places: Place[], query: string) {
  const q = normalize(query);
  if (!q) return [];
  const score = (p: Place) =>
    Math.min(
      ...p.keys.map((k, i) => {
        if (k === q) return 0;
        if (k.startsWith(q)) return i === 0 ? 1 : 1.5;
        if (k.split(/[\s-]+/).some((w) => w.startsWith(q))) return 2;
        return q.length > 2 && k.includes(q) ? 3 : 9;
      }),
    );
  return places
    .map((p) => [score(p), p] as const)
    .filter(([s]) => s < 9)
    .sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name))
    .slice(0, 6)
    .map(([, p]) => p);
}

function outline(polygons: Ring[][]) {
  const out: number[] = [];
  const push = ([lon, lat]: [number, number]) => {
    const c = Math.cos(lat * DEG);
    out.push(1.004 * c * Math.sin(lon * DEG), 1.004 * Math.sin(lat * DEG), 1.004 * c * Math.cos(lon * DEG));
  };
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1];
        const b = ring[i];
        // Skip the artificial seam along the antimeridian.
        if (Math.abs(a[0]) > 179.99 && Math.abs(b[0]) > 179.99) continue;
        const at = geoInterpolate(a, b);
        const steps = Math.max(1, Math.ceil(geoDistance(a, b) / DEG));
        for (let s = 0; s < steps; s++) {
          push(at(s / steps));
          push(at((s + 1) / steps));
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(out, 3));
  return geometry;
}

const SHOW_FOR = 7; // seconds

export function createSearch(
  topo: WorldTopology,
  scene: Scene,
  controls: ReturnType<typeof createControls>,
) {
  const { copy } = config;
  const places = buildPlaces(topo);
  const input = document.querySelector<HTMLInputElement>('#search-input')!;
  const list = document.querySelector<HTMLUListElement>('#search-results')!;
  const label = document.querySelector<HTMLElement>('#place')!;
  input.placeholder = copy.searchPlaceholder;
  input.setAttribute('aria-label', copy.searchPlaceholder);

  const material = new LineBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
  const line = new LineSegments(new BufferGeometry(), material);
  line.frustumCulled = false;
  line.visible = false;
  scene.add(line);

  let results: Place[] = [];
  let selected = 0;
  let remaining = 0;

  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  };

  const render = () => {
    list.replaceChildren();
    if (!input.value.trim()) return close();
    const items = results.length ? results.map((p) => p.name) : [copy.searchEmpty];
    items.forEach((text, i) => {
      const li = document.createElement('li');
      li.textContent = text;
      if (results.length) {
        li.id = `search-option-${i}`;
        li.role = 'option';
        li.ariaSelected = String(i === selected);
        // Keep focus in the input so blur doesn't close the list before the click lands.
        li.addEventListener('pointerdown', (e) => e.preventDefault());
        li.addEventListener('click', () => go(results[i]));
      } else {
        li.className = 'empty';
      }
      list.append(li);
    });
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    if (results.length) input.setAttribute('aria-activedescendant', `search-option-${selected}`);
    else input.removeAttribute('aria-activedescendant');
  };

  function go(place: Place) {
    // Aim at the largest landmass, otherwise overseas territories drag the center away.
    let main = place.polygons[0];
    let area = -1;
    for (const polygon of place.polygons) {
      const a = geoArea({ type: 'Polygon', coordinates: polygon });
      if (a > area) {
        area = a;
        main = polygon;
      }
    }
    // An archipelago is better framed as a whole than by its largest island.
    const whole = { type: 'MultiPolygon' as const, coordinates: place.polygons };
    const total = geoArea(whole);
    const scattered = area / total < 0.6 && place.polygons.length > 5;
    const [lon, lat] = geoCentroid(scattered ? whole : { type: 'Polygon', coordinates: main });
    controls.flyTo(lat, lon, Math.sqrt((scattered ? total * 3 : area) / Math.PI));

    line.geometry.dispose();
    line.geometry = outline(place.polygons);
    line.visible = true;
    remaining = SHOW_FOR;
    // U+2068/U+2069 isolate the phrase so right-to-left text doesn't reorder the label.
    const phrase = `\u2068${phrasesFor(place.code)[0]}\u2069`;
    label.textContent = copy.place.replace('{phrase}', phrase).replace('{place}', place.name);
    label.classList.add('show');
    input.value = '';
    close();
    input.blur();
  }

  input.addEventListener('input', () => {
    results = find(places, input.value);
    selected = 0;
    render();
  });
  input.addEventListener('focus', () => {
    if (input.value.trim()) render();
  });
  input.addEventListener('blur', close);
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      close();
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) {
      e.preventDefault();
      selected = (selected + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length;
      render();
    } else if (e.key === 'Enter' && results[selected]) {
      e.preventDefault();
      go(results[selected]);
    }
  });

  return {
    get active() {
      return remaining > 0;
    },
    update(dt: number) {
      if (remaining <= 0) return;
      remaining -= dt;
      material.opacity = Math.min(Math.max(remaining, 0), 1) * 0.9;
      if (remaining <= 0) {
        line.visible = false;
        label.classList.remove('show');
      }
    },
  };
}
