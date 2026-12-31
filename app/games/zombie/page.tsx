"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import * as THREE from "three";
import {
  ArrowLeft,
  Bomb,
  Check,
  Crosshair,
  Flame,
  Hand,
  Heart,
  Map as MapIcon,
  Navigation,
  Radio,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Skull,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import {
  buildCh1Colliders,
  buildCh2Colliders,
  CH1_AMBUSHES,
  CH1_BARRELS,
  CH1_BASE_ENTRY_Z,
  CH1_BONUS_PICKUPS,
  CH1_BOUNDS,
  CH1_BRIEFING_POS,
  CH1_BURNING_CARS,
  CH1_HELI_POS,
  CH1_INITIAL_ROAMERS,
  CH1_JET_BAYS,
  CH1_ROAD_RECTS,
  CH1_ROUTE,
  CH1_SPAWN,
  CH1_TANKS,
  CH1_TENTS,
  CH2_ANTIVIRUS_POS,
  CH2_BARRELS,
  CH2_BONUS_PICKUPS,
  CH2_BOSS_SPAWN,
  CH2_BOUNDS,
  CH2_BREACH_ROUTE,
  CH2_C4_POS,
  CH2_ESCAPE_ROUTE,
  CH2_FAST_ZOMBIES,
  CH2_HELI_POS,
  CH2_HELI_RADIUS,
  CH2_SPAWN,
  TOWER_A_ANCHOR,
  TOWER_A_ELEVATOR_POS,
  TOWER_A_RECT,
  TOWER_A_ROOF_BOUNDS,
  TOWER_A_ROOF_SPAWN,
  TOWER_B_ANCHOR,
  TOWER_B_EXIT_POS,
  TOWER_B_HATCH,
  TOWER_B_RECT,
  TOWER_B_ROOF_BOUNDS,
  TOWER_B_ZOMBIES,
  TOWER_HEIGHT,
  findClearCorridorPoint,
  hasOpsWallBetween,
  resolveOpsCollision,
  steerNpcStep,
  type OpsBoxCollider,
} from "@/lib/zombieOpsData";
import {
  buildChapter1World,
  buildChapter2World,
  createBarrelMesh,
  createOpsSoldier,
  createOpsZombie,
  createPickupMesh,
  createSplatterDecal,
  createWeaponViewModel,
  type OpsSoldierRig,
  type OpsWeaponViewModel,
  type OpsWorldHandles,
  type OpsZombieRig,
} from "@/lib/zombieOpsMeshes";
import {
  playAirbaseHumTick,
  playAntivirusGrab,
  playBossRoar,
  playC4Beep,
  playClick,
  playDistantBoom,
  playDistantSiren,
  playElevatorDoorSlam,
  playElevatorHumTick,
  playGrappleLaunch,
  playGrenadeExplosion,
  playHeliRotorTick,
  playHitMarker,
  playPickupChime,
  playPistolShot,
  playRadioStatic,
  playSniperShot,
  playTacticalPulse,
  playWin,
  playZiplineLoopTick,
  playZombieDefeat,
  playZombieDoorBang,
  playZombieFleshHit,
  playZombieGunshot,
  playZombieReload,
  unlockBaseSound,
} from "@/lib/sound";
import {
  getBestZombieOpsScore,
  saveBestZombieOpsScore,
  type ZombieOpsBestRecord,
} from "@/lib/storage";

type OpsStage =
  | "briefing"
  | "ch1"
  | "base_transition"
  | "drop_fade"
  | "ch2"
  | "victory"
  | "gameover";

type WeaponKind = "ar" | "pistol" | "sniper";

type TowerPhase =
  | "none"
  | "horde"
  | "lobby"
  | "elevator"
  | "rooftop_grapple"
  | "rooftop_clear"
  | "rooftop_ready"
  | "zipline"
  | "tower_b"
  | "done";

interface OpsZombieEntity {
  id: number;
  kind: "normal" | "lab_fast" | "boss";
  rig: OpsZombieRig;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  speed: number;
  biteCd: number;
  staggerTimer: number;
  hitFlashTimer: number;
  kbX: number;
  kbZ: number;
  ambushId?: string;
  isRooftop?: boolean;
}

interface DyingZombieEntity {
  rig: OpsZombieRig;
  x: number;
  y: number;
  z: number;
  timer: number;
  duration: number;
}

interface FallenCorpseEntity {
  group: THREE.Group;
  decal: THREE.Mesh;
}

interface OpsBarrelEntity {
  id: number;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
}

interface OpsAllyEntity {
  name: string;
  role: "kapitan" | "bravo1" | "bravo2" | "swat";
  rig: OpsSoldierRig;
  x: number;
  z: number;
  yaw: number;
  ox: number;
  oz: number;
  fireCd: number;
  flashTimer: number;
  stuckOriginX: number;
  stuckOriginZ: number;
  stuckElapsed: number;
}

interface OpsPickupEntity {
  id: number;
  kind: "ammo" | "grenade" | "medkit";
  mesh: THREE.Group;
  x: number;
  z: number;
  life: number;
}

interface OpsTracer {
  mesh: THREE.Mesh;
  life: number;
}

interface OpsShockwave {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface OpsParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx?: number;
  ry?: number;
  rz?: number;
  life: number;
  maxLife: number;
  isSmoke?: boolean;
  isShell?: boolean;
}

interface OpsGrenade {
  mesh: THREE.Mesh;
  ring: THREE.Mesh;
  sx: number;
  sz: number;
  tx: number;
  tz: number;
  elapsed: number;
  duration: number;
}

interface KillFeedItem {
  id: number;
  text: string;
  isPlayer: boolean;
}

function formatTimer(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function normalizeDeg(deg: number): number {
  let d = ((deg % 360) + 360) % 360;
  if (d > 180) d -= 360;
  return d;
}

function disposeObj(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Points) {
      if (!child.geometry.userData?.shared) {
        child.geometry.dispose();
      }
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => {
          if (!m.userData?.shared) m.dispose();
        });
      } else if (!child.material.userData?.shared) {
        child.material.dispose();
      }
    }
  });
}

const COMPASS_MARKS: { deg: number; label: string }[] = [
  { deg: 0, label: "N" },
  { deg: 45, label: "NE" },
  { deg: 90, label: "E" },
  { deg: 135, label: "SE" },
  { deg: 180, label: "S" },
  { deg: -135, label: "SW" },
  { deg: -90, label: "W" },
  { deg: -45, label: "NW" },
];

export default function ZombieOpsPage() {
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="fixed inset-0 z-40 flex h-[100dvh] w-full items-center justify-center bg-[#09090B]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FF7A18] border-t-transparent" />
      </div>
    );
  }

  return <ZombieOpsClient />;
}

function ZombieOpsClient() {
  const { t, lang, toggleLang, soundEnabled, toggleSound } = useApp();

  const [stage, setStage] = useState<OpsStage>("briefing");
  const [slideIdx, setSlideIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(0);

  const [hp, setHp] = useState(100);
  const [weapon, setWeapon] = useState<WeaponKind>("ar");
  const [arMag, setArMag] = useState(30);
  const [arReserve, setArReserve] = useState(90);
  const [pistolMag, setPistolMag] = useState(12);
  const [sniperMag, setSniperMag] = useState(5);
  const [sniperReserve, setSniperReserve] = useState(25);
  const [grenades, setGrenades] = useState(2);
  const [kills, setKills] = useState(0);
  const [accuracyPct, setAccuracyPct] = useState(100);
  const [reloading, setReloading] = useState(false);
  const [isAds, setIsAds] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [inAirbaseFob, setInAirbaseFob] = useState(false);
  const [towerPhaseUi, setTowerPhaseUi] = useState<TowerPhase>("none");
  const [elevatorFloor, setElevatorFloor] = useState<number | null>(null);
  const [rooftopCount, setRooftopCount] = useState<{ killed: number; total: number } | null>(null);
  const [ch1Prompt, setCh1Prompt] = useState<string | null>(null);
  const [hatchFade, setHatchFade] = useState(false);
  const [crosshairSpread, setCrosshairSpread] = useState(6);
  const [hitMarker, setHitMarker] = useState<"none" | "hit" | "kill">("none");
  const [killFeed, setKillFeed] = useState<KillFeedItem[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapSnap, setMapSnap] = useState<{
    px: number;
    pz: number;
    allies: { x: number; z: number; isKapitan: boolean }[];
    zombies: { x: number; z: number }[];
  }>({
    px: CH1_SPAWN.x,
    pz: CH1_SPAWN.z,
    allies: [],
    zombies: [],
  });

  const [allyMarkers, setAllyMarkers] = useState<
    { xPct: number; yPct: number; isKapitan: boolean; distM: number }[]
  >([]);

  const [compassState, setCompassState] = useState<{
    headingDeg: number;
    objRelDeg: number;
    kapRelDeg: number | null;
  }>({ headingDeg: 0, objRelDeg: 0, kapRelDeg: null });

  const [bossHpRatio, setBossHpRatio] = useState<number | null>(1);
  const [hasAntivirus, setHasAntivirus] = useState(false);
  const [c4Planted, setC4Planted] = useState(false);
  const [c4Remaining, setC4Remaining] = useState<number | null>(null);
  const [ch2Prompt, setCh2Prompt] = useState<string | null>(null);
  const [radioCallout, setRadioCallout] = useState<string | null>(null);
  const [boomFlash, setBoomFlash] = useState(false);
  const [gameOverReason, setGameOverReason] = useState<"slain" | "timeout">("slain");
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [joyThumb, setJoyThumb] = useState({ x: 0, y: 0 });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const radioTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef({ x: 0, y: 0 });
  const isTouchRef = useRef(false);
  const tRef = useRef(t);
  const lastTowerPhaseUiRef = useRef<TowerPhase>("none");
  const lastCh1PromptRef = useRef<string | null>(null);
  const lastCh2PromptRef = useRef<string | null>(null);
  const lastAllyMarkerCountRef = useRef(0);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const showRadio = useCallback((msg: string, withStatic = true) => {
    if (withStatic) playRadioStatic();
    setRadioCallout(msg);
    if (radioTimerRef.current) clearTimeout(radioTimerRef.current);
    radioTimerRef.current = setTimeout(() => setRadioCallout(null), 4400);
  }, []);

  const triggerHitMarker = useCallback((isKill: boolean) => {
    playHitMarker(isKill);
    setHitMarker(isKill ? "kill" : "hit");
    if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
    hitTimerRef.current = setTimeout(() => setHitMarker("none"), 155);
  }, []);

  const pushKillFeed = useCallback((text: string, isPlayer: boolean) => {
    const id = Math.floor(Math.random() * 1e9);
    setKillFeed((prev) => [{ id, text, isPlayer }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setKillFeed((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const simRef = useRef<{
    stage: OpsStage;
    px: number;
    playerY: number;
    pz: number;
    yaw: number;
    pitch: number;
    prevYaw: number;
    prevPitch: number;
    swayX: number;
    swayY: number;
    hp: number;
    weapon: WeaponKind;
    arMag: number;
    arReserve: number;
    pistolMag: number;
    sniperMag: number;
    sniperReserve: number;
    grenades: number;
    kills: number;
    shotsFired: number;
    shotsHit: number;
    reloadingTimer: number;
    reloadTotal: number;
    fireCd: number;
    flashTimer: number;
    recoil: number;
    spreadBoost: number;
    adsBlend: number;
    isAdsInput: boolean;
    mobileAdsToggle: boolean;
    walkPhase: number;
    shakeTimer: number;
    shakeIntensity: number;
    introTimer: number;
    distantBoomTimer: number;
    sirenPlayed: boolean;
    skyFlashTimer: number;
    totalPlayMs: number;
    kapitanWpIdx: number;
    kapitanHeading: number;
    towerPhase: TowerPhase;
    elevatorTimer: number;
    elevatorLastFloor: number;
    grappleTimer: number;
    ziplineTimer: number;
    rooftopKilled: number;
    triggeredCallouts: Set<string>;
    triggeredAmbushes: Set<string>;
    bossDefeated: boolean;
    bossRoared: boolean;
    hasAntivirus: boolean;
    c4Planted: boolean;
    c4Timer: number;
    c4LastBeepSec: number;
    c4RumbleTimer: number;
    victoryCinematic: number;
    hasBossAlive: boolean;
    mapOpen: boolean;
    colliders: OpsBoxCollider[];
    bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
    zombies: OpsZombieEntity[];
    dyingZombies: DyingZombieEntity[];
    corpses: FallenCorpseEntity[];
    barrels: OpsBarrelEntity[];
    allies: OpsAllyEntity[];
    pickups: OpsPickupEntity[];
    tracers: OpsTracer[];
    shockwaves: OpsShockwave[];
    particles: OpsParticle[];
    grenadesActive: OpsGrenade[];
    nextEntityId: number;
    keys: Set<string>;
    isMouseDown: boolean;
    isFiring: boolean;
    joyX: number;
    joyY: number;
    lookTouchId: number | null;
    lastTouchX: number;
    lastTouchY: number;
    pendingGrenade: boolean;
    pendingReload: boolean;
    pendingInteract: boolean;
    requestChapter: "ch1" | "ch2" | null;
  }>({
    stage: "briefing",
    px: CH1_SPAWN.x,
    playerY: 0,
    pz: CH1_SPAWN.z,
    yaw: 0,
    pitch: 0,
    prevYaw: 0,
    prevPitch: 0,
    swayX: 0,
    swayY: 0,
    hp: 100,
    weapon: "ar",
    arMag: 30,
    arReserve: 90,
    pistolMag: 12,
    sniperMag: 5,
    sniperReserve: 25,
    grenades: 2,
    kills: 0,
    shotsFired: 0,
    shotsHit: 0,
    reloadingTimer: 0,
    reloadTotal: 0.9,
    fireCd: 0,
    flashTimer: 0,
    recoil: 0,
    spreadBoost: 0,
    adsBlend: 0,
    isAdsInput: false,
    mobileAdsToggle: false,
    walkPhase: 0,
    shakeTimer: 0,
    shakeIntensity: 0.08,
    introTimer: 0,
    distantBoomTimer: 11,
    sirenPlayed: false,
    skyFlashTimer: 0,
    totalPlayMs: 0,
    kapitanWpIdx: 0,
    kapitanHeading: 0,
    towerPhase: "none",
    elevatorTimer: 0,
    elevatorLastFloor: 1,
    grappleTimer: 0,
    ziplineTimer: 0,
    rooftopKilled: 0,
    triggeredCallouts: new Set<string>(),
    triggeredAmbushes: new Set<string>(),
    bossDefeated: false,
    bossRoared: false,
    hasAntivirus: false,
    c4Planted: false,
    c4Timer: 35.0,
    c4LastBeepSec: 36,
    c4RumbleTimer: 3.5,
    victoryCinematic: 0,
    hasBossAlive: false,
    mapOpen: false,
    colliders: buildCh1Colliders(),
    bounds: CH1_BOUNDS,
    zombies: [],
    dyingZombies: [],
    corpses: [],
    barrels: [],
    allies: [],
    pickups: [],
    tracers: [],
    shockwaves: [],
    particles: [],
    grenadesActive: [],
    nextEntityId: 1,
    keys: new Set<string>(),
    isMouseDown: false,
    isFiring: false,
    joyX: 0,
    joyY: 0,
    lookTouchId: null,
    lastTouchX: 0,
    lastTouchY: 0,
    pendingGrenade: false,
    pendingReload: false,
    pendingInteract: false,
    requestChapter: null,
  });

  useEffect(() => {
    simRef.current.stage = stage;
  }, [stage]);

  useEffect(() => {
    simRef.current.mapOpen = mapOpen;
  }, [mapOpen]);

  const bestRecord: ZombieOpsBestRecord | null =
    bestVersion >= 0 ? getBestZombieOpsScore() : null;

  useEffect(() => {
    const checkTouch = () => {
      const coarse =
        window.matchMedia("(pointer: coarse)").matches ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0;
      isTouchRef.current = coarse;
      setIsTouchDevice(coarse);
    };
    checkTouch();
    window.addEventListener("resize", checkTouch);
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  const currentSlide = t.games.zombieOps.briefingSlides[slideIdx];
  useEffect(() => {
    if (stage !== "briefing" || !currentSlide) return;
    const targetLen = currentSlide.body.length;
    const id = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= targetLen) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 2;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [stage, slideIdx, currentSlide]);

  const launchChapter1 = useCallback(() => {
    void unlockBaseSound();
    playClick();
    const s = simRef.current;
    s.hp = 100;
    s.weapon = "ar";
    s.arMag = 30;
    s.arReserve = 90;
    s.pistolMag = 12;
    s.sniperMag = 5;
    s.sniperReserve = 25;
    s.grenades = 2;
    s.kills = 0;
    s.shotsFired = 0;
    s.shotsHit = 0;
    s.totalPlayMs = 0;
    s.victoryCinematic = 0;
    s.reloadingTimer = 0;
    s.isAdsInput = false;
    s.mobileAdsToggle = false;
    s.introTimer = 2.5;
    s.sirenPlayed = false;
    s.playerY = 0;
    s.towerPhase = "none";
    s.rooftopKilled = 0;
    setIntroActive(true);
    setInAirbaseFob(false);
    setElevatorFloor(null);
    setRooftopCount(null);
    setCh1Prompt(null);
    setHatchFade(false);
    setHp(100);
    setWeapon("ar");
    setArMag(30);
    setArReserve(90);
    setPistolMag(12);
    setSniperMag(5);
    setSniperReserve(25);
    setGrenades(2);
    setKills(0);
    setAccuracyPct(100);
    setKillFeed([]);
    setIsAds(false);
    setReloading(false);
    setElapsedMs(0);
    setMapOpen(false);
    setHasAntivirus(false);
    setC4Planted(false);
    setC4Remaining(null);
    setBossHpRatio(null);
    setCh2Prompt(null);
    setIsNewRecord(false);
    setCopied(false);

    s.requestChapter = "ch1";
    s.stage = "ch1";
    setStage("ch1");
    showRadio(tRef.current.games.zombieOps.radioCallouts.start, true);
  }, [showRadio]);

  const launchChapter2WithFade = useCallback(() => {
    void unlockBaseSound();
    playClick();
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    setStage("drop_fade");
    simRef.current.stage = "drop_fade";

    window.setTimeout(() => {
      const s = simRef.current;
      s.hp = 100;
      s.arMag = 30;
      s.arReserve = Math.max(s.arReserve, 120);
      s.pistolMag = 12;
      s.sniperMag = 5;
      s.sniperReserve = Math.max(s.sniperReserve, 25);
      s.grenades = Math.max(s.grenades, 3);
      s.reloadingTimer = 0;
      s.isAdsInput = false;
      s.mobileAdsToggle = false;
      s.introTimer = 0;
      s.playerY = 0;
      s.towerPhase = "none";
      setIntroActive(false);
      setElevatorFloor(null);
      setRooftopCount(null);
      setCh1Prompt(null);
      setHp(100);
      setArMag(30);
      setArReserve(s.arReserve);
      setPistolMag(12);
      setSniperMag(5);
      setSniperReserve(s.sniperReserve);
      setGrenades(s.grenades);
      setIsAds(false);
      setReloading(false);
      setMapOpen(false);
      setHasAntivirus(false);
      setC4Planted(false);
      setC4Remaining(null);
      setBossHpRatio(1);
      setCh2Prompt(null);

      s.requestChapter = "ch2";
      s.stage = "ch2";
      setStage("ch2");
    }, 1850);
  }, []);

  const switchWeapon = useCallback((w: WeaponKind) => {
    const s = simRef.current;
    if (s.weapon === w) return;
    s.weapon = w;
    s.reloadingTimer = 0;
    setWeapon(w);
    setReloading(false);
    playClick();
  }, []);

  // Main Three.js Cinematic Night-Ops FPS Engine
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const w0 = container.clientWidth || 800;
    const h0 = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(70, w0 / h0, 0.08, 125);
    scene.add(camera);

    const isMob = Math.min(window.innerWidth, window.innerHeight) < 768 || isTouchRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob ? 1.5 : 2));
    renderer.setSize(w0, h0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isMob ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.webkitUserSelect = "none";
    container.appendChild(renderer.domElement);

    // Slate-blue Moonlight + Cool Dusk Fill
    const hemi = new THREE.HemisphereLight("#4a6ca8", "#1e293b", 0.65);
    scene.add(hemi);
    const moonlight = new THREE.DirectionalLight("#8cb0f5", 1.05);
    moonlight.position.set(22, 42, 24);
    moonlight.castShadow = true;
    const sRes = isMob ? 1024 : 2048;
    moonlight.shadow.mapSize.width = sRes;
    moonlight.shadow.mapSize.height = sRes;
    scene.add(moonlight);

    const viewModel: OpsWeaponViewModel = createWeaponViewModel(camera);
    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    // Floating Atmospheric Ash / Ember Particles (Ch1)
    const emberCount = isMob ? 75 : 130;
    const emberPositions = new Float32Array(emberCount * 3);
    const emberVelocities: { vx: number; vy: number; vz: number }[] = [];
    for (let i = 0; i < emberCount; i++) {
      emberPositions[i * 3] = (Math.random() - 0.5) * 44;
      emberPositions[i * 3 + 1] = 0.4 + Math.random() * 6.5;
      emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
      emberVelocities.push({
        vx: (Math.random() - 0.5) * 0.7,
        vy: 0.25 + Math.random() * 0.55,
        vz: (Math.random() - 0.5) * 0.7,
      });
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));
    const emberMat = new THREE.PointsMaterial({
      color: "#FDBA74",
      size: 0.14,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const emberPoints = new THREE.Points(emberGeo, emberMat);
    scene.add(emberPoints);

    let worldHandles: OpsWorldHandles | null = null;

    // Shared FX Geometries & Materials (Zero per-shot geometry churn)
    const particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    const shellGeo = new THREE.BoxGeometry(0.025, 0.025, 0.07);
    const tracerGeo = new THREE.BoxGeometry(0.036, 0.036, 1.0);
    const shockGeo = new THREE.RingGeometry(0.5, 0.85, 28);

    const impactBloodMat = new THREE.MeshBasicMaterial({ color: "#991b1b" });
    const sparkMat = new THREE.MeshBasicMaterial({ color: "#fde047" });
    const orangeMat = new THREE.MeshBasicMaterial({ color: "#FF7A18" });
    const goldMat = new THREE.MeshBasicMaterial({ color: "#FACC15" });
    const debrisMat = new THREE.MeshBasicMaterial({ color: "#44403c" });
    const smokeMat = new THREE.MeshBasicMaterial({
      color: "#3f3f46",
      transparent: true,
      opacity: 0.62,
    });
    const tracerPlayerMat = new THREE.MeshBasicMaterial({
      color: "#fef08a",
      transparent: true,
      opacity: 0.92,
    });
    const tracerAllyMat = new THREE.MeshBasicMaterial({
      color: "#fb923c",
      transparent: true,
      opacity: 0.85,
    });
    const grenadeGeo = new THREE.SphereGeometry(0.22, 8, 8);
    const grenadeMat = new THREE.MeshStandardMaterial({
      color: "#FF7A18",
      emissive: "#EA6A0B",
      emissiveIntensity: 0.7,
    });
    const ringGeo = new THREE.RingGeometry(4.8, 5.2, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: "#FF7A18",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    const shockMat = new THREE.MeshBasicMaterial({
      color: "#fed7aa",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });

    const clearDynamicEntities = () => {
      const s = simRef.current;
      s.zombies.forEach((z) => {
        dynamicGroup.remove(z.rig.group);
        disposeObj(z.rig.group);
      });
      s.dyingZombies.forEach((dz) => {
        dynamicGroup.remove(dz.rig.group);
        disposeObj(dz.rig.group);
      });
      s.corpses.forEach((cp) => {
        dynamicGroup.remove(cp.group);
        dynamicGroup.remove(cp.decal);
        disposeObj(cp.group);
        cp.decal.geometry.dispose();
        (cp.decal.material as THREE.Material).dispose();
      });
      s.barrels.forEach((br) => {
        dynamicGroup.remove(br.mesh);
        disposeObj(br.mesh);
      });
      s.allies.forEach((a) => {
        dynamicGroup.remove(a.rig.group);
        disposeObj(a.rig.group);
      });
      s.pickups.forEach((p) => {
        dynamicGroup.remove(p.mesh);
        disposeObj(p.mesh);
      });
      s.tracers.forEach((tr) => dynamicGroup.remove(tr.mesh));
      s.shockwaves.forEach((sw) => dynamicGroup.remove(sw.mesh));
      s.particles.forEach((pt) => dynamicGroup.remove(pt.mesh));
      s.grenadesActive.forEach((g) => {
        dynamicGroup.remove(g.mesh);
        dynamicGroup.remove(g.ring);
      });

      s.zombies = [];
      s.dyingZombies = [];
      s.corpses = [];
      s.barrels = [];
      s.allies = [];
      s.pickups = [];
      s.tracers = [];
      s.shockwaves = [];
      s.particles = [];
      s.grenadesActive = [];
    };

    const spawnBarrel = (x: number, y: number, z: number) => {
      const s = simRef.current;
      const mesh = createBarrelMesh();
      mesh.position.set(x, y, z);
      dynamicGroup.add(mesh);
      s.barrels.push({ id: s.nextEntityId++, mesh, x, y, z });
    };

    const sniperTracerMat = new THREE.MeshBasicMaterial({
      color: "#67e8f9",
      transparent: true,
      opacity: 0.96,
    });

    const spawnBurst = (
      x: number,
      y: number,
      z: number,
      count: number,
      kind: "impact" | "zombie" | "boom"
    ) => {
      const s = simRef.current;
      for (let i = 0; i < count; i++) {
        const mat =
          kind === "impact"
            ? i % 2 === 0
              ? impactBloodMat
              : sparkMat
            : kind === "zombie"
            ? impactBloodMat
            : i % 3 === 0
            ? orangeMat
            : i % 3 === 1
            ? goldMat
            : debrisMat;
        const m = new THREE.Mesh(particleGeo, mat);
        m.position.set(x, y, z);
        dynamicGroup.add(m);
        const a = Math.random() * Math.PI * 2;
        const spd = kind === "boom" ? 3 + Math.random() * 6.5 : 1.4 + Math.random() * 3.8;
        s.particles.push({
          mesh: m,
          vx: Math.cos(a) * spd,
          vy: (kind === "boom" ? 3.5 : 1.6) + Math.random() * 3.2,
          vz: Math.sin(a) * spd,
          life: kind === "impact" ? 0.28 : 0.45 + Math.random() * 0.35,
          maxLife: 0.75,
        });
      }
    };

    const spawnShellCasing = () => {
      const s = simRef.current;
      const worldPos = new THREE.Vector3(0.24, -0.14, -0.34).applyMatrix4(camera.matrixWorld);
      const rightDir = new THREE.Vector3(1, 0.7, 0.15)
        .applyQuaternion(camera.quaternion)
        .normalize();
      const m = new THREE.Mesh(shellGeo, goldMat);
      m.position.copy(worldPos);
      dynamicGroup.add(m);
      s.particles.push({
        mesh: m,
        vx: rightDir.x * (2.5 + Math.random() * 1.1),
        vy: rightDir.y * 2.4 + 1.1,
        vz: rightDir.z * (2.5 + Math.random() * 1.1),
        rx: 18 + Math.random() * 14,
        ry: 22 + Math.random() * 14,
        rz: 14 + Math.random() * 12,
        life: 0.52,
        maxLife: 0.52,
        isShell: true,
      });
    };

    const spawnTracer = (
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      isPlayer = true,
      isSniper = false
    ) => {
      const start = new THREE.Vector3(x1, y1, z1);
      const end = new THREE.Vector3(x2, y2, z2);
      const len = Math.max(0.2, start.distanceTo(end));
      const mesh = new THREE.Mesh(
        tracerGeo,
        isSniper ? sniperTracerMat : isPlayer ? tracerPlayerMat : tracerAllyMat
      );
      mesh.position.copy(start).lerp(end, 0.5);
      mesh.scale.set(isSniper ? 1.5 : 1, isSniper ? 1.5 : 1, len);
      mesh.lookAt(end);
      dynamicGroup.add(mesh);
      simRef.current.tracers.push({ mesh, life: isSniper ? 0.14 : 0.055 });
    };

    const spawnZombie = (
      kind: "normal" | "lab_fast" | "boss",
      x: number,
      z: number,
      ambushId?: string,
      opts?: { y?: number; hpOverride?: number; isRooftop?: boolean; speedOverride?: number }
    ) => {
      const s = simRef.current;
      const rig = createOpsZombie(kind);
      const yPos = opts?.y ?? 0;
      if (opts?.hpOverride && opts.hpOverride > 150) {
        rig.group.scale.setScalar(1.22);
      }
      rig.group.position.set(x, yPos, z);
      dynamicGroup.add(rig.group);
      const maxHp = opts?.hpOverride ?? (kind === "boss" ? 640 : kind === "lab_fast" ? 90 : 100);
      const speed =
        opts?.speedOverride ??
        (kind === "boss"
          ? 2.35
          : kind === "lab_fast"
          ? 3.1 + Math.random() * 0.5
          : 2.15 + Math.random() * 0.45);
      s.zombies.push({
        id: s.nextEntityId++,
        kind,
        rig,
        x,
        y: yPos,
        z,
        hp: maxHp,
        maxHp,
        speed,
        biteCd: 0.5,
        staggerTimer: 0,
        hitFlashTimer: 0,
        kbX: 0,
        kbZ: 0,
        ambushId,
        isRooftop: opts?.isRooftop,
      });
    };

    const loadChapter1 = () => {
      clearDynamicEntities();
      if (worldHandles) {
        scene.remove(worldHandles.root);
        worldHandles.textures.dispose();
        disposeObj(worldHandles.root);
      }
      worldHandles = buildChapter1World(scene);
      hemi.color.set("#4a6ca8");
      hemi.groundColor.set("#1e293b");
      hemi.intensity = 0.65;
      moonlight.color.set("#8cb0f5");
      moonlight.intensity = 1.05;
      emberPoints.visible = true;
      camera.far = 190;
      camera.updateProjectionMatrix();

      const s = simRef.current;
      s.colliders = buildCh1Colliders();
      s.bounds = CH1_BOUNDS;
      s.px = CH1_SPAWN.x;
      s.playerY = 0;
      s.pz = CH1_SPAWN.z;
      s.yaw = 0;
      s.pitch = 0;
      s.prevYaw = 0;
      s.prevPitch = 0;
      s.kapitanWpIdx = 1;
      s.kapitanHeading = 0;
      s.towerPhase = "none";
      s.rooftopKilled = 0;
      lastTowerPhaseUiRef.current = "none";
      lastCh1PromptRef.current = null;
      lastCh2PromptRef.current = null;
      lastAllyMarkerCountRef.current = 0;
      setTowerPhaseUi("none");
      setCh1Prompt(null);
      setCh2Prompt(null);
      s.triggeredCallouts = new Set<string>(["start"]);
      s.triggeredAmbushes = new Set<string>();
      s.bossDefeated = false;
      s.bossRoared = false;
      s.hasAntivirus = false;
      s.c4Planted = false;
      s.hasBossAlive = false;

      const squadRoles: {
        name: string;
        role: "kapitan" | "bravo1" | "bravo2";
        ox: number;
        oz: number;
      }[] = [
        { name: "Kapitan", role: "kapitan", ox: 0, oz: -4.2 },
        { name: "Bravo-1", role: "bravo1", ox: -2.4, oz: -1.8 },
        { name: "Bravo-2", role: "bravo2", ox: 2.4, oz: -1.8 },
      ];
      squadRoles.forEach(({ name, role, ox, oz }) => {
        const rig = createOpsSoldier(role === "kapitan" ? "kapitan" : "ally");
        const ax = s.px + ox;
        const az = s.pz + oz;
        rig.group.position.set(ax, 0, az);
        dynamicGroup.add(rig.group);
        s.allies.push({
          name,
          role,
          rig,
          x: ax,
          z: az,
          yaw: 0,
          ox,
          oz,
          fireCd: Math.random() * 0.25,
          flashTimer: 0,
          stuckOriginX: ax,
          stuckOriginZ: az,
          stuckElapsed: 0,
        });
      });

      CH1_INITIAL_ROAMERS.forEach((pt) => spawnZombie("normal", pt.x, pt.z));
      CH1_BARRELS.forEach((b) => spawnBarrel(b.x, b.y ?? 0, b.z));
      CH1_BONUS_PICKUPS.forEach((bp) => {
        const mesh = createPickupMesh(bp.kind);
        mesh.position.set(bp.x, 0, bp.z);
        dynamicGroup.add(mesh);
        s.pickups.push({
          id: s.nextEntityId++,
          kind: bp.kind,
          mesh,
          x: bp.x,
          z: bp.z,
          life: 600,
        });
      });
    };

    const loadChapter2 = () => {
      clearDynamicEntities();
      if (worldHandles) {
        scene.remove(worldHandles.root);
        worldHandles.textures.dispose();
        disposeObj(worldHandles.root);
      }
      worldHandles = buildChapter2World(scene);
      hemi.color.set("#38bdf8");
      hemi.groundColor.set("#1e1b2e");
      hemi.intensity = 0.62;
      moonlight.color.set("#cbd5e1");
      moonlight.intensity = 0.55;
      emberPoints.visible = false;
      camera.far = 115;
      camera.updateProjectionMatrix();

      const s = simRef.current;
      s.colliders = buildCh2Colliders();
      s.bounds = CH2_BOUNDS;
      s.px = CH2_SPAWN.x;
      s.pz = CH2_SPAWN.z;
      s.yaw = 0;
      s.pitch = 0;
      s.prevYaw = 0;
      s.prevPitch = 0;
      s.kapitanWpIdx = 0;
      s.kapitanHeading = 0;
      s.triggeredCallouts = new Set<string>();
      s.bossDefeated = false;
      s.bossRoared = false;
      s.hasAntivirus = false;
      s.c4Planted = false;
      s.c4Timer = 35.0;
      s.c4LastBeepSec = 36;
      s.c4RumbleTimer = 3.5;
      s.victoryCinematic = 0;
      s.hasBossAlive = true;

      // Black-SWAT Kapitan (with visible green tactical laser!) + 2 SWAT Flankers
      const ch2Squad: {
        name: string;
        role: "kapitan" | "bravo1" | "bravo2";
        ox: number;
        oz: number;
      }[] = [
        { name: "Kapitan", role: "kapitan", ox: 0, oz: -3.2 },
        { name: "SWAT-1", role: "bravo1", ox: -2.0, oz: -1.4 },
        { name: "SWAT-2", role: "bravo2", ox: 2.0, oz: -1.4 },
      ];
      ch2Squad.forEach(({ name, role, ox, oz }) => {
        const rig = createOpsSoldier(role === "kapitan" ? "kapitan_swat" : "swat");
        const ax = s.px + ox;
        const az = s.pz + oz;
        rig.group.position.set(ax, 0, az);
        dynamicGroup.add(rig.group);
        s.allies.push({
          name,
          role,
          rig,
          x: ax,
          z: az,
          yaw: 0,
          ox,
          oz,
          fireCd: Math.random() * 0.3,
          flashTimer: 0,
          stuckOriginX: ax,
          stuckOriginZ: az,
          stuckElapsed: 0,
        });
      });

      CH2_FAST_ZOMBIES.forEach((pt) => spawnZombie("lab_fast", pt.x, pt.z));
      CH2_BARRELS.forEach((b) => spawnBarrel(b.x, b.y ?? 0, b.z));
      CH2_BONUS_PICKUPS.forEach((bp) => {
        const mesh = createPickupMesh(bp.kind);
        mesh.position.set(bp.x, 0, bp.z);
        dynamicGroup.add(mesh);
        s.pickups.push({
          id: s.nextEntityId++,
          kind: bp.kind,
          mesh,
          x: bp.x,
          z: bp.z,
          life: 600,
        });
      });
      spawnZombie("boss", CH2_BOSS_SPAWN.x, CH2_BOSS_SPAWN.z);
    };

    loadChapter1();

    const canvas = renderer.domElement;
    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === canvas);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (isTouchRef.current) return;
      const st = simRef.current.stage;
      if (st !== "ch1" && st !== "ch2") return;
      if (simRef.current.mapOpen || simRef.current.introTimer > 0) return;
      void unlockBaseSound();

      if (e.button === 0) {
        simRef.current.isMouseDown = true;
        simRef.current.isFiring = true;
        if (document.pointerLockElement !== canvas) {
          try {
            canvas.requestPointerLock?.();
          } catch {}
        }
      } else if (e.button === 2) {
        simRef.current.isAdsInput = true;
        setIsAds(true);
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        simRef.current.isMouseDown = false;
        simRef.current.isFiring = false;
      } else if (e.button === 2) {
        simRef.current.isAdsInput = false;
        setIsAds(false);
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (isTouchRef.current) return;
      const st = simRef.current.stage;
      if (st !== "ch1" && st !== "ch2") return;
      if (simRef.current.mapOpen || simRef.current.introTimer > 0) return;
      if (document.pointerLockElement === canvas || simRef.current.isMouseDown) {
        const sens = simRef.current.adsBlend > 0.4 ? 0.0015 : 0.0023;
        simRef.current.yaw -= e.movementX * sens;
        simRef.current.pitch = Math.max(
          -1.1,
          Math.min(1.1, simRef.current.pitch - e.movementY * sens * 0.92)
        );
      }
    };
    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      simRef.current.keys.add(e.code);
      const st = simRef.current.stage;
      if (st !== "ch1" && st !== "ch2") return;
      if (simRef.current.introTimer > 0) return;

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === "Digit1" && !e.repeat) switchWeapon("ar");
      if (e.code === "Digit2" && !e.repeat) switchWeapon("pistol");
      if (e.code === "Digit3" && !e.repeat) switchWeapon("sniper");
      if (e.code === "KeyR" && !e.repeat) simRef.current.pendingReload = true;
      if (e.code === "KeyG" && !e.repeat) simRef.current.pendingGrenade = true;
      if ((e.code === "KeyF" || e.code === "KeyE") && !e.repeat) {
        simRef.current.pendingInteract = true;
      }
      if (e.code === "KeyM" && !e.repeat && st === "ch1") {
        setMapOpen((m) => !m);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
    };
    const onBlur = () => {
      simRef.current.keys.clear();
      simRef.current.isMouseDown = false;
      simRef.current.isFiring = false;
      simRef.current.isAdsInput = false;
      setIsAds(false);
    };

    document.addEventListener("pointerlockchange", onPointerLockChange);
    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      const mob = Math.min(window.innerWidth, window.innerHeight) < 768 || isTouchRef.current;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.5 : 2));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    let lastUiSync = 0;
    let smokeAccum = 0;

    const killZombie = (zmb: OpsZombieEntity, killerLabel: string, byPlayer: boolean) => {
      const s = simRef.current;
      s.zombies = s.zombies.filter((z) => z.id !== zmb.id);
      zmb.rig.applyHitFlash(false);
      s.dyingZombies.push({
        rig: zmb.rig,
        x: zmb.x,
        y: zmb.y,
        z: zmb.z,
        timer: 0,
        duration: zmb.kind === "boss" ? 0.85 : 0.55,
      });

      s.kills += 1;
      setKills(s.kills);
      playZombieDefeat();
      pushKillFeed(killerLabel, byPlayer);
      spawnBurst(zmb.x, zmb.y + 1.0, zmb.z, zmb.kind === "boss" ? 18 : 8, "zombie");

      if (zmb.isRooftop) {
        s.rooftopKilled += 1;
        setRooftopCount({ killed: s.rooftopKilled, total: TOWER_B_ZOMBIES.length });
        if (s.rooftopKilled >= TOWER_B_ZOMBIES.length && s.towerPhase === "rooftop_clear") {
          s.towerPhase = "rooftop_ready";
          showRadio(tRef.current.games.zombieOps.radioCallouts.rooftopClear, true);
        }
      }

      if (zmb.kind === "boss") {
        s.bossDefeated = true;
        s.hasBossAlive = false;
        setBossHpRatio(0);
        showRadio("BRAVO-1: Mutant Boss yo‘q qilindi! Antivirusni oling!", true);
      }

      const r = Math.random();
      let dropKind: "ammo" | "grenade" | "medkit" | null = null;
      if (r < 0.3) dropKind = "ammo";
      else if (r < 0.54) dropKind = "grenade";
      else if (r < 0.74) dropKind = "medkit";
      if (dropKind && !zmb.isRooftop) {
        const mesh = createPickupMesh(dropKind);
        mesh.position.set(zmb.x, zmb.y, zmb.z);
        dynamicGroup.add(mesh);
        s.pickups.push({
          id: s.nextEntityId++,
          kind: dropKind,
          mesh,
          x: zmb.x,
          z: zmb.z,
          life: 26,
        });
      }
    };

    const detonateBarrel = (br: OpsBarrelEntity) => {
      const s = simRef.current;
      s.barrels = s.barrels.filter((b) => b.id !== br.id);
      dynamicGroup.remove(br.mesh);
      disposeObj(br.mesh);

      playGrenadeExplosion();
      s.shakeTimer = 0.45;
      s.shakeIntensity = 0.16;
      if (Math.hypot(br.x - s.px, br.z - s.pz) < 18) {
        setBoomFlash(true);
        window.setTimeout(() => setBoomFlash(false), 110);
      }

      const swMesh = new THREE.Mesh(shockGeo, shockMat);
      swMesh.rotation.x = -Math.PI / 2;
      swMesh.position.set(br.x, br.y + 0.16, br.z);
      dynamicGroup.add(swMesh);
      s.shockwaves.push({ mesh: swMesh, life: 0.4, maxLife: 0.4 });
      spawnBurst(br.x, br.y + 0.9, br.z, 22, "boom");

      // Thick dark-orange rising smoke column above barrel explosion
      for (let k = 0; k < 6; k++) {
        const sm = new THREE.Mesh(particleGeo, smokeMat);
        sm.position.set(
          br.x + (Math.random() - 0.5) * 0.8,
          br.y + 1.1 + k * 0.35,
          br.z + (Math.random() - 0.5) * 0.8
        );
        dynamicGroup.add(sm);
        s.particles.push({
          mesh: sm,
          vx: (Math.random() - 0.5) * 0.8,
          vy: 2.4 + Math.random() * 1.4,
          vz: (Math.random() - 0.5) * 0.8,
          life: 1.8,
          maxLife: 1.8,
          isSmoke: true,
        });
      }

      for (let j = s.zombies.length - 1; j >= 0; j--) {
        const zmb = s.zombies[j];
        if (Math.abs(zmb.y - br.y) < 3 && Math.hypot(zmb.x - br.x, zmb.z - br.z) <= 6.8) {
          zmb.hp -= 220;
          if (zmb.kind === "boss") {
            setBossHpRatio(Math.max(0, zmb.hp / zmb.maxHp));
          }
          if (zmb.hp <= 0) {
            killZombie(zmb, "Siz → Zombi [Bochka]", true);
          }
        }
      }
    };

    const fireFirstPersonShot = () => {
      const s = simRef.current;
      s.shotsFired += 1;
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
      const isSniper = s.weapon === "sniper";
      const spread = isSniper
        ? s.adsBlend > 0.5
          ? 0.0004
          : 0.015
        : s.adsBlend > 0.5
        ? 0.0028
        : 0.022;
      forward.x += (Math.random() - 0.5) * spread;
      forward.y += (Math.random() - 0.5) * spread;
      forward.z += (Math.random() - 0.5) * spread;
      forward.normalize();

      const origin = camera.position.clone();
      let bestDist = isSniper ? 96 : 48;
      let hitZ: OpsZombieEntity | null = null;
      let hitBarrel: OpsBarrelEntity | null = null;

      for (let i = 0; i < s.barrels.length; i++) {
        const br = s.barrels[i];
        const toB = new THREE.Vector3(br.x - origin.x, br.y + 0.62 - origin.y, br.z - origin.z);
        const proj = toB.dot(forward);
        if (proj < 0.3 || proj > bestDist) continue;
        const closest = origin.clone().addScaledVector(forward, proj);
        const perp = closest.distanceTo(new THREE.Vector3(br.x, br.y + 0.62, br.z));
        if (perp <= 0.62) {
          const skipWalls = s.playerY > 40 && br.y > 40;
          if (skipWalls || !hasOpsWallBetween(s.px, s.pz, br.x, br.z, s.colliders)) {
            bestDist = proj;
            hitBarrel = br;
            hitZ = null;
          }
        }
      }

      for (let i = 0; i < s.zombies.length; i++) {
        const zmb = s.zombies[i];
        const hitRad = zmb.kind === "boss" ? 0.95 : isSniper ? 0.72 : 0.62;
        const targetY = zmb.y + (zmb.kind === "boss" ? 1.55 : 1.08);
        const toZ = new THREE.Vector3(zmb.x - origin.x, targetY - origin.y, zmb.z - origin.z);
        const proj = toZ.dot(forward);
        if (proj < 0.3 || proj > bestDist) continue;
        const closest = origin.clone().addScaledVector(forward, proj);
        const perp = closest.distanceTo(new THREE.Vector3(zmb.x, targetY, zmb.z));
        if (perp <= hitRad) {
          const skipWalls = s.playerY > 40 && zmb.y > 40;
          if (skipWalls || !hasOpsWallBetween(s.px, s.pz, zmb.x, zmb.z, s.colliders)) {
            bestDist = proj;
            hitZ = zmb;
            hitBarrel = null;
          }
        }
      }

      const muzzleOffset =
        s.adsBlend > 0.5
          ? new THREE.Vector3(0, -0.075, -0.82)
          : new THREE.Vector3(0.22, -0.18, -0.92);
      const muzzleWorld = muzzleOffset.applyMatrix4(camera.matrixWorld);
      const endWorld = origin.clone().addScaledVector(forward, bestDist);
      spawnTracer(
        muzzleWorld.x,
        muzzleWorld.y,
        muzzleWorld.z,
        endWorld.x,
        endWorld.y,
        endWorld.z,
        true,
        isSniper
      );

      spawnShellCasing();

      // Tactile recoil + upward muzzle climb + dynamic crosshair expand
      const kickPitch = isSniper
        ? s.adsBlend > 0.5
          ? 0.028
          : 0.036
        : s.adsBlend > 0.5
        ? 0.0075
        : 0.015;
      s.pitch = Math.min(1.1, s.pitch + kickPitch);
      s.yaw += (Math.random() - 0.5) * (isSniper ? 0.009 : 0.005);
      s.spreadBoost = Math.min(18, s.spreadBoost + (isSniper ? 14 : 7));
      s.shakeTimer = Math.max(s.shakeTimer, isSniper ? 0.12 : 0.045);
      s.shakeIntensity = Math.max(s.shakeIntensity, isSniper ? 0.075 : 0.035);

      if (s.weapon === "ar") {
        playZombieGunshot(false);
      } else if (s.weapon === "sniper") {
        playSniperShot();
      } else {
        playPistolShot();
      }

      if (hitBarrel) {
        s.shotsHit += 1;
        triggerHitMarker(true);
        detonateBarrel(hitBarrel);
      } else if (hitZ) {
        s.shotsHit += 1;
        const dmg = isSniper ? 185 : s.weapon === "ar" ? (s.adsBlend > 0.5 ? 42 : 35) : 50;
        hitZ.hp -= dmg;
        if (hitZ.kind === "boss") {
          setBossHpRatio(Math.max(0, hitZ.hp / hitZ.maxHp));
        }

        spawnBurst(endWorld.x, Math.max(hitZ.y + 0.5, endWorld.y), endWorld.z, 6, "impact");
        const kbMag = hitZ.kind === "boss" ? 0.06 : isSniper ? 0.45 : 0.24;
        const dx = hitZ.x - s.px;
        const dz = hitZ.z - s.pz;
        const dl = Math.max(0.1, Math.hypot(dx, dz));
        hitZ.kbX = (dx / dl) * kbMag;
        hitZ.kbZ = (dz / dl) * kbMag;
        hitZ.staggerTimer = 0.22;
        hitZ.hitFlashTimer = 0.11;
        hitZ.rig.applyHitFlash(true);

        if (hitZ.hp <= 0) {
          triggerHitMarker(true);
          killZombie(
            hitZ,
            `Siz → Zombi [${
              isSniper ? "Snayper" : s.weapon === "ar" ? "AR" : "Pistolet"
            }]`,
            true
          );
        } else {
          playZombieFleshHit();
          triggerHitMarker(false);
        }
      }
    };

    let disposed = false;

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const s = simRef.current;

      try {
        if (s.requestChapter === "ch1") {
          s.requestChapter = null;
          loadChapter1();
        } else if (s.requestChapter === "ch2") {
          s.requestChapter = null;
          loadChapter2();
        }

      // World ambient animations (rotors, patrol heli, radar, jet strobes, base patrols, searchlights, flames, lamps)
      if (worldHandles) {
        const rSpd = s.stage === "victory" ? 26 : 13;
        worldHandles.mainRotor.rotation.y += dt * rSpd;
        worldHandles.tailRotor.rotation.x += dt * rSpd * 1.4;
        if (worldHandles.radarDish) {
          worldHandles.radarDish.rotation.y += dt * 1.35;
        }
        worldHandles.jetStrobes.forEach((st, idx) => {
          st.visible = Math.sin(now * 0.008 + idx * 1.1) > 0.2;
        });
        if (worldHandles.briefingRing) {
          const pulse = 1 + Math.sin(now * 0.006) * 0.08;
          worldHandles.briefingRing.scale.setScalar(pulse);
        }
        if (worldHandles.patrolHeli) {
          const ph = worldHandles.patrolHeli;
          ph.mainRotor.rotation.y += dt * 22;
          ph.tailRotor.rotation.x += dt * 30;
          const ang = now * 0.00028;
          const nx = Math.cos(ang) * 44;
          const nz = -170 + Math.sin(ang) * 40;
          const vx = -Math.sin(ang) * 44;
          const vz = Math.cos(ang) * 40;
          ph.group.position.set(nx, 24 + Math.sin(now * 0.0014) * 1.2, nz);
          ph.group.rotation.y = Math.atan2(vx, vz);
          ph.group.rotation.x = 0.09;
        }
        worldHandles.basePatrols.forEach((bp) => {
          const target = bp.points[bp.wpIdx];
          const dx = target.x - bp.x;
          const dz = target.z - bp.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.2) {
            bp.wpIdx = (bp.wpIdx + 1) % bp.points.length;
          } else {
            const pSpd = 2.4;
            bp.x += (dx / dist) * pSpd * dt;
            bp.z += (dz / dist) * pSpd * dt;
            bp.rig.group.position.set(bp.x, 0.1, bp.z);
            bp.rig.group.rotation.y = Math.atan2(-dx, -dz);
            bp.rig.animateWalk(dt, true);
          }
        });
        if (worldHandles.antivirusCapsule) {
          worldHandles.antivirusCapsule.rotation.y += dt * 1.8;
        }
        worldHandles.searchlights.forEach((sl, idx) => {
          sl.rotation.y = Math.sin(now * 0.00095 + idx * 1.9) * 0.85;
        });
        worldHandles.fireLights.forEach((fl, idx) => {
          fl.intensity = 3.8 + Math.sin(now * 0.017 + idx * 3.1) * 1.4;
        });
        worldHandles.fireSprites.forEach((fg, idx) => {
          const sy = 0.85 + Math.abs(Math.sin(now * 0.02 + idx * 2.2)) * 0.45;
          const sx = 0.9 + Math.cos(now * 0.016 + idx * 1.7) * 0.14;
          fg.scale.set(sx, sy, sx);
        });
        worldHandles.flareBeams.forEach((fb, idx) => {
          const m = fb.material as THREE.MeshBasicMaterial;
          m.opacity = 0.25 + 0.14 * Math.sin(now * 0.008 + idx);
        });
        worldHandles.streetLamps.forEach((sl) => {
          if (sl.broken) {
            const pulse = Math.sin(now * 0.001 * sl.flickerSpeed + sl.phase);
            const on = pulse > -0.25;
            sl.bulbMat.color.set(on ? "#fb923c" : "#18181b");
            sl.poolMat.opacity = on ? 0.13 : 0.02;
          }
        });
        worldHandles.emergencyLights.forEach((pl, idx) => {
          const urgent = s.c4Planted;
          const wave = urgent
            ? 0.3 + 0.7 * Math.abs(Math.sin(now * 0.014 + idx))
            : 0.55 + 0.45 * Math.sin(now * 0.006 + idx * 1.7);
          pl.intensity = (urgent ? 5.6 : 4.2) * wave;
          if (urgent) pl.color.set("#EF4444");
          if (worldHandles?.emergencyMeshes[idx]) {
            worldHandles.emergencyMeshes[idx].emissiveIntensity = 0.7 + wave;
            if (urgent) worldHandles.emergencyMeshes[idx].emissive.set("#EF4444");
          }
        });
        worldHandles.labFluorescents?.forEach((fl) => {
          if (s.c4Planted) {
            const alarm = 0.25 + 0.75 * Math.abs(Math.sin(now * 0.013 + fl.phase));
            fl.mat.emissive.set("#ef4444");
            fl.mat.emissiveIntensity = 0.6 + alarm * 1.4;
            if (fl.light) {
              fl.light.color.set("#ef4444");
              fl.light.intensity = alarm * 3.2;
            }
          } else {
            const flicker = Math.sin(now * 0.011 + fl.phase) * Math.sin(now * 0.029 + fl.phase);
            const on = flicker > -0.65;
            fl.mat.emissive.set(fl.baseColor);
            fl.mat.emissiveIntensity = on ? 1.55 : 0.38;
            if (fl.light) {
              fl.light.color.set(fl.baseColor);
              fl.light.intensity = on ? 2.3 : 0.55;
            }
          }
        });
        worldHandles.rotatingBeacons?.forEach((rb) => {
          rb.rotation.y += dt * (s.c4Planted ? 7.8 : 3.2);
        });
        if (worldHandles.c4BeaconGroup) {
          worldHandles.c4BeaconGroup.visible = s.stage === "ch2" && !s.c4Planted;
          const pulse = 1 + Math.sin(now * 0.008) * 0.12;
          worldHandles.c4BeaconGroup.scale.set(pulse, 1, pulse);
        }
        if (worldHandles.extractBeacon) {
          worldHandles.extractBeacon.visible = s.stage === "ch2" && s.c4Planted;
          const ep = 1 + Math.sin(now * 0.009) * 0.1;
          worldHandles.extractBeacon.scale.set(ep, 1, ep);
        }
        worldHandles.emergencyArrows.forEach((ea, idx) => {
          ea.visible = s.c4Planted;
          if (s.c4Planted) {
            const ap = 1.0 + Math.max(0, Math.sin(now * 0.015 - idx * 0.8)) * 0.25;
            ea.scale.setScalar(ap);
          }
        });
        worldHandles.towerBeacons.forEach((tb, idx) => {
          tb.visible = Math.sin(now * 0.006 + idx * 0.7) > 0.1;
        });
        worldHandles.policeBeacons.forEach((pb) => {
          const fl = Math.sin(now * 0.016 + pb.phase) > 0;
          pb.redMat.color.set(fl ? "#ef4444" : "#27272a");
          pb.blueMat.color.set(!fl ? "#3b82f6" : "#27272a");
        });
      }

      // Floating Ash / Dust Embers + Distant War Sky Flash & Boom Echo (Ch1)
      if (s.stage === "ch1") {
        const posAttr = emberGeo.getAttribute("position") as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < emberCount; i++) {
          const v = emberVelocities[i];
          let ex = arr[i * 3] + v.vx * dt;
          let ey = arr[i * 3 + 1] + v.vy * dt;
          let ez = arr[i * 3 + 2] + v.vz * dt;
          if (ey > 7.5) ey = 0.3;
          if (ex - s.px > 24) ex -= 48;
          if (ex - s.px < -24) ex += 48;
          if (ez - s.pz > 24) ez -= 48;
          if (ez - s.pz < -24) ez += 48;
          arr[i * 3] = ex;
          arr[i * 3 + 1] = ey;
          arr[i * 3 + 2] = ez;
        }
        posAttr.needsUpdate = true;

        s.distantBoomTimer -= dt;
        if (s.distantBoomTimer <= 0) {
          s.distantBoomTimer = 14 + Math.random() * 10;
          s.skyFlashTimer = 0.28;
          playDistantBoom();
        }
        if (s.skyFlashTimer > 0) {
          s.skyFlashTimer = Math.max(0, s.skyFlashTimer - dt);
          const f = s.skyFlashTimer / 0.28;
          hemi.intensity = 0.65 + f * 0.9;
          scene.background = new THREE.Color("#10182b").lerp(
            new THREE.Color("#3b4d78"),
            f * 0.65
          );
        } else {
          hemi.intensity = 0.65;
          if (scene.background instanceof THREE.Color) scene.background.set("#10182b");
        }

        smokeAccum += dt;
        if (smokeAccum > 0.24) {
          smokeAccum = 0;
          CH1_BURNING_CARS.forEach((c) => {
            if (!c.burning) return;
            if (Math.hypot(c.x - s.px, c.z - s.pz) < 62) {
              const sm = new THREE.Mesh(particleGeo, smokeMat);
              sm.position.set(
                c.x + (Math.random() - 0.5) * 0.55,
                1.35,
                c.z + (Math.random() - 0.5) * 0.55
              );
              dynamicGroup.add(sm);
              s.particles.push({
                mesh: sm,
                vx: (Math.random() - 0.5) * 0.65,
                vy: 1.9 + Math.random() * 1.2,
                vz: (Math.random() - 0.5) * 0.65,
                life: 1.35,
                maxLife: 1.35,
                isSmoke: true,
              });
            }
          });
        }
      }

      if (s.stage === "victory" && worldHandles) {
        worldHandles.heliGroup.position.y += dt * 3.5;
        worldHandles.heliGroup.position.z += dt * 2.0;
        worldHandles.heliGroup.rotation.x = -0.08;
      }

      const isActive = s.stage === "ch1" || s.stage === "ch2";

      if (isActive) {
        // 2.5s Mission-Intro Camera Sweep behind Kapitan
        if (s.introTimer > 0 && s.stage === "ch1") {
          s.introTimer = Math.max(0, s.introTimer - dt);
          if (s.introTimer === 0) setIntroActive(false);

          const kap = s.allies.find((a) => a.role === "kapitan");
          const p = 1 - s.introTimer / 2.5;
          const ease = p * p * (3 - 2 * p);
          const startPos = new THREE.Vector3(
            (kap?.x ?? 0) + 1.5,
            2.25,
            (kap?.z ?? 92) + 4.2
          );
          const endPos = new THREE.Vector3(s.px, 1.65, s.pz);
          camera.position.lerpVectors(startPos, endPos, ease);
          const lookTarget = new THREE.Vector3(0, 1.45, 58).lerp(
            new THREE.Vector3(s.px, 1.65, s.pz - 12),
            ease
          );
          camera.lookAt(lookTarget);
          viewModel.root.visible = false;
        } else if (s.towerPhase === "elevator" && s.stage === "ch1") {
          // 4.5s Elevator Ride up to 16th-floor Rooftop!
          s.totalPlayMs += dt * 1000;
          s.elevatorTimer += dt;
          const p = Math.min(1, s.elevatorTimer / 4.5);
          const fl = Math.min(16, Math.max(1, 1 + Math.floor(p * 15)));
          if (fl !== s.elevatorLastFloor) {
            s.elevatorLastFloor = fl;
            setElevatorFloor(fl);
            playElevatorHumTick(fl);
            if (fl === 3) {
              playZombieDoorBang();
              showRadio(tRef.current.games.zombieOps.radioCallouts.elevator1, true);
            } else if (fl === 6 || fl === 11) {
              playZombieDoorBang();
            } else if (fl === 9) {
              showRadio(tRef.current.games.zombieOps.radioCallouts.elevator2, true);
            }
          }
          const vib = (Math.random() - 0.5) * 0.03;
          camera.position.set(
            TOWER_A_ELEVATOR_POS.x + vib,
            1.65 + vib,
            TOWER_A_ELEVATOR_POS.z
          );
          camera.rotation.order = "YXZ";
          camera.rotation.set(s.pitch, s.yaw, 0);
          viewModel.root.visible = true;

          if (p >= 1) {
            setElevatorFloor(null);
            s.towerPhase = "rooftop_grapple";
            s.grappleTimer = 0;
            s.px = TOWER_A_ROOF_SPAWN.x;
            s.playerY = TOWER_HEIGHT;
            s.pz = TOWER_A_ROOF_SPAWN.z;
            s.yaw = -Math.PI / 2;
            s.pitch = -0.04;
            s.bounds = TOWER_A_ROOF_BOUNDS;
            s.colliders = [];
            s.rooftopKilled = 0;
            setRooftopCount({ killed: 0, total: TOWER_B_ZOMBIES.length });
            // Clear ground horde left behind & move squad up to Tower A rooftop!
            s.zombies.forEach((z) => {
              dynamicGroup.remove(z.rig.group);
              disposeObj(z.rig.group);
            });
            s.zombies = [];
            s.allies.forEach((a, idx) => {
              a.x = TOWER_A_ANCHOR.x - 0.8 - idx * 1.4;
              a.z = TOWER_A_ANCHOR.z + (idx === 0 ? 0 : idx === 1 ? -2.2 : 2.2);
              a.rig.group.position.set(a.x, TOWER_HEIGHT, a.z);
              a.rig.group.rotation.y = -Math.PI / 2;
            });
            // Spawn 8 Rooftop Zombies across the gap on Tower B!
            TOWER_B_ZOMBIES.forEach((rz) =>
              spawnZombie("lab_fast", rz.x, rz.z, undefined, {
                y: TOWER_HEIGHT,
                hpOverride: rz.armor ? 220 : 120,
                isRooftop: true,
                speedOverride: rz.armor ? 2.8 : 2.1,
              })
            );
            playGrappleLaunch();
          }
        } else if (s.towerPhase === "zipline" && s.stage === "ch1") {
          // 2.4s Zipline Glide across the 32.6m abyss 48m above burning night city!
          s.totalPlayMs += dt * 1000;
          s.ziplineTimer += dt;
          playZiplineLoopTick();
          const p = Math.min(1, s.ziplineTimer / 2.4);
          const ease = p * p * (3 - 2 * p);
          s.px = THREE.MathUtils.lerp(TOWER_A_ANCHOR.x, TOWER_B_ANCHOR.x, ease);
          s.pz = THREE.MathUtils.lerp(TOWER_A_ANCHOR.z, TOWER_B_ANCHOR.z, ease);
          s.playerY = TOWER_HEIGHT + 0.35 - Math.sin(p * Math.PI) * 0.4;
          camera.position.set(s.px, s.playerY + 1.55, s.pz);
          camera.rotation.order = "YXZ";
          camera.rotation.set(s.pitch, s.yaw, 0);
          viewModel.root.visible = false;

          if (p >= 1) {
            s.towerPhase = "tower_b";
            s.playerY = TOWER_HEIGHT;
            s.bounds = TOWER_B_ROOF_BOUNDS;
            s.colliders = [];
            setRooftopCount(null);
            s.allies.forEach((a, idx) => {
              a.x = TOWER_B_ANCHOR.x + 1.2 + idx * 1.1;
              a.z = TOWER_B_ANCHOR.z + (idx === 0 ? 0 : idx === 1 ? -2.0 : 2.0);
              a.rig.group.position.set(a.x, TOWER_HEIGHT, a.z);
            });
            showRadio(tRef.current.games.zombieOps.radioCallouts.descendNow, true);
          }
        } else {
          const isSniperScoped = s.weapon === "sniper" && s.adsBlend > 0.65;
          viewModel.root.visible = !isSniperScoped;
          s.totalPlayMs += dt * 1000;

          // 1. Movement & Tactical Sprint & ADS / Sniper Scope Zoom
          const fx = -Math.sin(s.yaw);
          const fz = -Math.cos(s.yaw);
          const rx = Math.cos(s.yaw);
          const rz = -Math.sin(s.yaw);

          let fwd = s.joyY;
          let right = s.joyX;
          if (!s.mapOpen) {
            if (s.keys.has("KeyW") || s.keys.has("ArrowUp")) fwd += 1;
            if (s.keys.has("KeyS") || s.keys.has("ArrowDown")) fwd -= 1;
            if (s.keys.has("KeyD") || s.keys.has("ArrowRight")) right += 1;
            if (s.keys.has("KeyA") || s.keys.has("ArrowLeft")) right -= 1;
          }

          const mag = Math.hypot(fwd, right);
          if (mag > 1) {
            fwd /= mag;
            right /= mag;
          }

          const adsActive = s.isAdsInput || s.mobileAdsToggle;
          s.adsBlend += ((adsActive ? 1 : 0) - s.adsBlend) * Math.min(1, dt * 16);

          const sprint =
            !adsActive &&
            mag > 0.25 &&
            (s.keys.has("ShiftLeft") ||
              s.keys.has("ShiftRight") ||
              Math.hypot(s.joyX, s.joyY) > 0.84);
          const speed = adsActive ? (s.weapon === "sniper" ? 3.2 : 4.0) : sprint ? 8.2 : 5.7;

          if (mag > 0.03) {
            const res = resolveOpsCollision(
              s.px + (fx * fwd + rx * right) * speed * dt,
              s.pz + (fz * fwd + rz * right) * speed * dt,
              0.46,
              s.colliders,
              s.bounds
            );
            s.px = res.x;
            s.pz = res.z;
            s.walkPhase += dt * (sprint ? 12.5 : 8.5);
          }

          s.spreadBoost = Math.max(0, s.spreadBoost - dt * 28);

          const adsTargetFov =
            s.weapon === "sniper" ? 18 : s.weapon === "ar" ? 48 : 54;
          const targetFov =
            s.adsBlend > 0.05
              ? THREE.MathUtils.lerp(70, adsTargetFov, s.adsBlend)
              : sprint
              ? 76
              : 70;
          if (Math.abs(camera.fov - targetFov) > 0.15) {
            camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 12);
            camera.updateProjectionMatrix();
          }

          const heliTarget = s.stage === "ch1" ? CH1_HELI_POS : CH2_HELI_POS;
          const dh = Math.hypot(s.px - heliTarget.x, s.pz - heliTarget.z);
          if (dh < 22) playHeliRotorTick(1 - dh / 22);

          // 2. Reload & Shoot
          if (s.pendingReload && s.reloadingTimer <= 0) {
            if (s.weapon === "ar" && s.arMag < 30 && s.arReserve > 0) {
              s.reloadTotal = 0.9;
              s.reloadingTimer = 0.9;
              setReloading(true);
              playZombieReload();
            } else if (s.weapon === "sniper" && s.sniperMag < 5 && s.sniperReserve > 0) {
              s.reloadTotal = 1.35;
              s.reloadingTimer = 1.35;
              setReloading(true);
              playZombieReload();
            } else if (s.weapon === "pistol" && s.pistolMag < 12) {
              s.reloadTotal = 0.65;
              s.reloadingTimer = 0.65;
              setReloading(true);
              playZombieReload();
            }
          }
          s.pendingReload = false;

          if (s.reloadingTimer > 0) {
            s.reloadingTimer -= dt;
            if (s.reloadingTimer <= 0) {
              s.reloadingTimer = 0;
              if (s.weapon === "ar") {
                const take = Math.min(30 - s.arMag, s.arReserve);
                s.arMag += take;
                s.arReserve -= take;
                setArMag(s.arMag);
                setArReserve(s.arReserve);
              } else if (s.weapon === "sniper") {
                const take = Math.min(5 - s.sniperMag, s.sniperReserve);
                s.sniperMag += take;
                s.sniperReserve -= take;
                setSniperMag(s.sniperMag);
                setSniperReserve(s.sniperReserve);
              } else {
                s.pistolMag = 12;
                setPistolMag(12);
              }
              setReloading(false);
            }
          }

          s.fireCd = Math.max(0, s.fireCd - dt);
          if (s.isFiring && s.fireCd <= 0 && s.reloadingTimer <= 0 && !s.mapOpen) {
            if (s.weapon === "ar") {
              if (s.arMag > 0) {
                s.arMag -= 1;
                setArMag(s.arMag);
                s.fireCd = 0.11;
                s.flashTimer = 0.04;
                s.recoil = 0.09;
                fireFirstPersonShot();
                if (s.arMag === 0 && s.arReserve > 0) {
                  s.reloadTotal = 0.9;
                  s.reloadingTimer = 0.9;
                  setReloading(true);
                  playZombieReload();
                }
              } else if (s.arReserve > 0) {
                s.reloadTotal = 0.9;
                s.reloadingTimer = 0.9;
                setReloading(true);
                playZombieReload();
              } else {
                switchWeapon("pistol");
              }
            } else if (s.weapon === "sniper") {
              if (s.sniperMag > 0) {
                s.sniperMag -= 1;
                setSniperMag(s.sniperMag);
                s.fireCd = 0.85;
                s.flashTimer = 0.045;
                s.recoil = 0.16;
                fireFirstPersonShot();
                if (s.sniperMag === 0 && s.sniperReserve > 0) {
                  s.reloadTotal = 1.35;
                  s.reloadingTimer = 1.35;
                  setReloading(true);
                  playZombieReload();
                }
              } else if (s.sniperReserve > 0) {
                s.reloadTotal = 1.35;
                s.reloadingTimer = 1.35;
                setReloading(true);
                playZombieReload();
              } else {
                switchWeapon("ar");
              }
            } else if (s.pistolMag > 0) {
              s.pistolMag -= 1;
              setPistolMag(s.pistolMag);
              s.fireCd = 0.22;
              s.flashTimer = 0.04;
              s.recoil = 0.1;
              fireFirstPersonShot();
              if (s.pistolMag === 0) {
                s.reloadTotal = 0.65;
                s.reloadingTimer = 0.65;
                setReloading(true);
                playZombieReload();
              }
            }
          }

          // Weapon Kinematics: Figure-8 bobbing, look sway lag, star flash + light, mag-drop reload
          viewModel.arGroup.visible = s.weapon === "ar";
          viewModel.pistolGroup.visible = s.weapon === "pistol";
          viewModel.sniperGroup.visible = s.weapon === "sniper";
          s.flashTimer = Math.max(0, s.flashTimer - dt);
          const flashOn = s.flashTimer > 0;
          viewModel.flashGroup.visible = flashOn && !isSniperScoped;
          viewModel.flashGroup.rotation.z += dt * 45;
          viewModel.muzzleLight.intensity = flashOn ? 10.5 : 0;

          s.recoil = Math.max(0, s.recoil - dt * 0.72);

          const dyaw = s.yaw - s.prevYaw;
          const dpitch = s.pitch - s.prevPitch;
          s.prevYaw = s.yaw;
          s.prevPitch = s.pitch;
          s.swayX += (THREE.MathUtils.clamp(dyaw * 0.5, -0.025, 0.025) - s.swayX) * Math.min(1, dt * 10);
          s.swayY += (THREE.MathUtils.clamp(dpitch * 0.5, -0.022, 0.022) - s.swayY) * Math.min(1, dt * 10);

          const isMoving = mag > 0.05;
          const fig8X = isMoving && s.adsBlend < 0.3 ? Math.sin(s.walkPhase) * 0.011 : 0;
          const fig8Y =
            isMoving && s.adsBlend < 0.3 ? Math.abs(Math.cos(s.walkPhase)) * 0.012 : 0;

          let reloadDip = 0;
          let reloadTiltZ = 0;
          if (s.reloadingTimer > 0) {
            const p = 1 - s.reloadingTimer / Math.max(0.1, s.reloadTotal);
            const drop = Math.sin(p * Math.PI);
            reloadDip = -0.06 * drop;
            reloadTiltZ = 0.42 * drop;
            viewModel.arMag.position.y = -0.105 - drop * 0.16;
            viewModel.pistolMag.position.y = -0.088 - drop * 0.14;
            viewModel.sniperMag.position.y = -0.068 - drop * 0.16;
          } else {
            viewModel.arMag.position.y = -0.105;
            viewModel.pistolMag.position.y = -0.088;
            viewModel.sniperMag.position.y = -0.068;
          }

          const hipX = 0.24;
          const hipY = -0.22;
          const hipZ = -0.42;
          const adsX = 0.0;
          const adsY = s.weapon === "ar" ? -0.094 : -0.07;
          const adsZ = -0.32;

          const sprintTiltZ = sprint ? 0.28 : 0;
          const sprintTiltX = sprint ? -0.18 : 0;

          viewModel.root.position.set(
            THREE.MathUtils.lerp(hipX, adsX, s.adsBlend) + fig8X + s.swayX * (1 - s.adsBlend * 0.7),
            THREE.MathUtils.lerp(hipY, adsY, s.adsBlend) + fig8Y + reloadDip + s.swayY * (1 - s.adsBlend * 0.7),
            THREE.MathUtils.lerp(hipZ, adsZ, s.adsBlend) + s.recoil * (1 - s.adsBlend * 0.45)
          );
          viewModel.root.rotation.set(
            s.recoil * 1.45 + (s.reloadingTimer > 0 ? -0.24 : sprintTiltX),
            s.swayX * 0.4,
            sprintTiltZ * (1 - s.adsBlend) + reloadTiltZ
          );

          // 3. Grenades
          if (s.pendingGrenade) {
            s.pendingGrenade = false;
            if (s.grenades > 0) {
              s.grenades -= 1;
              setGrenades(s.grenades);
              const tx = s.px + fx * 7.6;
              const tz = s.pz + fz * 7.6;
              const mesh = new THREE.Mesh(grenadeGeo, grenadeMat);
              mesh.position.set(s.px, s.playerY + 1.4, s.pz);
              dynamicGroup.add(mesh);
              const ring = new THREE.Mesh(ringGeo, ringMat);
              ring.rotation.x = -Math.PI / 2;
              ring.position.set(tx, s.playerY + 0.12, tz);
              dynamicGroup.add(ring);
              s.grenadesActive.push({
                mesh,
                ring,
                sx: s.px,
                sz: s.pz,
                tx,
                tz,
                elapsed: 0,
                duration: 0.55,
              });
            }
          }

          // 4. Chapter 1 Ambushes, 16-Story Set-Piece Interactions & Airbase FOB Trigger
          if (s.stage === "ch1") {
            if (!s.sirenPlayed && s.totalPlayMs > 3000) {
              s.sirenPlayed = true;
              playDistantSiren();
            }

            // Rooftop Grapple Bolt Launch sequence (1.6s)
            if (s.towerPhase === "rooftop_grapple") {
              s.grappleTimer += dt;
              const gp = Math.min(1, s.grappleTimer / 1.4);
              if (gp >= 0.4 && worldHandles?.grappleCable && !worldHandles.grappleCable.visible) {
                worldHandles.grappleCable.visible = true;
                spawnBurst(TOWER_B_ANCHOR.x, TOWER_HEIGHT + 1.1, TOWER_B_ANCHOR.z, 10, "boom");
                showRadio(tRef.current.games.zombieOps.radioCallouts.grappleAttached, true);
              }
              if (gp >= 1) {
                s.towerPhase = "rooftop_clear";
              }
            }

            // Interactive [E] prompts in Ch1 (Elevator / Zipline / Hatch)
            let nextCh1Prompt: string | null = null;
            const nearTowerALobbyOrMouth =
              s.playerY < 10 &&
              s.px >= -30.5 &&
              s.px <= -13.5 &&
              s.pz >= -65.0 &&
              s.pz <= -33.5;
            if (
              (s.towerPhase === "horde" || s.towerPhase === "lobby" || s.towerPhase === "none") &&
              nearTowerALobbyOrMouth
            ) {
              s.towerPhase = "lobby";
              nextCh1Prompt = tRef.current.games.zombieOps.elevatorPrompt;
            } else if (
              s.towerPhase === "rooftop_ready" &&
              Math.hypot(s.px - TOWER_A_ANCHOR.x, s.pz - TOWER_A_ANCHOR.z) < 3.6
            ) {
              nextCh1Prompt = tRef.current.games.zombieOps.ziplinePrompt;
            } else if (
              s.towerPhase === "tower_b" &&
              Math.hypot(s.px - TOWER_B_HATCH.x, s.pz - TOWER_B_HATCH.z) < 3.6
            ) {
              nextCh1Prompt = tRef.current.games.zombieOps.hatchPrompt;
            }
            if (lastCh1PromptRef.current !== nextCh1Prompt) {
              lastCh1PromptRef.current = nextCh1Prompt;
              setCh1Prompt(nextCh1Prompt);
            }

            if (s.pendingInteract) {
              s.pendingInteract = false;
              if (nextCh1Prompt === tRef.current.games.zombieOps.elevatorPrompt) {
                s.towerPhase = "elevator";
                s.elevatorTimer = 0;
                s.elevatorLastFloor = 1;
                setElevatorFloor(1);
                lastCh1PromptRef.current = null;
                setCh1Prompt(null);
                // Pull player & teammates cleanly inside the elevator cabin so squad never soft-locks
                s.px = TOWER_A_ELEVATOR_POS.x;
                s.pz = TOWER_A_ELEVATOR_POS.z;
                s.allies.forEach((a, idx) => {
                  a.x = TOWER_A_ELEVATOR_POS.x + (idx === 0 ? 0 : idx === 1 ? -1.1 : 1.1);
                  a.z = TOWER_A_ELEVATOR_POS.z + (idx === 0 ? -0.9 : 0.7);
                  a.rig.group.position.set(a.x, 0, a.z);
                });
                if (worldHandles?.elevatorDoor) worldHandles.elevatorDoor.visible = true;
                playElevatorDoorSlam();
              } else if (nextCh1Prompt === tRef.current.games.zombieOps.ziplinePrompt) {
                s.towerPhase = "zipline";
                s.ziplineTimer = 0;
                lastCh1PromptRef.current = null;
                setCh1Prompt(null);
              } else if (nextCh1Prompt === tRef.current.games.zombieOps.hatchPrompt) {
                // Rapid descent back to Tower B rear ground exit!
                lastCh1PromptRef.current = null;
                setCh1Prompt(null);
                setHatchFade(true);
                playPickupChime();
                s.towerPhase = "done";
                s.playerY = 0;
                s.px = TOWER_B_EXIT_POS.x;
                s.pz = TOWER_B_EXIT_POS.z;
                s.yaw = 0;
                s.bounds = CH1_BOUNDS;
                s.colliders = buildCh1Colliders();
                s.kapitanWpIdx = 10; // wp10_exit -> Shifoxona -> Blokpost -> Airbase!
                s.allies.forEach((a, idx) => {
                  a.x = TOWER_B_EXIT_POS.x + (idx === 0 ? 0 : idx === 1 ? -2.2 : 2.2);
                  a.z = TOWER_B_EXIT_POS.z - 2.0;
                  a.rig.group.position.set(a.x, 0, a.z);
                });
                window.setTimeout(() => setHatchFade(false), 750);
              }
            }

            CH1_AMBUSHES.forEach((amb) => {
              if (
                !s.triggeredAmbushes.has(amb.id) &&
                Math.hypot(s.px - amb.centerX, s.pz - amb.centerZ) <= amb.triggerDist
              ) {
                s.triggeredAmbushes.add(amb.id);
                amb.spawns.forEach((pt) => spawnZombie("normal", pt.x, pt.z, amb.id));
              }
            });

            const activeAmbushFight = s.zombies.some(
              (z) => z.ambushId && Math.hypot(z.x - s.px, z.z - s.pz) < 24
            );
            if (activeAmbushFight) {
              playTacticalPulse(false);
            }

            const insideBase = s.pz <= CH1_BASE_ENTRY_Z && Math.abs(s.px) <= 60;
            if (insideBase) {
              playAirbaseHumTick();
            }

            if (Math.hypot(s.px - CH1_BRIEFING_POS.x, s.pz - CH1_BRIEFING_POS.z) <= 4.6) {
              if (document.pointerLockElement) document.exitPointerLock?.();
              playPickupChime();
              s.stage = "base_transition";
              setStage("base_transition");
            }
          }

          // 5. Chapter 2 Interactions (Boss, Antivirus, C4, Extraction)
          if (s.stage === "ch2") {
            if (s.c4Planted) playTacticalPulse(true);

            let nextPrompt: string | null = null;
            if (
              !s.hasAntivirus &&
              Math.hypot(s.px - CH2_ANTIVIRUS_POS.x, s.pz - CH2_ANTIVIRUS_POS.z) < 2.8
            ) {
              nextPrompt = s.bossDefeated
                ? tRef.current.games.zombieOps.grabAntivirusPrompt
                : tRef.current.games.zombieOps.bossAliveHint;
            } else if (
              s.hasAntivirus &&
              !s.c4Planted &&
              Math.hypot(s.px - CH2_C4_POS.x, s.pz - CH2_C4_POS.z) < 2.9
            ) {
              nextPrompt = tRef.current.games.zombieOps.plantC4Prompt;
            }
            if (lastCh2PromptRef.current !== nextPrompt) {
              lastCh2PromptRef.current = nextPrompt;
              setCh2Prompt(nextPrompt);
            }

            if (s.pendingInteract) {
              s.pendingInteract = false;
              if (
                !s.hasAntivirus &&
                Math.hypot(s.px - CH2_ANTIVIRUS_POS.x, s.pz - CH2_ANTIVIRUS_POS.z) < 2.8
              ) {
                if (s.bossDefeated) {
                  s.hasAntivirus = true;
                  setHasAntivirus(true);
                  if (worldHandles?.antivirusCapsule) {
                    worldHandles.antivirusCapsule.visible = false;
                  }
                  playAntivirusGrab();
                  showRadio("KAPITAN: Antivirus qo‘lda! C4 o‘rnatib tez chiqing!", true);
                } else {
                  showRadio(tRef.current.games.zombieOps.bossAliveHint, false);
                }
              } else if (
                s.hasAntivirus &&
                !s.c4Planted &&
                Math.hypot(s.px - CH2_C4_POS.x, s.pz - CH2_C4_POS.z) < 2.9
              ) {
                s.c4Planted = true;
                s.c4Timer = 35.0;
                s.c4LastBeepSec = 36;
                s.c4RumbleTimer = 2.8;
                s.kapitanWpIdx = 0;
                setC4Planted(true);
                setC4Remaining(35);
                if (worldHandles?.c4Box) worldHandles.c4Box.visible = true;
                playC4Beep(true);
                playDistantSiren();
                showRadio(tRef.current.games.zombieOps.ch2Callouts.escape, true);
              }
            }

            if (s.victoryCinematic > 0) {
              s.victoryCinematic -= dt;
              if (worldHandles) {
                worldHandles.heliGroup.position.y += dt * 3.8;
                worldHandles.heliGroup.rotation.x = -0.08;
              }
              if (s.victoryCinematic <= 0) {
                s.victoryCinematic = 0;
                const acc =
                  s.shotsFired > 0
                    ? Math.min(100, Math.round((s.shotsHit / s.shotsFired) * 100))
                    : 100;
                setAccuracyPct(acc);
                s.stage = "victory";
                setStage("victory");
                const newRec = saveBestZombieOpsScore(Math.round(s.totalPlayMs), s.kills);
                setIsNewRecord(newRec);
                setBestVersion((v) => v + 1);
                playWin();
              }
            } else if (s.c4Planted) {
              s.c4Timer = Math.max(0, s.c4Timer - dt);
              s.c4RumbleTimer -= dt;
              if (s.c4RumbleTimer <= 0) {
                s.c4RumbleTimer = 3.8 + Math.random() * 1.4;
                playDistantBoom();
                s.shakeTimer = Math.max(s.shakeTimer, 0.45);
                s.shakeIntensity = Math.max(s.shakeIntensity, 0.13);
              }
              const secCeil = Math.ceil(s.c4Timer);
              if (secCeil !== s.c4LastBeepSec) {
                s.c4LastBeepSec = secCeil;
                setC4Remaining(secCeil);
                if (secCeil > 0) playC4Beep(secCeil <= 6);
              }

              if (
                Math.hypot(s.px - CH2_HELI_POS.x, s.pz - CH2_HELI_POS.z) < CH2_HELI_RADIUS
              ) {
                if (document.pointerLockElement) document.exitPointerLock?.();
                playGrenadeExplosion();
                playDistantBoom();
                setBoomFlash(true);
                window.setTimeout(() => setBoomFlash(false), 380);
                s.shakeTimer = 0.75;
                s.shakeIntensity = 0.16;
                spawnBurst(0, 2.2, 48, 28, "boom");
                for (let k = 0; k < 10; k++) {
                  const sm = new THREE.Mesh(particleGeo, smokeMat);
                  sm.position.set((Math.random() - 0.5) * 4, 1.5 + k * 0.4, 48 + (Math.random() - 0.5) * 2);
                  dynamicGroup.add(sm);
                  s.particles.push({
                    mesh: sm,
                    vx: (Math.random() - 0.5) * 1.6,
                    vy: 2.6 + Math.random() * 2.0,
                    vz: (Math.random() - 0.5) * 1.6,
                    life: 2.2,
                    maxLife: 2.2,
                    isSmoke: true,
                  });
                }
                s.victoryCinematic = 1.25;
              } else if (s.c4Timer <= 0) {
                if (document.pointerLockElement) document.exitPointerLock?.();
                playGrenadeExplosion();
                s.stage = "gameover";
                setGameOverReason("timeout");
                setStage("gameover");
              }
            }
          }

          // 6. SQUAD NAVIGATION
          if (s.stage === "ch1") {
            const kapitan = s.allies.find((a) => a.role === "kapitan");
            if (kapitan) {
              const wp = CH1_ROUTE[s.kapitanWpIdx] ?? CH1_ROUTE[CH1_ROUTE.length - 1];
              const distPlayerToKap = Math.hypot(s.px - kapitan.x, s.pz - kapitan.z);
              const waitingForAmbush =
                Boolean(wp.waitAtAmbushId) &&
                s.zombies.some(
                  (z) =>
                    z.ambushId === wp.waitAtAmbushId &&
                    Math.hypot(z.x - kapitan.x, z.z - kapitan.z) < 22
                );
              const waitingElevator = Boolean(wp.waitForElevator) && s.towerPhase !== "done";
              const waitingForPlayer = distPlayerToKap > 18 && !wp.triggerTowerHorde;

              const dx = wp.x - kapitan.x;
              const dz = wp.z - kapitan.z;
              const dWp = Math.hypot(dx, dz);

              let kapMoving = false;
              if (s.playerY < 10) {
                if (dWp < 2.2) {
                  if (wp.triggerTowerHorde && s.towerPhase === "none") {
                    s.towerPhase = "horde";
                    playDistantSiren();
                    playDistantBoom();
                    // Surge huge street horde along open West & South avenue (outside building colliders!)
                    [
                      [-42, -30],
                      [-38, -27],
                      [-35, -33],
                      [-32, -26],
                      [-28, -32],
                      [-24, -29],
                      [-17, -28],
                      [-12, -30],
                    ].forEach(([hx, hz]) => spawnZombie("normal", hx, hz));
                  }
                  if (wp.calloutKey && !s.triggeredCallouts.has(wp.calloutKey)) {
                    s.triggeredCallouts.add(wp.calloutKey);
                    showRadio(tRef.current.games.zombieOps.radioCallouts[wp.calloutKey], true);
                  }
                  if (!waitingForAmbush && !waitingElevator && s.kapitanWpIdx < CH1_ROUTE.length - 1) {
                    s.kapitanWpIdx += 1;
                  }
                } else if (!waitingForPlayer && !waitingForAmbush && !waitingElevator) {
                  kapMoving = true;
                  const kSpd = s.towerPhase === "horde" ? 7.2 : 6.0;
                  const steer = steerNpcStep(
                    kapitan.x,
                    kapitan.z,
                    wp.x,
                    wp.z,
                    kSpd,
                    dt,
                    0.5,
                    s.colliders,
                    s.bounds
                  );
                  kapitan.x = steer.x;
                  kapitan.z = steer.z;
                  if (steer.moved > 0.002) {
                    s.kapitanHeading = Math.atan2(-steer.stepDx, -steer.stepDz);
                  } else {
                    s.kapitanHeading = Math.atan2(-dx, -dz);
                  }
                  if (Math.hypot(kapitan.x - kapitan.stuckOriginX, kapitan.z - kapitan.stuckOriginZ) >= 0.4) {
                    kapitan.stuckOriginX = kapitan.x;
                    kapitan.stuckOriginZ = kapitan.z;
                    kapitan.stuckElapsed = 0;
                  } else {
                    kapitan.stuckElapsed += dt;
                    if (kapitan.stuckElapsed >= 1.5) {
                      const clearPt = findClearCorridorPoint(
                        kapitan.x,
                        kapitan.z,
                        wp.x,
                        wp.z,
                        0.56,
                        s.colliders,
                        s.bounds
                      );
                      kapitan.x = clearPt.x;
                      kapitan.z = clearPt.z;
                      kapitan.stuckOriginX = clearPt.x;
                      kapitan.stuckOriginZ = clearPt.z;
                      kapitan.stuckElapsed = 0;
                    }
                  }
                } else {
                  kapitan.stuckElapsed = 0;
                  kapitan.stuckOriginX = kapitan.x;
                  kapitan.stuckOriginZ = kapitan.z;
                }
              }

              let kTarget: OpsZombieEntity | null = null;
              let kBest = s.playerY > 40 ? 40 : 16;
              for (const zmb of s.zombies) {
                if (Math.abs(zmb.y - s.playerY) > 4) continue;
                const zd = Math.hypot(zmb.x - kapitan.x, zmb.z - kapitan.z);
                const skipWall = s.playerY > 40 && zmb.y > 40;
                if (
                  zd < kBest &&
                  (skipWall || !hasOpsWallBetween(kapitan.x, kapitan.z, zmb.x, zmb.z, s.colliders))
                ) {
                  kBest = zd;
                  kTarget = zmb;
                }
              }
              kapitan.fireCd = Math.max(0, kapitan.fireCd - dt);
              if (kTarget) {
                kapitan.yaw = Math.atan2(-(kTarget.x - kapitan.x), -(kTarget.z - kapitan.z));
                if (kapitan.fireCd <= 0) {
                  kapitan.fireCd = s.playerY > 40 ? 1.15 : 0.42;
                  kapitan.flashTimer = 0.04;
                  spawnTracer(
                    kapitan.x,
                    s.playerY + 1.15,
                    kapitan.z,
                    kTarget.x,
                    kTarget.y + 1.1,
                    kTarget.z,
                    false
                  );
                  playZombieGunshot(true);
                  kTarget.hp -= s.playerY > 40 ? 15 : 20;
                  if (kTarget.hp <= 0) killZombie(kTarget, "Kapitan → Zombi", false);
                }
              } else {
                kapitan.yaw = s.playerY > 40 ? -Math.PI / 2 : s.kapitanHeading;
              }
              kapitan.flashTimer = Math.max(0, kapitan.flashTimer - dt);
              kapitan.rig.flashMesh.visible = kapitan.flashTimer > 0;
              kapitan.rig.group.position.set(kapitan.x, s.playerY, kapitan.z);
              kapitan.rig.group.rotation.y = kapitan.yaw;
              kapitan.rig.animateWalk(dt, kapMoving, waitingForAmbush || s.playerY > 40);

              const kFx = -Math.sin(s.kapitanHeading);
              const kFz = -Math.cos(s.kapitanHeading);
              const kRx = Math.cos(s.kapitanHeading);
              const kRz = -Math.sin(s.kapitanHeading);

              s.allies.forEach((ally) => {
                if (ally.role === "kapitan") return;
                let moving = false;
                let stepDx = 0;
                let stepDz = 0;
                if (s.playerY < 10) {
                  const lat = ally.role === "bravo1" ? -2.6 : 2.6;
                  const tx = kapitan.x + kRx * lat - kFx * 2.2;
                  const tz = kapitan.z + kRz * lat - kFz * 2.2;
                  const adx = tx - ally.x;
                  const adz = tz - ally.z;
                  const ad = Math.hypot(adx, adz);
                  if (ad > 1.0) {
                    moving = true;
                    const spd = Math.min(7.5, ad * 2.8);
                    const steer = steerNpcStep(
                      ally.x,
                      ally.z,
                      tx,
                      tz,
                      spd,
                      dt,
                      0.48,
                      s.colliders,
                      s.bounds
                    );
                    ally.x = steer.x;
                    ally.z = steer.z;
                    stepDx = steer.stepDx;
                    stepDz = steer.stepDz;
                    if (Math.hypot(ally.x - ally.stuckOriginX, ally.z - ally.stuckOriginZ) >= 0.4) {
                      ally.stuckOriginX = ally.x;
                      ally.stuckOriginZ = ally.z;
                      ally.stuckElapsed = 0;
                    } else {
                      ally.stuckElapsed += dt;
                      if (ally.stuckElapsed >= 1.5) {
                        const clearPt = findClearCorridorPoint(
                          ally.x,
                          ally.z,
                          kapitan.x - kFx * 1.6,
                          kapitan.z - kFz * 1.6,
                          0.52,
                          s.colliders,
                          s.bounds
                        );
                        ally.x = clearPt.x;
                        ally.z = clearPt.z;
                        ally.stuckOriginX = clearPt.x;
                        ally.stuckOriginZ = clearPt.z;
                        ally.stuckElapsed = 0;
                      }
                    }
                  } else {
                    ally.stuckElapsed = 0;
                    ally.stuckOriginX = ally.x;
                    ally.stuckOriginZ = ally.z;
                  }
                }

                let bTarget: OpsZombieEntity | null = null;
                let bBest = s.playerY > 40 ? 40 : 16;
                for (const zmb of s.zombies) {
                  if (Math.abs(zmb.y - s.playerY) > 4) continue;
                  const zd = Math.hypot(zmb.x - ally.x, zmb.z - ally.z);
                  const skipWall = s.playerY > 40 && zmb.y > 40;
                  if (
                    zd < bBest &&
                    (skipWall || !hasOpsWallBetween(ally.x, ally.z, zmb.x, zmb.z, s.colliders))
                  ) {
                    bBest = zd;
                    bTarget = zmb;
                  }
                }
                ally.fireCd = Math.max(0, ally.fireCd - dt);
                if (bTarget) {
                  ally.yaw = Math.atan2(-(bTarget.x - ally.x), -(bTarget.z - ally.z));
                  if (ally.fireCd <= 0) {
                    ally.fireCd = s.playerY > 40 ? 1.25 : 0.44;
                    ally.flashTimer = 0.04;
                    spawnTracer(
                      ally.x,
                      s.playerY + 1.15,
                      ally.z,
                      bTarget.x,
                      bTarget.y + 1.1,
                      bTarget.z,
                      false
                    );
                    playZombieGunshot(true);
                    bTarget.hp -= s.playerY > 40 ? 14 : 18;
                    if (bTarget.hp <= 0) killZombie(bTarget, `${ally.name} → Zombi`, false);
                  }
                } else if (moving) {
                  ally.yaw = Math.atan2(-stepDx, -stepDz);
                }
                ally.flashTimer = Math.max(0, ally.flashTimer - dt);
                ally.rig.flashMesh.visible = ally.flashTimer > 0;
                ally.rig.group.position.set(ally.x, s.playerY, ally.z);
                ally.rig.group.rotation.y = ally.yaw;
                ally.rig.animateWalk(dt, moving, waitingForAmbush || s.playerY > 40);
              });
            }
          } else {
            // Chapter 2: Black-SWAT Kapitan leads room-by-room breach (and 35s C4 Escape Sprint!)
            const kapitan = s.allies.find((a) => a.role === "kapitan");
            if (kapitan) {
              const activeRoute = s.c4Planted ? CH2_ESCAPE_ROUTE : CH2_BREACH_ROUTE;
              const wp = activeRoute[s.kapitanWpIdx] ?? activeRoute[activeRoute.length - 1];
              const distPlayerToKap = Math.hypot(s.px - kapitan.x, s.pz - kapitan.z);
              const waitingBoss = !s.c4Planted && Boolean(wp.waitForBoss) && !s.bossDefeated;
              const waitingC4 = !s.c4Planted && Boolean(wp.waitForC4);
              const waitingPlayer = !s.c4Planted && distPlayerToKap > 18;

              const dx = wp.x - kapitan.x;
              const dz = wp.z - kapitan.z;
              const dWp = Math.hypot(dx, dz);

              let kapMoving = false;
              if (dWp < 2.2) {
                kapitan.stuckElapsed = 0;
                kapitan.stuckOriginX = kapitan.x;
                kapitan.stuckOriginZ = kapitan.z;
                if (wp.calloutKey && !s.triggeredCallouts.has(wp.calloutKey)) {
                  s.triggeredCallouts.add(wp.calloutKey);
                  showRadio(tRef.current.games.zombieOps.ch2Callouts[wp.calloutKey], true);
                }
                if (!waitingBoss && !waitingC4 && s.kapitanWpIdx < activeRoute.length - 1) {
                  s.kapitanWpIdx += 1;
                }
              } else if (!waitingBoss && !waitingC4 && !waitingPlayer) {
                kapMoving = true;
                const kSpd = s.c4Planted ? 7.4 : 5.8;
                const steer = steerNpcStep(
                  kapitan.x,
                  kapitan.z,
                  wp.x,
                  wp.z,
                  kSpd,
                  dt,
                  0.54,
                  s.colliders,
                  s.bounds
                );
                kapitan.x = steer.x;
                kapitan.z = steer.z;
                if (steer.moved > 0.002) {
                  s.kapitanHeading = Math.atan2(-steer.stepDx, -steer.stepDz);
                } else {
                  s.kapitanHeading = Math.atan2(-dx, -dz);
                }
                if (Math.hypot(kapitan.x - kapitan.stuckOriginX, kapitan.z - kapitan.stuckOriginZ) >= 0.4) {
                  kapitan.stuckOriginX = kapitan.x;
                  kapitan.stuckOriginZ = kapitan.z;
                  kapitan.stuckElapsed = 0;
                } else {
                  kapitan.stuckElapsed += dt;
                  if (kapitan.stuckElapsed >= 1.5) {
                    const clearPt = findClearCorridorPoint(
                      kapitan.x,
                      kapitan.z,
                      wp.x,
                      wp.z,
                      0.62,
                      s.colliders,
                      s.bounds
                    );
                    kapitan.x = clearPt.x;
                    kapitan.z = clearPt.z;
                    kapitan.stuckOriginX = clearPt.x;
                    kapitan.stuckOriginZ = clearPt.z;
                    kapitan.stuckElapsed = 0;
                    if (dWp < 4.5 && s.kapitanWpIdx < activeRoute.length - 1) {
                      s.kapitanWpIdx += 1;
                    }
                  }
                }
              } else {
                kapitan.stuckElapsed = 0;
                kapitan.stuckOriginX = kapitan.x;
                kapitan.stuckOriginZ = kapitan.z;
              }

              let kTarget: OpsZombieEntity | null = null;
              let kBest = 16;
              for (const zmb of s.zombies) {
                const zd = Math.hypot(zmb.x - kapitan.x, zmb.z - kapitan.z);
                if (
                  zd < kBest &&
                  !hasOpsWallBetween(kapitan.x, kapitan.z, zmb.x, zmb.z, s.colliders)
                ) {
                  kBest = zd;
                  kTarget = zmb;
                }
              }
              kapitan.fireCd = Math.max(0, kapitan.fireCd - dt);
              if (kTarget && !s.c4Planted) {
                kapitan.yaw = Math.atan2(-(kTarget.x - kapitan.x), -(kTarget.z - kapitan.z));
                if (kapitan.fireCd <= 0) {
                  kapitan.fireCd = 0.42;
                  kapitan.flashTimer = 0.04;
                  spawnTracer(kapitan.x, 1.15, kapitan.z, kTarget.x, 1.1, kTarget.z, false);
                  playZombieGunshot(true);
                  kTarget.hp -= 20;
                  if (kTarget.kind === "boss") {
                    setBossHpRatio(Math.max(0, kTarget.hp / kTarget.maxHp));
                  }
                  if (kTarget.hp <= 0) killZombie(kTarget, "Kapitan → Zombi", false);
                }
              } else {
                kapitan.yaw = s.kapitanHeading;
              }
              kapitan.flashTimer = Math.max(0, kapitan.flashTimer - dt);
              kapitan.rig.flashMesh.visible = kapitan.flashTimer > 0;
              kapitan.rig.group.position.set(kapitan.x, 0, kapitan.z);
              kapitan.rig.group.rotation.y = kapitan.yaw;
              kapitan.rig.animateWalk(dt, kapMoving);

              const kFx = -Math.sin(s.kapitanHeading);
              const kFz = -Math.cos(s.kapitanHeading);
              const kRx = Math.cos(s.kapitanHeading);
              const kRz = -Math.sin(s.kapitanHeading);

              s.allies.forEach((ally) => {
                if (ally.role === "kapitan") return;
                const lat = ally.role === "bravo1" ? -1.55 : 1.55;
                const tx = kapitan.x + kRx * lat - kFx * 2.1;
                const tz = kapitan.z + kRz * lat - kFz * 2.1;
                const adx = tx - ally.x;
                const adz = tz - ally.z;
                const ad = Math.hypot(adx, adz);
                let moving = false;
                let stepDx = 0;
                let stepDz = 0;
                if (ad > 16) {
                  const snapPt = findClearCorridorPoint(
                    kapitan.x - kFx * 1.4,
                    kapitan.z - kFz * 1.4,
                    kapitan.x,
                    kapitan.z,
                    0.52,
                    s.colliders,
                    s.bounds
                  );
                  ally.x = snapPt.x;
                  ally.z = snapPt.z;
                  ally.stuckOriginX = ally.x;
                  ally.stuckOriginZ = ally.z;
                  ally.stuckElapsed = 0;
                } else if (ad > 0.9) {
                  moving = true;
                  const spd = Math.min(8.2, ad * 3.0);
                  const steer = steerNpcStep(
                    ally.x,
                    ally.z,
                    tx,
                    tz,
                    spd,
                    dt,
                    0.5,
                    s.colliders,
                    s.bounds
                  );
                  ally.x = steer.x;
                  ally.z = steer.z;
                  stepDx = steer.stepDx;
                  stepDz = steer.stepDz;
                  if (Math.hypot(ally.x - ally.stuckOriginX, ally.z - ally.stuckOriginZ) >= 0.4) {
                    ally.stuckOriginX = ally.x;
                    ally.stuckOriginZ = ally.z;
                    ally.stuckElapsed = 0;
                  } else {
                    ally.stuckElapsed += dt;
                    if (ally.stuckElapsed >= 1.5) {
                      const fallbackPt = findClearCorridorPoint(
                        ally.x,
                        ally.z,
                        kapitan.x - kFx * 1.5,
                        kapitan.z - kFz * 1.5,
                        0.56,
                        s.colliders,
                        s.bounds
                      );
                      ally.x = fallbackPt.x;
                      ally.z = fallbackPt.z;
                      ally.stuckOriginX = fallbackPt.x;
                      ally.stuckOriginZ = fallbackPt.z;
                      ally.stuckElapsed = 0;
                    }
                  }
                } else {
                  ally.stuckElapsed = 0;
                  ally.stuckOriginX = ally.x;
                  ally.stuckOriginZ = ally.z;
                }

                let bestZ: OpsZombieEntity | null = null;
                let bestD = 15;
                for (const zmb of s.zombies) {
                  const d = Math.hypot(zmb.x - ally.x, zmb.z - ally.z);
                  if (
                    d < bestD &&
                    !hasOpsWallBetween(ally.x, ally.z, zmb.x, zmb.z, s.colliders)
                  ) {
                    bestD = d;
                    bestZ = zmb;
                  }
                }
                ally.fireCd = Math.max(0, ally.fireCd - dt);
                if (bestZ && !s.c4Planted) {
                  ally.yaw = Math.atan2(-(bestZ.x - ally.x), -(bestZ.z - ally.z));
                  if (ally.fireCd <= 0) {
                    ally.fireCd = 0.45;
                    ally.flashTimer = 0.04;
                    spawnTracer(ally.x, 1.15, ally.z, bestZ.x, 1.1, bestZ.z, false);
                    playZombieGunshot(true);
                    bestZ.hp -= 18;
                    if (bestZ.kind === "boss") {
                      setBossHpRatio(Math.max(0, bestZ.hp / bestZ.maxHp));
                    }
                    if (bestZ.hp <= 0) killZombie(bestZ, `${ally.name} → Zombi`, false);
                  }
                } else if (moving) {
                  ally.yaw = Math.atan2(-stepDx, -stepDz);
                }
                ally.flashTimer = Math.max(0, ally.flashTimer - dt);
                ally.rig.flashMesh.visible = ally.flashTimer > 0;
                ally.rig.group.position.set(ally.x, 0, ally.z);
                ally.rig.group.rotation.y = ally.yaw;
                ally.rig.animateWalk(dt, moving);
              });
            }
          }

          // 7. Zombie AI + Knockback Stagger & Hit Flash (handles Ground + Tower B Rooftop!)
          for (let i = 0; i < s.zombies.length; i++) {
            const zmb = s.zombies[i];
            if (zmb.hitFlashTimer > 0) {
              zmb.hitFlashTimer -= dt;
              if (zmb.hitFlashTimer <= 0) zmb.rig.applyHitFlash(false);
            }

            const zBounds = zmb.isRooftop ? TOWER_B_ROOF_BOUNDS : s.bounds;
            const zCols = zmb.isRooftop ? [] : s.colliders;

            if (zmb.staggerTimer > 0) {
              zmb.staggerTimer = Math.max(0, zmb.staggerTimer - dt);
              const res = resolveOpsCollision(
                zmb.x + zmb.kbX * dt * 6,
                zmb.z + zmb.kbZ * dt * 6,
                zmb.kind === "boss" ? 0.65 : 0.42,
                zCols,
                zBounds
              );
              zmb.x = res.x;
              zmb.z = res.z;
              zmb.rig.group.position.set(zmb.x, zmb.y, zmb.z);
              zmb.rig.animateWalk(dt, false, zmb.staggerTimer / 0.22);
              continue;
            }

            if (zmb.isRooftop && s.towerPhase !== "tower_b") {
              // Patrol slowly on Tower B rooftop edge looking toward Tower A
              const pace = Math.sin(now * 0.001 + zmb.id) * 0.5;
              const rzRes = resolveOpsCollision(
                zmb.x,
                zmb.z + pace * dt,
                0.42,
                zCols,
                zBounds
              );
              zmb.x = rzRes.x;
              zmb.z = rzRes.z;
              zmb.rig.group.position.set(zmb.x, zmb.y, zmb.z);
              zmb.rig.group.rotation.y = Math.PI / 2;
              zmb.rig.animateWalk(dt, true, 0);
              continue;
            }

            const dx = s.px - zmb.x;
            const dz = s.pz - zmb.z;
            const dist = Math.hypot(dx, dz);

            if (zmb.kind === "boss" && !s.bossRoared && dist < 16) {
              s.bossRoared = true;
              playBossRoar();
            }

            const aggroRange = zmb.kind === "boss" ? 19 : s.stage === "ch2" ? 20 : 28;
            if (dist < aggroRange && Math.abs(zmb.y - s.playerY) < 4) {
              const res = resolveOpsCollision(
                zmb.x + (dx / Math.max(0.01, dist)) * zmb.speed * dt,
                zmb.z + (dz / Math.max(0.01, dist)) * zmb.speed * dt,
                zmb.kind === "boss" ? 0.65 : 0.42,
                zCols,
                zBounds
              );
              zmb.x = res.x;
              zmb.z = res.z;
              zmb.rig.group.position.set(zmb.x, zmb.y, zmb.z);
              zmb.rig.group.rotation.y = Math.atan2(-dx, -dz);
              zmb.rig.animateWalk(dt, true, 0);

              zmb.biteCd = Math.max(0, zmb.biteCd - dt);
              const reach = zmb.kind === "boss" ? 1.5 : 1.15;
              if (dist < reach && zmb.biteCd <= 0 && s.victoryCinematic <= 0) {
                zmb.biteCd = 0.88;
                const dmg = zmb.kind === "boss" ? 16 : 9;
                s.hp = Math.max(0, s.hp - dmg);
                setHp(s.hp);
                s.shakeTimer = 0.18;
                s.shakeIntensity = 0.08;
                if (s.hp <= 0) {
                  if (document.pointerLockElement) document.exitPointerLock?.();
                  s.stage = "gameover";
                  setGameOverReason("slain");
                  setStage("gameover");
                }
              }
            }
          }

          // 8. Pickups
          for (let i = s.pickups.length - 1; i >= 0; i--) {
            const p = s.pickups[i];
            p.life -= dt;
            p.mesh.rotation.y += dt * 2.2;
            if (s.playerY < 10 && Math.hypot(s.px - p.x, s.pz - p.z) < 1.65) {
              if (p.kind === "ammo") {
                s.arReserve += 25;
                s.sniperReserve += 3;
                setArReserve(s.arReserve);
                setSniperReserve(s.sniperReserve);
              } else if (p.kind === "grenade") {
                s.grenades += 1;
                setGrenades(s.grenades);
              } else {
                s.hp = Math.min(100, s.hp + 28);
                setHp(s.hp);
              }
              playPickupChime();
              dynamicGroup.remove(p.mesh);
              disposeObj(p.mesh);
              s.pickups.splice(i, 1);
              continue;
            }
            if (p.life <= 0) {
              dynamicGroup.remove(p.mesh);
              disposeObj(p.mesh);
              s.pickups.splice(i, 1);
            }
          }

          // 9. Camera Eye Placement + Shake + Gentle Sniper Breathing Sway
          s.shakeTimer = Math.max(0, s.shakeTimer - dt);
          const shk =
            s.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * s.shakeIntensity : 0;
          const bob = isMoving && s.adsBlend < 0.35 ? Math.sin(s.walkPhase * 2) * 0.032 : 0;
          const sniperBreathY = isSniperScoped ? Math.sin(now * 0.0014) * 0.0022 : 0;
          const sniperBreathX = isSniperScoped ? Math.cos(now * 0.0011) * 0.0016 : 0;
          camera.position.set(s.px + shk, s.playerY + 1.65 + bob + shk, s.pz);
          camera.rotation.order = "YXZ";
          camera.rotation.set(s.pitch + sniperBreathY, s.yaw + sniperBreathX, 0);
        }
      }

      // Collapse dying zombies -> Keep up to 25 Persistent Fallen Corpses + Splatter Decals!
      for (let i = s.dyingZombies.length - 1; i >= 0; i--) {
        const dz = s.dyingZombies[i];
        dz.timer += dt;
        const p = Math.min(1, dz.timer / dz.duration);
        dz.rig.animateCollapse(p);
        dz.rig.group.position.y = dz.y + 0.16;
        if (dz.timer >= dz.duration) {
          s.dyingZombies.splice(i, 1);
          dz.rig.group.rotation.x = Math.PI * 0.48;
          dz.rig.group.position.set(dz.x, dz.y + 0.15, dz.z);
          const decal = createSplatterDecal();
          decal.position.set(dz.x, dz.y + 0.04, dz.z);
          dynamicGroup.add(decal);
          s.corpses.push({ group: dz.rig.group, decal });
          if (s.corpses.length > 25) {
            const oldest = s.corpses.shift()!;
            dynamicGroup.remove(oldest.group);
            dynamicGroup.remove(oldest.decal);
            disposeObj(oldest.group);
            oldest.decal.geometry.dispose();
            (oldest.decal.material as THREE.Material).dispose();
          }
        }
      }

      // Active Grenades & Shockwave Explosions
      for (let i = s.grenadesActive.length - 1; i >= 0; i--) {
        const g = s.grenadesActive[i];
        g.elapsed += dt;
        const p = Math.min(1, g.elapsed / g.duration);
        g.mesh.position.set(
          THREE.MathUtils.lerp(g.sx, g.tx, p),
          s.playerY + 0.25 + Math.sin(p * Math.PI) * 2.4,
          THREE.MathUtils.lerp(g.sz, g.tz, p)
        );
        if (p >= 1) {
          dynamicGroup.remove(g.mesh);
          dynamicGroup.remove(g.ring);
          s.grenadesActive.splice(i, 1);
          playGrenadeExplosion();
          s.shakeTimer = 0.42;
          s.shakeIntensity = 0.14;
          if (Math.hypot(g.tx - s.px, g.tz - s.pz) < 12) {
            setBoomFlash(true);
            window.setTimeout(() => setBoomFlash(false), 95);
          }
          const swMesh = new THREE.Mesh(shockGeo, shockMat);
          swMesh.rotation.x = -Math.PI / 2;
          swMesh.position.set(g.tx, s.playerY + 0.14, g.tz);
          dynamicGroup.add(swMesh);
          s.shockwaves.push({ mesh: swMesh, life: 0.34, maxLife: 0.34 });

          spawnBurst(g.tx, s.playerY + 0.8, g.tz, 18, "boom");
          for (let j = s.zombies.length - 1; j >= 0; j--) {
            const zmb = s.zombies[j];
            if (Math.abs(zmb.y - s.playerY) < 4 && Math.hypot(zmb.x - g.tx, zmb.z - g.tz) <= 5.6) {
              if (zmb.kind === "boss") {
                zmb.hp -= 240;
                setBossHpRatio(Math.max(0, zmb.hp / zmb.maxHp));
                if (zmb.hp <= 0) killZombie(zmb, "Siz → Mutant Boss [Granata]", true);
              } else {
                killZombie(zmb, "Siz → Zombi [Granata]", true);
              }
            }
          }
        }
      }

      // Expand shockwave rings
      for (let i = s.shockwaves.length - 1; i >= 0; i--) {
        const sw = s.shockwaves[i];
        sw.life -= dt;
        const p = 1 - sw.life / sw.maxLife;
        sw.mesh.scale.setScalar(1 + p * 8.5);
        if (sw.life <= 0) {
          dynamicGroup.remove(sw.mesh);
          s.shockwaves.splice(i, 1);
        }
      }

      // Update Tracers & Particles (with spinning brass casings!)
      for (let i = s.tracers.length - 1; i >= 0; i--) {
        const tr = s.tracers[i];
        tr.life -= dt;
        if (tr.life <= 0) {
          dynamicGroup.remove(tr.mesh);
          s.tracers.splice(i, 1);
        }
      }
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.life -= dt;
        if (!pt.isSmoke) pt.vy -= 14 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y = Math.max(0.06, pt.mesh.position.y + pt.vy * dt);
        pt.mesh.position.z += pt.vz * dt;
        if (pt.isShell && pt.rx && pt.ry && pt.rz) {
          pt.mesh.rotation.x += pt.rx * dt;
          pt.mesh.rotation.y += pt.ry * dt;
          pt.mesh.rotation.z += pt.rz * dt;
        }
        pt.mesh.scale.setScalar(
          pt.isSmoke
            ? 1 + (1 - pt.life / pt.maxLife) * 2.5
            : pt.isShell
            ? 1
            : Math.max(0.01, pt.life / pt.maxLife)
        );
        if (pt.life <= 0) {
          dynamicGroup.remove(pt.mesh);
          s.particles.splice(i, 1);
        }
      }

      if (lastTowerPhaseUiRef.current !== s.towerPhase) {
        lastTowerPhaseUiRef.current = s.towerPhase;
        setTowerPhaseUi(s.towerPhase);
      }

      // Periodic UI HUD sync (~16fps)
      if (now - lastUiSync >= 62) {
        lastUiSync = now;
        if (isActive) {
          setElapsedMs(Math.round(s.totalPlayMs));
          const moveSpeedFactor =
            s.keys.has("KeyW") ||
            s.keys.has("KeyA") ||
            s.keys.has("KeyS") ||
            s.keys.has("KeyD") ||
            Math.hypot(s.joyX, s.joyY) > 0.1
              ? 6
              : 0;
          setCrosshairSpread(Math.round(6 + moveSpeedFactor + s.spreadBoost));

          const kap = s.allies.find((a) => a.role === "kapitan");
          const insideBaseNow = s.stage === "ch1" && s.pz <= CH1_BASE_ENTRY_Z;
          setInAirbaseFob((prev) => (prev !== insideBaseNow ? insideBaseNow : prev));
          const obj =
            s.stage === "ch1"
              ? s.towerPhase === "rooftop_ready" || s.towerPhase === "zipline"
                ? TOWER_A_ANCHOR
                : s.towerPhase === "tower_b"
                ? TOWER_B_HATCH
                : CH1_BRIEFING_POS
              : s.c4Planted
              ? CH2_HELI_POS
              : s.hasAntivirus
              ? CH2_C4_POS
              : CH2_ANTIVIRUS_POS;
          const headingDeg = (-s.yaw * 180) / Math.PI;
          const objAngleDeg = (Math.atan2(obj.x - s.px, -(obj.z - s.pz)) * 180) / Math.PI;
          const kapAngleDeg = kap
            ? (Math.atan2(kap.x - s.px, -(kap.z - s.pz)) * 180) / Math.PI
            : null;
          setCompassState({
            headingDeg,
            objRelDeg: normalizeDeg(objAngleDeg - headingDeg),
            kapRelDeg: kapAngleDeg !== null ? normalizeDeg(kapAngleDeg - headingDeg) : null,
          });

          if (isActive && s.introTimer <= 0 && s.towerPhase !== "elevator" && s.towerPhase !== "zipline") {
            const markers: { xPct: number; yPct: number; isKapitan: boolean; distM: number }[] = [];
            for (const ally of s.allies) {
              const proj = new THREE.Vector3(ally.x, s.playerY + 2.05, ally.z).project(camera);
              if (proj.z > 1) continue;
              const xPct = (proj.x * 0.5 + 0.5) * 100;
              const yPct = (-proj.y * 0.5 + 0.5) * 100;
              if (xPct < 4 || xPct > 96 || yPct < 8 || yPct > 90) continue;
              const distM = Math.round(Math.hypot(ally.x - s.px, ally.z - s.pz));
              if (distM > 2) {
                markers.push({
                  xPct,
                  yPct,
                  isKapitan: ally.role === "kapitan",
                  distM,
                });
              }
            }
            lastAllyMarkerCountRef.current = markers.length;
            setAllyMarkers(markers);
          } else if (lastAllyMarkerCountRef.current !== 0) {
            lastAllyMarkerCountRef.current = 0;
            setAllyMarkers([]);
          }

          if (s.mapOpen) {
            setMapSnap({
              px: s.px,
              pz: s.pz,
              allies: s.allies.map((a) => ({
                x: a.x,
                z: a.z,
                isKapitan: a.role === "kapitan",
              })),
              zombies: s.zombies.map((z) => ({ x: z.x, z: z.z })),
            });
          }
        }
      }

        renderer.render(scene, camera);
      } catch (err) {
        console.warn("ops frame skipped:", err);
      } finally {
        if (!disposed) {
          rafId = requestAnimationFrame(animate);
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      canvas.removeEventListener("mousedown", onMouseDown);
      canvas.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("resize", handleResize);
      if (worldHandles) {
        worldHandles.textures.dispose();
      }
      disposeObj(scene);
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [pushKillFeed, showRadio, switchWeapon, triggerHitMarker]);

  // Mobile Multi-Touch Joystick + Right-Side Look Handlers
  const updateJoy = (cx: number, cy: number) => {
    const maxR = 38;
    const dx = cx - joyOriginRef.current.x;
    const dy = cy - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ratio = clamped / maxR;
    const adj = ratio <= 0.14 ? 0 : (ratio - 0.14) / 0.86;
    simRef.current.joyX = dist > 1 ? Math.cos(ang) * adj : 0;
    simRef.current.joyY = dist > 1 ? -Math.sin(ang) * adj : 0;
    setJoyThumb({
      x: dist > 1 ? Math.cos(ang) * clamped : 0,
      y: dist > 1 ? Math.sin(ang) * clamped : 0,
    });
  };

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    void unlockBaseSound();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyPointerIdRef.current = e.pointerId;
    joyOriginRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoy(e.clientX, e.clientY);
  };
  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current === e.pointerId) updateJoy(e.clientX, e.clientY);
  };
  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current === e.pointerId) {
      joyPointerIdRef.current = null;
      simRef.current.joyX = 0;
      simRef.current.joyY = 0;
      setJoyThumb({ x: 0, y: 0 });
    }
  };

  const handleLookStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" || joyPointerIdRef.current === e.pointerId) return;
    if (simRef.current.lookTouchId !== null || simRef.current.introTimer > 0) return;
    simRef.current.lookTouchId = e.pointerId;
    simRef.current.lastTouchX = e.clientX;
    simRef.current.lastTouchY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (simRef.current.lookTouchId !== e.pointerId) return;
    const dx = e.clientX - simRef.current.lastTouchX;
    const dy = e.clientY - simRef.current.lastTouchY;
    simRef.current.lastTouchX = e.clientX;
    simRef.current.lastTouchY = e.clientY;
    const sens = simRef.current.mobileAdsToggle ? 0.003 : 0.0048;
    simRef.current.yaw -= dx * sens;
    simRef.current.pitch = Math.max(-1.1, Math.min(1.1, simRef.current.pitch - dy * sens * 0.88));
  };
  const handleLookEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (simRef.current.lookTouchId === e.pointerId) simRef.current.lookTouchId = null;
  };

  const handleShare = async () => {
    playClick();
    const text = t.games.zombieOps.shareTemplate(formatTimer(elapsedMs), kills);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const ch2ObjText = c4Planted
    ? t.games.zombieOps.ch2ObjEscape
    : hasAntivirus
    ? t.games.zombieOps.ch2ObjC4
    : bossHpRatio !== null && bossHpRatio > 0
    ? t.games.zombieOps.ch2ObjBoss
    : t.games.zombieOps.ch2ObjAntivirus;

  const isPlaying = stage === "ch1" || stage === "ch2";
  const toMapX = (wx: number) => ((wx - -145) / 290) * 100;
  const toMapY = (wz: number) => ((wz - -232) / 394) * 100;

  return (
    <div
      className="fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none select-none bg-[#09090B]"
      style={{ WebkitUserSelect: "none" }}
    >
      {/* Show just. white header ONLY outside active edge-to-edge fullscreen gameplay */}
      {!isPlaying && stage !== "base_transition" && stage !== "drop_fade" && (
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#ECE7DF] bg-white px-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              onClick={() => {
                if (document.pointerLockElement) document.exitPointerLock?.();
                playClick();
              }}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-2.5 py-1 text-xs font-bold text-[#18181B] hover:border-[#FF7A18]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.backHome.replace("← ", "")}</span>
            </Link>
            <span className="font-[family-name:var(--font-fredoka)] text-xl font-bold tracking-tight text-[#18181B]">
              just<span className="text-[#FF7A18]">.</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {bestRecord && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-2.5 py-1 text-xs font-bold text-[#18181B]">
                <Trophy className="h-3.5 w-3.5 text-[#FF7A18]" />
                <strong className="text-[#EA6A0B] tabular-nums">
                  {formatTimer(bestRecord.bestTimeMs)}
                </strong>
              </span>
            )}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? t.soundOn : t.soundOff}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] text-[#18181B] hover:border-[#FF7A18] cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#FF7A18]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#71717A]" />
              )}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex h-9 items-center rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-2.5 text-xs font-extrabold text-[#18181B] hover:border-[#FF7A18] cursor-pointer"
            >
              {lang === "uz" ? "O‘Z" : "QAA"}
            </button>
          </div>
        </header>
      )}

      {/* Main 3D Stage */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <div
          ref={mountRef}
          className="absolute inset-0 h-full w-full touch-none select-none"
          style={{ touchAction: "none" }}
        />

        {/* Mobile Touch-Look Surface */}
        {isPlaying && isTouchDevice && !mapOpen && !introActive && (
          <div
            onPointerDown={handleLookStart}
            onPointerMove={handleLookMove}
            onPointerUp={handleLookEnd}
            onPointerCancel={handleLookEnd}
            className="absolute inset-0 z-10 touch-none select-none"
            style={{ touchAction: "none" }}
          />
        )}

        {/* ADS Peripheral Blur/Dark Vignette */}
        {isPlaying && isAds && (
          <div
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-150"
            style={{
              background:
                "radial-gradient(circle at center, transparent 28%, rgba(4, 6, 12, 0.72) 86%)",
            }}
          />
        )}

        {/* Low HP (< 35%) Screen-Edge Crimson Pulse */}
        {isPlaying && hp < 35 && (
          <div
            className="pointer-events-none absolute inset-0 z-10 animate-pulse"
            style={{
              background:
                "radial-gradient(circle at center, transparent 48%, rgba(220, 38, 38, 0.48) 98%)",
            }}
          />
        )}

        {/* Mission-Intro 2.5s Lower-Third Cinematic Banner */}
        {stage === "ch1" && introActive && (
          <div className="pointer-events-none absolute inset-x-0 bottom-12 z-20 flex flex-col items-center px-4 text-center">
            <div className="rounded-2xl border border-white/15 bg-black/75 px-5 py-3 backdrop-blur-md shadow-2xl">
              <div className="text-[10px] font-black tracking-[0.22em] text-[#FF7A18]">
                {t.games.zombieOps.ch1Title}
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-lg font-bold text-white sm:text-xl">
                {t.games.zombieOps.ch1Obj}
              </div>
            </div>
          </div>
        )}

        {/* === 1. OPENING BRIEFING STORY OVERLAY === */}
        {stage === "briefing" && currentSlide && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-gradient-to-b from-[#09090B]/96 to-[#18181B]/96 p-4 backdrop-blur-md">
            <div className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-900/95 p-6 text-white shadow-2xl sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#FF7A18]/40 bg-[#FF7A18]/15 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#FF7A18]">
                  {currentSlide.tag}
                </span>
                <button
                  type="button"
                  onClick={launchChapter1}
                  className="text-xs font-bold text-zinc-400 hover:text-white cursor-pointer"
                >
                  {t.games.zombieOps.skipBtn} →
                </button>
              </div>

              <div className="mt-4 flex h-28 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950/90">
                <svg viewBox="0 0 180 70" className="h-20 w-44" aria-hidden="true">
                  {slideIdx === 0 && (
                    <>
                      <rect x="20" y="24" width="26" height="36" fill="#27272A" />
                      <rect x="52" y="16" width="32" height="44" fill="#3F3F46" />
                      <rect x="92" y="28" width="24" height="32" fill="#27272A" />
                      <circle cx="145" cy="30" r="14" fill="rgba(239,68,68,0.25)" stroke="#EF4444" strokeWidth="2" />
                      <path d="M145 22 V32 M145 36 V38" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
                    </>
                  )}
                  {slideIdx === 1 && (
                    <>
                      <circle cx="90" cy="35" r="22" fill="rgba(74,222,128,0.18)" stroke="#4ADE80" strokeWidth="2" strokeDasharray="5 3" />
                      <rect x="78" y="23" width="24" height="24" rx="4" fill="#4ADE80" />
                      <rect x="83" y="30" width="5" height="5" fill="#EF4444" />
                      <rect x="92" y="30" width="5" height="5" fill="#EF4444" />
                    </>
                  )}
                  {slideIdx === 2 && (
                    <>
                      {[52, 90, 128].map((cx) => (
                        <g key={cx}>
                          <rect x={cx - 10} y="24" width="20" height="22" rx="3" fill="#27272A" stroke="#FF7A18" strokeWidth="2" />
                          <rect x={cx - 11} y="14" width="22" height="10" rx="3" fill="#FF7A18" />
                        </g>
                      ))}
                    </>
                  )}
                  {slideIdx === 3 && (
                    <>
                      <path d="M24 52 H72 V24 H134" fill="none" stroke="#FF7A18" strokeWidth="3" strokeDasharray="6 4" />
                      <circle cx="24" cy="52" r="5" fill="#F4F4F5" />
                      <rect x="132" y="12" width="28" height="26" rx="4" fill="rgba(34,197,94,0.2)" stroke="#22C55E" strokeWidth="2.5" />
                      <circle cx="146" cy="25" r="6" fill="#22C55E" />
                    </>
                  )}
                </svg>
              </div>

              <h2 className="mt-4 font-[family-name:var(--font-fredoka)] text-xl font-bold text-white sm:text-2xl">
                {currentSlide.title}
              </h2>
              <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-zinc-300">
                {currentSlide.body.slice(0, typedLen)}
                <span className="animate-pulse text-[#FF7A18]">|</span>
              </p>

              <div className="mt-5 flex items-center justify-between gap-3">
                <div className="flex gap-1.5">
                  {t.games.zombieOps.briefingSlides.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === slideIdx ? "w-6 bg-[#FF7A18]" : "w-2 bg-zinc-700"
                      }`}
                    />
                  ))}
                </div>

                {slideIdx < t.games.zombieOps.briefingSlides.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      void unlockBaseSound();
                      playClick();
                      setSlideIdx((s) => s + 1);
                      setTypedLen(0);
                    }}
                    className="min-h-[44px] rounded-2xl bg-[#FF7A18] px-5 py-2 text-sm font-bold text-white hover:bg-[#EA6A0B] cursor-pointer"
                  >
                    {t.games.zombieOps.nextSlideBtn} →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={launchChapter1}
                    className="min-h-[46px] rounded-2xl bg-[#FF7A18] px-6 py-2 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A18]/30 hover:bg-[#EA6A0B] cursor-pointer"
                  >
                    {t.games.zombieOps.startMissionBtn}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* === 2. BASE TRANSITION & HELICOPTER DROP FADE === */}
        {stage === "base_transition" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <div className="w-full max-w-md rounded-3xl border border-emerald-500/40 bg-zinc-900 p-6 text-center text-white shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h2 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-emerald-300">
                {t.games.zombieOps.baseTransitionTitle}
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                {t.games.zombieOps.baseTransitionBody}
              </p>
              <button
                type="button"
                onClick={launchChapter2WithFade}
                className="mt-5 min-h-[48px] w-full rounded-2xl bg-[#FF7A18] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#EA6A0B] cursor-pointer"
              >
                {t.games.zombieOps.baseContinueBtn} →
              </button>
            </div>
          </div>
        )}

        {stage === "drop_fade" && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#09090B] text-white">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#FF7A18] border-t-transparent" />
            <p className="mt-4 font-[family-name:var(--font-fredoka)] text-xl font-bold text-amber-300">
              {t.games.zombieOps.ch2Title}...
            </p>
          </div>
        )}

        {/* === 3. ACTIVE AAA FROSTED FPS HUD === */}
        {isPlaying && !introActive && (
          <>
            {/* Top Center Thin Compass Strip (N / E / S / W + Objective Diamond + Kapitan Chevron) */}
            {!mapOpen && (
              <div className="pointer-events-none absolute top-2 left-1/2 z-20 -translate-x-1/2">
                <div className="relative h-7 w-52 sm:w-72 overflow-hidden rounded-full border border-white/15 bg-black/65 backdrop-blur-md shadow-lg">
                  <div className="absolute top-0 left-1/2 h-1.5 w-0.5 -translate-x-1/2 bg-[#FF7A18]" />
                  {COMPASS_MARKS.map((m) => {
                    const rel = normalizeDeg(m.deg - compassState.headingDeg);
                    if (Math.abs(rel) > 85) return null;
                    const leftPct = 50 + (rel / 85) * 48;
                    return (
                      <span
                        key={m.label}
                        style={{ left: `${leftPct}%` }}
                        className="absolute top-1.5 -translate-x-1/2 text-[9px] font-extrabold text-zinc-300 tracking-wider"
                      >
                        {m.label}
                      </span>
                    );
                  })}
                  {/* Objective Green Diamond */}
                  {Math.abs(compassState.objRelDeg) <= 85 && (
                    <span
                      style={{
                        left: `${50 + (compassState.objRelDeg / 85) * 48}%`,
                      }}
                      className="absolute bottom-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-emerald-400 shadow-[0_0_6px_#34d399]"
                    />
                  )}
                  {/* Kapitan Amber Chevron */}
                  {compassState.kapRelDeg !== null &&
                    Math.abs(compassState.kapRelDeg) <= 85 && (
                      <span
                        style={{
                          left: `${50 + (compassState.kapRelDeg / 85) * 48}%`,
                        }}
                        className="absolute bottom-0.5 -translate-x-1/2 text-[9px] font-black text-[#FF7A18]"
                      >
                        ▲
                      </span>
                    )}
                </div>
              </div>
            )}

            {/* Full-Screen Sniper Tactical Scope Overlay ([3] Snayper + ADS) */}
            {weapon === "sniper" && isAds && !mapOpen && (
              <div className="pointer-events-none fixed inset-0 z-15 flex items-center justify-center bg-black/75">
                <svg viewBox="0 0 100 100" className="h-full w-full max-w-[100dvh]" aria-hidden="true">
                  <defs>
                    <mask id="sniperScopeAperture">
                      <rect x="0" y="0" width="100" height="100" fill="white" />
                      <circle cx="50" cy="50" r="38" fill="black" />
                    </mask>
                  </defs>
                  <rect
                    x="-100"
                    y="-100"
                    width="300"
                    height="300"
                    fill="#030407"
                    mask="url(#sniperScopeAperture)"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#27272a"
                    strokeWidth="1.2"
                  />
                  <line x1="12" y1="50" x2="88" y2="50" stroke="rgba(255,255,255,0.72)" strokeWidth="0.26" />
                  <line x1="50" y1="12" x2="50" y2="88" stroke="rgba(255,255,255,0.72)" strokeWidth="0.26" />
                  {/* Heavy Outer Stadia Posts */}
                  <line x1="12" y1="50" x2="32" y2="50" stroke="#09090b" strokeWidth="1.2" />
                  <line x1="68" y1="50" x2="88" y2="50" stroke="#09090b" strokeWidth="1.2" />
                  <line x1="50" y1="68" x2="50" y2="88" stroke="#09090b" strokeWidth="1.2" />
                  {/* Mil-Dot Rangefinder Ticks */}
                  {[-12, -8, -4, 4, 8, 12].map((d) => (
                    <g key={d}>
                      <line x1={50 + d} y1="48.9" x2={50 + d} y2="51.1" stroke="rgba(255,255,255,0.75)" strokeWidth="0.28" />
                      <line x1="48.9" y1={50 + d} x2="51.1" y2={50 + d} stroke="rgba(255,255,255,0.75)" strokeWidth="0.28" />
                    </g>
                  ))}
                  <circle cx="50" cy="50" r="0.65" fill="#ef4444" />
                </svg>
              </div>
            )}

            {/* Compact Overhead Squad Chevrons (NO giant blocking banners!) */}
            {!mapOpen &&
              allyMarkers.map((am, idx) => (
                <div
                  key={idx}
                  className="pointer-events-none absolute z-15 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  style={{ left: `${am.xPct}%`, top: `${am.yPct}%` }}
                >
                  {am.isKapitan ? (
                    <>
                      <span className="text-[9px] font-black text-emerald-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] tabular-nums">
                        {am.distM}m
                      </span>
                      <div className="h-2.5 w-2.5 rotate-45 border border-white bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    </>
                  ) : (
                    <span className="text-[10px] font-black text-lime-300/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                      ▼
                    </span>
                  )}
                </div>
              ))}

            {/* Elevator 1 -> 16 Floor Display Overlay */}
            {elevatorFloor !== null && (
              <div className="pointer-events-none absolute top-16 left-1/2 z-25 -translate-x-1/2 rounded-2xl border border-amber-400/50 bg-black/85 px-5 py-2.5 text-center backdrop-blur-md shadow-2xl">
                <div className="text-[10px] font-black tracking-[0.2em] text-zinc-400">
                  {t.games.zombieOps.elevatorFloorLabel}
                </div>
                <div className="font-[family-name:var(--font-fredoka)] text-3xl font-extrabold text-[#FF7A18] tabular-nums">
                  {String(elevatorFloor).padStart(2, "0")} / 16
                </div>
              </div>
            )}

            {/* Rooftop Target Overwatch Counter (Tomni tozalash: X / 8) */}
            {rooftopCount !== null && (
              <div className="pointer-events-none absolute top-24 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-red-400/50 bg-black/80 px-3.5 py-1.5 text-xs font-extrabold text-amber-200 backdrop-blur-md shadow-lg tabular-nums">
                {t.games.zombieOps.rooftopCounterLabel}: {rooftopCount.killed} / {rooftopCount.total}
              </div>
            )}

            {/* Dynamic Crosshair (hidden in Sniper ADS & Elevator) + Hit-Marker (X) */}
            {!mapOpen && !(weapon === "sniper" && isAds) && elevatorFloor === null && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  {hitMarker !== "none" && (
                    <svg viewBox="0 0 36 36" className="absolute h-8 w-8" aria-hidden="true">
                      <line
                        x1="7"
                        y1="7"
                        x2="13"
                        y2="13"
                        stroke={hitMarker === "kill" ? "#EF4444" : "#FFFFFF"}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <line
                        x1="29"
                        y1="7"
                        x2="23"
                        y2="13"
                        stroke={hitMarker === "kill" ? "#EF4444" : "#FFFFFF"}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <line
                        x1="7"
                        y1="29"
                        x2="13"
                        y2="23"
                        stroke={hitMarker === "kill" ? "#EF4444" : "#FFFFFF"}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <line
                        x1="29"
                        y1="29"
                        x2="23"
                        y2="23"
                        stroke={hitMarker === "kill" ? "#EF4444" : "#FFFFFF"}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}

                  {isAds ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-red-500/45 bg-red-950/5">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_8px_#EF4444]" />
                    </div>
                  ) : (
                    <div className="relative flex items-center justify-center">
                      <span
                        style={{ transform: `translateY(-${crosshairSpread}px)` }}
                        className="absolute h-2 w-0.5 bg-white/90 transition-transform duration-75"
                      />
                      <span
                        style={{ transform: `translateY(${crosshairSpread}px)` }}
                        className="absolute h-2 w-0.5 bg-white/90 transition-transform duration-75"
                      />
                      <span
                        style={{ transform: `translateX(-${crosshairSpread}px)` }}
                        className="absolute h-0.5 w-2 bg-white/90 transition-transform duration-75"
                      />
                      <span
                        style={{ transform: `translateX(${crosshairSpread}px)` }}
                        className="absolute h-0.5 w-2 bg-white/90 transition-transform duration-75"
                      />
                      <span className="h-1 w-1 rounded-full bg-[#FF7A18]" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Top-Left Compact Exit/Sound/Lang Pill + HP + 1/2/3 Weapons + Kills */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 z-20 flex flex-col gap-1.5 sm:top-3 sm:left-3">
              <div className="pointer-events-auto flex items-center gap-1.5">
                <Link
                  href="/"
                  onClick={() => {
                    if (document.pointerLockElement) document.exitPointerLock?.();
                    playClick();
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-black/65 px-2.5 text-[11px] font-bold text-zinc-200 backdrop-blur-md hover:border-[#FF7A18]"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span className="hidden sm:inline">{t.games.zombieOps.exitBtn}</span>
                </Link>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={soundEnabled ? t.soundOn : t.soundOff}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/65 text-white backdrop-blur-md hover:border-[#FF7A18] cursor-pointer"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#FF7A18]" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex h-8 items-center rounded-xl border border-white/15 bg-black/65 px-2 text-[10px] font-extrabold text-zinc-200 backdrop-blur-md hover:border-[#FF7A18] cursor-pointer"
                >
                  {lang === "uz" ? "O‘Z" : "QAA"}
                </button>
                <div className="flex h-8 items-center gap-2 rounded-xl border border-white/15 bg-black/65 px-2.5 text-xs font-bold text-white backdrop-blur-md">
                  <Heart className="h-3.5 w-3.5 text-rose-400 fill-rose-400" />
                  <div className="h-2 w-14 sm:w-20 overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full transition-all ${
                        hp > 50 ? "bg-emerald-400" : hp > 25 ? "bg-amber-400" : "bg-rose-500"
                      }`}
                      style={{ width: `${hp}%` }}
                    />
                  </div>
                  <span className="tabular-nums text-[11px]">{hp}</span>
                </div>
              </div>

              <div className="pointer-events-auto flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => switchWeapon("ar")}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold backdrop-blur-md cursor-pointer ${
                    weapon === "ar"
                      ? "border-[#FF7A18] bg-[#FF7A18] text-white"
                      : "border-white/15 bg-black/60 text-zinc-300"
                  }`}
                >
                  [1] {t.games.zombieOps.weaponAr}
                </button>
                <button
                  type="button"
                  onClick={() => switchWeapon("pistol")}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold backdrop-blur-md cursor-pointer ${
                    weapon === "pistol"
                      ? "border-[#FF7A18] bg-[#FF7A18] text-white"
                      : "border-white/15 bg-black/60 text-zinc-300"
                  }`}
                >
                  [2] {t.games.zombieOps.weaponPistol}
                </button>
                <button
                  type="button"
                  onClick={() => switchWeapon("sniper")}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold backdrop-blur-md cursor-pointer ${
                    weapon === "sniper"
                      ? "border-cyan-400 bg-cyan-600 text-white"
                      : "border-white/15 bg-black/60 text-zinc-300"
                  }`}
                >
                  [3] {t.games.zombieOps.weaponSniper}
                </button>
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/60 px-2 py-1 text-[11px] font-bold text-zinc-200 backdrop-blur-md tabular-nums">
                  <Skull className="h-3 w-3 text-emerald-400" />
                  {kills}
                </span>
              </div>
            </div>

            {/* Top-Right Mission Pill + Map + Kill Feed + C4 */}
            <div className="pointer-events-none absolute top-2.5 right-2.5 z-20 flex flex-col items-end gap-1.5 sm:top-3 sm:right-3">
              <div className="flex items-center gap-1.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#FF7A18]/45 bg-black/65 px-2.5 py-1.5 text-xs font-extrabold text-white backdrop-blur-md">
                  <Navigation
                    className="h-3.5 w-3.5 text-[#FF7A18] fill-current transition-transform duration-100"
                    style={{ transform: `rotate(${compassState.objRelDeg}deg)` }}
                  />
                  <span className="max-w-[125px] truncate sm:max-w-none">
                    {stage === "ch1"
                      ? inAirbaseFob
                        ? t.games.zombieOps.ch1ObjBriefing
                        : towerPhaseUi === "horde" || towerPhaseUi === "lobby"
                        ? t.games.zombieOps.ch1ObjTowerLobby
                        : t.games.zombieOps.ch1Obj
                      : ch2ObjText}
                  </span>
                  <span className="border-l border-white/20 pl-2 text-amber-300 tabular-nums">
                    {formatTimer(elapsedMs)}
                  </span>
                </div>

                {stage === "ch1" && (
                  <button
                    type="button"
                    onClick={() => setMapOpen((m) => !m)}
                    className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-white/20 bg-black/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md hover:border-[#FF7A18] cursor-pointer"
                  >
                    <MapIcon className="h-3.5 w-3.5 text-[#FF7A18]" />
                    <span className="hidden sm:inline">{t.games.zombieOps.mapBtn}</span>
                  </button>
                )}
              </div>

              {c4Remaining !== null && (
                <div className="inline-flex animate-pulse items-center gap-2 rounded-xl border border-red-500 bg-red-950/90 px-3 py-1.5 text-sm font-black text-red-200 shadow-lg tabular-nums">
                  <Flame className="h-4 w-4 text-red-400" />
                  <span>
                    {t.games.zombieOps.c4TimerLabel}: {c4Remaining}s
                  </span>
                </div>
              )}

              {killFeed.length > 0 && (
                <div className="hidden sm:flex flex-col items-end gap-1 mt-0.5">
                  {killFeed.map((kf) => (
                    <span
                      key={kf.id}
                      className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold backdrop-blur-xs ${
                        kf.isPlayer
                          ? "border-[#FF7A18]/40 bg-black/65 text-amber-200"
                          : "border-white/10 bg-black/55 text-zinc-300"
                      }`}
                    >
                      {kf.text}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Clean Bottom-Right AAA Ammo Block + Weapon Silhouette (desktop bottom-right; mobile tucked top-left under weapon pills) */}
            <div
              className={`pointer-events-none absolute z-20 rounded-2xl border border-white/15 bg-black/65 px-3 py-2 text-white backdrop-blur-md shadow-xl ${
                isTouchDevice ? "top-[96px] left-2.5" : "bottom-4 right-4"
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Minimal AR / Pistol / Sniper SVG Silhouette */}
                <svg viewBox="0 0 64 24" className="h-5 w-12 text-zinc-300" fill="currentColor" aria-hidden="true">
                  {weapon === "ar" ? (
                    <path d="M4 9h34v4H4zm34 1h20v2H38zm-24 3l2 8h5l-2-8zm-8 0l-2 6h4l2-6zm16-6h8v2h-8z" />
                  ) : weapon === "sniper" ? (
                    <path d="M2 10h26v4H2zm26 1h32v1.5H28zm-10-5h14v2H18zm-10 8l-2 6h4l2-6zm14 0l1 5h4l-1-5z" />
                  ) : (
                    <path d="M18 6h26v5H18zm4 5l-3 10h6l3-10zm18-7h3v2h-3z" />
                  )}
                </svg>

                <div className="flex items-baseline gap-1 tabular-nums">
                  {reloading ? (
                    <span className="text-sm font-black tracking-wider text-amber-300 animate-pulse">
                      RELOAD...
                    </span>
                  ) : weapon === "ar" ? (
                    <>
                      <span className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-white">
                        {arMag}
                      </span>
                      <span className="text-xs font-bold text-zinc-400">/ {arReserve}</span>
                    </>
                  ) : weapon === "sniper" ? (
                    <>
                      <span className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-cyan-300">
                        {sniperMag}
                      </span>
                      <span className="text-xs font-bold text-zinc-400">/ {sniperReserve}</span>
                    </>
                  ) : (
                    <>
                      <span className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-white">
                        {pistolMag}
                      </span>
                      <span className="text-xs font-bold text-zinc-400">/ ∞</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1 border-l border-white/15 pl-2.5 text-xs font-extrabold text-[#FF7A18] tabular-nums">
                  <Bomb className="h-3.5 w-3.5" />
                  <span>{grenades}</span>
                </div>
              </div>
            </div>

            {/* COD-Style Top-Center Tactical Radio Callout Toast */}
            {radioCallout && (
              <div className="pointer-events-none absolute top-12 left-1/2 z-20 flex w-[90vw] max-w-md -translate-x-1/2 items-center gap-2 rounded-xl border border-emerald-400/45 bg-black/85 px-3.5 py-2 text-xs font-extrabold text-emerald-200 shadow-xl backdrop-blur-md">
                <Radio className="h-4 w-4 shrink-0 animate-pulse text-emerald-400" />
                <span className="truncate sm:whitespace-normal">{radioCallout}</span>
              </div>
            )}

            {/* Chapter 2 Mutant Boss HP Bar */}
            {stage === "ch2" && bossHpRatio !== null && bossHpRatio > 0 && (
              <div className="pointer-events-none absolute top-24 left-1/2 z-20 w-[72vw] max-w-xs -translate-x-1/2 rounded-xl border border-orange-500/40 bg-black/75 px-3 py-1.5 backdrop-blur-md">
                <div className="mb-1 flex items-center justify-between text-[10px] font-black tracking-wider text-orange-300">
                  <span>{t.games.zombieOps.bossLabel}</span>
                  <span>{Math.round(bossHpRatio * 100)}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-orange-500 transition-all duration-100"
                    style={{ width: `${Math.round(bossHpRatio * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Interactive [E]/[F] Prompt Button (Elevator, Zipline, Hatch in Ch1 or Antivirus/C4 in Ch2) */}
            {(ch1Prompt || ch2Prompt) && (
              <div className="absolute bottom-24 left-1/2 z-25 -translate-x-1/2 sm:bottom-16">
                <button
                  type="button"
                  onClick={() => {
                    simRef.current.pendingInteract = true;
                  }}
                  style={{ touchAction: "none" }}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-cyan-400/60 bg-black/90 px-4 py-2 text-xs font-extrabold text-cyan-200 shadow-xl active:scale-95 cursor-pointer select-none"
                >
                  <Hand className="h-4 w-4 text-cyan-300" />
                  <span>{ch1Prompt ?? ch2Prompt}</span>
                </button>
              </div>
            )}

            {/* Rapid Hatch Descent Fade Overlay */}
            {hatchFade && <div className="pointer-events-none fixed inset-0 z-45 bg-black/95" />}

            {/* Chapter 1 Winding City Tactical Map Overlay ([M]) */}
            {mapOpen && stage === "ch1" && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
                <div className="w-full max-w-sm rounded-3xl border border-zinc-700 bg-zinc-900 p-4 text-white shadow-2xl">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#FF7A18]">
                      {t.games.zombieOps.mapTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMapOpen(false)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="relative mx-auto h-96 w-72 overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                      {/* City Road Network */}
                      {CH1_ROAD_RECTS.map((r, idx) => (
                        <rect
                          key={idx}
                          x={toMapX(r.minX)}
                          y={toMapY(r.minZ)}
                          width={toMapX(r.maxX) - toMapX(r.minX)}
                          height={toMapY(r.maxZ) - toMapY(r.minZ)}
                          fill="#1e293b"
                        />
                      ))}

                      {/* Massive 120x120m Military Airbase Blueprint */}
                      <rect
                        x={toMapX(-60)}
                        y={toMapY(-224)}
                        width={toMapX(60) - toMapX(-60)}
                        height={toMapY(-104) - toMapY(-224)}
                        fill="rgba(34,197,94,0.12)"
                        stroke="#22C55E"
                        strokeWidth="0.7"
                      />
                      {/* Zone A: Asphalt Runway */}
                      <rect
                        x={toMapX(-53)}
                        y={toMapY(-218)}
                        width={toMapX(-35) - toMapX(-53)}
                        height={toMapY(-112) - toMapY(-218)}
                        fill="#334155"
                        stroke="#94a3b8"
                        strokeWidth="0.3"
                      />
                      {/* 3 Fighter Jets */}
                      {CH1_JET_BAYS.map((jb, i) => (
                        <circle
                          key={`jet-${i}`}
                          cx={toMapX(jb.x)}
                          cy={toMapY(jb.z)}
                          r="1.3"
                          fill="#38bdf8"
                        />
                      ))}
                      {/* Zone B: Helipads */}
                      <circle
                        cx={toMapX(CH1_HELI_POS.x)}
                        cy={toMapY(CH1_HELI_POS.z)}
                        r="2.4"
                        fill="rgba(34,197,94,0.3)"
                        stroke="#22C55E"
                        strokeWidth="0.5"
                      />
                      <circle
                        cx={toMapX(0)}
                        cy={toMapY(-202)}
                        r="2.2"
                        fill="rgba(245,158,11,0.25)"
                        stroke="#F59E0B"
                        strokeWidth="0.5"
                      />
                      {/* Zone C: Heavy Armor Motor Pool */}
                      {CH1_TANKS.map((tk, i) => (
                        <rect
                          key={`tk-${i}`}
                          x={toMapX(tk.x) - 1.2}
                          y={toMapY(tk.z) - 1.2}
                          width="2.4"
                          height="2.4"
                          fill="#84cc16"
                        />
                      ))}
                      {/* Zone D: Command & Briefing Tents */}
                      {CH1_TENTS.map((tn, i) => (
                        <rect
                          key={`tn-${i}`}
                          x={toMapX(tn.x - tn.w / 2)}
                          y={toMapY(tn.z - tn.d / 2)}
                          width={toMapX(tn.x + tn.w / 2) - toMapX(tn.x - tn.w / 2)}
                          height={toMapY(tn.z + tn.d / 2) - toMapY(tn.z - tn.d / 2)}
                          fill={tn.isBriefing ? "#10b981" : tn.isMedical ? "#ef4444" : "#64748b"}
                          opacity="0.85"
                        />
                      ))}

                      {/* 16-Story Twin Towers + Rooftop Zipline on Map */}
                      <rect
                        x={toMapX(TOWER_A_RECT.minX)}
                        y={toMapY(TOWER_A_RECT.minZ)}
                        width={toMapX(TOWER_A_RECT.maxX) - toMapX(TOWER_A_RECT.minX)}
                        height={toMapY(TOWER_A_RECT.maxZ) - toMapY(TOWER_A_RECT.minZ)}
                        fill="rgba(255,122,24,0.28)"
                        stroke="#FF7A18"
                        strokeWidth="0.6"
                      />
                      <rect
                        x={toMapX(TOWER_B_RECT.minX)}
                        y={toMapY(TOWER_B_RECT.minZ)}
                        width={toMapX(TOWER_B_RECT.maxX) - toMapX(TOWER_B_RECT.minX)}
                        height={toMapY(TOWER_B_RECT.maxZ) - toMapY(TOWER_B_RECT.minZ)}
                        fill="rgba(6,182,212,0.25)"
                        stroke="#22d3ee"
                        strokeWidth="0.6"
                      />
                      <line
                        x1={toMapX(TOWER_A_ANCHOR.x)}
                        y1={toMapY(TOWER_A_ANCHOR.z)}
                        x2={toMapX(TOWER_B_ANCHOR.x)}
                        y2={toMapY(TOWER_B_ANCHOR.z)}
                        stroke="#fef08a"
                        strokeWidth="0.8"
                        strokeDasharray="1.5 1.2"
                      />

                      {/* Zombie Ambush Heat Zones */}
                      {CH1_AMBUSHES.map((amb) => (
                        <circle
                          key={amb.id}
                          cx={toMapX(amb.centerX)}
                          cy={toMapY(amb.centerZ)}
                          r="4.2"
                          fill="rgba(239,68,68,0.18)"
                          stroke="rgba(239,68,68,0.65)"
                          strokeWidth="0.45"
                        />
                      ))}

                      {/* Kapitan Dashed Squad Route */}
                      <polyline
                        fill="none"
                        stroke="rgba(255,122,24,0.8)"
                        strokeWidth="1.4"
                        strokeDasharray="2.5 1.8"
                        points={CH1_ROUTE.map(
                          (wp) => `${toMapX(wp.x).toFixed(1)},${toMapY(wp.z).toFixed(1)}`
                        ).join(" ")}
                      />
                    </svg>

                    {/* Airbase Blueprint Zone Tags */}
                    <span
                      style={{ left: `${toMapX(-44)}%`, top: `${toMapY(-165)}%` }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 -rotate-90 text-[7px] font-black tracking-widest text-sky-300/80"
                    >
                      RUNWAY • 3x JET
                    </span>
                    <span
                      style={{ left: `${toMapX(35)}%`, top: `${toMapY(-145)}%` }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-black text-lime-300/85"
                    >
                      4x TANK
                    </span>
                    <span
                      style={{ left: `${toMapX(0)}%`, top: `${toMapY(-178)}%` }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-black text-emerald-300"
                    >
                      HELIPAD
                    </span>
                    <span
                      style={{ left: `${toMapX(0)}%`, top: `${toMapY(-136)}%` }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded bg-emerald-500/30 px-1 text-[7px] font-black text-emerald-200"
                    >
                      BRIEFING
                    </span>

                    {CH1_ROUTE.filter((wp) => wp.landmarkId).map((wp) => (
                      <div
                        key={wp.id}
                        style={{ left: `${toMapX(wp.x)}%`, top: `${toMapY(wp.z)}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                      >
                        <span
                          className={`rounded px-1 py-0.5 text-[8px] font-extrabold whitespace-nowrap shadow-xs ${
                            wp.landmarkId === "baza"
                              ? "bg-emerald-500/25 text-emerald-300"
                              : wp.waitAtAmbushId
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-zinc-900/85 text-zinc-300"
                          }`}
                        >
                          {t.games.zombieOps.landmarks[wp.landmarkId!]}
                        </span>
                      </div>
                    ))}

                    {mapSnap.zombies.map((z, i) => (
                      <span
                        key={i}
                        style={{ left: `${toMapX(z.x)}%`, top: `${toMapY(z.z)}%` }}
                        className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500"
                      />
                    ))}

                    {mapSnap.allies.map((a, i) => (
                      <span
                        key={i}
                        style={{ left: `${toMapX(a.x)}%`, top: `${toMapY(a.z)}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                          a.isKapitan
                            ? "h-2.5 w-2.5 rotate-45 border border-white bg-emerald-400"
                            : "h-2 w-2 rounded-full bg-sky-400"
                        }`}
                      />
                    ))}

                    <span
                      style={{
                        left: `${toMapX(mapSnap.px)}%`,
                        top: `${toMapY(mapSnap.pz)}%`,
                      }}
                      className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#FF7A18]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Virtual Joystick + ADS/Shoot/Grenade/Reload */}
            {isTouchDevice && !mapOpen && (
              <>
                <div
                  className="absolute z-20"
                  style={{
                    bottom: "max(1rem, env(safe-area-inset-bottom))",
                    left: "max(1rem, env(safe-area-inset-left))",
                  }}
                >
                  <div
                    onPointerDown={handleJoyDown}
                    onPointerMove={handleJoyMove}
                    onPointerUp={handleJoyUp}
                    onPointerCancel={handleJoyUp}
                    className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/45 bg-black/35 backdrop-blur-xs touch-none select-none"
                    style={{ touchAction: "none" }}
                  >
                    <div
                      style={{ transform: `translate(${joyThumb.x}px, ${joyThumb.y}px)` }}
                      className="h-12 w-12 rounded-full border-2 border-white bg-[#FF7A18]/95 shadow-md"
                    />
                  </div>
                </div>

                <div
                  className="absolute z-20 flex flex-col items-end gap-2.5"
                  style={{
                    bottom: "max(1rem, env(safe-area-inset-bottom))",
                    right: "max(1rem, env(safe-area-inset-right))",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onPointerDown={() => {
                        simRef.current.mobileAdsToggle = !simRef.current.mobileAdsToggle;
                        setIsAds(simRef.current.mobileAdsToggle);
                        playClick();
                      }}
                      style={{ touchAction: "none" }}
                      className={`flex h-12 px-3 items-center justify-center rounded-full border text-xs font-extrabold active:scale-95 touch-none select-none ${
                        isAds
                          ? "border-red-400 bg-red-600/90 text-white"
                          : "border-white/30 bg-black/80 text-zinc-200"
                      }`}
                    >
                      {t.games.zombieOps.adsLabel}
                    </button>
                    <button
                      type="button"
                      onPointerDown={() => {
                        simRef.current.pendingReload = true;
                      }}
                      style={{ touchAction: "none" }}
                      className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/80 text-xs font-extrabold text-white active:scale-95 touch-none select-none"
                    >
                      R
                    </button>
                    <button
                      type="button"
                      disabled={grenades <= 0}
                      onPointerDown={() => {
                        simRef.current.pendingGrenade = true;
                      }}
                      style={{ touchAction: "none" }}
                      className="flex h-12 px-3.5 items-center justify-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-600/90 text-xs font-extrabold text-white active:scale-95 disabled:opacity-45 touch-none select-none"
                    >
                      <Bomb className="h-4 w-4" />
                      <span>{grenades}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      void unlockBaseSound();
                      simRef.current.isFiring = true;
                    }}
                    onPointerUp={() => {
                      simRef.current.isFiring = false;
                    }}
                    onPointerCancel={() => {
                      simRef.current.isFiring = false;
                    }}
                    onPointerLeave={() => {
                      simRef.current.isFiring = false;
                    }}
                    className="flex min-h-[64px] min-w-[104px] items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-[#FF7A18] px-4 text-sm font-extrabold text-white shadow-xl active:scale-95 touch-none select-none"
                  >
                    <Crosshair className="h-5 w-5" />
                    <span>OTISH</span>
                  </button>
                </div>
              </>
            )}

            {/* Desktop Controls Hint Strip */}
            {!isTouchDevice && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-xl border border-white/15 bg-black/65 px-4 py-1.5 text-[11px] font-semibold text-zinc-200 backdrop-blur-md whitespace-nowrap">
                WASD • Shift Yugurish • O‘ng tugma ADS • 1/2/3 Snayper • R • G • E/F Harakat •{" "}
                {stage === "ch1" ? "M Xarita • " : ""}
                <span className="text-amber-300">
                  {isPointerLocked ? "ESC — ozod" : "Bosing — nishon"}
                </span>
              </div>
            )}
          </>
        )}

        {/* Explosion Flash */}
        {boomFlash && <div className="pointer-events-none fixed inset-0 z-50 bg-amber-100/90" />}

        {/* Game Over Overlay */}
        {stage === "gameover" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-rose-500/40 bg-zinc-900 p-6 text-center text-white shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                {gameOverReason === "timeout" ? (
                  <ShieldAlert className="h-8 w-8" />
                ) : (
                  <Skull className="h-8 w-8" />
                )}
              </div>
              <h2 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-rose-300">
                {t.games.zombieOps.gameOverTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-300">
                {gameOverReason === "timeout"
                  ? t.games.zombieOps.gameOverTimeout
                  : t.games.zombieOps.gameOverSlain}
              </p>
              <button
                type="button"
                onClick={launchChapter1}
                className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA6A0B] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {t.games.zombieOps.playAgain}
              </button>
            </div>
          </div>
        )}

        {/* Victory Overlay */}
        {stage === "victory" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-amber-400/40 bg-zinc-900 p-6 text-center text-white shadow-2xl">
              {isNewRecord && (
                <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#FF7A18]/20 px-3 py-1 text-xs font-extrabold text-[#FF7A18]">
                  <Sparkles className="h-3.5 w-3.5" />
                  New Record!
                </span>
              )}
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h2 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold">
                {t.games.zombieOps.victoryTitle}
              </h2>
              <p className="mt-1 text-xs text-zinc-300">
                {t.games.zombieOps.victorySubtitle}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-2.5">
                  <div className="text-[10px] text-zinc-400">Vaqt</div>
                  <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#FF7A18] tabular-nums">
                    {formatTimer(elapsedMs)}
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-2.5">
                  <div className="text-[10px] text-zinc-400">Zombi</div>
                  <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-lg font-bold text-white tabular-nums">
                    {kills}
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-2.5">
                  <div className="text-[10px] text-cyan-300">{t.games.zombieOps.accuracyLabel}</div>
                  <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-lg font-bold text-cyan-300 tabular-nums">
                    {accuracyPct}%
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-2.5">
                  <div className="text-[10px] text-amber-300">Rekord</div>
                  <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-lg font-bold text-amber-300 tabular-nums">
                    {bestRecord ? formatTimer(bestRecord.bestTimeMs) : formatTimer(elapsedMs)}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={launchChapter1}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#FF7A18] px-4 py-2 text-sm font-bold text-white hover:bg-[#EA6A0B] cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  {t.games.zombieOps.playAgain}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-bold text-white hover:bg-zinc-700 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4 text-[#FF7A18]" />
                      {t.share}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
