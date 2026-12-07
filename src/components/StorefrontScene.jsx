import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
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
import { collectPeople, updatePeople } from '../three/peopleAnimator';
import { createPlayerController } from '../three/playerController';
import {
  createCameraController,
  getResponsiveFov,
} from '../three/cameraController';

export default function StorefrontScene({
  isNight,
  isSnowing,
  isPlayMode,
  isWebsiteOpen,
  autoRotate,
  cameraCommand,
  reloadKey,
  playControlsRef,
  onClickStoreMesh,
  onHoverStore,
  onNearbyStoreChange,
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
    isPlayMode,
    isWebsiteOpen,
    autoRotate,
    onClickStoreMesh,
    onHoverStore,
    onNearbyStoreChange,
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
      isPlayMode,
      isWebsiteOpen,
      autoRotate,
      onClickStoreMesh,
      onHoverStore,
      onNearbyStoreChange,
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
      engine.playerController.setActive(Boolean(isPlayMode));
    }
  }, [
    isNight,
    isSnowing,
    isPlayMode,
    isWebsiteOpen,
    autoRotate,
    onClickStoreMesh,
    onHoverStore,
    onNearbyStoreChange,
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
    const initialFov = getResponsiveFov(width, height);

    const scene = new THREE.Scene();
    scene.background = NIGHT_THEME.bg.clone();
    scene.fog = new THREE.FogExp2(NIGHT_THEME.fog, NIGHT_THEME.fogDensity);

    const camera = new THREE.PerspectiveCamera(
      initialFov,
      width / height,
      0.1,
      300
    );
    camera.position.set(...DEFAULT_CAMERA.position);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      propsRef.current.onError?.(
        `Unable to initialize WebGL renderer: ${err?.message || 'Unknown error'}`
      );
      return undefined;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = NIGHT_THEME.exposure;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.045;
    controls.autoRotate = Boolean(propsRef.current.autoRotate);
    controls.autoRotateSpeed = 0.06;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.78;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.455;
    controls.minDistance = 1.5;
    controls.maxDistance = width < 768 ? 42 : 32;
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

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      NIGHT_THEME.bloomStrength,
      NIGHT_THEME.bloomRadius,
      NIGHT_THEME.bloomThreshold
    );
    composer.addPass(bloomPass);
    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    // Modular 3D Subsystems
    const clickableStores = [];
    const skySystem = createSkyAndWeatherSystem(scene);
    const doors = createStoreDoors(STORE_LIST, clickableStores);
    scene.add(doors.group);
    const interiors = createStoreInteriors(STORE_LIST, clickableStores);
    scene.add(interiors.group);
    const backyard = createBackyardItems(STORE_LIST);
    scene.add(backyard.group);
    const frontyard = createFrontyardItems();
    scene.add(frontyard.group);
    const cameraController = createCameraController(camera, controls, initialFov);
    const playerController = createPlayerController(scene, camera, controls);
    playerController.setActive(Boolean(propsRef.current.isPlayMode));

    if (playControlsRef) {
      playControlsRef.current = {
        setTouchInput: (x, y) => playerController.setTouchInput(x, y),
        jump: () => playerController.triggerJump(),
        stepOutOfStore: (key) => playerController.stepOutOfStore(key),
      };
    }

    const glbNodes = {
      halos: [],
      fireflies: [],
      crystals: [],
      auroras: [],
      clouds: [],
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

    const engine = { state, cameraController, playerController };
    engineRef.current = engine;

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
    let lastHoverCheck = 0;

    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      return true;
    };

    const handlePointerMove = (event) => {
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
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableStores, false);
      if (hits.length > 0 && hits[0].object.userData.storeKey) {
        propsRef.current.onClickStoreMesh?.(hits[0].object.userData.storeKey);
      }
    };

    const handleWheel = (event) => {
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
      controls.maxDistance = nextWidth < 768 ? 42 : 32;
      renderer.setSize(nextWidth, nextHeight);
      composer.setSize(nextWidth, nextHeight);
      bloomPass.resolution.set(nextWidth, nextHeight);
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

        loadedModel = gltf.scene;
        loadedModel.traverse((obj) => {
          if (LEGACY_INTERIOR_PROP_RE.test(obj.name || '')) {
            obj.visible = false;
            return;
          }

          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;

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
          }

          if (obj.isPointLight) {
            obj.intensity = Math.min(obj.intensity * 0.00055, 6.5);
            obj.distance = 9.5;
            obj.decay = 2;
          }
          if (obj.isDirectionalLight) {
            obj.intensity = 0.95;
          }
        });

        glbNodes.people = collectPeople(loadedModel);
        scene.add(loadedModel);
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

    const animate = () => {
      if (isDisposed) return;
      rafId = window.requestAnimationFrame(animate);

      const t = clock.getElapsedTime();
      const dt = Math.min(Math.max(t - prevElapsed, 0.001), 0.05);
      prevElapsed = t;

      skySystem.update({
        scene,
        hemiLight,
        frontFill,
        bloomPass,
        renderer,
        state,
        glbNodes,
        t,
        dt,
      });

      for (const item of interiors.animatedItems) {
        item.obj.position.y = item.baseY + Math.sin(t * 1.9 + item.phase) * 0.06;
        item.obj.rotation.y = t * item.spin + item.phase;
      }

      for (const b of [...backyard.animated, ...frontyard.animated]) {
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

      updateStoreDoors(doors.rigs, {
        openDoorKey: state.openDoorKey,
        hoveredStoreKey: state.hoveredStoreKey,
        proximityKey,
        proximityOpen,
        t,
        dt,
      });

      composer.render();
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

      if (loadedModel) {
        scene.remove(loadedModel);
        disposeObjectTree(loadedModel);
        loadedModel = null;
      }

      disposeObjectTree(scene);
      controls.dispose();
      bloomPass.dispose();
      outputPass.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reloadKey]);

  return <div ref={containerRef} className="canvas-container" />;
}
