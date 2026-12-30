import * as THREE from "three";

// ============================================================================
// PHASE 2 MONSTER ACTIVE (`MONSTER_ENABLED = true`)
// ============================================================================
export const MONSTER_ENABLED = true;
export const DEFAULT_GRACE_PERIOD_SECONDS = 20;

export type MonsterState =
  | "waiting"
  | "hunting"
  | "distracted_by_food"
  | "chasing";

export interface HorrorMonsterConfig {
  enabled: boolean;
  gracePeriodSeconds: number;
  state: MonsterState;
  graceRemaining: number;
  foodDistractionTimer: number;
}

export function createInitialMonsterConfig(): HorrorMonsterConfig {
  return {
    enabled: MONSTER_ENABLED,
    gracePeriodSeconds: DEFAULT_GRACE_PERIOD_SECONDS,
    state: "waiting",
    graceRemaining: DEFAULT_GRACE_PERIOD_SECONDS,
    foodDistractionTimer: 0,
  };
}

// ============================================================================
// 16+ KEY HIDING SPOTS ACROSS ALL 10 ROOMS (NO CONSECUTIVE REPEATS)
// ============================================================================
export interface KeySpotDef {
  id: string;
  roomId: string;
  roomName: string;
  pos: [number, number, number];
  riddle: string;
}

export const KEY_SPOTS: KeySpotDef[] = [
  {
    id: "daliz-shoe-rack",
    roomId: "daliz",
    roomName: "Dahliz",
    pos: [11.82, 0.68, 9.25],
    riddle: "Dahlizda poyabzallar turadigan jigarrang javon ustida yaltirab turibdi.",
  },
  {
    id: "daliz-tapchan-step",
    roomId: "daliz",
    roomName: "Dahliz",
    pos: [11.42, 0.22, 6.58],
    riddle: "Dahliz tapchaniga chiqiladigan qizil gilamli zina chetida yashiringan.",
  },
  {
    id: "daliz-cooler",
    roomId: "daliz",
    roomName: "Dahliz",
    pos: [9.68, 0.50, 4.78],
    riddle: "Dahlizdagi tapchan ustida, ko‘k suvli qora kuler yonida turibdi.",
  },
  {
    id: "oshxona-counter",
    roomId: "oshxona",
    roomName: "Oshxona",
    pos: [6.84, 0.96, 1.38],
    riddle: "Oshxonadagi qora stol ustida, gaz plitasi yaqinida qolib ketgan.",
  },
  {
    id: "oshxona-xontaxta",
    roomId: "oshxona",
    roomName: "Oshxona",
    pos: [8.65, 0.40, 1.48],
    riddle: "Oshxona o‘rtasidagi past yog‘och xontaxta ustida kutmoqda.",
  },
  {
    id: "hammom-bathtub",
    roomId: "hammom",
    roomName: "Hammom",
    pos: [10.72, 0.62, 0.62],
    riddle: "Hammomdagi oq vanna chetida, suvga yaqin joyda yaltirayapti.",
  },
  {
    id: "hammom-sink",
    roomId: "hammom",
    roomName: "Hammom",
    pos: [11.76, 0.85, 1.68],
    riddle: "Hammomdagi ko‘k oval oynaning ostidagi rakovina chetida.",
  },
  {
    id: "karidor-radiator",
    roomId: "karidor",
    roomName: "Karidor",
    pos: [0.46, 0.50, 5.45],
    riddle: "Kichik koridorning oxiridagi oq isitish batareyasi yonida yotibdi.",
  },
  {
    id: "room1-sandiq",
    roomId: "room-1",
    roomName: "Room 1",
    pos: [1.05, 0.50, 2.52],
    riddle: "Room 1 dagi ustida ko‘rpalar taxlangan sandiq oldida qoldirilgan.",
  },
  {
    id: "room1-desk",
    roomId: "room-1",
    roomName: "Room 1",
    pos: [5.86, 1.32, 2.42],
    riddle: "Room 1 dagi qizil-oq dars stoli ustida kitoblar yonida.",
  },
  {
    id: "room2-tryumo",
    roomId: "room-2",
    roomName: "Room 2",
    pos: [5.95, 1.36, 7.82],
    riddle: "Room 2 dagi katta naqshli tryumo oynasi oldida turibdi.",
  },
  {
    id: "room2-bed",
    roomId: "room-2",
    roomName: "Room 2",
    pos: [1.85, 1.04, 8.32],
    riddle: "Room 2 dagi katta karavotning chetki burchagida yotibdi.",
  },
  {
    id: "shay-archa",
    roomId: "shay-zona",
    roomName: "Shay zona",
    pos: [16.08, 0.52, 4.92],
    riddle: "Shay zonadagi archa va sovg‘a qutilari yonida yashirilgan.",
  },
  {
    id: "shay-dasturxon",
    roomId: "shay-zona",
    roomName: "Shay zona",
    pos: [15.22, 0.96, 2.05],
    riddle: "Shay zona tapchanidagi oq dasturxonli stol ustida.",
  },
  {
    id: "room3-table",
    roomId: "room-3",
    roomName: "Room 3",
    pos: [17.64, 0.84, 3.68],
    riddle: "Room 3 dagi yashil dasturxonli kichik stol ustida sumkalar yonida.",
  },
  {
    id: "zal-xontaxta",
    roomId: "zal",
    roomName: "Zal",
    pos: [12.78, 0.40, 9.08],
    riddle: "Katta zaldagi g‘arbiy xontaxta ustida, noutbuk yonida.",
  },
  {
    id: "zal-window-cushion",
    roomId: "zal",
    roomName: "Zal",
    pos: [16.20, 0.22, 10.48],
    riddle: "Zaldagi katta deraza ostiga taxlangan ko‘rpachalar ustida.",
  },
];

const PREV_KEYS_STORAGE_KEY = "just_house_horror_prev_keys_v1";

export function pickRoundKeySpots(): KeySpotDef[] {
  let prevIds: string[] = [];
  try {
    const raw = window.localStorage.getItem(PREV_KEYS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) prevIds = parsed;
    }
  } catch {
    // ignore storage errors
  }

  let pool = KEY_SPOTS.filter((k) => !prevIds.includes(k.id));
  if (pool.length < 6) {
    pool = [...KEY_SPOTS];
  }

  // Shuffle pool cleanly
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const picked: KeySpotDef[] = [];
  const usedRooms = new Set<string>();
  for (const spot of shuffled) {
    if (!usedRooms.has(spot.roomId)) {
      picked.push(spot);
      usedRooms.add(spot.roomId);
      if (picked.length === 3) break;
    }
  }

  try {
    window.localStorage.setItem(
      PREV_KEYS_STORAGE_KEY,
      JSON.stringify(picked.map((k) => k.id))
    );
  } catch {
    // ignore storage errors
  }

  return picked;
}

// ============================================================================
// 6 HIDING SPOTS (`F` key — Granny-style peek)
// ============================================================================
export interface HidingSpotDef {
  id: string;
  roomId: string;
  label: string;
  triggerPos: [number, number, number];
  triggerRadius?: number;
  peekCamPos: [number, number, number];
  peekBaseYaw: number;
  peekBasePitch: number;
  exitPos: [number, number];
  slatStyle: "slat" | "under";
}

export const HIDING_SPOTS: HidingSpotDef[] = [
  {
    id: "hide-room1",
    roomId: "room-1",
    label: "Yashil divan orasi",
    triggerPos: [1.55, 0.45, 1.38],
    peekCamPos: [1.38, 1.05, 1.05],
    peekBaseYaw: -2.7,
    peekBasePitch: -0.02,
    exitPos: [1.95, 1.55],
    slatStyle: "under",
  },
  {
    id: "hide-room2",
    roomId: "room-2",
    label: "Oq shkaf ichi",
    triggerPos: [1.82, 0.45, 7.55],
    peekCamPos: [1.82, 1.55, 7.05],
    peekBaseYaw: Math.PI,
    peekBasePitch: -0.05,
    exitPos: [1.82, 7.70],
    slatStyle: "slat",
  },
  {
    id: "hide-shay",
    roomId: "shay-zona",
    label: "Tapchan divani yoni",
    triggerPos: [15.88, 0.45, 2.05],
    peekCamPos: [16.32, 1.15, 2.05],
    peekBaseYaw: Math.PI / 2,
    peekBasePitch: -0.04,
    exitPos: [15.72, 2.05],
    slatStyle: "under",
  },
  {
    id: "hide-zal",
    roomId: "zal",
    label: "Xontaxta osti",
    triggerPos: [13.45, 0.0, 8.95],
    peekCamPos: [12.78, 0.56, 8.95],
    peekBaseYaw: -Math.PI / 2,
    peekBasePitch: 0.04,
    exitPos: [13.68, 8.95],
    slatStyle: "under",
  },
  {
    id: "hide-oshxona",
    roomId: "oshxona",
    label: "Oshxona stoli orqasi",
    triggerPos: [7.65, 0.0, 2.45],
    peekCamPos: [7.35, 0.62, 2.30],
    peekBaseYaw: -Math.PI / 2,
    peekBasePitch: 0.02,
    exitPos: [7.95, 2.55],
    slatStyle: "under",
  },
  {
    id: "hide-daliz",
    roomId: "daliz",
    label: "Tapchan yog‘och tagi",
    triggerPos: [8.76, 0.0, 7.38],
    peekCamPos: [8.76, 0.62, 7.12],
    peekBaseYaw: Math.PI,
    peekBasePitch: 0.02,
    exitPos: [8.76, 7.62],
    slatStyle: "under",
  },
  {
    id: "hide-room3",
    roomId: "room-3",
    label: "Ko‘rpacha va tokcha orqasi",
    triggerPos: [20.15, 0.0, 4.65],
    triggerRadius: 2.35,
    peekCamPos: [20.72, 0.62, 4.65],
    peekBaseYaw: Math.PI / 2,
    peekBasePitch: 0.02,
    exitPos: [19.85, 4.65],
    slatStyle: "under",
  },
];

// ============================================================================
// 4 ESCAPE VENT TUNNEL PAIRS (8 wall hatches)
// ============================================================================
export interface VentEndpoint {
  id: string;
  pairId: string;
  roomId: string;
  roomName: string;
  targetRoomName: string;
  hatchPos: [number, number, number];
  hatchAxis: "x" | "z"; // normal axis pointing into room
  exitPos: [number, number];
  exitYaw: number;
}

export const VENT_ENDPOINTS: VentEndpoint[] = [
  // Pair 1: room-1 <-> oshxona (shared wall x=6.4, z=3.36)
  {
    id: "vent-1-r1",
    pairId: "pair-r1-osh",
    roomId: "room-1",
    roomName: "Room 1",
    targetRoomName: "Oshxona",
    hatchPos: [6.30, 0.45 + 0.24, 3.36],
    hatchAxis: "x",
    exitPos: [5.85, 3.36],
    exitYaw: Math.PI / 2,
  },
  {
    id: "vent-1-osh",
    pairId: "pair-r1-osh",
    roomId: "oshxona",
    roomName: "Oshxona",
    targetRoomName: "Room 1",
    hatchPos: [6.50, 0.24, 3.36],
    hatchAxis: "x",
    exitPos: [6.95, 3.36],
    exitYaw: -Math.PI / 2,
  },

  // Pair 2: room-2 <-> daliz (shared wall x=6.4, z=9.22)
  {
    id: "vent-2-r2",
    pairId: "pair-r2-daliz",
    roomId: "room-2",
    roomName: "Room 2",
    targetRoomName: "Dahliz",
    hatchPos: [6.30, 0.45 + 0.24, 9.22],
    hatchAxis: "x",
    exitPos: [5.82, 9.22],
    exitYaw: Math.PI / 2,
  },
  {
    id: "vent-2-daliz",
    pairId: "pair-r2-daliz",
    roomId: "daliz",
    roomName: "Dahliz",
    targetRoomName: "Room 2",
    hatchPos: [6.50, 0.24, 9.22],
    hatchAxis: "x",
    exitPos: [6.95, 9.22],
    exitYaw: -Math.PI / 2,
  },

  // Pair 3: hammom <-> shay-zona (shared wall x=12.2, z=1.30)
  {
    id: "vent-3-ham",
    pairId: "pair-ham-shay",
    roomId: "hammom",
    roomName: "Hammom",
    targetRoomName: "Shay zona",
    hatchPos: [12.10, 0.24, 1.30],
    hatchAxis: "x",
    exitPos: [11.65, 1.30],
    exitYaw: Math.PI / 2,
  },
  {
    id: "vent-3-shay",
    pairId: "pair-ham-shay",
    roomId: "shay-zona",
    roomName: "Shay zona",
    targetRoomName: "Hammom",
    hatchPos: [12.30, 0.24, 1.30],
    hatchAxis: "x",
    exitPos: [12.75, 1.30],
    exitYaw: -Math.PI / 2,
  },

  // Pair 4: room-3 <-> zal (shared wall z=6.7, x=19.4)
  {
    id: "vent-4-r3",
    pairId: "pair-r3-zal",
    roomId: "room-3",
    roomName: "Room 3",
    targetRoomName: "Zal",
    hatchPos: [19.4, 0.24, 6.60],
    hatchAxis: "z",
    exitPos: [19.4, 6.12],
    exitYaw: 0,
  },
  {
    id: "vent-4-zal",
    pairId: "pair-r3-zal",
    roomId: "zal",
    roomName: "Zal",
    targetRoomName: "Room 3",
    hatchPos: [19.4, 0.24, 6.80],
    hatchAxis: "z",
    exitPos: [19.4, 7.28],
    exitYaw: Math.PI,
  },
];

export function getPartnerVent(ep: VentEndpoint): VentEndpoint | undefined {
  return VENT_ENDPOINTS.find((v) => v.pairId === ep.pairId && v.id !== ep.id);
}

// ============================================================================
// SPECIAL STATIONS: KITCHEN STOVE & MAIN GATE DARVOZA
// ============================================================================
export const STOVE_INTERACT_POS = { x: 7.35, z: 0.65 };
export const STOVE_PLATE_POS: [number, number, number] = [6.82, 0.90, 0.44];
export const GATE_INTERACT_POS = { x: 9.3, z: 10.65 };

export function getRoomEscapeTip(roomId: string): string {
  const hide = HIDING_SPOTS.find((h) => h.roomId === roomId);
  const vent = VENT_ENDPOINTS.find((v) => v.roomId === roomId);

  if (hide && vent) {
    return `Bu xonada "${hide.label}"ga yashirinishingiz yoki ${vent.targetRoomName} tomonga ventilyatsiya orqali o‘tishingiz mumkin.`;
  }
  if (hide) {
    return `Tez yashirinish uchun "${hide.label}" ([F]) joyidan foydalaning.`;
  }
  if (vent) {
    return `Xavf tug‘ilsa, ${vent.targetRoomName}ga olib chiquvchi ventilyatsiya tuynugi ([F]) shu xonada!`;
  }
  return "Ochiq eshiklar orqali qo‘shni xonadagi yashirinish joyi yoki ventilyatsiyaga o‘ting.";
}

// ============================================================================
// HORROR 3D ASSETS BUILDER (KEYS, VENT HATCHES, COOKED FOOD PLATE)
// ============================================================================
export interface HorrorSceneRefs {
  group: THREE.Group;
  keyMeshes: Map<string, THREE.Group>;
  foodPlate: THREE.Group;
}

export function buildHorrorSceneProps(
  scene: THREE.Scene,
  activeKeys: KeySpotDef[]
): HorrorSceneRefs {
  const group = new THREE.Group();
  const keyMeshes = new Map<string, THREE.Group>();

  // 1. Metallic Vent Hatches with subtle glowing rim
  const ventFrameMat = new THREE.MeshStandardMaterial({
    color: "#334155",
    metalness: 0.65,
    roughness: 0.4,
  });
  const ventSlitMat = new THREE.MeshStandardMaterial({
    color: "#0F172A",
    roughness: 0.9,
  });
  const ventGlowMat = new THREE.MeshStandardMaterial({
    color: "#38BDF8",
    emissive: "#0284C7",
    emissiveIntensity: 0.85,
  });

  for (const ep of VENT_ENDPOINTS) {
    const hatch = new THREE.Group();
    hatch.position.set(ep.hatchPos[0], ep.hatchPos[1], ep.hatchPos[2]);
    if (ep.hatchAxis === "x") {
      hatch.rotation.y = Math.PI / 2;
    }

    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.04), ventFrameMat);
    hatch.add(rim);

    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.045), ventSlitMat);
    hatch.add(inner);

    for (const ly of [-0.09, 0, 0.09]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.024, 0.052), ventFrameMat);
      bar.position.set(0, ly, 0);
      hatch.add(bar);
    }

    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.05), ventGlowMat);
    glowStrip.position.set(0, 0.215, 0);
    hatch.add(glowStrip);

    group.add(hatch);
  }

  // 2. Softly-glinting Golden 3D Keys (3 active spots)
  const keyGoldMat = new THREE.MeshStandardMaterial({
    color: "#FBBF24",
    emissive: "#F59E0B",
    emissiveIntensity: 0.95,
    metalness: 0.85,
    roughness: 0.2,
  });

  for (const spot of activeKeys) {
    const keyGrp = new THREE.Group();
    keyGrp.position.set(spot.pos[0], spot.pos[1], spot.pos[2]);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 8, 16), keyGoldMat);
    ring.position.set(-0.07, 0, 0);
    keyGrp.add(ring);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), keyGoldMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.04, 0, 0);
    keyGrp.add(shaft);

    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.036, 0.015), keyGoldMat);
    tooth1.position.set(0.09, -0.02, 0);
    keyGrp.add(tooth1);

    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.015), keyGoldMat);
    tooth2.position.set(0.055, -0.015, 0);
    keyGrp.add(tooth2);

    const keyGlow = new THREE.PointLight("#FDE68A", 0.9, 1.8);
    keyGlow.position.set(0, 0.08, 0);
    keyGrp.add(keyGlow);

    group.add(keyGrp);
    keyMeshes.set(spot.id, keyGrp);
  }

  // 3. Kitchen Distraction Warm Food Plate (initially hidden until cooked)
  const foodPlate = new THREE.Group();
  foodPlate.position.set(STOVE_PLATE_POS[0], STOVE_PLATE_POS[1], STOVE_PLATE_POS[2]);
  foodPlate.visible = false;

  const plateMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.12, 0.03, 14),
    new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.3 })
  );
  foodPlate.add(plateMesh);

  const foodMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshStandardMaterial({
      color: "#D97706",
      emissive: "#92400E",
      emissiveIntensity: 0.45,
      roughness: 0.7,
    })
  );
  foodMound.scale.set(1.1, 0.55, 1.1);
  foodMound.position.set(0, 0.03, 0);
  foodPlate.add(foodMound);

  const steamLight = new THREE.PointLight("#FDBA74", 1.1, 2.2);
  steamLight.position.set(0, 0.2, 0);
  foodPlate.add(steamLight);

  group.add(foodPlate);
  scene.add(group);

  return { group, keyMeshes, foodPlate };
}

export function spawnDebrisShards(
  group: THREE.Group,
  x: number,
  y: number,
  z: number
) {
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#E2E8F0",
    roughness: 0.15,
    metalness: 0.5,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: "#D6D3D1",
    roughness: 0.7,
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.random() * 0.6;
    const dist = 0.12 + Math.random() * 0.45;
    const shard = new THREE.Mesh(
      new THREE.BoxGeometry(
        0.04 + Math.random() * 0.06,
        0.015,
        0.03 + Math.random() * 0.05
      ),
      i % 2 === 0 ? glassMat : ceramicMat
    );
    shard.position.set(x + Math.cos(a) * dist, y + 0.012, z + Math.sin(a) * dist);
    shard.rotation.y = Math.random() * Math.PI;
    group.add(shard);
  }
}
