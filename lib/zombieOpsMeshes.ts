import * as THREE from "three";
import {
  CH1_ARMOR_TRUCKS,
  CH1_BARRIERS,
  CH1_BASE_GUARDS,
  CH1_BASE_PATROLS,
  CH1_BASE_WALLS,
  CH1_BRIEFING_POS,
  CH1_BUILDINGS,
  CH1_BURNING_CARS,
  CH1_BUSES,
  CH1_HELI2_POS,
  CH1_HELI_POS,
  CH1_JET_BAYS,
  CH1_POLICE_CARS,
  CH1_ROAD_RECTS,
  CH1_TANKS,
  CH1_TENTS,
  CH2_ANTIVIRUS_POS,
  CH2_C4_POS,
  CH2_EXIT_ARROWS,
  CH2_HELI_POS,
  CH2_WALLS,
  TOWER_A_ANCHOR,
  TOWER_A_ELEVATOR_POS,
  TOWER_A_RECT,
  TOWER_B_ANCHOR,
  TOWER_B_HATCH,
  TOWER_B_RECT,
  TOWER_HEIGHT,
} from "./zombieOpsData";
import {
  createOpsTextureSet,
  getOrMakeFacadeTex,
  type OpsTextureSet,
} from "./zombieOpsTextures";

export interface StreetLampHandle {
  bulbMat: THREE.MeshBasicMaterial;
  poolMat: THREE.MeshBasicMaterial;
  flickerSpeed: number;
  phase: number;
  broken: boolean;
}

export interface BasePatrolSoldier {
  rig: OpsSoldierRig;
  points: { x: number; z: number }[];
  wpIdx: number;
  x: number;
  z: number;
}

export interface PoliceBeaconHandle {
  redMat: THREE.MeshBasicMaterial;
  blueMat: THREE.MeshBasicMaterial;
  phase: number;
}

export interface OpsWorldHandles {
  root: THREE.Group;
  textures: OpsTextureSet;
  heliGroup: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
  patrolHeli?: {
    group: THREE.Group;
    mainRotor: THREE.Group;
    tailRotor: THREE.Group;
  };
  radarDish?: THREE.Group;
  jetStrobes: THREE.Mesh[];
  briefingRing?: THREE.Mesh;
  elevatorDoor?: THREE.Mesh;
  grappleCable?: THREE.Mesh;
  towerBeacons: THREE.Mesh[];
  policeBeacons: PoliceBeaconHandle[];
  basePatrols: BasePatrolSoldier[];
  emergencyLights: THREE.PointLight[];
  emergencyMeshes: THREE.MeshStandardMaterial[];
  emergencyArrows: THREE.Group[];
  labFluorescents?: {
    light?: THREE.PointLight;
    mat: THREE.MeshStandardMaterial;
    phase: number;
    baseColor: string;
  }[];
  rotatingBeacons?: THREE.Group[];
  c4BeaconGroup?: THREE.Group;
  extractBeacon?: THREE.Group;
  searchlights: THREE.Group[];
  fireLights: THREE.PointLight[];
  fireSprites: THREE.Group[];
  streetLamps: StreetLampHandle[];
  flareBeams: THREE.Mesh[];
  antivirusCapsule?: THREE.Group;
  c4Box?: THREE.Mesh;
}

export interface OpsWeaponViewModel {
  root: THREE.Group;
  arGroup: THREE.Group;
  pistolGroup: THREE.Group;
  sniperGroup: THREE.Group;
  arMag: THREE.Mesh;
  pistolMag: THREE.Mesh;
  sniperMag: THREE.Mesh;
  flashGroup: THREE.Group;
  muzzleLight: THREE.PointLight;
}

export interface OpsSoldierRig {
  group: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  flashMesh: THREE.Mesh;
  animateWalk: (dt: number, isMoving: boolean, isKneeling?: boolean) => void;
}

export interface OpsZombieRig {
  group: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  applyHitFlash: (active: boolean) => void;
  animateWalk: (dt: number, isMoving: boolean, staggerRatio?: number) => void;
  animateCollapse: (progress: number) => void;
}

function buildHelicopter(
  armyGreen: THREE.Material,
  glassMat: THREE.Material,
  wheelMat: THREE.Material,
  scale = 1,
  isAttack = false
) {
  const heliGroup = new THREE.Group();
  heliGroup.scale.setScalar(scale);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(isAttack ? 1.65 : 2.3, 1.65, isAttack ? 4.8 : 4.4),
    armyGreen
  );
  body.position.set(0, 1.35, 0);
  body.castShadow = true;
  heliGroup.add(body);

  const engineTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 2.4), wheelMat);
  engineTop.position.set(0, 2.25, -0.2);
  heliGroup.add(engineTop);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.15, 1.45), glassMat);
  nose.position.set(0, 1.2, 2.4);
  heliGroup.add(nose);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 3.6), armyGreen);
  tail.position.set(0, 1.5, -3.55);
  heliGroup.add(tail);

  if (isAttack) {
    // Gunship stub weapon wings + spotlight cone + nav strobes
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.9), armyGreen);
    wing.position.set(0, 1.3, 0.25);
    heliGroup.add(wing);

    const navR = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.22, 0.22),
      new THREE.MeshBasicMaterial({ color: "#EF4444" })
    );
    navR.position.set(-2.15, 1.3, 0.25);
    const navG = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.22, 0.22),
      new THREE.MeshBasicMaterial({ color: "#22C55E" })
    );
    navG.position.set(2.15, 1.3, 0.25);
    const spotCone = new THREE.Mesh(
      new THREE.ConeGeometry(5.5, 24, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#FEF08A",
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    spotCone.position.set(0, -11.5, 3.2);
    spotCone.rotation.x = -0.15;
    heliGroup.add(navR, navG, spotCone);
  } else {
    [-1.1, 1.1].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 3.9), wheelMat);
      skid.position.set(sx, 0.1, 0.2);
      heliGroup.add(skid);
    });
  }

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.6, -0.1);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.07, 0.34), wheelMat);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 7.6), wheelMat);
  mainRotor.add(blade1, blade2);
  heliGroup.add(mainRotor);

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.38, 1.72, -5.05);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.45, 0.2), wheelMat);
  tailRotor.add(tb);
  heliGroup.add(tailRotor);

  return { heliGroup, mainRotor, tailRotor };
}

function buildFighterJet(
  jetMat: THREE.Material,
  darkMat: THREE.Material,
  glassMat: THREE.Material,
  strobes: THREE.Mesh[]
): THREE.Group {
  const jet = new THREE.Group();

  // Sleek fuselage
  const fuse = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 8.6), jetMat);
  fuse.position.set(0, 1.15, 0);
  fuse.castShadow = true;
  jet.add(fuse);

  // Nose cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.4, 6), darkMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.1, 5.4);
  jet.add(nose);

  // Glass cockpit canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 2.3), glassMat);
  canopy.position.set(0, 1.85, 2.1);
  jet.add(canopy);

  // Swept delta wings (left & right)
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 2.8), jetMat);
    wing.position.set(side * 2.2, 1.05, -0.4);
    wing.rotation.y = side * -0.36;
    wing.castShadow = true;
    jet.add(wing);

    // Wingtip blinking strobe
    const strobe = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      new THREE.MeshBasicMaterial({ color: side < 0 ? "#EF4444" : "#22C55E" })
    );
    strobe.position.set(side * 3.8, 1.1, -1.0);
    jet.add(strobe);
    strobes.push(strobe);

    // Twin angled tail fins
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.55, 1.4), jetMat);
    fin.position.set(side * 0.72, 2.1, -3.5);
    fin.rotation.z = side * -0.22;
    jet.add(fin);
  });

  // Twin afterburner exhaust nozzles + landing gear
  [-0.36, 0.36].forEach((ex) => {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.7, 8), darkMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(ex, 1.12, -4.5);
    jet.add(nozzle);
  });
  const wheelNose = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.65, 0.4), darkMat);
  wheelNose.position.set(0, 0.35, 3.3);
  const wheelL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.45), darkMat);
  wheelL.position.set(-1.3, 0.35, -0.7);
  const wheelR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.45), darkMat);
  wheelR.position.set(1.3, 0.35, -0.7);
  jet.add(wheelNose, wheelL, wheelR);

  return jet;
}

// Shared static soldier geometry cache for ultra-fast 22-soldier base garrison
interface SharedSoldierGeo {
  leg: THREE.BoxGeometry;
  torso: THREE.BoxGeometry;
  head: THREE.BoxGeometry;
  helmet: THREE.BoxGeometry;
  arm: THREE.BoxGeometry;
  rifle: THREE.BoxGeometry;
  flash: THREE.SphereGeometry;
}
function createSharedSoldierGeo(): SharedSoldierGeo {
  return {
    leg: new THREE.BoxGeometry(0.24, 0.62, 0.26),
    torso: new THREE.BoxGeometry(0.56, 0.64, 0.34),
    head: new THREE.BoxGeometry(0.42, 0.42, 0.42),
    helmet: new THREE.BoxGeometry(0.48, 0.24, 0.48),
    arm: new THREE.BoxGeometry(0.2, 0.54, 0.22),
    rifle: new THREE.BoxGeometry(0.12, 0.16, 0.85),
    flash: new THREE.SphereGeometry(0.15, 6, 6),
  };
}

export function buildChapter1World(scene: THREE.Scene): OpsWorldHandles {
  const root = new THREE.Group();
  const textures = createOpsTextureSet();

  // Moody cinematic dusk/night-ops slate sky & layered depth fog
  scene.background = new THREE.Color("#10182b");
  scene.fog = new THREE.FogExp2("#10182b", 0.0135);

  // Expanded ~330x420m world ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(380, 440),
    new THREE.MeshStandardMaterial({
      map: textures.grassNight,
      roughness: 0.96,
      metalness: 0.02,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -52);
  ground.receiveShadow = true;
  root.add(ground);

  const sidewalkMat = new THREE.MeshStandardMaterial({ map: textures.sidewalk, roughness: 0.9 });
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    roughness: 0.42,
    metalness: 0.14,
  });
  const dashMat = new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.65 });
  const whitePaintMat = new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.65 });
  const crosswalkMat = new THREE.MeshStandardMaterial({
    map: textures.crosswalk,
    roughness: 0.5,
    metalness: 0.1,
  });

  // Wide winding city streets + sidewalks + dashed lines
  CH1_ROAD_RECTS.forEach((r) => {
    const w = r.maxX - r.minX;
    const d = r.maxZ - r.minZ;
    const cx = (r.minX + r.maxX) / 2;
    const cz = (r.minZ + r.maxZ) / 2;

    const sw = new THREE.Mesh(new THREE.BoxGeometry(w + 5.0, 0.06, d + 5.0), sidewalkMat);
    sw.position.set(cx, 0.03, cz);
    sw.receiveShadow = true;
    root.add(sw);

    const rd = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), roadMat);
    rd.position.set(cx, 0.04, cz);
    rd.receiveShadow = true;
    root.add(rd);

    if (d >= w) {
      for (let z = r.minZ + 3; z <= r.maxZ - 3; z += 5.2) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 2.2), dashMat);
        dash.position.set(cx, 0.085, z);
        root.add(dash);
      }
    } else {
      for (let x = r.minX + 3; x <= r.maxX - 3; x += 5.2) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 0.28), dashMat);
        dash.position.set(x, 0.085, cz);
        root.add(dash);
      }
    }
  });

  // Crosswalks at major intersections
  [
    { x: 0, z: 98, rotY: 0 },
    { x: -52, z: 54, rotY: Math.PI / 2 },
    { x: 0, z: 54, rotY: 0 },
    { x: 44, z: 8, rotY: Math.PI / 2 },
    { x: -46, z: -34, rotY: 0 },
    { x: 0, z: -84, rotY: 0 },
  ].forEach((cw) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.02, 3.4), crosswalkMat);
    mesh.position.set(cw.x, 0.088, cw.z);
    mesh.rotation.y = cw.rotY;
    mesh.receiveShadow = true;
    root.add(mesh);
  });

  // Gas Station Canopy beside Do'kon (Beat 2) + Highway Overpass Arch at Ko'prik (Beat 4)
  const gasCanopy = new THREE.Group();
  gasCanopy.position.set(-14, 0, 110);
  const canopyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.65, 6.2),
    new THREE.MeshStandardMaterial({ color: "#FF7A18", roughness: 0.6 })
  );
  canopyRoof.position.set(0, 4.2, 0);
  gasCanopy.add(canopyRoof);
  [
    [-3.2, -2.2],
    [3.2, -2.2],
    [-3.2, 2.2],
    [3.2, 2.2],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 0.4), whitePaintMat);
    col.position.set(px, 2.1, pz);
    gasCanopy.add(col);
  });
  root.add(gasCanopy);

  // Steel Highway Overpass Truss Arch framing Ko'prik Chorrahasi (Beat 4)
  const bridgeSteelMat = new THREE.MeshStandardMaterial({
    color: "#334155",
    roughness: 0.55,
    metalness: 0.45,
  });
  const overpass = new THREE.Group();
  overpass.position.set(-14, 0, 54);
  const beamTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 17.5), bridgeSteelMat);
  beamTop.position.set(0, 6.8, 0);
  const postL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.8, 1.4), bridgeSteelMat);
  postL.position.set(0, 3.4, -8.0);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.8, 1.4), bridgeSteelMat);
  postR.position.set(0, 3.4, 8.0);
  overpass.add(beamTop, postL, postR);
  root.add(overpass);

  // Streetlamps along expanded S-curve city
  const streetLamps: StreetLampHandle[] = [];
  const poleMat = new THREE.MeshStandardMaterial({ color: "#1f2937", roughness: 0.6, metalness: 0.5 });
  const lampSpots = [
    { x: 7.8, z: 128 },
    { x: -7.8, z: 112 },
    { x: -24, z: 106 },
    { x: -46, z: 90 },
    { x: -60, z: 68 },
    { x: -28, z: 62 },
    { x: 16, z: 46 },
    { x: 52, z: 28 },
    { x: 12, z: 16 },
    { x: -24, z: 0 },
    { x: -54, z: -18 },
    { x: -20, z: -26 },
    { x: 7.8, z: -64 },
    { x: -7.8, z: -90 },
  ];
  lampSpots.forEach((ls, idx) => {
    const broken = idx % 3 === 1;
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.8, 0.18), poleMat);
    pole.position.set(ls.x, 2.4, ls.z);
    root.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), poleMat);
    arm.position.set(ls.x + (ls.x > 0 ? -0.5 : 0.5), 4.75, ls.z);
    root.add(arm);

    const bulbMat = new THREE.MeshBasicMaterial({ color: broken ? "#fb923c" : "#fde68a" });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.24), bulbMat);
    bulb.position.set(ls.x + (ls.x > 0 ? -0.9 : 0.9), 4.66, ls.z);
    root.add(bulb);

    const poolMat = new THREE.MeshBasicMaterial({
      color: broken ? "#f97316" : "#fbbf24",
      transparent: true,
      opacity: broken ? 0.13 : 0.18,
      depthWrite: false,
    });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 16), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(ls.x + (ls.x > 0 ? -0.9 : 0.9), 0.095, ls.z);
    root.add(pool);

    streetLamps.push({
      bulbMat,
      poolMat,
      flickerSpeed: 8 + (idx % 5) * 3.2,
      phase: idx * 1.9,
      broken,
    });
  });

  // Procedural Multi-Story Skyline Buildings, Hospital Cross & Industrial Silos
  const roofMat = new THREE.MeshStandardMaterial({ map: textures.roofConcrete, roughness: 0.9 });
  const acUnitMat = new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.65, metalness: 0.3 });

  CH1_BUILDINGS.forEach((b, bIdx) => {
    const w = b.maxX - b.minX;
    const d = b.maxZ - b.minZ;
    const cx = (b.minX + b.maxX) / 2;
    const cz = (b.minZ + b.maxZ) / 2;

    const facadeTex = getOrMakeFacadeTex(textures, b.wallColor, b.windowColor, 1000 + bIdx * 17);
    const sideMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      roughness: 0.86,
      metalness: 0.06,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: b.roofColor, roughness: 0.78 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, b.height, d), [
      sideMat,
      sideMat,
      roofMat,
      sideMat,
      sideMat,
      sideMat,
    ]);
    body.position.set(cx, b.height / 2, cz);
    body.castShadow = true;
    body.receiveShadow = true;
    root.add(body);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.45, d + 0.35), trimMat);
    rim.position.set(cx, b.height + 0.18, cz);
    root.add(rim);

    const ac = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 1.5), acUnitMat);
    ac.position.set(cx + (bIdx % 2 === 0 ? -2.4 : 2.4), b.height + 0.82, cz);
    root.add(ac);

    if (b.landmarkTag === "shifoxona") {
      const crossMat = new THREE.MeshBasicMaterial({ color: "#EF4444" });
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 1.0), crossMat);
      c1.position.set(b.minX - 0.14, b.height - 2.6, cz);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.0, 3.6), crossMat);
      c2.position.set(b.minX - 0.14, b.height - 2.6, cz);
      root.add(c1, c2);
    }

    if (b.landmarkTag === "silo") {
      [-4.5, 4.5].forEach((sz) => {
        const stack = new THREE.Mesh(
          new THREE.CylinderGeometry(1.1, 1.4, 9.5, 10),
          bridgeSteelMat
        );
        stack.position.set(cx, b.height + 4.5, cz + sz);
        root.add(stack);
      });
    }
  });

  // Sandbag Barricades & Crates
  const sandbagMat = new THREE.MeshStandardMaterial({ map: textures.sandbag, roughness: 0.92 });
  const crateMat = new THREE.MeshStandardMaterial({ map: textures.woodCrate, roughness: 0.85 });
  CH1_BARRIERS.forEach((sb, idx) => {
    const bw = sb.maxX - sb.minX;
    const bd = sb.maxZ - sb.minZ;
    const cx = (sb.minX + sb.maxX) / 2;
    const cz = (sb.minZ + sb.maxZ) / 2;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, 1.05, bd), sandbagMat);
    mesh.position.set(cx, 0.52, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);

    if (idx % 2 === 0) {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), crateMat);
      crate.position.set(cx + (bw > bd ? -0.9 : 0), 0.42, cz + (bw > bd ? 0.65 : -0.7));
      root.add(crate);
    }
  });

  // Burning Crashed Cars & Flame Sprites
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.25, metalness: 0.35 });
  const fireLights: THREE.PointLight[] = [];
  const fireSprites: THREE.Group[] = [];
  const flameOrangeMat = new THREE.MeshBasicMaterial({
    color: "#FF7A18",
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });
  const flameYellowMat = new THREE.MeshBasicMaterial({
    color: "#FDE047",
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });

  CH1_BURNING_CARS.forEach((c) => {
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.72, 3.3),
      new THREE.MeshStandardMaterial({
        color: c.color,
        map: textures.carMetal,
        roughness: 0.58,
        metalness: 0.28,
      })
    );
    chassis.position.set(0, 0.55, 0);
    chassis.castShadow = true;
    car.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 1.7), glassMat);
    cabin.position.set(0, 1.15, -0.1);
    car.add(cabin);

    if (c.burning) {
      const flameGrp = new THREE.Group();
      flameGrp.position.set(0, 1.05, 0.85);
      const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.15), flameOrangeMat);
      const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.15), flameOrangeMat);
      p2.rotation.y = Math.PI / 2;
      const core1 = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.75), flameYellowMat);
      const core2 = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.75), flameYellowMat);
      core2.rotation.y = Math.PI / 2;
      flameGrp.add(p1, p2, core1, core2);
      car.add(flameGrp);
      fireSprites.push(flameGrp);

      const fLight = new THREE.PointLight("#FF7A18", 4.5, 18, 1.5);
      fLight.position.set(c.x, 1.75, c.z);
      root.add(fLight);
      fireLights.push(fLight);
    }
    car.position.set(c.x, 0.05, c.z);
    car.rotation.y = c.rotY;
    root.add(car);
  });

  const busPaint = new THREE.MeshStandardMaterial({
    color: "#CA8A04",
    map: textures.carMetal,
    roughness: 0.68,
  });
  CH1_BUSES.forEach((b) => {
    const bus = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.35, 6.8), busPaint);
    body.position.set(0, 1.45, 0);
    body.castShadow = true;
    bus.add(body);
    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.8, 5.6), glassMat);
    winStrip.position.set(0, 1.85, 0);
    bus.add(winStrip);
    bus.position.set(b.x, 0.05, b.z);
    bus.rotation.y = b.rotY;
    root.add(bus);
  });

  // Distant Warm Orange Fire Horizon Glow Band (city at war ambience)
  const horizonGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(188, 196, 26, 28, 1, true),
    new THREE.MeshBasicMaterial({
      color: "#ea580c",
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  horizonGlow.position.set(0, 12, -35);
  root.add(horizonGlow);

  // Abandoned Tilted Police Cruisers with Flashing Red & Blue Lightbars
  const policeBeacons: PoliceBeaconHandle[] = [];
  const policeWhiteMat = new THREE.MeshStandardMaterial({
    color: "#e2e8f0",
    map: textures.carMetal,
    roughness: 0.55,
  });
  const policeBlackMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.5 });
  CH1_POLICE_CARS.forEach((pc, idx) => {
    const car = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.72, 3.6), policeBlackMat);
    hull.position.set(0, 0.55, 0);
    hull.castShadow = true;
    const doors = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.65, 1.5), policeWhiteMat);
    doors.position.set(0, 0.56, 0.05);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.58, 1.65), glassMat);
    cabin.position.set(0, 1.15, -0.1);

    const redMat = new THREE.MeshBasicMaterial({ color: "#ef4444" });
    const blueMat = new THREE.MeshBasicMaterial({ color: "#3b82f6" });
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.3), redMat);
    barR.position.set(-0.32, 1.52, -0.1);
    const barB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.3), blueMat);
    barB.position.set(0.32, 1.52, -0.1);

    car.add(hull, doors, cabin, barR, barB);
    car.position.set(pc.x, 0.05, pc.z);
    car.rotation.y = pc.rotY;
    car.rotation.z = idx % 2 === 0 ? 0.04 : -0.04;
    root.add(car);
    policeBeacons.push({ redMat, blueMat, phase: idx * 1.4 });
  });

  // =========================================================================
  // 16-STORY TWIN TOWERS SET-PIECE (TOWER A + ELEVATOR + ROOFTOP ZIPLINE -> TOWER B)
  // =========================================================================
  const towerFacadeTex = getOrMakeFacadeTex(textures, "#64748b", "#fde68a", 991);
  const towerWallMat = new THREE.MeshStandardMaterial({
    map: towerFacadeTex,
    roughness: 0.82,
    metalness: 0.1,
  });
  const towerTrimMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.72 });
  const elevatorSteelMat = new THREE.MeshStandardMaterial({
    color: "#475569",
    roughness: 0.4,
    metalness: 0.65,
  });
  const towerBeacons: THREE.Mesh[] = [];

  // TOWER A: Ground Lobby (y=0..4.5) + Upper 43.5m Tower Shaft + Rooftop (y=48)
  const taW = TOWER_A_RECT.maxX - TOWER_A_RECT.minX;
  const taD = TOWER_A_RECT.maxZ - TOWER_A_RECT.minZ;
  const taCx = (TOWER_A_RECT.minX + TOWER_A_RECT.maxX) / 2;
  const taCz = (TOWER_A_RECT.minZ + TOWER_A_RECT.maxZ) / 2;

  const lobbyFloor = new THREE.Mesh(new THREE.BoxGeometry(taW, 0.12, taD), sidewalkMat);
  lobbyFloor.position.set(taCx, 0.06, taCz);
  root.add(lobbyFloor);
  // Lobby outer walls (wide open South entrance x[-28.2,-15.8])
  const lWallW = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.6, taD), towerTrimMat);
  lWallW.position.set(TOWER_A_RECT.minX + 0.45, 2.3, taCz);
  const lWallE = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.6, taD), towerTrimMat);
  lWallE.position.set(TOWER_A_RECT.maxX - 0.45, 2.3, taCz);
  const lWallN = new THREE.Mesh(new THREE.BoxGeometry(taW, 4.6, 0.9), towerTrimMat);
  lWallN.position.set(taCx, 2.3, TOWER_A_RECT.minZ + 0.45);
  const lWallSL = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.6, 0.9), towerTrimMat);
  lWallSL.position.set(TOWER_A_RECT.minX + 1.0, 2.3, TOWER_A_RECT.maxZ - 0.45);
  const lWallSR = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.6, 0.9), towerTrimMat);
  lWallSR.position.set(TOWER_A_RECT.maxX - 1.0, 2.3, TOWER_A_RECT.maxZ - 0.45);
  root.add(lWallW, lWallE, lWallN, lWallSL, lWallSR);

  // Lit Elevator Cabin inside Tower A Lobby
  const elWallL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.4, 4.6), elevatorSteelMat);
  elWallL.position.set(TOWER_A_ELEVATOR_POS.x - 2.1, 2.2, TOWER_A_ELEVATOR_POS.z);
  const elWallR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.4, 4.6), elevatorSteelMat);
  elWallR.position.set(TOWER_A_ELEVATOR_POS.x + 2.1, 2.2, TOWER_A_ELEVATOR_POS.z);
  const elWallB = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.4, 0.5), elevatorSteelMat);
  elWallB.position.set(TOWER_A_ELEVATOR_POS.x, 2.2, TOWER_A_ELEVATOR_POS.z - 2.2);
  const elLight = new THREE.PointLight("#fde68a", 3.5, 16, 1.5);
  elLight.position.set(TOWER_A_ELEVATOR_POS.x, 3.8, TOWER_A_ELEVATOR_POS.z + 2.2);
  const elSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.45, 0.25),
    new THREE.MeshBasicMaterial({ color: "#22c55e" })
  );
  elSign.position.set(TOWER_A_ELEVATOR_POS.x, 3.9, TOWER_A_ELEVATOR_POS.z + 0.4);
  const elevatorDoor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.8, 0.28), elevatorSteelMat);
  elevatorDoor.position.set(TOWER_A_ELEVATOR_POS.x, 1.9, TOWER_A_ELEVATOR_POS.z + 1.8);
  elevatorDoor.visible = false;
  root.add(elWallL, elWallR, elWallB, elLight, elSign, elevatorDoor);

  // Upper 16-story shaft of Tower A (y = 4.6 .. 48.0)
  const taUpperH = TOWER_HEIGHT - 4.6;
  const taUpper = new THREE.Mesh(new THREE.BoxGeometry(taW, taUpperH, taD), [
    towerWallMat,
    towerWallMat,
    roofMat,
    towerWallMat,
    towerWallMat,
    towerWallMat,
  ]);
  taUpper.position.set(taCx, 4.6 + taUpperH / 2, taCz);
  root.add(taUpper);

  // TOWER B (Matching 48m 16-Story Skyscraper across the 30m street gap!)
  const tbW = TOWER_B_RECT.maxX - TOWER_B_RECT.minX;
  const tbD = TOWER_B_RECT.maxZ - TOWER_B_RECT.minZ;
  const tbCx = (TOWER_B_RECT.minX + TOWER_B_RECT.maxX) / 2;
  const tbCz = (TOWER_B_RECT.minZ + TOWER_B_RECT.maxZ) / 2;
  const tbBody = new THREE.Mesh(new THREE.BoxGeometry(tbW, TOWER_HEIGHT, tbD), [
    towerWallMat,
    towerWallMat,
    roofMat,
    towerWallMat,
    towerWallMat,
    towerWallMat,
  ]);
  tbBody.position.set(tbCx, TOWER_HEIGHT / 2, tbCz);
  root.add(tbBody);
  // Tower B Rear Street Exit Door Frame (North wall at z=-66)
  const tbExitDoor = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 3.6, 0.3),
    new THREE.MeshStandardMaterial({ color: "#334155", emissive: "#22c55e", emissiveIntensity: 0.25 })
  );
  tbExitDoor.position.set(24, 1.8, TOWER_B_RECT.minZ - 0.1);
  root.add(tbExitDoor);

  // Rooftop Parapets, HVAC Boxes, Aviation Beacons & Zipline Anchors (y = 48.0m!)
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#ef4444" });
  [
    { rect: TOWER_A_RECT, cx: taCx, cz: taCz, w: taW, d: taD },
    { rect: TOWER_B_RECT, cx: tbCx, cz: tbCz, w: tbW, d: tbD },
  ].forEach(({ rect, cx, cz, w, d }) => {
    const pN = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, 0.45), towerTrimMat);
    pN.position.set(cx, TOWER_HEIGHT + 0.58, rect.minZ + 0.25);
    const pS = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, 0.45), towerTrimMat);
    pS.position.set(cx, TOWER_HEIGHT + 0.58, rect.maxZ - 0.25);
    const pW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, d), towerTrimMat);
    pW.position.set(rect.minX + 0.25, TOWER_HEIGHT + 0.58, cz);
    const pE = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, d), towerTrimMat);
    pE.position.set(rect.maxX - 0.25, TOWER_HEIGHT + 0.58, cz);
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.2), acUnitMat);
    hvac.position.set(cx, TOWER_HEIGHT + 0.7, cz + 6);
    root.add(pN, pS, pW, pE, hvac);

    // Corner red blinking rooftop aviation warning lights
    [
      [rect.minX + 0.5, rect.minZ + 0.5],
      [rect.maxX - 0.5, rect.minZ + 0.5],
      [rect.minX + 0.5, rect.maxZ - 0.5],
      [rect.maxX - 0.5, rect.maxZ - 0.5],
    ].forEach(([bx, bz]) => {
      const bcn = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), beaconMat);
      bcn.position.set(bx, TOWER_HEIGHT + 1.45, bz);
      root.add(bcn);
      towerBeacons.push(bcn);
    });
  });

  // Glowing Grapple Anchor Posts on Tower A & Tower B + Hatch on Tower B
  const anchorPostA = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 1.5, 0.55),
    new THREE.MeshStandardMaterial({ color: "#FF7A18", emissive: "#FF7A18", emissiveIntensity: 0.7 })
  );
  anchorPostA.position.set(TOWER_A_ANCHOR.x, TOWER_HEIGHT + 0.75, TOWER_A_ANCHOR.z);
  const anchorPostB = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 1.5, 0.55),
    new THREE.MeshStandardMaterial({ color: "#22c55e", emissive: "#22c55e", emissiveIntensity: 0.65 })
  );
  anchorPostB.position.set(TOWER_B_ANCHOR.x, TOWER_HEIGHT + 0.75, TOWER_B_ANCHOR.z);

  const hatchRing = new THREE.Mesh(
    new THREE.RingGeometry(1.3, 1.75, 24),
    new THREE.MeshBasicMaterial({ color: "#22c55e", side: THREE.DoubleSide })
  );
  hatchRing.rotation.x = -Math.PI / 2;
  hatchRing.position.set(TOWER_B_HATCH.x, TOWER_HEIGHT + 0.1, TOWER_B_HATCH.z);
  const hatchBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.35, 2.0),
    new THREE.MeshStandardMaterial({ color: "#0f172a", emissive: "#10b981", emissiveIntensity: 0.5 })
  );
  hatchBox.position.set(TOWER_B_HATCH.x, TOWER_HEIGHT + 0.18, TOWER_B_HATCH.z);

  // Taut Stretching Grapple Rope Cable (revealed when Kapitan launches the grapple!)
  const cableLen = Math.hypot(
    TOWER_B_ANCHOR.x - TOWER_A_ANCHOR.x,
    TOWER_B_ANCHOR.z - TOWER_A_ANCHOR.z
  );
  const grappleCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, cableLen, 8),
    new THREE.MeshBasicMaterial({ color: "#fef08a" })
  );
  grappleCable.rotation.z = Math.PI / 2;
  grappleCable.position.set(
    (TOWER_A_ANCHOR.x + TOWER_B_ANCHOR.x) / 2,
    TOWER_HEIGHT + 1.35,
    TOWER_A_ANCHOR.z
  );
  grappleCable.visible = false;
  root.add(anchorPostA, anchorPostB, hatchRing, hatchBox, grappleCable);

  // =========================================================================
  // MASSIVE 120x120m LIVING MILITARY AIRBASE (x [-60, 60], z [-224, -104])
  // =========================================================================
  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(120, 0.12, 120), sidewalkMat);
  baseFloor.position.set(0, 0.05, -164);
  baseFloor.receiveShadow = true;
  root.add(baseFloor);

  const concreteMat = new THREE.MeshStandardMaterial({ map: textures.concreteWall, roughness: 0.84 });
  const tentOliveMat = new THREE.MeshStandardMaterial({
    color: "#3f4f32",
    map: textures.sandbag,
    roughness: 0.9,
  });
  const hazardMat = new THREE.MeshStandardMaterial({ map: textures.hazard, roughness: 0.55 });

  // Double Perimeter Walls
  CH1_BASE_WALLS.forEach((w) => {
    const bw = w.maxX - w.minX;
    const bd = w.maxZ - w.minZ;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, 4.2, bd), concreteMat);
    mesh.position.set((w.minX + w.maxX) / 2, 2.1, (w.minZ + w.maxZ) / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
  });

  // Heavy Blast-Gate Pillars + Pulsing Green Smoke Flares
  const flareBeams: THREE.Mesh[] = [];
  [-6.6, 6.6].forEach((gx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 1.4), hazardMat);
    pillar.position.set(gx, 2.6, -104.0);
    root.add(pillar);

    const flareMat = new THREE.MeshBasicMaterial({
      color: "#22C55E",
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const flareBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.24, 22, 12), flareMat);
    flareBeam.position.set(gx * 1.15, 11.0, -104.6);
    root.add(flareBeam);
    flareBeams.push(flareBeam);
  });

  // 4 Corner Watchtowers with Sweeping Volumetric-Look Searchlight Cones
  const searchlights: THREE.Group[] = [];
  [
    { x: -56, z: -108, aim: 0.4 },
    { x: 56, z: -108, aim: -0.4 },
    { x: -56, z: -220, aim: Math.PI - 0.5 },
    { x: 56, z: -220, aim: -Math.PI + 0.5 },
  ].forEach((wt) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.0, 9.2, 2.0), concreteMat);
    tower.position.set(wt.x, 4.6, wt.z);
    root.add(tower);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 3.2), bridgeSteelMat);
    cabin.position.set(wt.x, 9.8, wt.z);
    root.add(cabin);

    const pivot = new THREE.Group();
    pivot.position.set(wt.x, 10.6, wt.z);
    pivot.rotation.y = wt.aim;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.9, 1.1),
      new THREE.MeshBasicMaterial({ color: "#FEF08A" })
    );
    pivot.add(head);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(5.2, 30, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#FEF08A",
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    cone.rotation.x = Math.PI / 2.4;
    cone.position.set(0, -3.5, 14.5);
    pivot.add(cone);
    root.add(pivot);
    searchlights.push(pivot);
  });

  // ZONE A — West Runway & Fighter Jet Apron (3 Jets in Concrete Revetments + Fuel Truck)
  const runwayStrip = new THREE.Mesh(new THREE.BoxGeometry(18, 0.08, 106), roadMat);
  runwayStrip.position.set(-44, 0.12, -165);
  runwayStrip.receiveShadow = true;
  root.add(runwayStrip);

  for (let rz = -212; rz <= -118; rz += 6) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 2.8), whitePaintMat);
    dash.position.set(-44, 0.17, rz);
    root.add(dash);

    [-52.6, -35.4].forEach((ex) => {
      const edgeLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.14, 0.32),
        new THREE.MeshBasicMaterial({ color: rz < -200 ? "#F59E0B" : "#F8FAFC" })
      );
      edgeLight.position.set(ex, 0.19, rz);
      root.add(edgeLight);
    });
  }

  const jetMat = new THREE.MeshStandardMaterial({
    color: "#64748b",
    map: textures.carMetal,
    roughness: 0.42,
    metalness: 0.45,
  });
  const jetDarkMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.5 });
  const jetStrobes: THREE.Mesh[] = [];

  CH1_JET_BAYS.forEach((bay) => {
    // 3-sided concrete revetment bay open toward runway (West)
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.4, 13.0), concreteMat);
    back.position.set(bay.x + 5.6, 1.7, bay.z);
    const sideN = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.4, 0.8), concreteMat);
    sideN.position.set(bay.x + 0.25, 1.7, bay.z - 6.1);
    const sideS = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.4, 0.8), concreteMat);
    sideS.position.set(bay.x + 0.25, 1.7, bay.z + 6.1);
    root.add(back, sideN, sideS);

    const jet = buildFighterJet(jetMat, jetDarkMat, glassMat, jetStrobes);
    jet.position.set(bay.x, 0.1, bay.z);
    jet.rotation.y = -Math.PI / 2; // Nose pointing West toward Runway!
    root.add(jet);
  });

  // Yellow Aviation Fuel Truck beside Jet #1
  const fuelTruck = new THREE.Group();
  fuelTruck.position.set(-30, 0.1, -131);
  fuelTruck.rotation.y = 0.25;
  const fCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.6, 1.8),
    new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.5 })
  );
  fCab.position.set(0, 0.9, 1.4);
  const fTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.85, 3.4, 10),
    new THREE.MeshStandardMaterial({ color: "#FACC15", roughness: 0.45 })
  );
  fTank.rotation.x = Math.PI / 2;
  fTank.position.set(0, 1.15, -0.8);
  fuelTruck.add(fCab, fTank);
  root.add(fuelTruck);

  // ZONE B — Helipad Deck (2 Concrete 'H' Pads + Spinning Transport Heli #1 + Patrol Attack Heli #2)
  const armyGreen = new THREE.MeshStandardMaterial({
    color: "#3F6212",
    map: textures.carMetal,
    roughness: 0.72,
  });

  [CH1_HELI_POS, CH1_HELI2_POS].forEach((hp, idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 0.14, 32), roadMat);
    pad.position.set(hp.x, 0.11, hp.z);
    root.add(pad);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(6.1, 6.8, 36),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? "#22C55E" : "#F59E0B", side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(hp.x, 0.2, hp.z);
    root.add(ring);

    // Painted 'H' markings
    const hL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 4.6), whitePaintMat);
    hL.position.set(hp.x - 1.5, 0.2, hp.z);
    const hR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 4.6), whitePaintMat);
    hR.position.set(hp.x + 1.5, 0.2, hp.z);
    const hC = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.03, 0.6), whitePaintMat);
    hC.position.set(hp.x, 0.2, hp.z);
    root.add(hL, hR, hC);
  });

  // Transport Helicopter #1 parked and spinning on Helipad #1
  const { heliGroup, mainRotor, tailRotor } = buildHelicopter(
    armyGreen,
    glassMat,
    wheelMat,
    1.3,
    false
  );
  heliGroup.position.set(CH1_HELI_POS.x, 0.18, CH1_HELI_POS.z);
  heliGroup.rotation.y = Math.PI * 0.12;
  root.add(heliGroup);

  // Attack Helicopter #2 patrolling overhead!
  const patrolHeliBuild = buildHelicopter(jetDarkMat, glassMat, wheelMat, 1.15, true);
  patrolHeliBuild.heliGroup.position.set(0, 24, -170);
  root.add(patrolHeliBuild.heliGroup);

  // ZONE C — Heavy Armor Motor Pool (East: 4 Tanks + 3 APCs + 2 Cargo Trucks + Ammo Pallets)
  CH1_TANKS.forEach((tc) => {
    const tank = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.15, 4.3), armyGreen);
    hull.position.set(0, 0.72, 0);
    hull.castShadow = true;
    const treadL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 4.5), wheelMat);
    treadL.position.set(-1.35, 0.45, 0);
    const treadR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 4.5), wheelMat);
    treadR.position.set(1.35, 0.45, 0);
    const turret = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 2.2), armyGreen);
    turret.position.set(0, 1.68, -0.1);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 3.2), wheelMat);
    barrel.position.set(0, 1.72, 2.0);
    tank.add(hull, treadL, treadR, turret, barrel);
    tank.position.set(tc.x, 0.1, tc.z);
    tank.rotation.y = tc.rotY;
    root.add(tank);
  });

  CH1_ARMOR_TRUCKS.forEach((tr) => {
    const veh = new THREE.Group();
    if (tr.kind === "apc") {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 4.6), armyGreen);
      hull.position.set(0, 1.0, 0);
      hull.castShadow = true;
      const gun = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 1.4), wheelMat);
      gun.position.set(0, 2.0, 0.2);
      veh.add(hull, gun);
    } else {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.6, 1.6), armyGreen);
      cab.position.set(0, 1.0, 1.5);
      const canvasTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.85, 3.4), tentOliveMat);
      canvasTop.position.set(0, 1.45, -1.0);
      veh.add(cab, canvasTop);
    }
    veh.position.set(tr.x, 0.1, tr.z);
    veh.rotation.y = tr.rotY;
    root.add(veh);
  });

  // ZONE D — Command Tents, Briefing Tent, Medical Tent & Rotating Radar Tower
  CH1_TENTS.forEach((tn) => {
    const tent = new THREE.Group();
    if (tn.isBriefing) {
      // Open-front Briefing Command Tent so squad walks in cleanly
      const wallBack = new THREE.Mesh(new THREE.BoxGeometry(tn.w, 3.4, 0.4), tentOliveMat);
      wallBack.position.set(0, 1.7, -tn.d / 2);
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, tn.d), tentOliveMat);
      wallL.position.set(-tn.w / 2, 1.7, 0);
      const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, tn.d), tentOliveMat);
      wallR.position.set(tn.w / 2, 1.7, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(tn.w + 0.6, 0.5, tn.d + 0.6), armyGreen);
      roof.position.set(0, 3.6, 0);
      const table = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.6), crateMat);
      table.position.set(0, 0.45, -1.2);
      tent.add(wallBack, wallL, wallR, roof, table);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(tn.w, 3.1, tn.d), tentOliveMat);
      body.position.set(0, 1.55, 0);
      body.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(tn.w + 0.4, 0.45, tn.d + 0.4), armyGreen);
      roof.position.set(0, 3.3, 0);
      tent.add(body, roof);

      if (tn.isMedical) {
        const crossMat = new THREE.MeshBasicMaterial({ color: "#EF4444" });
        const mc1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.2, 0.8), crossMat);
        mc1.position.set(tn.w / 2 + 0.08, 2.0, 0);
        const mc2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 2.2), crossMat);
        mc2.position.set(tn.w / 2 + 0.08, 2.0, 0);
        tent.add(mc1, mc2);
      }
    }
    tent.position.set(tn.x, 0.1, tn.z);
    root.add(tent);
  });

  // Glowing Emerald Briefing Objective Beacon Ring inside Kapitan Briefing Tent
  const briefingRing = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 2.7, 28),
    new THREE.MeshBasicMaterial({ color: "#10b981", side: THREE.DoubleSide })
  );
  briefingRing.rotation.x = -Math.PI / 2;
  briefingRing.position.set(CH1_BRIEFING_POS.x, 0.18, CH1_BRIEFING_POS.z);
  root.add(briefingRing);

  // Tall Radar Tower with Rotating Dish
  const radarTower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 12.0, 2.2), bridgeSteelMat);
  radarTower.position.set(17, 6.0, -148);
  root.add(radarTower);
  const radarDish = new THREE.Group();
  radarDish.position.set(17, 12.6, -148);
  const dishCurve = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.1, 0.45), whitePaintMat);
  const dishArm = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 1.4), jetDarkMat);
  dishArm.position.set(0, 0, 0.7);
  radarDish.add(dishCurve, dishArm);
  root.add(radarDish);

  // ZONE E — 22 Living Base Garrison Soldiers (Shared Geometries & Materials!)
  const sGeo = createSharedSoldierGeo();
  const skinMat = new THREE.MeshStandardMaterial({ color: "#F6C89F", roughness: 0.78 });
  const vestMat = new THREE.MeshStandardMaterial({ color: "#2d3a24", roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.85 });
  const helmetGuardMat = new THREE.MeshStandardMaterial({ color: "#2563EB", roughness: 0.5 });
  const helmetCrewMat = new THREE.MeshStandardMaterial({ color: "#F59E0B", roughness: 0.45 });
  const helmetSpecMat = new THREE.MeshStandardMaterial({ color: "#09090B", roughness: 0.45 });
  const rifleMat = new THREE.MeshStandardMaterial({ color: "#09090B", roughness: 0.4 });
  const flashMat = new THREE.MeshBasicMaterial({ color: "#FDE047" });

  const spawnSharedBaseSoldier = (variant: "guard" | "crew" | "briefing"): OpsSoldierRig => {
    const group = new THREE.Group();
    const hMat =
      variant === "crew"
        ? helmetCrewMat
        : variant === "briefing"
        ? helmetSpecMat
        : helmetGuardMat;

    const legL = new THREE.Group();
    legL.position.set(-0.15, 0.62, 0);
    const lMesh = new THREE.Mesh(sGeo.leg, pantsMat);
    lMesh.position.set(0, -0.31, 0);
    legL.add(lMesh);

    const legR = new THREE.Group();
    legR.position.set(0.15, 0.62, 0);
    const rMesh = new THREE.Mesh(sGeo.leg, pantsMat);
    rMesh.position.set(0, -0.31, 0);
    legR.add(rMesh);

    const torso = new THREE.Mesh(sGeo.torso, vestMat);
    torso.position.set(0, 0.94, 0);
    const head = new THREE.Mesh(sGeo.head, skinMat);
    head.position.set(0, 1.48, 0);
    const helmet = new THREE.Mesh(sGeo.helmet, hMat);
    helmet.position.set(0, 1.66, 0);

    const armL = new THREE.Group();
    armL.position.set(-0.38, 1.18, 0);
    const armLM = new THREE.Mesh(sGeo.arm, vestMat);
    armLM.position.set(0, -0.22, -0.14);
    armLM.rotation.x = Math.PI / 3;
    armL.add(armLM);

    const armR = new THREE.Group();
    armR.position.set(0.38, 1.18, 0);
    const armRM = new THREE.Mesh(sGeo.arm, vestMat);
    armRM.position.set(0, -0.22, -0.18);
    armRM.rotation.x = Math.PI / 2.6;
    armR.add(armRM);
    const rifle = new THREE.Mesh(sGeo.rifle, rifleMat);
    rifle.position.set(-0.1, -0.18, -0.52);
    armR.add(rifle);

    const flashMesh = new THREE.Mesh(sGeo.flash, flashMat);
    flashMesh.visible = false;
    armR.add(flashMesh);

    group.add(legL, legR, torso, head, helmet, armL, armR);
    let phase = Math.random() * 6;
    return {
      group,
      armL,
      armR,
      legL,
      legR,
      flashMesh,
      animateWalk(dt, isMoving) {
        if (isMoving) {
          phase += dt * 10;
          const s = Math.sin(phase) * 0.55;
          legL.rotation.x = s;
          legR.rotation.x = -s;
        } else {
          legL.rotation.x *= 0.85;
          legR.rotation.x *= 0.85;
        }
      },
    };
  };

  CH1_BASE_GUARDS.forEach((gd) => {
    const rig = spawnSharedBaseSoldier(gd.variant);
    rig.group.position.set(gd.x, 0.1, gd.z);
    rig.group.rotation.y = gd.yaw;
    root.add(rig.group);
  });

  const basePatrols: BasePatrolSoldier[] = [];
  CH1_BASE_PATROLS.forEach((pat) => {
    const rig = spawnSharedBaseSoldier("guard");
    const startPt = pat.points[0];
    rig.group.position.set(startPt.x, 0.1, startPt.z);
    root.add(rig.group);
    basePatrols.push({
      rig,
      points: pat.points,
      wpIdx: 1,
      x: startPt.x,
      z: startPt.z,
    });
  });

  scene.add(root);
  return {
    root,
    textures,
    heliGroup,
    mainRotor,
    tailRotor,
    patrolHeli: {
      group: patrolHeliBuild.heliGroup,
      mainRotor: patrolHeliBuild.mainRotor,
      tailRotor: patrolHeliBuild.tailRotor,
    },
    radarDish,
    jetStrobes,
    briefingRing,
    elevatorDoor,
    grappleCable,
    towerBeacons,
    policeBeacons,
    basePatrols,
    emergencyLights: [],
    emergencyMeshes: [],
    emergencyArrows: [],
    searchlights,
    fireLights,
    fireSprites,
    streetLamps,
    flareBeams,
  };
}

export function buildChapter2World(scene: THREE.Scene): OpsWorldHandles {
  const root = new THREE.Group();
  const textures = createOpsTextureSet();
  scene.background = new THREE.Color("#0b101b");
  scene.fog = new THREE.FogExp2("#0b101b", 0.0165);

  const sandFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 175),
    new THREE.MeshStandardMaterial({ map: textures.sandstone, roughness: 0.94 })
  );
  sandFloor.rotation.x = -Math.PI / 2;
  sandFloor.position.set(0, 0, 5);
  sandFloor.receiveShadow = true;
  root.add(sandFloor);

  // Full 110x112m underground facility floor & wing ceilings + 6.2m Arena high ceiling
  const labFloorMat = new THREE.MeshStandardMaterial({
    map: textures.labFloor,
    roughness: 0.65,
    metalness: 0.15,
  });
  const labFloor = new THREE.Mesh(new THREE.BoxGeometry(111, 0.08, 113), labFloorMat);
  labFloor.position.set(0, 0.03, -8);
  labFloor.receiveShadow = true;
  root.add(labFloor);

  const ceilMat = new THREE.MeshStandardMaterial({ color: "#151d2b", roughness: 0.9 });
  const ceilWest = new THREE.Mesh(new THREE.BoxGeometry(44, 0.25, 100), ceilMat);
  ceilWest.position.set(-33, 4.1, -6);
  const ceilEast = new THREE.Mesh(new THREE.BoxGeometry(44, 0.25, 100), ceilMat);
  ceilEast.position.set(33, 4.1, -6);
  const ceilCenterLobby = new THREE.Mesh(new THREE.BoxGeometry(24, 0.25, 24), ceilMat);
  ceilCenterLobby.position.set(0, 4.1, 37);
  const ceilCenterNorth = new THREE.Mesh(new THREE.BoxGeometry(24, 0.25, 48), ceilMat);
  ceilCenterNorth.position.set(0, 4.1, -41);
  // Colossal High-Ceiling Central Containment Arena Dome (6.4m)
  const ceilArena = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 45), ceilMat);
  ceilArena.position.set(0, 6.4, 4);
  root.add(ceilWest, ceilEast, ceilCenterLobby, ceilCenterNorth, ceilArena);

  const sandstoneMat = new THREE.MeshStandardMaterial({ map: textures.sandstone, roughness: 0.9 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: textures.labWall, roughness: 0.82 });
  const serverMat = new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.45, metalness: 0.5 });
  const glassWallMat = new THREE.MeshStandardMaterial({
    color: "#38BDF8",
    transparent: true,
    opacity: 0.28,
    roughness: 0.18,
  });

  CH2_WALLS.forEach((w) => {
    const bw = w.maxX - w.minX;
    const bd = w.maxZ - w.minZ;
    const h = w.height ?? 4.0;
    const isServerRack = h < 2.5;
    const mat =
      w.kind === "sandstone"
        ? sandstoneMat
        : w.kind === "glass"
        ? glassWallMat
        : isServerRack
        ? serverMat
        : concreteMat;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, h, bd), mat);
    mesh.position.set((w.minX + w.maxX) / 2, h / 2, (w.minZ + w.maxZ) / 2);
    if (w.kind !== "glass") {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    root.add(mesh);

    if (isServerRack) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(bw + 0.06, 0.1, bd * 0.6),
        new THREE.MeshBasicMaterial({ color: "#22d3ee" })
      );
      led.position.set((w.minX + w.maxX) / 2, h * 0.72, (w.minZ + w.maxZ) / 2);
      root.add(led);
    }
  });

  // Medical Ward Red Cross + Gurney Carts, Virology Canisters, Cold Storage Morgue Lockers
  const gurneyMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.5 });
  [
    { x: -29, z: 10 },
    { x: -16, z: 18 },
  ].forEach((gp) => {
    const cart = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 2.1), gurneyMat);
    cart.position.set(gp.x, 0.36, gp.z);
    cart.rotation.y = 0.35;
    root.add(cart);
  });

  const canisterMat = new THREE.MeshStandardMaterial({
    color: "#22c55e",
    emissive: "#14b8a6",
    emissiveIntensity: 1.1,
  });
  [
    { x: -28, z: -12 },
    { x: -16, z: -2 },
    { x: 18, z: -32 },
    { x: 28, z: 12 },
  ].forEach((cp, idx) => {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.15, 8), canisterMat);
    tube.position.set(cp.x, 0.58, cp.z);
    root.add(tube);
    if (idx % 2 === 0) {
      const tealGlow = new THREE.PointLight("#14b8a6", 2.4, 9, 1.45);
      tealGlow.position.set(cp.x, 1.35, cp.z);
      root.add(tealGlow);
    }
  });

  // Overhead Flickering Cool-White Fluorescent Light Strips across Lab Wings
  const labFluorescents: {
    light?: THREE.PointLight;
    mat: THREE.MeshStandardMaterial;
    phase: number;
    baseColor: string;
  }[] = [];
  [
    { x: 0, z: 42, y: 3.92, rotY: 0, withLight: true },
    { x: -22, z: 42, y: 3.92, rotY: 0, withLight: false },
    { x: -22, z: 22, y: 3.92, rotY: Math.PI / 2, withLight: true },
    { x: -22, z: 0, y: 3.92, rotY: 0, withLight: false },
    { x: -22, z: -24, y: 3.92, rotY: 0, withLight: true },
    { x: 0, z: 12, y: 6.18, rotY: 0, withLight: true },
    { x: 0, z: -4, y: 6.18, rotY: 0, withLight: true },
    { x: 22, z: 15, y: 3.92, rotY: Math.PI / 2, withLight: false },
    { x: 22, z: 37, y: 3.92, rotY: 0, withLight: true },
    { x: 0, z: -49, y: 3.92, rotY: 0, withLight: true },
  ].forEach((fl, idx) => {
    const baseColor = "#bae6fd";
    const mat = new THREE.MeshStandardMaterial({
      color: "#e0f2fe",
      emissive: baseColor,
      emissiveIntensity: 1.5,
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.24), mat);
    bar.position.set(fl.x, fl.y, fl.z);
    bar.rotation.y = fl.rotY;
    root.add(bar);

    let light: THREE.PointLight | undefined;
    if (fl.withLight) {
      light = new THREE.PointLight(baseColor, 2.2, 19, 1.4);
      light.position.set(fl.x, fl.y - 0.35, fl.z);
      root.add(light);
    }
    labFluorescents.push({ light, mat, phase: idx * 1.7, baseColor });
  });

  // Rotating Red/Amber Emergency Beacons with Sweeping Light Cones
  const rotatingBeacons: THREE.Group[] = [];
  const beaconConeMat = new THREE.MeshBasicMaterial({
    color: "#ef4444",
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  [
    { x: 0, z: 4, y: 6.1 },
    { x: 0, z: -31, y: 3.9 },
    { x: 22, z: 26, y: 3.9 },
    { x: 0, z: -56, y: 3.9 },
  ].forEach((bc) => {
    const bg = new THREE.Group();
    bg.position.set(bc.x, bc.y, bc.z);
    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.24, 10),
      new THREE.MeshBasicMaterial({ color: "#ef4444" })
    );
    bg.add(bulb);
    [-1, 1].forEach((side) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6.2, 10, 1, true), beaconConeMat);
      cone.position.set(0, -0.7, side * 3.1);
      cone.rotation.x = side * (Math.PI / 2 - 0.22);
      bg.add(cone);
    });
    root.add(bg);
    rotatingBeacons.push(bg);
  });

  // Emergency Ceiling Lights across wings & Arena (brighter pools so lab architecture reads crisply)
  const emergencyLights: THREE.PointLight[] = [];
  const emergencyMeshes: THREE.MeshStandardMaterial[] = [];
  [
    { x: 0, z: 37, y: 3.6, color: "#F59E0B" }, // Lobby
    { x: -22, z: 37, y: 3.6, color: "#06B6D4" }, // Server
    { x: -22, z: 15, y: 3.6, color: "#F59E0B" }, // Medical
    { x: -22, z: -7, y: 3.6, color: "#22C55E" }, // Virology A
    { x: -22, z: -31, y: 3.6, color: "#38BDF8" }, // Cold Storage / Morgue
    { x: 0, z: 4, y: 5.8, color: "#EF4444" }, // Central Containment Arena
    { x: 22, z: 15, y: 3.6, color: "#EF4444" }, // East Bio-Lab
    { x: 0, z: -31, y: 3.6, color: "#EF4444" }, // North T-Junction
    { x: 0, z: -54, y: 3.6, color: "#14b8a6" }, // Antivirus Vault
  ].forEach((el) => {
    const pl = new THREE.PointLight(el.color, 4.4, 24, 1.25);
    pl.position.set(el.x, el.y, el.z);
    root.add(pl);
    emergencyLights.push(pl);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: el.color,
      emissive: el.color,
      emissiveIntensity: 1.8,
    });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.55), bulbMat);
    bulb.position.set(el.x, el.y + 0.28, el.z);
    root.add(bulb);
    emergencyMeshes.push(bulbMat);
  });

  // Glowing Emerald Green Floor Evacuation Path Arrows (visible during 35s C4 Escape Sprint!)
  const emergencyArrows: THREE.Group[] = [];
  const arrowMat = new THREE.MeshBasicMaterial({
    color: "#22c55e",
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
  });
  CH2_EXIT_ARROWS.forEach((ea) => {
    const ag = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.2), arrowMat);
    shaft.rotation.x = -Math.PI / 2;
    const headL = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.92), arrowMat);
    headL.rotation.x = -Math.PI / 2;
    headL.rotation.z = Math.PI / 4;
    headL.position.set(-0.28, 0, -0.56);
    const headR = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.92), arrowMat);
    headR.rotation.x = -Math.PI / 2;
    headR.rotation.z = -Math.PI / 4;
    headR.position.set(0.28, 0, -0.56);
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 2.6),
      new THREE.MeshBasicMaterial({
        color: "#4ade80",
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, -0.01, 1.1);
    ag.add(shaft, headL, headR, strip);
    ag.position.set(ea.x, 0.12, ea.z);
    ag.rotation.y = ea.yaw;
    ag.visible = false;
    root.add(ag);
    emergencyArrows.push(ag);
  });

  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.0, 1.1),
    new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.45 })
  );
  pedestal.position.set(CH2_ANTIVIRUS_POS.x, 0.5, CH2_ANTIVIRUS_POS.z);
  root.add(pedestal);

  const antivirusHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.15, 24),
    new THREE.MeshBasicMaterial({
      color: "#14b8a6",
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    })
  );
  antivirusHalo.rotation.x = -Math.PI / 2;
  antivirusHalo.position.set(CH2_ANTIVIRUS_POS.x, 0.1, CH2_ANTIVIRUS_POS.z);
  root.add(antivirusHalo);

  const antivirusGlow = new THREE.PointLight("#14b8a6", 3.2, 10, 1.4);
  antivirusGlow.position.set(CH2_ANTIVIRUS_POS.x, 1.9, CH2_ANTIVIRUS_POS.z);
  root.add(antivirusGlow);

  const antivirusCapsule = new THREE.Group();
  const vial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.72, 12),
    new THREE.MeshStandardMaterial({
      color: "#22D3EE",
      emissive: "#06B6D4",
      emissiveIntensity: 1.5,
      roughness: 0.15,
    })
  );
  antivirusCapsule.add(vial);
  antivirusCapsule.position.set(CH2_ANTIVIRUS_POS.x, 1.48, CH2_ANTIVIRUS_POS.z);
  root.add(antivirusCapsule);

  const core = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.2, 0.9),
    new THREE.MeshStandardMaterial({
      color: "#0F172A",
      emissive: "#FF7A18",
      emissiveIntensity: 0.42,
      roughness: 0.4,
    })
  );
  core.position.set(CH2_C4_POS.x, 1.1, CH2_C4_POS.z - 0.5);
  root.add(core);

  // Pulsing C4 Core Waypoint Beacon Beam + Ring
  const c4BeaconGroup = new THREE.Group();
  c4BeaconGroup.position.set(CH2_C4_POS.x, 0.12, CH2_C4_POS.z);
  const c4Beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.55, 3.8, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: "#FF7A18",
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  c4Beam.position.y = 1.9;
  const c4Ring = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.3, 24),
    new THREE.MeshBasicMaterial({
      color: "#FF7A18",
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    })
  );
  c4Ring.rotation.x = -Math.PI / 2;
  const c4Light = new THREE.PointLight("#FF7A18", 3.8, 14, 1.4);
  c4Light.position.y = 2.0;
  c4BeaconGroup.add(c4Beam, c4Ring, c4Light);
  root.add(c4BeaconGroup);

  const c4Box = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.26, 0.3),
    new THREE.MeshStandardMaterial({
      color: "#EF4444",
      emissive: "#EF4444",
      emissiveIntensity: 1.5,
    })
  );
  c4Box.position.set(CH2_C4_POS.x, 1.25, CH2_C4_POS.z);
  c4Box.visible = false;
  root.add(c4Box);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.4, 0.12, 28),
    new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.7 })
  );
  pad.position.set(CH2_HELI_POS.x, 0.06, CH2_HELI_POS.z);
  root.add(pad);

  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(3.8, 4.4, 32),
    new THREE.MeshBasicMaterial({ color: "#22c55e", side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(CH2_HELI_POS.x, 0.14, CH2_HELI_POS.z);
  root.add(padRing);

  const extractBeacon = new THREE.Group();
  extractBeacon.position.set(CH2_HELI_POS.x, 0.2, CH2_HELI_POS.z);
  const extractShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.5, 22, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: "#22c55e",
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  extractShaft.position.y = 11;
  const extractGlow = new THREE.PointLight("#22c55e", 5.0, 24, 1.3);
  extractGlow.position.y = 3.5;
  extractBeacon.add(extractShaft, extractGlow);
  extractBeacon.visible = false;
  root.add(extractBeacon);

  const armyGreen = new THREE.MeshStandardMaterial({
    color: "#3F6212",
    map: textures.carMetal,
    roughness: 0.72,
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#BAE6FD", roughness: 0.3 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.85 });
  const { heliGroup, mainRotor, tailRotor } = buildHelicopter(armyGreen, glassMat, wheelMat, 1.05);
  heliGroup.position.set(CH2_HELI_POS.x, 0.12, CH2_HELI_POS.z);
  heliGroup.rotation.y = Math.PI * 0.82;
  root.add(heliGroup);

  scene.add(root);
  return {
    root,
    textures,
    heliGroup,
    mainRotor,
    tailRotor,
    jetStrobes: [],
    basePatrols: [],
    towerBeacons: [],
    policeBeacons: [],
    emergencyLights,
    emergencyMeshes,
    emergencyArrows,
    labFluorescents,
    rotatingBeacons,
    c4BeaconGroup,
    extractBeacon,
    searchlights: [],
    fireLights: [],
    fireSprites: [],
    streetLamps: [],
    flareBeams: [],
    antivirusCapsule,
    c4Box,
  };
}

export function createWeaponViewModel(camera: THREE.Camera): OpsWeaponViewModel {
  const root = new THREE.Group();
  root.position.set(0.24, -0.22, -0.42);
  camera.add(root);

  // Rim light on camera edge so weapons are never pure black silhouettes
  const rimLight = new THREE.PointLight("#93c5fd", 1.8, 2.8, 1.5);
  rimLight.position.set(-0.22, 0.28, 0.14);
  camera.add(rimLight);

  const receiverMat = new THREE.MeshStandardMaterial({
    color: "#222730",
    roughness: 0.36,
    metalness: 0.58,
  });
  const polymerMat = new THREE.MeshStandardMaterial({
    color: "#27272a",
    roughness: 0.65,
    metalness: 0.15,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: "#3f4652",
    roughness: 0.32,
    metalness: 0.65,
  });
  const accentMat = new THREE.MeshStandardMaterial({ color: "#FF7A18", roughness: 0.45 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: "#14161a", roughness: 0.82 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: "#2b3328", roughness: 0.88 });
  const opticGlassMat = new THREE.MeshBasicMaterial({
    color: "#38bdf8",
    transparent: true,
    opacity: 0.22,
  });
  const redDotMat = new THREE.MeshBasicMaterial({ color: "#ef4444" });

  const arGroup = new THREE.Group();
  const arReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.095, 0.34), receiverMat);
  arGroup.add(arReceiver);
  const arRail = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.016, 0.36), railMat);
  arRail.position.set(0, 0.055, -0.02);
  arGroup.add(arRail);

  const arHandguard = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.072, 0.22), polymerMat);
  arHandguard.position.set(0, 0.008, -0.24);
  arGroup.add(arHandguard);
  const arBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.22), railMat);
  arBarrel.position.set(0, 0.015, -0.4);
  arGroup.add(arBarrel);
  const flashHider = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.05), receiverMat);
  flashHider.position.set(0, 0.015, -0.5);
  arGroup.add(flashHider);

  const arTrim = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.016, 0.16), accentMat);
  arTrim.position.set(0, 0.028, -0.04);
  arGroup.add(arTrim);

  const arMag = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.17, 0.075), polymerMat);
  arMag.position.set(0, -0.105, -0.06);
  arMag.rotation.x = 0.2;
  arGroup.add(arMag);

  const arGrip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.11, 0.058), polymerMat);
  arGrip.position.set(0, -0.08, 0.09);
  arGrip.rotation.x = -0.22;
  arGroup.add(arGrip);
  const rightGlove = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.08, 0.085), gloveMat);
  rightGlove.position.set(0.01, -0.075, 0.085);
  arGroup.add(rightGlove);
  const leftGlove = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.065, 0.095), gloveMat);
  leftGlove.position.set(-0.02, -0.03, -0.22);
  arGroup.add(leftGlove);
  const leftForearm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.24), sleeveMat);
  leftForearm.position.set(-0.11, -0.11, -0.08);
  leftForearm.rotation.set(0.24, -0.45, 0);
  arGroup.add(leftForearm);

  const holoBase = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.016, 0.07), receiverMat);
  holoBase.position.set(0, 0.068, 0.02);
  const holoL = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.048, 0.052), receiverMat);
  holoL.position.set(-0.026, 0.094, 0.02);
  const holoR = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.048, 0.052), receiverMat);
  holoR.position.set(0.026, 0.094, 0.02);
  const holoTop = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.01, 0.052), receiverMat);
  holoTop.position.set(0, 0.118, 0.02);
  const opticGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.038), opticGlassMat);
  opticGlass.position.set(0, 0.094, 0.02);
  const redDot = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 6, 6), redDotMat);
  redDot.position.set(0, 0.094, 0.02);
  arGroup.add(holoBase, holoL, holoR, holoTop, opticGlass, redDot);
  root.add(arGroup);

  const pistolGroup = new THREE.Group();
  const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.062, 0.27), railMat);
  pSlide.position.set(0, 0.032, -0.05);
  pistolGroup.add(pSlide);
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.03, 0.24), polymerMat);
  pFrame.position.set(0, -0.006, -0.04);
  pistolGroup.add(pFrame);
  const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.125, 0.068), polymerMat);
  pGrip.position.set(0, -0.072, 0.04);
  pGrip.rotation.x = 0.22;
  pistolGroup.add(pGrip);
  const pistolMag = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.052), receiverMat);
  pistolMag.position.set(0, -0.088, 0.042);
  pistolMag.rotation.x = 0.22;
  pistolGroup.add(pistolMag);

  const pHandR = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.075, 0.085), gloveMat);
  pHandR.position.set(0.006, -0.065, 0.04);
  const pHandL = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.07, 0.08), gloveMat);
  pHandL.position.set(-0.012, -0.075, 0.03);
  pistolGroup.add(pHandR, pHandL);

  const pDot = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 6, 6), redDotMat);
  pDot.position.set(0, 0.07, -0.165);
  pistolGroup.add(pDot);
  pistolGroup.visible = false;
  root.add(pistolGroup);

  // =========================================================================
  // 3. BOLT-ACTION TACTICAL SNIPER RIFLE ([3] Snayper) + SCOPE + GLOVED HANDS
  // =========================================================================
  const sniperGroup = new THREE.Group();
  const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.088, 0.44), polymerMat);
  sStock.position.set(0, -0.005, 0.04);
  const sChassis = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.36), receiverMat);
  sChassis.position.set(0, 0.015, -0.18);
  const sBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.017, 0.48, 8),
    railMat
  );
  sBarrel.rotation.x = Math.PI / 2;
  sBarrel.position.set(0, 0.025, -0.52);
  const sBrake = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.065), receiverMat);
  sBrake.position.set(0, 0.025, -0.77);
  const sScopeTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 0.28, 10),
    receiverMat
  );
  sScopeTube.rotation.x = Math.PI / 2;
  sScopeTube.position.set(0, 0.078, -0.14);
  const sScopeLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.02, 10),
    new THREE.MeshBasicMaterial({ color: "#10b981" })
  );
  sScopeLens.position.set(0, 0.078, 0.005);
  const sniperMag = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.11, 0.085), receiverMat);
  sniperMag.position.set(0, -0.068, -0.14);
  const sTrim = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.014, 0.18), accentMat);
  sTrim.position.set(0, 0.028, -0.18);
  const sHandR = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.08, 0.085), gloveMat);
  sHandR.position.set(0.01, -0.065, 0.07);
  const sHandL = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.065, 0.095), gloveMat);
  sHandL.position.set(-0.02, -0.025, -0.28);
  sniperGroup.add(
    sStock,
    sChassis,
    sBarrel,
    sBrake,
    sScopeTube,
    sScopeLens,
    sniperMag,
    sTrim,
    sHandR,
    sHandL
  );
  sniperGroup.visible = false;
  root.add(sniperGroup);

  const flashGroup = new THREE.Group();
  flashGroup.position.set(0, 0.02, -0.54);
  const flashCoreMat = new THREE.MeshBasicMaterial({
    color: "#FEF08A",
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
  });
  const f1 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.07), flashCoreMat);
  const f2 = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.24), flashCoreMat);
  const f3 = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.05), flashCoreMat);
  f3.rotation.z = Math.PI / 4;
  const f4 = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.05), flashCoreMat);
  f4.rotation.z = -Math.PI / 4;
  flashGroup.add(f1, f2, f3, f4);
  flashGroup.visible = false;
  root.add(flashGroup);

  const muzzleLight = new THREE.PointLight("#FDBA74", 0, 18, 1.6);
  muzzleLight.position.set(0, 0.05, -0.62);
  root.add(muzzleLight);

  return {
    root,
    arGroup,
    pistolGroup,
    sniperGroup,
    arMag,
    pistolMag,
    sniperMag,
    flashGroup,
    muzzleLight,
  };
}

export function createOpsSoldier(
  variant: "kapitan" | "ally" | "swat" | "kapitan_swat"
): OpsSoldierRig {
  const group = new THREE.Group();
  const isSwat = variant === "swat" || variant === "kapitan_swat";
  const isKapitan = variant === "kapitan" || variant === "kapitan_swat";

  const skinMat = new THREE.MeshStandardMaterial({ color: "#F6C89F", roughness: 0.78 });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: isSwat ? "#09090B" : isKapitan ? "#2c342b" : "#4b5336",
    roughness: 0.48,
  });
  const vestMat = new THREE.MeshStandardMaterial({
    color: isSwat ? "#18181B" : isKapitan ? "#1f2421" : "#27272a",
    roughness: 0.65,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: isSwat ? "#111827" : "#334155",
    roughness: 0.85,
  });
  const gunMat = new THREE.MeshStandardMaterial({ color: "#09090B", roughness: 0.4 });

  const makeLeg = (ox: number) => {
    const p = new THREE.Group();
    p.position.set(ox, 0.62, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.26), pantsMat);
    m.position.set(0, -0.31, 0);
    m.castShadow = true;
    p.add(m);
    group.add(p);
    return p;
  };
  const legL = makeLeg(-0.15);
  const legR = makeLeg(0.15);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.34), vestMat);
  torso.position.set(0, 0.94, 0);
  torso.castShadow = true;
  group.add(torso);

  if (isKapitan) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.16), vestMat);
    pack.position.set(0, 0.98, 0.24);
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 0.03), gunMat);
    ant.position.set(0.12, 1.38, 0.25);
    group.add(pack, ant);
  }

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
  head.position.set(0, 1.48, 0);
  group.add(head);

  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.48), helmetMat);
  helmet.position.set(0, 1.66, 0);
  const helmetRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.05, 0.5),
    new THREE.MeshBasicMaterial({
      color: isKapitan ? "#FF7A18" : isSwat ? "#38BDF8" : "#a3e635",
    })
  );
  helmetRim.position.set(0, 1.56, 0);
  group.add(helmet, helmetRim);

  if (isSwat) {
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.11, 0.08),
      new THREE.MeshBasicMaterial({ color: variant === "kapitan_swat" ? "#10B981" : "#38BDF8" })
    );
    visor.position.set(0, 1.5, -0.21);
    group.add(visor);
  }

  const armL = new THREE.Group();
  armL.position.set(-0.38, 1.18, 0);
  const armLM = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.54, 0.22), vestMat);
  armLM.position.set(0, -0.22, -0.14);
  armLM.rotation.x = Math.PI / 3;
  armL.add(armLM);
  group.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.38, 1.18, 0);
  const armRM = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.54, 0.22), vestMat);
  armRM.position.set(0, -0.22, -0.18);
  armRM.rotation.x = Math.PI / 2.6;
  armR.add(armRM);

  const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.85), gunMat);
  rifle.position.set(-0.1, -0.18, -0.52);
  armR.add(rifle);

  if (isSwat) {
    const laser = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.025, 6.5),
      new THREE.MeshBasicMaterial({
        color: variant === "kapitan_swat" ? "#22C55E" : "#EF4444",
        transparent: true,
        opacity: variant === "kapitan_swat" ? 0.65 : 0.42,
      })
    );
    laser.position.set(-0.1, -0.18, -4.1);
    armR.add(laser);

    const flashCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 6.2, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#e0f2fe",
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    flashCone.rotation.x = Math.PI / 2;
    flashCone.position.set(-0.1, -0.18, -4.0);
    armR.add(flashCone);

    if (variant === "kapitan_swat") {
      const spot = new THREE.SpotLight("#e0f2fe", 4.5, 18, 0.44, 0.55, 1.4);
      spot.position.set(-0.1, -0.12, -0.95);
      const spotTarget = new THREE.Object3D();
      spotTarget.position.set(-0.1, -0.22, -8.5);
      armR.add(spotTarget);
      spot.target = spotTarget;
      armR.add(spot);
    }
  }

  const flashMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: "#FDE047" })
  );
  flashMesh.position.set(-0.1, -0.18, -1.0);
  flashMesh.visible = false;
  armR.add(flashMesh);
  group.add(armR);

  let phase = Math.random() * 5;
  return {
    group,
    armL,
    armR,
    legL,
    legR,
    flashMesh,
    animateWalk(dt, isMoving, isKneeling = false) {
      if (isKneeling && !isMoving) {
        group.position.y = -0.25;
        legL.rotation.x = -0.7;
        legR.rotation.x = 0.7;
        return;
      }
      group.position.y = 0;
      if (isMoving) {
        phase += dt * 11;
        const s = Math.sin(phase) * 0.6;
        legL.rotation.x = s;
        legR.rotation.x = -s;
      } else {
        legL.rotation.x *= 0.8;
        legR.rotation.x *= 0.8;
      }
    },
  };
}

const zombieSharedCache = (() => {
  const legGeo = new THREE.BoxGeometry(0.22, 0.6, 0.24);
  const torsoGeo = new THREE.BoxGeometry(0.54, 0.64, 0.34);
  const headGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
  const eyeGeo = new THREE.BoxGeometry(0.09, 0.08, 0.06);
  const armGeo = new THREE.BoxGeometry(0.18, 0.18, 0.58);
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.88 });
  const redEyeMat = new THREE.MeshBasicMaterial({ color: "#EF4444" });
  const orangeEyeMat = new THREE.MeshBasicMaterial({ color: "#F97316" });

  [legGeo, torsoGeo, headGeo, eyeGeo, armGeo].forEach((g) => {
    g.userData = { ...g.userData, shared: true };
  });
  [pantsMat, redEyeMat, orangeEyeMat].forEach((m) => {
    m.userData = { ...m.userData, shared: true };
  });

  return { legGeo, torsoGeo, headGeo, eyeGeo, armGeo, pantsMat, redEyeMat, orangeEyeMat };
})();

export function createOpsZombie(kind: "normal" | "lab_fast" | "boss"): OpsZombieRig {
  const group = new THREE.Group();
  const scale = kind === "boss" ? 1.58 : kind === "lab_fast" ? 0.96 : 1.0;
  group.scale.setScalar(scale);

  const skinColor =
    kind === "boss" ? "#94A3B8" : kind === "lab_fast" ? "#CBD5E1" : "#4ADE80";
  const shirtColor =
    kind === "boss" ? "#1E1B4B" : kind === "lab_fast" ? "#E2E8F0" : "#15803D";

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.8 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.82 });
  const pantsMat = zombieSharedCache.pantsMat;
  const eyeMat =
    kind === "boss" ? zombieSharedCache.orangeEyeMat : zombieSharedCache.redEyeMat;

  const makeLeg = (ox: number) => {
    const p = new THREE.Group();
    p.position.set(ox, 0.6, 0);
    const m = new THREE.Mesh(zombieSharedCache.legGeo, pantsMat);
    m.position.set(0, -0.3, 0);
    p.add(m);
    group.add(p);
    return p;
  };
  const legL = makeLeg(-0.14);
  const legR = makeLeg(0.14);

  const torso = new THREE.Mesh(zombieSharedCache.torsoGeo, shirtMat);
  torso.position.set(0, 0.92, 0);
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(zombieSharedCache.headGeo, skinMat);
  head.position.set(0, 1.46, 0);
  group.add(head);

  [-0.09, 0.09].forEach((ex) => {
    const eye = new THREE.Mesh(zombieSharedCache.eyeGeo, eyeMat);
    eye.position.set(ex, 1.49, -0.22);
    group.add(eye);
  });

  const makeArm = (ox: number) => {
    const p = new THREE.Group();
    p.position.set(ox, 1.16, 0);
    const m = new THREE.Mesh(zombieSharedCache.armGeo, skinMat);
    m.position.set(0, 0, -0.29);
    p.add(m);
    group.add(p);
    return p;
  };
  const armL = makeArm(-0.37);
  const armR = makeArm(0.37);

  let phase = Math.random() * 6;
  return {
    group,
    torso,
    head,
    legL,
    legR,
    armL,
    armR,
    applyHitFlash(active) {
      if (active) {
        skinMat.emissive.set("#f87171");
        skinMat.emissiveIntensity = 0.75;
        shirtMat.emissive.set("#f87171");
        shirtMat.emissiveIntensity = 0.65;
      } else {
        skinMat.emissiveIntensity = 0;
        shirtMat.emissiveIntensity = 0;
      }
    },
    animateWalk(dt, isMoving, staggerRatio = 0) {
      if (isMoving) {
        phase += dt * (kind === "lab_fast" ? 11 : 7.5);
        const s = Math.sin(phase) * 0.55;
        legL.rotation.x = s;
        legR.rotation.x = -s;
      }
      torso.rotation.x = staggerRatio * 0.42;
      head.rotation.x = staggerRatio * 0.48;
      armL.rotation.x = staggerRatio * 0.35;
      armR.rotation.x = staggerRatio * 0.35;
    },
    animateCollapse(progress) {
      const p = Math.min(1, Math.max(0, progress));
      const ease = 1 - Math.pow(1 - p, 2);
      group.rotation.x = ease * (Math.PI * 0.48);
      group.position.y = ease * 0.16 - Math.max(0, p - 0.65) * 0.9;
    },
  };
}

export function createPickupMesh(kind: "ammo" | "grenade" | "medkit"): THREE.Group {
  const g = new THREE.Group();
  if (kind === "ammo") {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.42, 0.44),
      new THREE.MeshStandardMaterial({
        color: "#FACC15",
        emissive: "#CA8A04",
        emissiveIntensity: 0.55,
        roughness: 0.38,
      })
    );
    box.position.y = 0.35;
    g.add(box);
  } else if (kind === "grenade") {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      new THREE.MeshStandardMaterial({
        color: "#FF7A18",
        emissive: "#EA6A0B",
        emissiveIntensity: 0.72,
        roughness: 0.32,
      })
    );
    orb.position.y = 0.42;
    g.add(orb);
  } else {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.36, 0.56),
      new THREE.MeshStandardMaterial({
        color: "#FFFFFF",
        emissive: "#22C55E",
        emissiveIntensity: 0.38,
        roughness: 0.38,
      })
    );
    base.position.y = 0.34;
    g.add(base);
    const crossMat = new THREE.MeshBasicMaterial({ color: "#16A34A" });
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.12), crossMat);
    c1.position.y = 0.54;
    g.add(c1);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.34), crossMat);
    c2.position.y = 0.54;
    g.add(c2);
  }
  return g;
}

export function createBarrelMesh(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1.15, 10),
    new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.45, metalness: 0.35 })
  );
  body.position.y = 0.58;
  body.castShadow = true;
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.435, 0.435, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.5 })
  );
  band.position.y = 0.62;
  g.add(body, band);
  return g;
}

export function createSplatterDecal(): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 10),
    new THREE.MeshBasicMaterial({
      color: "#450a0a",
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}
