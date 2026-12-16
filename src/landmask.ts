import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import landUrl from 'world-atlas/countries-50m.json?url';

const W = 2048;
const H = 1024;

export type WorldTopology = Topology<{
  land: GeometryCollection;
  countries: GeometryCollection<{ name: string }>;
}>;

export async function loadWorld(): Promise<WorldTopology> {
  const res = await fetch(landUrl);
  if (!res.ok) throw new Error(`land data: HTTP ${res.status}`);
  return (await res.json()) as WorldTopology;
}

/** Returns a lookup that tells whether a lat/lon (radians) is on land. */
export function createLandMask(topo: WorldTopology): (lat: number, lon: number) => boolean {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D canvas unavailable');

  // d3-geo handles the antimeridian and the pole, a naive polygon fill would not.
  const projection = geoEquirectangular().fitSize([W, H], { type: 'Sphere' });
  ctx.beginPath();
  geoPath(projection, ctx)(feature(topo, topo.objects.land));
  ctx.fillStyle = '#fff';
  ctx.fill();

  const pixels = ctx.getImageData(0, 0, W, H).data;
  return (lat, lon) => {
    const u = (((lon / (2 * Math.PI) + 0.5) % 1) + 1) % 1;
    const v = 0.5 - lat / Math.PI;
    const x = Math.min(W - 1, Math.floor(u * W));
    const y = Math.min(H - 1, Math.max(0, Math.floor(v * H)));
    return pixels[(y * W + x) * 4 + 3] > 127;
  };
}

const checksum = (i: number) => (i * i * 7 + i * 37 + 11) & 255;

/** Returns a lookup from lat/lon (radians) to the index of the country there, or -1. */
export function createCountryLookup(topo: WorldTopology): (lat: number, lon: number) => number {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D canvas unavailable');

  const path = geoPath(geoEquirectangular().fitSize([W, H], { type: 'Sphere' }), ctx);
  const { features } = feature(topo, topo.objects.countries);
  features.forEach((f, index) => {
    const id = index + 1;
    ctx.beginPath();
    path(f);
    ctx.fillStyle = `rgb(${id}, ${checksum(id)}, 200)`;
    ctx.fill();
  });

  const pixels = ctx.getImageData(0, 0, W, H).data;
  // Antialiased border pixels blend two countries; the checksum rejects them.
  const read = (x: number, y: number) => {
    if (y < 0 || y >= H) return -1;
    const p = (y * W + ((x + W) % W)) * 4;
    const id = pixels[p];
    if (pixels[p + 3] < 250 || pixels[p + 2] !== 200 || id < 1 || id > features.length) return -1;
    return pixels[p + 1] === checksum(id) ? id - 1 : -1;
  };

  return (lat, lon) => {
    const u = (((lon / (2 * Math.PI) + 0.5) % 1) + 1) % 1;
    const x = Math.min(W - 1, Math.floor(u * W));
    const y = Math.min(H - 1, Math.max(0, Math.floor((0.5 - lat / Math.PI) * H)));
    for (let r = 0; r <= 3; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const found = read(x + dx, y + dy);
          if (found >= 0) return found;
        }
      }
    }
    return -1;
  };
}
