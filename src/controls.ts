import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';
import { config } from './config';

const DEG = Math.PI / 180;
const MAX_LAT = 84 * DEG;

/** Orbit + zoom controller. Zooming in also tilts the camera toward the horizon. */
export function createControls(
  camera: PerspectiveCamera,
  el: HTMLElement,
  reducedMotion: boolean,
) {
  const cfg = config.camera;
  let lat = cfg.startLat * DEG;
  let lon = cfg.startLon * DEG;
  let alt = 0;
  let targetAlt = 0;
  let homeAlt = 0;
  let maxAlt = 0;
  let velLat = 0;
  let velLon = 0;
  let idle = cfg.idleBeforeRotate;
  let height = 1;
  let hold = false; // keeps a search result in frame until the user takes over
  let flight: {
    t: number;
    from: [number, number, number];
    to: [number, number, number];
  } | null = null;

  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDist = 0;
  let lastMove = 0;

  const radPerPixel = () => {
    const view = 2 * Math.tan((camera.fov * DEG) / 2) * alt;
    return Math.min(view / height, 0.006);
  };

  const zoomBy = (factor: number) => {
    flight = null;
    hold = false;
    targetAlt = MathUtils.clamp(targetAlt * factor, cfg.minAltitude, maxAlt);
    idle = 0;
  };

  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture(e.pointerId);
    flight = null;
    hold = false;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    velLat = velLon = 0;
    idle = 0;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });

  el.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, next);
    idle = 0;
    if (pointers.size === 1) {
      const k = radPerPixel();
      const dLon = (-(next.x - prev.x) * k) / Math.max(Math.cos(lat), 0.2);
      const dLat = (next.y - prev.y) * k;
      lon += dLon;
      lat = MathUtils.clamp(lat + dLat, -MAX_LAT, MAX_LAT);
      const dt = Math.max((e.timeStamp - lastMove) / 1000, 1 / 120);
      velLon = dLon / dt;
      velLat = dLat / dt;
      lastMove = e.timeStamp;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0 && d > 0) zoomBy(pinchDist / d);
      pinchDist = d;
    }
  });

  const release = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return;
    pinchDist = 0;
    if (e.timeStamp - lastMove > 80 || reducedMotion) velLat = velLon = 0;
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);

  el.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      // Trackpad pinch arrives as ctrl+wheel with much smaller deltas.
      zoomBy(Math.exp(px * (e.ctrlKey ? 0.01 : 0.0015)));
    },
    { passive: false },
  );

  const n = new Vector3();
  const north = new Vector3();
  const focus = new Vector3();

  return {
    resize(aspect: number, viewportHeight: number) {
      height = viewportHeight;
      const vHalf = (camera.fov * DEG) / 2;
      const half = Math.min(vHalf, Math.atan(Math.tan(vHalf) * aspect));
      const ratio = homeAlt ? targetAlt / homeAlt : 1;
      homeAlt = 1.32 / Math.sin(half) - 1;
      maxAlt = homeAlt * 1.3;
      targetAlt = MathUtils.clamp(homeAlt * ratio, cfg.minAltitude, maxAlt);
      if (!alt) alt = targetAlt;
    },

    /** Advances the camera and returns how zoomed in it is, 0 (far) to 1 (close). */
    update(dt: number) {
      if (flight) {
        flight.t = Math.min(flight.t + dt / 1.4, 1);
        const e = flight.t * flight.t * (3 - 2 * flight.t);
        const { from, to } = flight;
        lat = MathUtils.lerp(from[0], to[0], e);
        lon = MathUtils.lerp(from[1], to[1], e);
        alt = targetAlt = Math.exp(MathUtils.lerp(from[2], to[2], e));
        if (flight.t === 1) flight = null;
      }
      alt = Math.exp(MathUtils.damp(Math.log(alt), Math.log(targetAlt), 9, dt));
      if (pointers.size === 0) {
        lon += velLon * dt;
        lat = MathUtils.clamp(lat + velLat * dt, -MAX_LAT, MAX_LAT);
        const decay = Math.exp(-4 * dt);
        velLon *= decay;
        velLat *= decay;
        idle += dt;
        if (!reducedMotion && !hold && !flight && idle > cfg.idleBeforeRotate && targetAlt > homeAlt * 0.6) {
          lon -= cfg.autoRotate * DEG * dt;
        }
      }

      const t =
        1 -
        MathUtils.smoothstep(Math.log(alt), Math.log(cfg.minAltitude), Math.log(homeAlt));
      const close = t * t;
      const tilt = cfg.maxTilt * close;

      n.set(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
      north.set(-Math.sin(lat) * Math.sin(lon), Math.cos(lat), -Math.sin(lat) * Math.cos(lon));
      focus.copy(n); // on the surface, so the target stays centered at any tilt
      const dist = alt;
      camera.position
        .copy(focus)
        .addScaledVector(n, dist * Math.cos(tilt))
        .addScaledVector(north, -dist * Math.sin(tilt));
      camera.up.copy(north).multiplyScalar(Math.cos(tilt)).addScaledVector(n, Math.sin(tilt));
      camera.lookAt(focus);
      return t;
    },

    /** Animate to a place. `radius` is the angular radius (radians) to fit in view. */
    flyTo(latDeg: number, lonDeg: number, radius: number) {
      const toLat = MathUtils.clamp(latDeg * DEG, -MAX_LAT, MAX_LAT);
      const turn = lonDeg * DEG - lon;
      const toLon = lon + Math.atan2(Math.sin(turn), Math.cos(turn)); // short way round
      const toAlt = MathUtils.clamp(radius * 4.2, 0.16, homeAlt);
      velLat = velLon = 0;
      hold = true;
      if (reducedMotion) {
        lat = toLat;
        lon = toLon;
        alt = targetAlt = toAlt;
      } else {
        flight = { t: 0, from: [lat, lon, Math.log(alt)], to: [toLat, toLon, Math.log(toAlt)] };
      }
    },

    /** Jump to a view. Used for checking the scene during development. */
    view(latDeg: number, lonDeg: number, altitude?: number) {
      lat = latDeg * DEG;
      lon = lonDeg * DEG;
      velLat = velLon = 0;
      idle = -1e9;
      alt = targetAlt = altitude ?? homeAlt;
    },
  };
}
