import * as THREE from "three";

export interface BlockyCharacterController {
  group: THREE.Group;
  animate: (dt: number, speedRatio: number, isMoving: boolean) => void;
  getWalkPhase: () => number;
}

/**
 * Builds a ~1.48m tall Roblox-style blocky character facing -Z in local space.
 */
export function createBlockyCharacter(): BlockyCharacterController {
  const group = new THREE.Group();
  const rig = new THREE.Group();
  rig.scale.setScalar(0.86);
  group.add(rig);

  const skinMat = new THREE.MeshStandardMaterial({ color: "#F6C89F", roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#1E1B18", roughness: 0.8 });
  const hoodieMat = new THREE.MeshStandardMaterial({ color: "#FF7A18", roughness: 0.7 });
  const hoodAccentMat = new THREE.MeshStandardMaterial({ color: "#EA6A0B", roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.5 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.3 });

  const bodyGroup = new THREE.Group();
  rig.add(bodyGroup);

  const makeLeg = (offsetX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 0.70, 0);

    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.58, 0.21), pantsMat);
    legMesh.position.set(0, -0.29, 0);
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.12, 0.25), shoeMat);
    shoeMesh.position.set(0, -0.64, -0.02);
    shoeMesh.castShadow = true;
    pivot.add(shoeMesh);

    bodyGroup.add(pivot);
    return pivot;
  };

  const legL = makeLeg(-0.12);
  const legR = makeLeg(0.12);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.24), hoodieMat);
  torso.position.set(0, 1.01, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.18, 0.03), hoodAccentMat);
  pocket.position.set(0, 0.84, -0.125);
  bodyGroup.add(pocket);

  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.27), hoodAccentMat);
  collar.position.set(0, 1.31, 0.01);
  bodyGroup.add(collar);

  const makeArm = (offsetX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 1.29, 0);

    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.18), hoodieMat);
    sleeve.position.set(0, -0.22, 0);
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.15), skinMat);
    hand.position.set(0, -0.50, 0);
    hand.castShadow = true;
    pivot.add(hand);

    bodyGroup.add(pivot);
    return pivot;
  };

  const armL = makeArm(-0.32);
  const armR = makeArm(0.32);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.53, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.12, 0.37), hairMat);
  hairTop.position.set(0, 0.14, 0.01);
  hairTop.castShadow = true;
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.24, 0.10), hairMat);
  hairBack.position.set(0, 0.03, 0.14);
  headGroup.add(hairBack);

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.02), eyeMat);
  eyeL.position.set(-0.075, 0.02, -0.175);
  headGroup.add(eyeL);

  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.02), eyeMat);
  eyeR.position.set(0.075, 0.02, -0.175);
  headGroup.add(eyeR);

  const smile = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), eyeMat);
  smile.position.set(0, -0.07, -0.175);
  headGroup.add(smile);

  let walkPhase = 0;

  return {
    group,
    getWalkPhase: () => walkPhase,
    animate: (dt: number, speedRatio: number, isMoving: boolean) => {
      if (isMoving) {
        walkPhase += dt * (6.5 + speedRatio * 5.0);
        const swing = Math.sin(walkPhase) * 0.56 * Math.min(1.15, speedRatio);
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
        armL.rotation.x = -swing * 0.85;
        armR.rotation.x = swing * 0.85;
        bodyGroup.position.y = Math.abs(Math.sin(walkPhase)) * 0.028 * Math.min(1, speedRatio);
      } else {
        const damp = Math.min(1, dt * 10);
        legL.rotation.x += (0 - legL.rotation.x) * damp;
        legR.rotation.x += (0 - legR.rotation.x) * damp;
        armL.rotation.x += (0 - armL.rotation.x) * damp;
        armR.rotation.x += (0 - armR.rotation.x) * damp;
        bodyGroup.position.y += (0 - bodyGroup.position.y) * damp;
      }
    },
  };
}
