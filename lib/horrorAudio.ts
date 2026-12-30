// Real MP3 Horror Audio Engine using HTMLAudioElement (/sounds/*.mp3)
// Fails silently if any file is missing and respects the global mute toggle.

const SOUND_PATHS = {
  ambient: "/sounds/ambient.mp3",
  scream: "/sounds/scream.mp3",
  laugh: "/sounds/laugh.mp3",
  jumpscare: "/sounds/jumpscare.mp3",
  crash: "/sounds/crash.mp3",
  heartbeat: "/sounds/heartbeat.mp3",
} as const;

type SoundKey = keyof typeof SOUND_PATHS;

const audioPool: Partial<Record<SoundKey, HTMLAudioElement>> = {};
let soundEnabled = true;
let unlocked = false;

// Optional lightweight Web Audio context ONLY for subtle non-MP3 monster footstep thud
let stepCtx: AudioContext | null = null;

function getAudio(key: SoundKey, loop = false): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  let el = audioPool[key];
  if (!el) {
    try {
      el = new Audio(SOUND_PATHS[key]);
      el.preload = "auto";
      el.loop = loop;
      el.addEventListener("error", () => {
        // Fail silently if file is missing or unreadable
      });
      audioPool[key] = el;
    } catch {
      return null;
    }
  }
  el.loop = loop;
  el.muted = !soundEnabled;
  return el;
}

export async function unlockHorrorAudio(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const keys: SoundKey[] = [
    "ambient",
    "scream",
    "laugh",
    "jumpscare",
    "crash",
    "heartbeat",
  ];

  // Silently prime all HTMLAudioElements inside the user gesture (volume=0 + muted for iOS Safari)
  const results = await Promise.all(
    keys.map(async (key) => {
      const el = getAudio(key, key === "ambient" || key === "heartbeat");
      if (!el) return false;
      try {
        const prevMuted = el.muted;
        const prevVol = el.volume;
        const wasPlaying = !el.paused && el.currentTime > 0;
        if (!wasPlaying) {
          el.muted = true;
          el.volume = 0;
          await el.play();
          el.pause();
          el.currentTime = 0;
          el.volume = prevVol;
          el.muted = prevMuted;
        }
        return true;
      } catch {
        return false;
      }
    })
  );

  // Also resume step AudioContext if present
  try {
    if (!stepCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctor) stepCtx = new Ctor();
    }
    if (stepCtx && stepCtx.state === "suspended") {
      await stepCtx.resume();
    }
  } catch {
    // ignore
  }

  unlocked = results.some(Boolean) || unlocked;
  return unlocked;
}

export function isHorrorAudioUnlocked(): boolean {
  return unlocked;
}

export function setHorrorAudioEnabled(enabled: boolean) {
  soundEnabled = enabled;
  (Object.keys(audioPool) as SoundKey[]).forEach((k) => {
    const el = audioPool[k];
    if (el) {
      el.muted = !enabled;
    }
  });
  if (!enabled) {
    stopAmbientDrone();
    stopHeartbeat();
  }
}

function playOneShot(key: SoundKey, volume = 0.9) {
  if (!soundEnabled) return;
  const el = getAudio(key, false);
  if (!el) return;
  try {
    el.pause();
    el.currentTime = 0;
    el.volume = Math.max(0, Math.min(1, volume));
    el.muted = false;
    el.play().catch(() => {});
  } catch {
    // Fail silently
  }
}

export function playOminousSting() {
  // Subtle opening pulse is handled cleanly by ambient start + scream later
  if (!soundEnabled) return;
  playAmbientDrone();
}

export function playAmbientDrone() {
  if (!soundEnabled) return;
  const el = getAudio("ambient", true);
  if (!el) return;
  try {
    el.volume = 0.30;
    el.muted = false;
    if (el.paused) {
      el.play().catch(() => {});
    }
  } catch {
    // Fail silently
  }
}

export function stopAmbientDrone() {
  const el = audioPool.ambient;
  if (!el) return;
  try {
    el.pause();
    el.currentTime = 0;
  } catch {
    // ignore
  }
}

export function playMonsterScream(distanceScale = 1) {
  const vol = Math.max(0.28, Math.min(1.0, distanceScale));
  playOneShot("scream", vol);
}

export function playCreepyLaugh() {
  playOneShot("laugh", 0.9);
}

export function playGlassCrash() {
  playOneShot("crash", 0.85);
}

export function playJumpscareSting() {
  stopHeartbeat();
  playOneShot("jumpscare", 1.0);
}

/**
 * Dynamically scales looped /sounds/heartbeat.mp3 volume & playbackRate
 * when monster is within 9m (intensity in [0..1]). Pauses when intensity <= 0.
 */
export function updateHeartbeat(intensity: number) {
  const el = getAudio("heartbeat", true);
  if (!el) return;

  if (!soundEnabled || intensity <= 0.01) {
    if (!el.paused) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // ignore
      }
    }
    return;
  }

  const clamped = Math.max(0, Math.min(1, intensity));
  try {
    el.volume = 0.18 + clamped * 0.82;
    el.playbackRate = 0.88 + clamped * 0.72; // speeds up as monster closes in
    el.muted = false;
    if (el.paused) {
      el.play().catch(() => {});
    }
  } catch {
    // Fail silently
  }
}

export function stopHeartbeat() {
  const el = audioPool.heartbeat;
  if (!el) return;
  try {
    el.pause();
    el.currentTime = 0;
  } catch {
    // ignore
  }
}

export function playHeartbeat(intensity: number) {
  updateHeartbeat(intensity);
}

export function playMonsterStep(distance: number) {
  if (!soundEnabled || distance > 14 || !stepCtx) return;
  try {
    if (stepCtx.state === "suspended") {
      stepCtx.resume().catch(() => {});
    }
    const now = stepCtx.currentTime;
    const falloff = Math.max(0.05, 1 - distance / 14);
    const osc = stepCtx.createOscillator();
    const g = stepCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.14);
    g.gain.setValueAtTime(0.16 * falloff, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(stepCtx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  } catch {
    // Fail silently
  }
}
