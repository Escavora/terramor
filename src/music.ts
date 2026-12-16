import { config } from './config';

const STORAGE_KEY = 'terramor:muted';
const TAIL = 4; // seconds of reverb/decay rendered past the loop end

// Original music-box tune, 8 bars in C major (I–V–vi–IV twice).
// Notes are MIDI numbers: [beat within the bar, note].
type Bar = { bass: number; chord: number[]; melody: [number, number][] };
const BARS: Bar[] = [
  { bass: 48, chord: [60, 64, 67], melody: [[0, 76], [1, 79], [2, 81], [3, 79]] },
  { bass: 43, chord: [59, 62, 67], melody: [[0, 74], [1.5, 76], [2, 79]] },
  { bass: 45, chord: [57, 60, 64], melody: [[0, 81], [1, 84], [2, 81], [3, 79]] },
  { bass: 41, chord: [57, 60, 65], melody: [[0, 81], [1.5, 79], [2, 81]] },
  { bass: 48, chord: [60, 64, 67], melody: [[0, 84], [1, 81], [2, 79], [3, 76]] },
  { bass: 43, chord: [59, 62, 67], melody: [[0, 79], [1, 76], [2, 74]] },
  { bass: 45, chord: [57, 60, 64], melody: [[0, 76], [1, 79], [2, 81], [2.5, 79], [3, 76]] },
  { bass: 41, chord: [57, 60, 65], melody: [[0, 74], [1, 76], [2, 72]] },
];

const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

async function synthesize(sampleRate: number): Promise<AudioBuffer> {
  const beat = 60 / config.music.bpm;
  const length = Math.round(BARS.length * 4 * beat * sampleRate);
  const ctx = new OfflineAudioContext(1, length + TAIL * sampleRate, sampleRate);

  const out = ctx.createBiquadFilter();
  out.type = 'lowpass';
  out.frequency.value = 7000; // keeps the bells from getting harsh on phone speakers
  out.connect(ctx.destination);

  const reverb = ctx.createConvolver();
  const impulse = ctx.createBuffer(1, Math.round(2.4 * sampleRate), sampleRate);
  const noise = impulse.getChannelData(0);
  for (let i = 0; i < noise.length; i++) {
    noise[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / noise.length, 3.2);
  }
  reverb.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.28;
  reverb.connect(wet).connect(out);

  const voice = (
    type: OscillatorType,
    midi: number,
    start: number,
    peak: number,
    attack: number,
    hold: number,
    release: number,
  ) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(peak, start + attack);
    env.gain.setValueAtTime(peak, start + attack + hold);
    env.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + release);
    osc.connect(env);
    env.connect(out);
    env.connect(reverb);
    osc.start(start);
    osc.stop(start + attack + hold + release);
  };

  BARS.forEach((bar, i) => {
    const t = i * 4 * beat;
    for (const [at, note] of bar.melody) {
      voice('sine', note, t + at * beat, 0.16, 0.005, 0, 2.1);
      voice('sine', note + 12, t + at * beat, 0.035, 0.005, 0, 1.1);
    }
    for (const note of bar.chord) voice('triangle', note, t, 0.022, 0.5, 2.2 * beat, 1.6);
    voice('sine', bar.bass, t, 0.085, 0.06, 1.5 * beat, 1.8);
  });

  const rendered = (await ctx.startRendering()).getChannelData(0);
  const loop = new AudioBuffer({ length, numberOfChannels: 1, sampleRate });
  const data = loop.getChannelData(0);
  data.set(rendered.subarray(0, length));
  // Whatever still rings after the last bar belongs on top of the first one.
  for (let i = length; i < rendered.length; i++) data[i - length] += rendered[i];
  return loop;
}

async function loadLoop(ctx: AudioContext): Promise<AudioBuffer> {
  const { src } = config.music;
  if (src) {
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await ctx.decodeAudioData(await res.arrayBuffer());
    } catch (err) {
      console.warn(`Could not load ${src}, using the built-in tune.`, err);
    }
  }
  return synthesize(ctx.sampleRate);
}

function readMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Private mode: the preference just won't survive a reload.
  }
}

export function createMusic(button: HTMLButtonElement) {
  if (!config.music.enabled || !('AudioContext' in window)) {
    button.hidden = true;
    return;
  }

  const ctx = new AudioContext();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  const analyser = ctx.createAnalyser();
  gain.connect(analyser).connect(ctx.destination);

  let muted = readMuted();
  let loop: AudioBuffer | null = null;
  if (muted) void ctx.suspend();

  const sync = () => {
    const playing = !muted && ctx.state === 'running' && loop !== null;
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? config.copy.musicOff : config.copy.musicOn);
  };

  const fadeTo = (value: number, timeConstant: number) => {
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(value, ctx.currentTime, timeConstant);
  };

  // Browsers only let audio start from a user gesture, so resume() is called
  // synchronously inside the event handler.
  const unlock = (e: Event) => {
    if (muted || ctx.state === 'running' || document.hidden) return;
    if (e.target instanceof Node && button.contains(e.target)) return;
    void ctx.resume();
  };
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
    window.addEventListener(type, unlock, { capture: true });
  }

  ctx.addEventListener('statechange', () => {
    if (ctx.state === 'running' && !muted) fadeTo(config.music.volume, 0.6);
    sync();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void ctx.suspend();
    else if (!muted) void ctx.resume();
  });

  let suspendTimer = 0;
  button.addEventListener('click', () => {
    window.clearTimeout(suspendTimer);
    const playing = !muted && ctx.state === 'running';
    muted = playing;
    saveMuted(muted);
    if (muted) {
      fadeTo(0, 0.12);
      suspendTimer = window.setTimeout(() => void ctx.suspend(), 700);
    } else {
      void ctx.resume();
      fadeTo(config.music.volume, 0.4);
    }
    sync();
  });

  void loadLoop(ctx).then((buffer) => {
    loop = buffer;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    source.start();
    if (ctx.state === 'running' && !muted) fadeTo(config.music.volume, 0.6);
    sync();
  });

  sync();
  if (import.meta.env.DEV) {
    Object.assign(window, { __music: { ctx, analyser, gain, buffer: () => loop } });
  }
}
