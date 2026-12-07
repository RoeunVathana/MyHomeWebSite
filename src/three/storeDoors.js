import * as THREE from 'three';

const MAX_DOOR_ANGLE = Math.PI * 0.62;

/**
 * Builds hinged futuristic glass & neon double doors + glowing interior portals
 * for all four storefronts.
 */
export function createStoreDoors(stores, clickableStores) {
  const doorWidth = 1.84;
  const doorHeight = 1.74;
  const doorDepth = 0.05;
  const halfSpan = 1.85;
  const centerY = 1.54;
  const frontZ = 1.06;

  const root = new THREE.Group();
  root.name = 'StoreDoorsRoot';
  const rigs = {};

  for (const store of stores) {
    const group = new THREE.Group();
    group.name = `DoorGroup_${store.key}`;

    const glassMat = new THREE.MeshStandardMaterial({
      color: '#0c1b33',
      roughness: 0.12,
      metalness: 0.3,
      transparent: true,
      opacity: 0.28,
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.35,
      metalness: 0.78,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: store.color,
      emissive: new THREE.Color(store.color),
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.1,
    });

    const portalMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(store.color),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const portalMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.45, 1.66),
      portalMat
    );
    portalMesh.position.set(store.centerX, centerY, frontZ - 0.32);
    group.add(portalMesh);

    const buildLeaf = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(store.centerX + side * halfSpan, centerY, frontZ);

      const offsetX = -side * (doorWidth / 2);

      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(doorWidth - 0.02, doorHeight, doorDepth),
        glassMat
      );
      panel.position.set(offsetX, 0, 0);
      panel.userData.storeKey = store.key;
      clickableStores.push(panel);
      pivot.add(panel);

      const topBar = new THREE.Mesh(
        new THREE.BoxGeometry(doorWidth, 0.055, doorDepth + 0.015),
        frameMat
      );
      topBar.position.set(offsetX, doorHeight / 2 - 0.025, 0);
      topBar.userData.storeKey = store.key;
      clickableStores.push(topBar);
      pivot.add(topBar);

      const bottomBar = new THREE.Mesh(
        new THREE.BoxGeometry(doorWidth, 0.065, doorDepth + 0.015),
        frameMat
      );
      bottomBar.position.set(offsetX, -doorHeight / 2 + 0.03, 0);
      bottomBar.userData.storeKey = store.key;
      clickableStores.push(bottomBar);
      pivot.add(bottomBar);

      const handleX = -side * (doorWidth - 0.16);
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 0.5, 0.09),
        accentMat
      );
      handle.position.set(handleX, -0.04, 0.02);
      handle.userData.storeKey = store.key;
      clickableStores.push(handle);
      pivot.add(handle);

      const seamX = -side * (doorWidth - 0.015);
      const seam = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, doorHeight - 0.08, doorDepth + 0.012),
        accentMat
      );
      seam.position.set(seamX, 0, 0);
      pivot.add(seam);

      return pivot;
    };

    const leftPivot = buildLeaf(-1);
    const rightPivot = buildLeaf(1);
    group.add(leftPivot, rightPivot);
    root.add(group);

    rigs[store.key] = {
      key: store.key,
      group,
      leftPivot,
      rightPivot,
      accentMat,
      portalMat,
      progress: 0,
      velocity: 0,
    };
  }

  return { group: root, rigs };
}

/**
 * Critically-damped spring update for all storefront doors and portal glows.
 */
export function updateStoreDoors(
  rigs,
  { openDoorKey, hoveredStoreKey, proximityKey, proximityOpen, t, dt }
) {
  const stiffness = 26;
  const damping = 10.2;
  const glowAlpha = 1 - Math.exp(-5.2 * dt);

  for (const key of Object.keys(rigs)) {
    const door = rigs[key];
    const isOpen = openDoorKey === key;
    const isHovered = hoveredStoreKey === key;
    const prox = proximityKey === key ? proximityOpen : 0;
    const targetOpen = Math.max(isOpen ? 1 : 0, prox, isHovered ? 0.14 : 0);

    const force = (targetOpen - door.progress) * stiffness;
    door.velocity = (door.velocity + force * dt) * Math.exp(-damping * dt);
    door.progress = THREE.MathUtils.clamp(
      door.progress + door.velocity * dt,
      0,
      1
    );

    const angle = door.progress * MAX_DOOR_ANGLE;
    door.leftPivot.rotation.y = angle;
    door.rightPivot.rotation.y = -angle;

    const targetEmissive =
      isOpen || prox > 0.35
        ? 1.65
        : isHovered
          ? 1.45 + Math.sin(t * 5) * 0.16
          : 1.05;
    door.accentMat.emissiveIntensity +=
      (targetEmissive - door.accentMat.emissiveIntensity) * glowAlpha;

    const targetPortalOpacity =
      isOpen || prox > 0.2
        ? Math.max(0.16 * Math.max(isOpen ? 1 : 0, prox), 0.05) +
          Math.sin(t * 3.5) * 0.02
        : isHovered
          ? 0.05
          : 0;
    door.portalMat.opacity +=
      (targetPortalOpacity - door.portalMat.opacity) * glowAlpha;
  }
}
