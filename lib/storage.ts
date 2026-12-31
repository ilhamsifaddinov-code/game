import type { Lang } from "./i18n";
import type { MazeDifficulty } from "./mazeGen";

const KEYS = {
  lang: "just_lang_v1",
  sound: "just_sound_v1",
  timerBest5: "just_timer_best_5_v1",
  timerBest10: "just_timer_best_10_v1",
  timerBestRandom: "just_timer_best_random_v1",
  spendState: "just_spend_elon_v1",
  shootingBest: "just_shooting_best_v1",
  drawBest: "just_draw_best_v2",
  reactionBest: "just_reaction_best_v1",
  towerBest: "just_tower_best_v1",
  angleBest: "just_angle_best_v1",
  cpsBest1: "just_cps_best_1_v1",
  cpsBest5: "just_cps_best_5_v1",
  cpsBest10: "just_cps_best_10_v1",
  biggerBest: "just_bigger_best_v1",
  mazeBestEasy: "just_maze_best_easy_v1",
  mazeBestMedium: "just_maze_best_medium_v1",
  mazeBestHard: "just_maze_best_hard_v1",
  zombieBest: "just_zombie_best_v1",
  zombieOpsBest: "just_zombie_ops_best_v1",
};

export function getSavedLang(): Lang {
  if (typeof window === "undefined") return "uz";
  try {
    const v = window.localStorage.getItem(KEYS.lang);
    return v === "kaa" ? "kaa" : "uz";
  } catch {
    return "uz";
  }
}

export function saveLang(lang: Lang) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEYS.lang, lang);
  } catch {}
}

export function getSavedSound(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const v = window.localStorage.getItem(KEYS.sound);
    return v === null ? true : v === "true";
  } catch {
    return true;
  }
}

export function saveSound(enabled: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEYS.sound, String(enabled));
  } catch {}
}

export type TimerModeKey = 5 | 10 | "random";

export interface TimerBestRecord {
  accuracy: number;
  actualSeconds: number;
  targetSeconds: number;
  diffSeconds: number;
  updatedAt: number;
}

function getTimerKey(mode: TimerModeKey): string {
  if (mode === 5) return KEYS.timerBest5;
  if (mode === 10) return KEYS.timerBest10;
  return KEYS.timerBestRandom;
}

export function getBestTimerScore(mode: TimerModeKey): TimerBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getTimerKey(mode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TimerBestRecord;
    if (
      typeof parsed.accuracy === "number" &&
      typeof parsed.actualSeconds === "number"
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveBestTimerScore(
  mode: TimerModeKey,
  record: TimerBestRecord
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const current = getBestTimerScore(mode);
    if (!current || record.accuracy > current.accuracy) {
      window.localStorage.setItem(getTimerKey(mode), JSON.stringify(record));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export interface SpendSavedState {
  quantities: Record<string, number>;
  shares: Record<string, number>;
  stockCostBasis: Record<string, number>;
  cash: number;
}

export function getSavedSpendState(): SpendSavedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.spendState);
    if (!raw) return null;
    return JSON.parse(raw) as SpendSavedState;
  } catch {
    return null;
  }
}

export function saveSpendState(state: SpendSavedState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEYS.spendState, JSON.stringify(state));
  } catch {}
}

export function clearSpendState() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEYS.spendState);
  } catch {}
}

export interface ShootingBestRecord {
  score: number;
  hits: number;
  accuracy: number;
  updatedAt: number;
}

export function getBestShootingScore(): ShootingBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.shootingBest);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ShootingBestRecord;
    if (typeof parsed.score === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveBestShootingScore(record: ShootingBestRecord): boolean {
  if (typeof window === "undefined") return false;
  try {
    const current = getBestShootingScore();
    if (!current || record.score > current.score) {
      window.localStorage.setItem(KEYS.shootingBest, JSON.stringify(record));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export interface DrawBestRecord {
  bestRoundGuessed: number;
  bestStreak: number;
  totalGuessed: number;
  updatedAt: number;
}

export function getBestDrawScore(): DrawBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.drawBest);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DrawBestRecord;
    if (typeof parsed.totalGuessed === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function recordDrawProgress(opts: {
  roundGuessed?: number;
  streak?: number;
  guessedIncrement?: number;
}): DrawBestRecord {
  const current = getBestDrawScore() ?? {
    bestRoundGuessed: 0,
    bestStreak: 0,
    totalGuessed: 0,
    updatedAt: Date.now(),
  };

  const next: DrawBestRecord = {
    bestRoundGuessed: Math.max(
      current.bestRoundGuessed,
      opts.roundGuessed ?? 0
    ),
    bestStreak: Math.max(current.bestStreak, opts.streak ?? 0),
    totalGuessed: current.totalGuessed + (opts.guessedIncrement ?? 0),
    updatedAt: Date.now(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEYS.drawBest, JSON.stringify(next));
    } catch {}
  }

  return next;
}

// Reaction Time Test best records
export interface ReactionBestRecord {
  bestSingleMs: number | null;
  bestAvgMs: number | null;
  updatedAt: number;
}

export function getBestReactionScore(): ReactionBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.reactionBest);
    if (!raw) return null;
    return JSON.parse(raw) as ReactionBestRecord;
  } catch {
    return null;
  }
}

export function saveBestReactionScore(opts: {
  singleMs?: number;
  avgMs?: number;
}): { record: ReactionBestRecord; newSingle: boolean; newAvg: boolean } {
  const current = getBestReactionScore() ?? {
    bestSingleMs: null,
    bestAvgMs: null,
    updatedAt: Date.now(),
  };

  let newSingle = false;
  let newAvg = false;
  let nextSingle = current.bestSingleMs;
  let nextAvg = current.bestAvgMs;

  if (
    typeof opts.singleMs === "number" &&
    (nextSingle === null || opts.singleMs < nextSingle)
  ) {
    nextSingle = opts.singleMs;
    newSingle = true;
  }

  if (
    typeof opts.avgMs === "number" &&
    (nextAvg === null || opts.avgMs < nextAvg)
  ) {
    nextAvg = opts.avgMs;
    newAvg = true;
  }

  const record: ReactionBestRecord = {
    bestSingleMs: nextSingle,
    bestAvgMs: nextAvg,
    updatedAt: Date.now(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEYS.reactionBest, JSON.stringify(record));
    } catch {}
  }

  return { record, newSingle, newAvg };
}

// Tower game best records
export interface TowerBestRecord {
  bestFloors: number;
  bestScore: number;
  updatedAt: number;
}

export function getBestTowerScore(): TowerBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.towerBest);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TowerBestRecord;
    if (typeof parsed.bestScore === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveBestTowerScore(floors: number, score: number): boolean {
  const current = getBestTowerScore();
  const isNewRecord = !current || score > current.bestScore;
  const next: TowerBestRecord = {
    bestFloors: Math.max(current?.bestFloors ?? 0, floors),
    bestScore: Math.max(current?.bestScore ?? 0, score),
    updatedAt: Date.now(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEYS.towerBest, JSON.stringify(next));
    } catch {}
  }
  return isNewRecord;
}

// Angle estimation best records
export interface AngleBestRecord {
  bestScore: number; // out of 500
  bestAvgError: number; // lowest avg deg error
  updatedAt: number;
}

export function getBestAngleScore(): AngleBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.angleBest);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AngleBestRecord;
    if (typeof parsed.bestScore === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveBestAngleScore(score: number, avgError: number): boolean {
  const current = getBestAngleScore();
  const isNewRecord = !current || score > current.bestScore;
  const next: AngleBestRecord = {
    bestScore: Math.max(current?.bestScore ?? 0, score),
    bestAvgError:
      current === null ? avgError : Math.min(current.bestAvgError, avgError),
    updatedAt: Date.now(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEYS.angleBest, JSON.stringify(next));
    } catch {}
  }
  return isNewRecord;
}

// CPS / Tap Speed Test best records per mode
export type CpsModeKey = 1 | 5 | 10;

export interface CpsBestRecord {
  bestCps: number;
  bestTaps: number;
  updatedAt: number;
}

function getCpsKey(mode: CpsModeKey): string {
  if (mode === 1) return KEYS.cpsBest1;
  if (mode === 10) return KEYS.cpsBest10;
  return KEYS.cpsBest5;
}

export function getBestCpsScore(mode: CpsModeKey): CpsBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getCpsKey(mode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CpsBestRecord;
    if (typeof parsed.bestCps === "number" && typeof parsed.bestTaps === "number") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveBestCpsScore(
  mode: CpsModeKey,
  cps: number,
  taps: number
): boolean {
  if (typeof window === "undefined") return false;
  const current = getBestCpsScore(mode);
  const isNewRecord =
    !current ||
    cps > current.bestCps ||
    (cps === current.bestCps && taps > current.bestTaps);
  if (isNewRecord) {
    const next: CpsBestRecord = {
      bestCps: cps,
      bestTaps: taps,
      updatedAt: Date.now(),
    };
    try {
      window.localStorage.setItem(getCpsKey(mode), JSON.stringify(next));
    } catch {}
  }
  return isNewRecord;
}

// Qaysi biri katta? visual silhouette scaling best records
export interface BiggerBestRecord {
  bestScore: number; // out of 500
  bestAccuracy: number; // average %
  updatedAt: number;
}

export function getBestBiggerScore(): BiggerBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.biggerBest);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BiggerBestRecord;
    if (typeof parsed.bestScore === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveBestBiggerScore(
  score: number,
  avgAccuracy: number
): boolean {
  if (typeof window === "undefined") return false;
  const current = getBestBiggerScore();
  const isNewRecord = !current || score > current.bestScore;
  const next: BiggerBestRecord = {
    bestScore: Math.max(current?.bestScore ?? 0, score),
    bestAccuracy: Math.max(current?.bestAccuracy ?? 0, avgAccuracy),
    updatedAt: Date.now(),
  };
  try {
    window.localStorage.setItem(KEYS.biggerBest, JSON.stringify(next));
  } catch {}
  return isNewRecord;
}

// Maze best records per difficulty (fastest time wins)
export interface MazeBestRecord {
  bestTimeMs: number;
  bestMoves: number;
  updatedAt: number;
}

function getMazeKey(diff: MazeDifficulty): string {
  if (diff === "easy") return KEYS.mazeBestEasy;
  if (diff === "medium") return KEYS.mazeBestMedium;
  return KEYS.mazeBestHard;
}

export function getBestMazeScore(diff: MazeDifficulty): MazeBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getMazeKey(diff));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MazeBestRecord;
    if (typeof parsed.bestTimeMs === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveBestMazeScore(
  diff: MazeDifficulty,
  timeMs: number,
  moves: number
): boolean {
  if (typeof window === "undefined") return false;
  const current = getBestMazeScore(diff);
  const isNewRecord =
    !current ||
    timeMs < current.bestTimeMs ||
    (timeMs === current.bestTimeMs && moves < current.bestMoves);
  if (isNewRecord) {
    const next: MazeBestRecord = {
      bestTimeMs: timeMs,
      bestMoves: moves,
      updatedAt: Date.now(),
    };
    try {
      window.localStorage.setItem(getMazeKey(diff), JSON.stringify(next));
    } catch {}
  }
  return isNewRecord;
}

// Zombi Qamal best records (fastest completion time)
export interface ZombieBestRecord {
  bestTimeMs: number;
  mostKills: number;
  updatedAt: number;
}

export function getBestZombieScore(): ZombieBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.zombieBest);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ZombieBestRecord;
    if (typeof parsed.bestTimeMs === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveBestZombieScore(timeMs: number, kills: number): boolean {
  if (typeof window === "undefined") return false;
  const current = getBestZombieScore();
  const isNewRecord = !current || timeMs < current.bestTimeMs;
  const next: ZombieBestRecord = {
    bestTimeMs: current ? Math.min(current.bestTimeMs, timeMs) : timeMs,
    mostKills: Math.max(current?.mostKills ?? 0, kills),
    updatedAt: Date.now(),
  };
  try {
    window.localStorage.setItem(KEYS.zombieBest, JSON.stringify(next));
  } catch {}
  return isNewRecord;
}

// Zombi Ops: Antivirus best records
export interface ZombieOpsBestRecord {
  bestTimeMs: number;
  mostKills: number;
  updatedAt: number;
}

export function getBestZombieOpsScore(): ZombieOpsBestRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEYS.zombieOpsBest);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ZombieOpsBestRecord;
    if (typeof parsed.bestTimeMs === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveBestZombieOpsScore(timeMs: number, kills: number): boolean {
  if (typeof window === "undefined") return false;
  const current = getBestZombieOpsScore();
  const isNewRecord = !current || timeMs < current.bestTimeMs;
  const next: ZombieOpsBestRecord = {
    bestTimeMs: current ? Math.min(current.bestTimeMs, timeMs) : timeMs,
    mostKills: Math.max(current?.mostKills ?? 0, kills),
    updatedAt: Date.now(),
  };
  try {
    window.localStorage.setItem(KEYS.zombieOpsBest, JSON.stringify(next));
  } catch {}
  return isNewRecord;
}
