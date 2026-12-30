// Lightweight Web Audio API sound effects (zero external audio file dependencies)

let audioCtx: AudioContext | null = null;
let soundEnabledCache = true;
let lastScratchAt = 0;

export function setGlobalSoundEnabled(enabled: boolean) {
  soundEnabledCache = enabled;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined" || !soundEnabledCache) return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.08,
  delay = 0
) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(540, 0.055, "triangle", 0.06);
}

export function playStart() {
  playTone(440, 0.09, "sine", 0.08, 0);
  playTone(660, 0.12, "sine", 0.08, 0.06);
}

export function playStop() {
  playTone(520, 0.08, "triangle", 0.08, 0);
  playTone(390, 0.12, "triangle", 0.07, 0.05);
}

export function playWin() {
  playTone(523.25, 0.12, "triangle", 0.09, 0);
  playTone(659.25, 0.12, "triangle", 0.09, 0.08);
  playTone(783.99, 0.14, "triangle", 0.09, 0.16);
  playTone(1046.5, 0.25, "sine", 0.1, 0.24);
}

export function playBuy() {
  playTone(680, 0.07, "sine", 0.06, 0);
  playTone(920, 0.09, "sine", 0.06, 0.045);
}

export function playSell() {
  playTone(620, 0.07, "triangle", 0.055, 0);
  playTone(460, 0.09, "triangle", 0.055, 0.045);
}

// Karnaval Tir layered SFX
export function playRifleShot() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Pneumatic thump
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);

  // Crisp air-snap burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.085);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1600, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.18, now);
  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
}

export function playDuckQuack() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + 0.025;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(590, now);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.085);
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);

  playTone(430, 0.08, "sawtooth", 0.06, 0.11);
}

export function playCanClang() {
  playTone(1340, 0.12, "square", 0.045, 0.02);
  playTone(1860, 0.16, "triangle", 0.06, 0.04);
  playTone(980, 0.11, "triangle", 0.045, 0.08);
}

export function playBullseyeHit(isCenter: boolean) {
  // Snappy wooden knock + chime
  playTone(290, 0.065, "triangle", 0.09, 0.015);
  if (isCenter) {
    playTone(880, 0.1, "sine", 0.08, 0.03);
    playTone(1174.66, 0.18, "triangle", 0.09, 0.09);
  } else {
    playTone(540, 0.09, "triangle", 0.07, 0.03);
  }
}

export function playWoodMiss() {
  playTone(145, 0.07, "sine", 0.06, 0.03);
}

export function playComboChime(streak: number) {
  const pitch = Math.min(1320, 620 + streak * 85);
  playTone(pitch, 0.12, "sine", 0.065, 0.06);
}

export function playTimeUp() {
  playTone(320, 0.12, "triangle", 0.07, 0);
  playTone(240, 0.22, "triangle", 0.07, 0.11);
}

// Subtle felt-tip marker scratch while drawing
export function playMarkerScratch(speed = 5) {
  const ctx = getContext();
  if (!ctx) return;
  const nowMs = performance.now();
  if (nowMs - lastScratchAt < 48) return;
  lastScratchAt = nowMs;

  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.032);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.5;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(Math.min(3200, 1400 + speed * 80), now);
  filter.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  const vol = Math.min(0.025, 0.008 + speed * 0.0012);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}
