// Lightweight Web Audio API sound effects (zero external audio file dependencies)

let audioCtx: AudioContext | null = null;
let soundEnabledCache = true;
let lastScratchAt = 0;
let lastTickAt = 0;
let humNodes: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null = null;

export function setGlobalSoundEnabled(enabled: boolean) {
  soundEnabledCache = enabled;
  if (!enabled) {
    stopAmbientHum();
  }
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

export async function unlockBaseSound(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    if (!audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }
      // 1-sample silent buffer unlocks iOS Safari Web Audio reliably
      const buf = audioCtx.createBuffer(1, 1, 22050);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.connect(audioCtx.destination);
      src.start(0);
    }
  } catch {
    // ignore
  }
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

// Reaction game SFX
export function playGreenSignal() {
  playTone(880, 0.1, "sine", 0.11, 0);
  playTone(1174.66, 0.12, "sine", 0.09, 0.04);
}

export function playErrorBuzz() {
  playTone(180, 0.14, "sawtooth", 0.08, 0);
  playTone(140, 0.16, "sawtooth", 0.08, 0.09);
}

// Tower game SFX
export function playTowerRelease() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.09);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playTowerLand(isPerfect: boolean, combo: number) {
  playTone(155, 0.09, "triangle", 0.12, 0);
  if (isPerfect) {
    const base = Math.min(1200, 560 + combo * 70);
    playTone(base, 0.11, "sine", 0.08, 0.03);
    playTone(base * 1.25, 0.15, "triangle", 0.08, 0.09);
  }
}

export function playTowerMiss() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.32);
}

// Angle game SFX
export function playSliderTick() {
  const now = performance.now();
  if (now - lastTickAt < 35) return;
  lastTickAt = now;
  playTone(720, 0.022, "triangle", 0.028);
}

export function playRevealChime() {
  playTone(587.33, 0.09, "sine", 0.08, 0);
  playTone(783.99, 0.13, "sine", 0.08, 0.06);
}

// /house walkthrough SFX
export function playFootstep(surface: "tile" | "carpet" | "wood", volumeScale = 1) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = surface === "carpet" ? 0.07 : 0.055;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  if (surface === "carpet") {
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(360, now);
  } else if (surface === "wood") {
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(680, now);
  } else {
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1350, now);
  }

  const gain = ctx.createGain();
  gain.gain.setValueAtTime((surface === "carpet" ? 0.07 : 0.085) * volumeScale, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  if (surface !== "carpet") {
    playTone(surface === "wood" ? 190 : 310, 0.038, "triangle", 0.03 * volumeScale, 0);
  }
}

export function playDoorSwing(isOpening: boolean) {
  if (isOpening) {
    playTone(170, 0.08, "triangle", 0.065, 0);
    playTone(260, 0.11, "sine", 0.05, 0.04);
  } else {
    playTone(230, 0.07, "triangle", 0.06, 0);
    playTone(135, 0.12, "triangle", 0.075, 0.05);
  }
}

// Horror Rejim SFX
export function playFlashlightClick() {
  playTone(1250, 0.025, "square", 0.06, 0);
  playTone(860, 0.03, "triangle", 0.05, 0.018);
}

export function playVentWhoosh() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.42);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(280, now);
  filter.frequency.exponentialRampToValueAtTime(680, now + 0.22);
  filter.frequency.exponentialRampToValueAtTime(220, now + 0.42);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playKeyPickup() {
  playTone(987.77, 0.09, "sine", 0.08, 0);
  playTone(1318.51, 0.12, "triangle", 0.08, 0.05);
  playTone(1760, 0.18, "sine", 0.07, 0.1);
}

export function playCookingSizzle() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const dur = 0.65;
  const bufferSize = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (0.4 + 0.6 * Math.random());
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(2400, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.002, now + dur);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playGateUnlock() {
  playTone(330, 0.1, "triangle", 0.09, 0);
  playTone(523.25, 0.14, "triangle", 0.1, 0.09);
  playTone(659.25, 0.16, "sine", 0.1, 0.18);
  playTone(1046.5, 0.28, "sine", 0.11, 0.28);
}

export function playMonsterScream() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  osc1.type = "sawtooth";
  osc2.type = "square";
  osc1.frequency.setValueAtTime(220, now);
  osc1.frequency.exponentialRampToValueAtTime(760, now + 0.15);
  osc1.frequency.exponentialRampToValueAtTime(140, now + 0.7);
  osc2.frequency.setValueAtTime(237, now);
  osc2.frequency.exponentialRampToValueAtTime(640, now + 0.18);
  osc2.frequency.exponentialRampToValueAtTime(110, now + 0.7);

  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);
  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.75);
  osc2.stop(now + 0.75);
}

export function playMonsterAlertScream() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const o1 = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const gain = ctx.createGain();
  o1.type = "sawtooth";
  o2.type = "sawtooth";
  o1.frequency.setValueAtTime(190, now);
  o1.frequency.exponentialRampToValueAtTime(840, now + 0.22);
  o1.frequency.exponentialRampToValueAtTime(150, now + 1.15);

  o2.frequency.setValueAtTime(204, now);
  o2.frequency.exponentialRampToValueAtTime(790, now + 0.24);
  o2.frequency.exponentialRampToValueAtTime(132, now + 1.15);

  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.18);

  o1.connect(gain);
  o2.connect(gain);
  gain.connect(ctx.destination);
  o1.start(now);
  o2.start(now);
  o1.stop(now + 1.2);
  o2.stop(now + 1.2);
}

export function playDistantMonsterScream() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(580, now + 0.25);
  osc.frequency.exponentialRampToValueAtTime(190, now + 1.05);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(950, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.075, now + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.08);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 1.1);
}

export function playMonsterLaugh() {
  const ctx = getContext();
  if (!ctx) return;
  // Creepy staccato descending laugh pulses
  const pitches = [410, 355, 315, 275, 235];
  pitches.forEach((p, idx) => {
    const t = idx * 0.13;
    playTone(p, 0.1, "sawtooth", 0.085, t);
    playTone(p * 1.04, 0.1, "triangle", 0.055, t + 0.015);
  });
}

export function playGlassShatter() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const dur = 0.48;
  const bufferSize = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const decay = Math.exp(-i / (bufferSize * 0.28));
    data[i] = (Math.random() * 2 - 1) * decay;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(2200, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Tinkling ceramic/glass shards
  [2100, 3150, 2650, 3800].forEach((freq, i) => {
    playTone(freq, 0.08, "sine", 0.045, i * 0.045);
  });
}

export function playJumpscareSting() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [110, 155.56, 220, 311.13, 622].forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.88);
  });

  const bufSize = Math.floor(ctx.sampleRate * 0.5);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
  }
  const n = ctx.createBufferSource();
  n.buffer = buf;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.24, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  n.connect(g);
  g.connect(ctx.destination);
  n.start(now);
}

export function startAmbientHum() {
  const ctx = getContext();
  if (!ctx || humNodes) return;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(56, ctx.currentTime);
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(84, ctx.currentTime);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(160, ctx.currentTime);

  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 1.2);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start();
  osc2.start();
  humNodes = { osc1, osc2, gain };
}

export function stopAmbientHum() {
  if (!humNodes) return;
  try {
    humNodes.osc1.stop();
    humNodes.osc2.stop();
    humNodes.gain.disconnect();
  } catch {
    // ignore already stopped
  }
  humNodes = null;
}

// CPS / Tap Speed Test SFX
export function playTapPop(tapCount: number) {
  const pitch = Math.min(1180, 420 + tapCount * 9);
  playTone(pitch, 0.042, "triangle", 0.055, 0);
}

export function playCpsFinish(isRecord: boolean) {
  if (isRecord) {
    playWin();
  } else {
    playTone(523.25, 0.1, "triangle", 0.08, 0);
    playTone(659.25, 0.12, "triangle", 0.08, 0.07);
    playTone(783.99, 0.18, "sine", 0.09, 0.14);
  }
}

// Maze game SFX
let lastMazeBumpAt = 0;

export function playMazeStep() {
  playTone(640, 0.026, "sine", 0.032, 0);
}

export function playMazeBump() {
  const now = performance.now();
  if (now - lastMazeBumpAt < 160) return;
  lastMazeBumpAt = now;
  playTone(135, 0.055, "triangle", 0.055, 0);
}
