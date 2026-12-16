import { CanvasTexture, LinearMipmapLinearFilter } from 'three';
import { config } from './config';

export type AtlasEntry = {
  /** u, v, width, height in texture coordinates */
  uv: [number, number, number, number];
  aspect: number;
};

// Drawn with Canvas2D so the browser does the shaping for Arabic, Devanagari, etc.
export function buildAtlas(phrases: string[], maxWidth: number, maxHeight: number, maxFontPx: number) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');

  const { style, weight, font } = config.text;

  for (let fontPx = maxFontPx; fontPx >= 12; fontPx -= 2) {
    const fontSpec = `${style} ${weight} ${fontPx}px ${font}`;
    ctx.font = fontSpec;
    const cellH = Math.ceil(fontPx * 1.6);
    const pad = Math.ceil(fontPx * 0.3);
    let x = 0;
    let y = 0;
    const rects = phrases.map((text) => {
      const w = Math.ceil(ctx.measureText(text).width) + pad * 2;
      if (x + w > maxWidth) {
        x = 0;
        y += cellH;
      }
      const rect = { x, y, w };
      x += w;
      return rect;
    });
    if (y + cellH > maxHeight) continue;

    canvas.width = maxWidth;
    canvas.height = y + cellH;
    // Resizing a canvas resets its context state.
    ctx.font = fontSpec;
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const entries: AtlasEntry[] = phrases.map((text, i) => {
      const r = rects[i];
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y, r.w, cellH);
      ctx.clip();
      ctx.direction = /[֐-ࣿ]/.test(text) ? 'rtl' : 'ltr';
      ctx.fillText(text, r.x + r.w / 2, r.y + cellH / 2);
      ctx.restore();
      return {
        uv: [r.x / canvas.width, 1 - (r.y + cellH) / canvas.height, r.w / canvas.width, cellH / canvas.height],
        aspect: r.w / cellH,
      };
    });

    const texture = new CanvasTexture(canvas);
    texture.minFilter = LinearMipmapLinearFilter;
    return { texture, entries, fontPx };
  }
  throw new Error('phrases do not fit in the texture atlas');
}
