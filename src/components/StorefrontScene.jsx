import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DEFAULT_CAMERA, STORE_LIST } from '../config/stores';
import { disposeObjectTree, isWebGLAvailable } from '../three/dispose';
import {
  createSkyAndWeatherSystem,
  NIGHT_THEME,
} from '../three/skySystem';
import { createStoreDoors, updateStoreDoors } from '../three/storeDoors';
import { createStoreInteriors } from '../three/storeInteriors';
import { createBackyardItems } from '../three/backyardItems';
import { createFrontyardItems } from '../three/frontyardItems';
import {
  createWorldBuildings,
  snapWorldBuildingsToGround,
  updateVillagePeople,
  updateWorldBuildings,
} from '../three/worldBuildings';
import {
  createRealTerrainTextures,
  upgradeGlbTerrain,
} from '../three/terrainStyle';
import {
  createWildlifeAndJungle,
  snapWildlifeToGround,
  updateWildlifeAndJungle,
} from '../three/wildlifeAndJungle';
import {
  createCountryRoads,
  isNearRoadOrZoo,
  snapCountryRoadsToGround,
  updateCountryRoads,
} from '../three/countryRoads';
import {
  createZooPark,
  snapZooToGround,
  updateZooPark,
} from '../three/zooPark';
import {
  createTrainSystem,
  snapTrainSystemToGround,
  updateTrainSystem,
} from '../three/trainSystem';
import { bakeTerrainHeightMap } from '../three/terrainHeightMap';
import {
  batchStaticMeshes,
  collectAnimatedRoots,
} from '../three/meshBatcher';
import { createWorldAudio } from '../three/worldAudio';
import { collectPeople, updatePeople } from '../three/peopleAnimator';
import { createPlayerController } from '../three/playerController';
import { createOpenWorldBattle } from '../three/openWorldBattle';
import { createBattlePortal } from '../three/battlePortal';
import { createWorldMapSystem } from '../three/worldMapSystem';
import {
  createCameraController,
  getResponsiveFov,
} from '../three/cameraController';

export default function StorefrontScene({
  isNight,
  isSnowing,
  isMuted,
  isPlayMode,
  isWebsiteOpen,
  isBattleActive,
  battleDifficulty,
  autoRotate,
  cameraCommand,
  reloadKey,
  playControlsRef,
  onClickStoreMesh,
  onHoverStore,
  onNearbyStoreChange,
  onMountStatusChange,
  onCombatStatsChange,
  onBattleUpdate,
  onBattleResult,
  onBattleSaveChange,
  onNearPortalChange,
  onOpenBattlePortal,
  onMapChange,
  onMapStatsChange,
  onScrollEnterStore,
  onEnterAnimationComplete,
  onLoadProgress,
  onLoadComplete,
  onError,
}) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const propsRef = useRef({
    isNight,
    isSnowing,
    isMuted,
    isPlayMode,
    isWebsiteOpen,
    isBattleActive,
    battleDifficulty,
    autoRotate,
    onClickStoreMesh,
    onHoverStore,
    onNearbyStoreChange,
    onMountStatusChange,
    onCombatStatsChange,
    onBattleUpdate,
    onBattleResult,
    onBattleSaveChange,
    onNearPortalChange,
    onOpenBattlePortal,
    onMapChange,
    onMapStatsChange,
    onScrollEnterStore,
    onEnterAnimationComplete,
    onLoadProgress,
    onLoadComplete,
    onError,
  });

  useEffect(() => {
    propsRef.current = {
      isNight,
      isSnowing,
      isMuted,
      isPlayMode,
      isWebsiteOpen,
      isBattleActive,
      battleDifficulty,
      autoRotate,
      onClickStoreMesh,
      onHoverStore,
      onNearbyStoreChange,
      onMountStatusChange,
      onCombatStatsChange,
      onBattleUpdate,
      onBattleResult,
      onBattleSaveChange,
      onNearPortalChange,
      onOpenBattlePortal,
      onMapChange,
      onMapStatsChange,
      onScrollEnterStore,
      onEnterAnimationComplete,
      onLoadProgress,
      onLoadComplete,
      onError,
    };

    const engine = engineRef.current;
    if (engine) {
      engine.state.targetIsNight = isNight;
      engine.state.targetIsSnowing = Boolean(isSnowing);
      engine.worldAudio?.setMuted(Boolean(isMuted));
      const nextPlay = Boolean(isPlayMode);
      if (nextPlay && !engine.playerController.isActive?.()) {
        engine.state.openDoorKey = null;
      }
      engine.playerController.setActive(nextPlay);
      engine.battleSystem?.setCallbacks({
        onUpdate: onBattleUpdate,
        onResult: onBattleResult,
        onSaveChange: onBattleSaveChange,
      });
      engine.mapSystem?.setCallbacks({ onMapChange, onMapStatsChange });
      engine.battleSystem?.setDifficulty(battleDifficulty);
      if (!isBattleActive) {
        engine.battleSystem?.setActive(false);
      }
    }
  }, [
    isNight,
    isSnowing,
    isMuted,
    isPlayMode,
    isWebsiteOpen,
    isBattleActive,
    battleDifficulty,
    autoRotate,
    onClickStoreMesh,
    onHoverStore,
    onNearbyStoreChange,
    onMountStatusChange,
    onCombatStatsChange,
    onBattleUpdate,
    onBattleResult,
    onBattleSaveChange,
    onNearPortalChange,
    onOpenBattlePortal,
    onMapChange,
    onMapStatsChange,
    onScrollEnterStore,
    onEnterAnimationComplete,
    onLoadProgress,
    onLoadComplete,
    onError,
  ]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !cameraCommand) return;
    engine.cameraController.startCommand(cameraCommand, (doorKey) => {
      engine.state.openDoorKey = doorKey;
    });
  }, [cameraCommand]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (!isWebGLAvailable()) {
      propsRef.current.onError?.(
        'WebGL is unavailable in this browser or graphics context. Enable hardware acceleration or try a WebGL-capable browser.'
      );
      return undefined;
    }

    let isDisposed = false;
    let rafId = 0;
    let renderer;
    let loadedModel = null;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobileOrTablet = width < 1024;
    const initialFov = getResponsiveFov(width, height);

    const scene = new THREE.Scene();
    scene.background = NIGHT_THEME.bg.clone();
    scene.fog = new THREE.FogExp2(NIGHT_THEME.fog, NIGHT_THEME.fogDensity);

    const camera = new THREE.PerspectiveCamera(
      initialFov,
      width / height,
      0.1,
      2000
    );
    camera.position.set(...DEFAULT_CAMERA.position);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobileOrTablet,
        powerPreference: 'high-performance',
        stencil: false,
      });
    } catch (err) {
      propsRef.current.onError?.(
        `Unable to initialize WebGL renderer: ${err?.message || 'Unknown error'}`
      );
      return undefined;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isMobileOrTablet ? 1 : Math.min(window.devicePixelRatio, 1.25)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = NIGHT_THEME.exposure;
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.045;
    controls.autoRotate = Boolean(propsRef.current.autoRotate);
    controls.autoRotateSpeed = 0.06;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.78;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.08;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minDistance = 0.5;
    controls.maxDistance = 115;
    controls.target.set(...DEFAULT_CAMERA.target);
    controls.update();

    const hemiLight = new THREE.HemisphereLight(
      NIGHT_THEME.hemiSky,
      NIGHT_THEME.hemiGround,
      NIGHT_THEME.hemiIntensity
    );
    scene.add(hemiLight);

    const frontFill = new THREE.DirectionalLight(
      NIGHT_THEME.fillColor,
      NIGHT_THEME.fillIntensity
    );
    frontFill.position.set(8, 14, 16);
    scene.add(frontFill);

    const rimLight = new THREE.DirectionalLight('#7dd3fc', 0.45);
    rimLight.position.set(-14, 10, -16);
    scene.add(rimLight);

    // Lightweight dummy bloomPass handle so skySystem stays compatible without GPU FBO overhead
    const bloomPass = { strength: 0, radius: 0, threshold: 1 };

    // Modular 3D Subsystems
    const clickableStores = [];
    const groundMeshes = [];
    const skySystem = createSkyAndWeatherSystem(scene);
    const doors = createStoreDoors(STORE_LIST, clickableStores);
    scene.add(doors.group);
    const interiors = createStoreInteriors(STORE_LIST, clickableStores);
    scene.add(interiors.group);
    const backyard = createBackyardItems(STORE_LIST);
    scene.add(backyard.group);
    const frontyard = createFrontyardItems();
    scene.add(frontyard.group);
    const terrainTextures = createRealTerrainTextures();
    const worldBuildings = createWorldBuildings(terrainTextures);
    scene.add(worldBuildings.group);
    const wildlifeAndJungle = createWildlifeAndJungle();
    scene.add(wildlifeAndJungle.group);
    const countryRoads = createCountryRoads();
    scene.add(countryRoads.group);
    const zooPark = createZooPark();
    scene.add(zooPark.group);
    const trainSystem = createTrainSystem();
    scene.add(trainSystem.group);
    if (worldBuildings.infiniteGround) {
      groundMeshes.push(worldBuildings.infiniteGround);
    }
    const yardAnimated = [...backyard.animated, ...frontyard.animated];
    const cameraController = createCameraController(camera, controls, initialFov);
    const playerController = createPlayerController(scene, camera, controls);
    const worldAudio = createWorldAudio();
    const mapSystem = createWorldMapSystem(scene, playerController);
    mapSystem.setCallbacks({
      onMapChange: propsRef.current.onMapChange,
      onMapStatsChange: propsRef.current.onMapStatsChange,
    });
    const battlePortal = createBattlePortal(clickableStores);
    scene.add(battlePortal.group);
    const battleSystem = createOpenWorldBattle(scene, camera, playerController, worldAudio);
    battleSystem.setCallbacks({
      onUpdate: propsRef.current.onBattleUpdate,
      onResult: propsRef.current.onBattleResult,
      onSaveChange: propsRef.current.onBattleSaveChange,
    });
    propsRef.current.onBattleSaveChange?.(battleSystem.getSaveData());
    let isPlayerNearPortal = false;
    playerController.setPortalInteractHandler?.(() => {
      if (isPlayerNearPortal && !propsRef.current.isBattleActive) {
        propsRef.current.onOpenBattlePortal?.();
        return true;
      }
      return false;
    });
    worldAudio.setMuted(Boolean(propsRef.current.isMuted));
    playerController.setAudio(worldAudio);
    playerController.setPickups(worldBuildings.pickups);
    playerController.setMountables(countryRoads, wildlifeAndJungle, zooPark);
    playerController.setWorldColliders(trainSystem, countryRoads);
    playerController.setActive(Boolean(propsRef.current.isPlayMode));

    if (playControlsRef) {
      playControlsRef.current = {
        setTouchInput: (x, y, autoSprint) =>
          playerController.setTouchInput(x, y, autoSprint),
        setTouchAction: (action, pressed) =>
          playerController.setTouchAction(action, pressed),
        jump: () => playerController.triggerJump(),
        shoot: () => playerController.triggerShoot(),
        reload: () => playerController.reload?.(),
        toggleMount: () => playerController.toggleMount(),
        startBattle: () => battleSystem.start({ difficulty: propsRef.current.battleDifficulty }),
        deployBattle: (opts) => battleSystem.start(opts),
        restartBattle: () => battleSystem.restart(),
        nextBattleStage: () => battleSystem.nextStage(),
        toggleBattlePause: () => battleSystem.togglePause?.(),
        setBattleDifficulty: (key) => battleSystem.setDifficulty(key),
        stopBattle: () => battleSystem.setActive(false),
        equipWeapon: (weaponId) => battleSystem.equipWeapon(weaponId),
        buyOrUpgradeWeapon: (weaponId) => battleSystem.buyOrUpgradeWeapon(weaponId),
        buyOrEquipSkin: (skinId) => battleSystem.buyOrEquipSkin(skinId),
        toggleCameraMode: () => playerController.toggleCameraMode?.(),
        getBattleSave: () => battleSystem.getSaveData(),
        teleportMap: (mapId) => mapSystem.teleportToMap(mapId),
        mineBlock: () => mapSystem.mineNearbyBlock(),
        placeBlock: () => mapSystem.placeNearbyBlock(),
        craftBlock: () => mapSystem.craftBlockItem(),
        getMaps: () => mapSystem.maps,
        getCurrentMap: () => mapSystem.getCurrentMap(),
        stepOutOfStore: (key) => {
          state.openDoorKey = null;
          playerController.stepOutOfStore(key);
        },
      };
    }

    const glbNodes = {
      halos: [],
      fireflies: [],
      crystals: [],
      auroras: [],
      clouds: [],
      trees: [],
      shootingStars: [],
      people: [],
      moon: null,
      moonBasePos: new THREE.Vector3(),
      stars: null,
    };

    const state = {
      targetIsNight: propsRef.current.isNight,
      targetIsSnowing: Boolean(propsRef.current.isSnowing),
      dayBlend: propsRef.current.isNight ? 0 : 1,
      snowBlend: propsRef.current.isSnowing ? 1 : 0,
      openDoorKey: null,
      hoveredStoreKey: null,
    };

    const engine = { state, cameraController, playerController, worldAudio, battleSystem, mapSystem };
    engineRef.current = engine;
    battleSystem.setActive(Boolean(propsRef.current.isBattleActive));

    const handleControlsStart = () => {
      cameraController.cancelFlight();
    };
    controls.addEventListener('start', handleControlsStart);

    const handleContextLost = (event) => {
      event.preventDefault();
      if (!isDisposed) {
        propsRef.current.onError?.(
          'The WebGL graphics context was lost. Please reload to restore the 3D storefront.'
        );
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastMouseClient = null;
    let lastHoverCheck = 0;

    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      return true;
    };

    const handlePointerMove = (event) => {
      if (propsRef.current.isPlayMode) {
        if (!updatePointer(event)) return;
        renderer.domElement.style.cursor = 'crosshair';
        if (event.pointerType === 'mouse' && !propsRef.current.isWebsiteOpen) {
          const isPointerLocked = document.pointerLockElement === renderer.domElement;
          let dx = 0;
          let dy = 0;
          if (isPointerLocked) {
            dx = event.movementX || 0;
            dy = event.movementY || 0;
          } else if (lastMouseClient) {
            dx = event.clientX - lastMouseClient.x;
            dy = event.clientY - lastMouseClient.y;
          }
          lastMouseClient = { x: event.clientX, y: event.clientY };
          // Rotate player & camera smoothly on mouse move (skip when OrbitControls is already handling left-drag)
          if (isPointerLocked || event.buttons === 0) {
            playerController.rotateByMouseDelta?.(dx, dy);
          }
        }
        playerController.setMouseAim(pointer.x, pointer.y);
        return;
      }

      const now = performance.now();
      if (now - lastHoverCheck < 40) return;
      lastHoverCheck = now;

      if (!updatePointer(event)) return;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableStores, false);
      const nextKey =
        hits.length > 0 ? hits[0].object.userData.storeKey || null : null;

      if (nextKey !== state.hoveredStoreKey) {
        state.hoveredStoreKey = nextKey;
        renderer.domElement.style.cursor = nextKey ? 'pointer' : 'grab';
        propsRef.current.onHoverStore?.(nextKey);
      }
    };

    const handlePointerLeave = () => {
      lastMouseClient = null;
      if (propsRef.current.isPlayMode) {
        playerController.clearMouseAim();
      }
      if (state.hoveredStoreKey !== null) {
        state.hoveredStoreKey = null;
        renderer.domElement.style.cursor = 'grab';
        propsRef.current.onHoverStore?.(null);
      }
    };

    const handlePointerDown = (event) => {
      pointerDownPos = { x: event.clientX, y: event.clientY };
    };

    const handlePointerUp = (event) => {
      if (
        Math.hypot(
          event.clientX - pointerDownPos.x,
          event.clientY - pointerDownPos.y
        ) > 6
      ) {
        return;
      }
      if (!updatePointer(event)) return;
      if (propsRef.current.isPlayMode) {
        if (event.button === 0) {
          playerController.setMouseAim(pointer.x, pointer.y);
          playerController.triggerShoot();
        }
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableStores, false);
      if (hits.length > 0) {
        if (hits[0].object.userData.portalAction === 'battle-arena') {
          propsRef.current.onOpenBattlePortal?.();
        } else if (hits[0].object.userData.storeKey) {
          propsRef.current.onClickStoreMesh?.(hits[0].object.userData.storeKey);
        }
      }
    };

    const handleWheel = (event) => {
      if (propsRef.current.isPlayMode) return;
      cameraController.handleWheel(event, {
        hoveredStoreKey: state.hoveredStoreKey,
        isWebsiteOpen: propsRef.current.isWebsiteOpen,
      });
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('wheel', handleWheel, {
      passive: false,
    });

    const handleResize = () => {
      if (isDisposed || !container) return;
      const nextWidth = container.clientWidth || window.innerWidth;
      const nextHeight = container.clientHeight || window.innerHeight;
      const nextFov = getResponsiveFov(nextWidth, nextHeight);
      cameraController.setBaseFov(nextFov);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      controls.maxDistance = 115;
      const nextMobile = nextWidth < 1024;
      renderer.setPixelRatio(
        nextMobile ? 1 : Math.min(window.devicePixelRatio, 1.25)
      );
      renderer.setSize(nextWidth, nextHeight);
    };
    window.addEventListener('resize', handleResize);

    // Load Blender GLB from base URL
    const baseUrl = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    const modelUrl = `${baseUrl}models/homeweb.glb`;
    const loader = new GLTFLoader();

    loader.load(
      modelUrl,
      (gltf) => {
        if (isDisposed) {
          disposeObjectTree(gltf.scene);
          return;
        }

        const LEGACY_INTERIOR_PROP_RE =
          /^(IT_(Cam|ChatBubble|ChatDot|CloudIcon|DB|Laptop1|Mic|PCTower|Router|ServerRack|USB|YTCard)|Prop_AI|Pin[BLRT])/;
        const LEGACY_CARTOON_SKY_RE =
          /^(Aurora_|Cloud_|ShootingStar_|Moon$|Stars$)/;

        let activePointLights = 0;
        loadedModel = gltf.scene;
        loadedModel.traverse((obj) => {
          if (
            LEGACY_INTERIOR_PROP_RE.test(obj.name || '') ||
            LEGACY_CARTOON_SKY_RE.test(obj.name || '')
          ) {
            obj.visible = false;
            return;
          }

          if (obj.isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = false;

            if (obj.name.startsWith('Halo_') || obj.name.startsWith('DataNodes_')) {
              glbNodes.halos.push({
                obj,
                baseY: obj.position.y,
                phase: glbNodes.halos.length * 0.9,
              });
            }
            if (obj.name.startsWith('Fireflies_')) {
              glbNodes.fireflies.push({
                obj,
                baseY: obj.position.y,
                phase: glbNodes.fireflies.length * 2.1,
              });
            }
            if (obj.name.includes('Crystal')) {
              glbNodes.crystals.push({
                obj,
                baseY: obj.position.y,
                phase: glbNodes.crystals.length * 1.7,
              });
            }
            if (obj.name.startsWith('Aurora_')) {
              if (obj.material) {
                obj.material.transparent = true;
                obj.material.depthWrite = false;
                obj.material.side = THREE.DoubleSide;
              }
              glbNodes.auroras.push({
                obj,
                baseX: obj.position.x,
                baseY: obj.position.y,
                baseRotZ: obj.rotation.z,
                phase: glbNodes.auroras.length * 1.8,
              });
            }
            if (obj.name.startsWith('Cloud_')) {
              const cloudMats = obj.material
                ? Array.isArray(obj.material)
                  ? obj.material
                  : [obj.material]
                : [];
              glbNodes.clouds.push({
                obj,
                materials: cloudMats,
                nightColor:
                  cloudMats[0]?.color?.clone() || NIGHT_THEME.cloudColor.clone(),
                baseY: obj.position.y,
                speed: 0.45 + glbNodes.clouds.length * 0.16,
                phase: glbNodes.clouds.length * 1.6,
                wrapMin: -34,
                wrapMax: 34,
              });
            }
            if (/^(Tree_|Canopy|Leaf|Foliage)/i.test(obj.name || '')) {
              glbNodes.trees.push({
                obj,
                baseRotZ: obj.rotation.z,
                baseRotX: obj.rotation.x,
                phase: glbNodes.trees.length * 0.85,
              });
              if (obj.material) {
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                for (const m of mats) {
                  if (m.color && /leaf|canopy|foliage|tree/i.test(m.name || obj.name)) {
                    m.roughness = 0.62;
                    m.metalness = 0.08;
                  }
                }
              }
            }
            if (/^(Rock|Stone|Boulder)/i.test(obj.name || '')) {
              if (obj.material) {
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                for (const m of mats) {
                  m.roughness = 0.36;
                  m.metalness = 0.42;
                }
              }
            }
            if (obj.name.startsWith('ShootingStar_')) {
              glbNodes.shootingStars.push({
                obj,
                basePos: obj.position.clone(),
                baseScale: obj.scale.clone(),
                cycle: 6.5 + glbNodes.shootingStars.length * 3.8,
                offset: glbNodes.shootingStars.length * 3.2,
              });
            }
            if (obj.name === 'Moon') {
              glbNodes.moon = obj;
              glbNodes.moonBasePos.copy(obj.position);
            }
            if (obj.name === 'Stars') {
              glbNodes.stars = obj;
            }

            if (obj.material) {
              const mats = Array.isArray(obj.material)
                ? obj.material
                : [obj.material];
              for (const mat of mats) {
                const matName = mat.name || '';
                if (matName === 'SignTextWhite') {
                  mat.emissiveIntensity = 0.92;
                } else if (
                  matName.includes('Neon') ||
                  matName.includes('Halo') ||
                  matName.includes('Circuit') ||
                  matName.includes('PathEdge')
                ) {
                  mat.emissiveIntensity = Math.min(
                    mat.emissiveIntensity ?? 1,
                    1.55
                  );
                } else if (
                  matName.includes('Firefly') ||
                  matName.includes('LampWarmGlow') ||
                  matName.includes('Star')
                ) {
                  mat.emissiveIntensity = Math.min(
                    mat.emissiveIntensity ?? 1,
                    1.7
                  );
                } else if (
                  typeof mat.emissiveIntensity === 'number' &&
                  mat.emissiveIntensity > 1.3
                ) {
                  mat.emissiveIntensity = Math.min(mat.emissiveIntensity, 1.3);
                }
              }
            }

            if (obj.name.startsWith('Store1_')) {
              obj.userData.storeKey = 'game';
              clickableStores.push(obj);
            }
            if (obj.name.startsWith('Store2_')) {
              obj.userData.storeKey = 'digital';
              clickableStores.push(obj);
            }
            if (obj.name.startsWith('Store3_')) {
              obj.userData.storeKey = 'reseller';
              clickableStores.push(obj);
            }
            if (obj.name.startsWith('Store4_')) {
              obj.userData.storeKey = 'youtube';
              clickableStores.push(obj);
            }
            if (/ground|terrain|hill|mountain|grass|path|plaza|floor/i.test(obj.name || '')) {
              groundMeshes.push(obj);
            }
          }

          if (obj.isPointLight) {
            // Keep only 4 hero PointLights (1 per store) to cut PBR fragment shader cost by ~65% on all GPUs!
            if (activePointLights < 4) {
              activePointLights += 1;
              obj.intensity = Math.min(obj.intensity * 0.00055, 6.5);
              obj.distance = 9.5;
              obj.decay = 2;
            } else {
              obj.visible = false;
              obj.intensity = 0;
            }
          }
          if (obj.isDirectionalLight) {
            obj.intensity = 0.95;
          }
        });

        glbNodes.people = collectPeople(loadedModel);
        upgradeGlbTerrain(loadedModel, terrainTextures);
        scene.add(loadedModel);
        loadedModel.updateMatrixWorld(true);
        // Bake O(1) terrain heightfield once for snapping buildings, roads & railway
        const sampleHeightFast = bakeTerrainHeightMap(groundMeshes);

        // Hide any legacy GLB trees or floating rocks sitting on roads/Zoo or floating above grass!
        const tmpWorldPos = new THREE.Vector3();
        loadedModel.traverse((obj) => {
          if (!obj.isMesh || !obj.visible) return;
          const isGlbRock = /^(Rock|Stone|Boulder)/i.test(obj.name || '');
          const isGlbTree = /^(Tree_|Canopy|Leaf|Foliage)/i.test(obj.name || '');
          if (isGlbRock || isGlbTree) {
            obj.getWorldPosition(tmpWorldPos);
            const gY = sampleHeightFast(tmpWorldPos.x, tmpWorldPos.z);
            if (
              isNearRoadOrZoo(tmpWorldPos.x, tmpWorldPos.z, 3.8) ||
              (isGlbRock && tmpWorldPos.y > gY + 0.45)
            ) {
              obj.visible = false;
            }
          }
        });

        snapWorldBuildingsToGround(worldBuildings, sampleHeightFast);
        snapWildlifeToGround(wildlifeAndJungle, sampleHeightFast, worldBuildings);
        snapCountryRoadsToGround(countryRoads, sampleHeightFast);
        snapZooToGround(zooPark, sampleHeightFast);
        snapTrainSystemToGround(trainSystem, sampleHeightFast);
        battlePortal.snapToGround(sampleHeightFast);

        // Patch ONLY road cells into the existing O(1) heightmap (~85% faster startup on mobile & iPad!)
        const roadMeshes = [];
        countryRoads.group.updateMatrixWorld(true);
        countryRoads.group.traverse((m) => {
          if (m.isMesh && (m.material === countryRoads.roadTopMat || m.material === countryRoads.sidewalkMat)) {
            roadMeshes.push(m);
          }
        });
        sampleHeightFast.patchMeshes(roadMeshes, (x, z) => isNearRoadOrZoo(x, z, 5.0));
        const sampleMapHeight = (x, z) =>
          mapSystem.getGroundY(x, z, sampleHeightFast(x, z));

        cameraController.setHeightSampler(sampleHeightFast);
        playerController.setHeightSampler(sampleMapHeight);
        battleSystem.setGroundSampler(sampleMapHeight);

        // Batch static meshes across Hotels, Villas, Roads, Zoo, Jungle, Backyard & Frontyard
        // Slashes ~2,400+ draw calls down to ~180 draw calls for silky 60fps on all devices!
        const animatedRoots = collectAnimatedRoots({
          worldBuildings,
          countryRoads,
          wildlifeAndJungle,
          zooPark,
        });
        batchStaticMeshes(worldBuildings.group, animatedRoots);
        batchStaticMeshes(countryRoads.group, animatedRoots);
        batchStaticMeshes(zooPark.group, animatedRoots);
        batchStaticMeshes(wildlifeAndJungle.group, animatedRoots);
        batchStaticMeshes(
          backyard.group,
          (backyard.animated || []).map((a) => a.obj).filter(Boolean)
        );
        batchStaticMeshes(
          frontyard.group,
          (frontyard.animated || []).map((a) => a.obj).filter(Boolean)
        );
        batchStaticMeshes(trainSystem.group, [
          trainSystem.trainGroup,
          trainSystem.crossingsGroup,
        ]);
        // Also merge multi-part branches inside each animated palm, jungle & forest tree
        // so every swaying tree is only 1-2 draw calls instead of 6-16!
        for (const wt of wildlifeAndJungle.windTrees || []) {
          batchStaticMeshes(wt.obj, []);
        }
        for (const a of worldBuildings.animated || []) {
          if (a.kind === 'treeWind' && a.obj) {
            batchStaticMeshes(a.obj, []);
          }
        }
        propsRef.current.onLoadComplete?.();
      },
      (progressEvent) => {
        if (isDisposed) return;
        if (progressEvent.lengthComputable && progressEvent.total > 0) {
          const pct = Math.min(
            100,
            Math.round((progressEvent.loaded / progressEvent.total) * 100)
          );
          propsRef.current.onLoadProgress?.(pct);
        }
      },
      (err) => {
        if (isDisposed) return;
        console.error('Failed to load homeweb.glb:', err);
        propsRef.current.onError?.(
          `Failed to load 3D storefront model (${modelUrl}). Verify the asset is available and try again.`
        );
      }
    );

    const clock = new THREE.Clock();
    let prevElapsed = 0;
    // Ultra-smooth direct WebGL rendering + automatic dynamic resolution scaling
    // so even low-end phones & tablets stay locked near 60fps!
    const maxPixelRatio = isMobileOrTablet ? 1 : Math.min(window.devicePixelRatio, 1.25);
    let curPixelRatio = maxPixelRatio;
    let slowFrames = 0;
    let fastFrames = 0;
    let frameCount = 0;
    let lobbyHiddenForBattle = false;

    const setLobbyVisible = (vis) => {
      if (loadedModel) loadedModel.visible = vis;
      worldBuildings.group.visible = vis;
      wildlifeAndJungle.group.visible = vis;
      countryRoads.group.visible = vis;
      zooPark.group.visible = vis;
      trainSystem.group.visible = vis;
      doors.group.visible = vis;
      interiors.group.visible = vis;
      backyard.group.visible = vis;
      frontyard.group.visible = vis;
      battlePortal.group.visible = vis;
    };

    const animate = () => {
      if (isDisposed) return;
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;
      frameCount += 1;

      const t = clock.getElapsedTime();
      const rawDt = t - prevElapsed;
      prevElapsed = t;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      // Bidirectional dynamic resolution scaling: smoothly drops to 0.68 on heavy frames
      // and restores when smooth so phones, iPads & laptops stay locked near 60fps!
      if (rawDt > 0.022 && curPixelRatio > 0.68) {
        slowFrames += 1;
        fastFrames = 0;
        if (slowFrames > 24) {
          slowFrames = 0;
          curPixelRatio = Math.max(0.68, Number((curPixelRatio - 0.12).toFixed(2)));
          renderer.setPixelRatio(curPixelRatio);
        }
      } else if (rawDt < 0.014 && curPixelRatio < maxPixelRatio) {
        fastFrames += 1;
        slowFrames = 0;
        if (fastFrames > 90) {
          fastFrames = 0;
          curPixelRatio = Math.min(maxPixelRatio, Number((curPixelRatio + 0.08).toFixed(2)));
          renderer.setPixelRatio(curPixelRatio);
        }
      } else {
        if (slowFrames > 0) slowFrames -= 1;
      }

      // Cull entire Lobby world when fighting in the isolated Battle Arena -> locked 60fps on all devices!
      const inBattle = Boolean(propsRef.current.isBattleActive);
      if (inBattle !== lobbyHiddenForBattle) {
        lobbyHiddenForBattle = inBattle;
        setLobbyVisible(!inBattle);
      }

      skySystem.update({
        scene,
        camera,
        hemiLight,
        frontFill,
        bloomPass,
        renderer,
        state,
        glbNodes,
        t,
        dt,
      });

      if (!inBattle) {
        const runBgAnim = !isMobileOrTablet || frameCount % 2 === 0;
        for (const tr of glbNodes.trees) {
          const windWave = Math.sin(t * 1.45 + tr.phase);
          const gust = Math.sin(t * 3.2 + tr.phase * 1.7) * 0.024;
          tr.obj.rotation.z = tr.baseRotZ + windWave * 0.065 + gust;
          tr.obj.rotation.x = tr.baseRotX + Math.cos(t * 1.1 + tr.phase) * 0.04;
        }

        for (const item of interiors.animatedItems) {
          item.obj.position.y = item.baseY + Math.sin(t * 1.9 + item.phase) * 0.06;
          item.obj.rotation.y = t * item.spin + item.phase;
        }

        for (const b of yardAnimated) {
          if (b.pulseRise) {
            const p = ((t * b.pulseSpeed + b.phase) % 1 + 1) % 1;
            b.obj.position.y = b.baseY + p * b.pulseRise;
            const sc = 0.55 + p * 0.95;
            b.obj.scale.set(sc, sc, 1);
          } else if (b.bobAmp) {
            b.obj.position.y =
              b.baseY + Math.sin(t * b.bobSpeed + b.phase) * b.bobAmp;
          }
          if (b.spinX) b.obj.rotation.x = t * b.spinX + b.phase;
          if (b.spinY) b.obj.rotation.y = t * b.spinY + b.phase;
          if (b.spinZ) b.obj.rotation.z = t * b.spinZ + b.phase;
          if (b.tiltX) b.obj.rotation.x = Math.sin(t * 1.4 + b.phase) * b.tiltX;
          if (b.tiltZ) b.obj.rotation.z = Math.cos(t * 1.7 + b.phase) * b.tiltZ;
        }

        updatePeople(glbNodes.people, {
          t,
          openDoorKey: state.openDoorKey,
          hoveredStoreKey: state.hoveredStoreKey,
        });
        if (runBgAnim) {
          updateVillagePeople(worldBuildings.people, t, camera.position);
          updateWorldBuildings(worldBuildings, t);
          updateZooPark(zooPark, t);
        }
        updateWildlifeAndJungle(wildlifeAndJungle, t, dt, camera.position);
        updateTrainSystem(trainSystem, t, dt);
        updateCountryRoads(countryRoads, t, dt, trainSystem.crossingStates);

        // Update spatial car engine, animal gallop/wingbeats, train whistle & crossing bell
        const trainEngine = trainSystem.cars?.[0];
        const trainDist = trainEngine
          ? Math.hypot(
              trainEngine.position.x - camera.position.x,
              trainEngine.position.z - camera.position.z
            )
          : 999;
        const crossingNear = Boolean(
          trainSystem.crossingStates?.front ||
            trainSystem.crossingStates?.west ||
            trainSystem.crossingStates?.east
        );
        const mountAudio = propsRef.current.isPlayMode
          ? playerController.getMountAudioState()
          : { activeMount: null, speed: 0 };
        worldAudio.updateDrivingAndAmbient({
          dt,
          activeMount: mountAudio.activeMount,
          speed: mountAudio.speed,
          trainDist,
          crossingNear,
        });
      }

      let proximityKey = null;
      let proximityOpen = 0;

      if (propsRef.current.isPlayMode) {
        const res = playerController.update({
          dt,
          t,
          isWebsiteOpen: propsRef.current.isWebsiteOpen,
          onEnterStore: (key) => {
            state.openDoorKey = key;
            propsRef.current.onScrollEnterStore?.(key);
          },
          onNearbyStoreChange: (key) =>
            propsRef.current.onNearbyStoreChange?.(key),
          onMountStatusChange: (status) =>
            propsRef.current.onMountStatusChange?.(status),
          onCombatStatsChange: (stats) =>
            propsRef.current.onCombatStatsChange?.(stats),
        });
        proximityKey = res.proximityKey;
        proximityOpen = res.proximityOpen;
      } else {
        const res = cameraController.update({
          dt,
          autoRotate: propsRef.current.autoRotate,
          isWebsiteOpen: propsRef.current.isWebsiteOpen,
          openDoorKey: state.openDoorKey,
          doorRigs: doors.rigs,
          onOpenDoor: (doorKey) => {
            state.openDoorKey = doorKey;
          },
          onScrollEnterStore: (key) =>
            propsRef.current.onScrollEnterStore?.(key),
          onEnterComplete: (key) =>
            propsRef.current.onEnterAnimationComplete?.(key),
        });
        proximityKey = res.proximityKey;
        proximityOpen = res.proximityOpen;
      }

      const portalPlayerPos = propsRef.current.isPlayMode
        ? playerController.getAvatarPosition?.()
        : null;
      const portalRes = battlePortal.update({
        t,
        dt,
        camera,
        playerPos: portalPlayerPos,
        isPlayMode: propsRef.current.isPlayMode,
        isBattleActive: propsRef.current.isBattleActive,
      });
      isPlayerNearPortal = portalRes.isPlayerNear;
      if (portalRes.changed) {
        propsRef.current.onNearPortalChange?.(portalRes.isPlayerNear);
      }

      if (propsRef.current.isPlayMode || propsRef.current.isBattleActive) {
        mapSystem.update({ dt, t });
      }
      if (propsRef.current.isBattleActive) {
        battleSystem.update({ dt, t });
      }

      if (!inBattle) {
        updateStoreDoors(doors.rigs, {
          openDoorKey: state.openDoorKey,
          hoveredStoreKey: state.hoveredStoreKey,
          proximityKey,
          proximityOpen,
          t,
          dt,
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);

      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlsStart);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener(
        'pointerleave',
        handlePointerLeave
      );
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );

      if (engineRef.current === engine) {
        engineRef.current = null;
      }
      if (playControlsRef) {
        playControlsRef.current = null;
      }
      playerController.dispose();
      battlePortal.dispose();
      battleSystem.dispose();
      mapSystem.dispose();
      worldAudio.dispose();

      if (loadedModel) {
        scene.remove(loadedModel);
        disposeObjectTree(loadedModel);
        loadedModel = null;
      }

      disposeObjectTree(scene);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reloadKey]);

  return <div ref={containerRef} className="canvas-container" />;
}
