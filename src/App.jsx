import { useCallback, useEffect, useRef, useState } from 'react';
import StorefrontScene from './components/StorefrontScene';
import StoreIcon from './components/StoreIcon';
import Hub2DOverlay from './components/Hub2DOverlay';
import WebsiteViewer from './components/WebsiteViewer';
import MobilePlayControls from './components/MobilePlayControls';
import OpenWorldBattleUi from './components/OpenWorldBattleUi';
import BattlePortalModal from './components/BattlePortalModal';
import MapTravelUi from './components/MapTravelUi';
import { loadSaveData } from './game/saveSystem';
import { STORES, STORE_LIST } from './config/stores';
import { WORLD_MAPS } from './game/worldMaps';
import {
  loadSessionSettings,
  saveSessionSettings,
} from './utils/sessionState';
import './styles/storefront.css';

export default function App() {
  const initialSessionRef = useRef(null);
  if (!initialSessionRef.current) {
    initialSessionRef.current = loadSessionSettings();
  }

  const [viewMode, setViewMode] = useState(initialSessionRef.current.viewMode);
  const [isNight, setIsNight] = useState(initialSessionRef.current.isNight);
  const [isSnowing, setIsSnowing] = useState(
    initialSessionRef.current.isSnowing
  );
  const [autoRotate360, setAutoRotate360] = useState(
    initialSessionRef.current.autoRotate360
  );
  const [isPlayMode, setIsPlayMode] = useState(false);
  const [isBattleActive, setIsBattleActive] = useState(false);
  const [battlePortalOpen, setBattlePortalOpen] = useState(false);
  const [nearBattlePortal, setNearBattlePortal] = useState(false);
  const [battleSave, setBattleSave] = useState(() => loadSaveData());
  const [battleDifficulty, setBattleDifficulty] = useState(() => loadSaveData().difficulty || 'normal');
  const [battleResult, setBattleResult] = useState(null);
  const [mapPanelOpen, setMapPanelOpen] = useState(false);
  const [currentMapId, setCurrentMapId] = useState('home');
  const [mapStats, setMapStats] = useState({
    coins: 0,
    blocksMined: 0,
    blocksPlaced: 0,
    craftedItems: 0,
    checkpoint: 0,
    finished: false,
  });
  const [battleSnapshot, setBattleSnapshot] = useState({
    chapter: 1,
    chapterName: 'Chapter 01',
    stage: 1,
    stageId: 1,
    stageName: 'Movement Drill',
    objective: 'Eliminate all hostile units',
    difficultyLabel: 'Normal',
    health: 100,
    maxHealth: 100,
    shield: 60,
    maxShield: 60,
    score: 0,
    xp: 0,
    coins: 0,
    remainingEnemies: 0,
    bossHealth: 0,
    bossMaxHealth: 0,
    ammo: '16/48',
  });
  const [isMuted, setIsMuted] = useState(false);
  const [nearbyStoreKey, setNearbyStoreKey] = useState(null);
  const [mountStatus, setMountStatus] = useState(null);
  const [combatStats, setCombatStats] = useState({ kills: 0, ammo: 16 });
  const [activeStoreKey, setActiveStoreKey] = useState(null);
  const [hoveredStoreKey, setHoveredStoreKey] = useState(null);
  const [enteringStoreKey, setEnteringStoreKey] = useState(null);
  const [openSiteStoreKey, setOpenSiteStoreKey] = useState(null);
  const [cameraCommand, setCameraCommand] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const commandSeqRef = useRef(0);
  const playControlsRef = useRef(null);

  const activeStore = activeStoreKey ? STORES[activeStoreKey] : null;
  const hoveredStore = hoveredStoreKey ? STORES[hoveredStoreKey] : null;
  const nearbyStore = nearbyStoreKey ? STORES[nearbyStoreKey] : null;
  const enteringStore = enteringStoreKey ? STORES[enteringStoreKey] : null;
  const openSiteStore = openSiteStoreKey ? STORES[openSiteStoreKey] : null;

  useEffect(() => {
    saveSessionSettings({
      viewMode,
      isNight,
      isSnowing,
      autoRotate360,
    });
  }, [viewMode, isNight, isSnowing, autoRotate360]);

  const openStoreDestination = useCallback((key) => {
    const store = STORES[key];
    if (!store?.destination) return;
    if (store.allowEmbed === false) {
      window.location.assign(store.destination);
      return;
    }
    setOpenSiteStoreKey(key);
  }, []);

  const triggerEnterStore = useCallback((key) => {
    if (!STORES[key]) return;
    commandSeqRef.current += 1;
    setViewMode('3d');
    setActiveStoreKey(key);
    setEnteringStoreKey(key);
    setOpenSiteStoreKey(null);
    setCameraCommand({ type: 'enter', key, seq: commandSeqRef.current });
  }, []);

  const handleSelectStoreFromDock = useCallback(
    (key) => {
      if (!STORES[key]) return;
      if (
        viewMode === '3d' &&
        activeStoreKey === key &&
        !enteringStoreKey &&
        !openSiteStoreKey
      ) {
        triggerEnterStore(key);
        return;
      }
      commandSeqRef.current += 1;
      setViewMode('3d');
      setEnteringStoreKey(null);
      setOpenSiteStoreKey(null);
      setActiveStoreKey(key);
      setCameraCommand({ type: 'store', key, seq: commandSeqRef.current });
    },
    [
      viewMode,
      activeStoreKey,
      enteringStoreKey,
      openSiteStoreKey,
      triggerEnterStore,
    ]
  );

  const handleScrollEnterStore = useCallback(
    (key) => {
      const store = STORES[key];
      if (!store?.destination) return;
      setActiveStoreKey(key);
      setEnteringStoreKey(null);
      openStoreDestination(key);
    },
    [openStoreDestination]
  );

  const handleEnterAnimationComplete = useCallback(
    (key) => {
      setEnteringStoreKey(null);
      openStoreDestination(key);
    },
    [openStoreDestination]
  );

  const handleTogglePlayMode = useCallback(() => {
    setIsPlayMode((prev) => {
      const next = !prev;
      if (next) {
        setViewMode('3d');
        setActiveStoreKey(null);
        setEnteringStoreKey(null);
        setOpenSiteStoreKey(null);
      } else {
        setIsBattleActive(false);
        setBattleResult(null);
        setMapPanelOpen(false);
        playControlsRef.current?.stopBattle?.();
        setNearbyStoreKey(null);
        setMountStatus(null);
        commandSeqRef.current += 1;
        setCameraCommand({ type: 'reset', seq: commandSeqRef.current });
      }
      return next;
    });
  }, []);

  const handleOpenBattlePortal = useCallback(() => {
    setViewMode('3d');
    setOpenSiteStoreKey(null);
    setMapPanelOpen(false);
    setBattlePortalOpen(true);
  }, []);

  const handleDeployBattle = useCallback(({ mode = 'campaign', stageId = 1, difficulty = battleDifficulty } = {}) => {
    setViewMode('3d');
    setOpenSiteStoreKey(null);
    setBattleResult(null);
    setMapPanelOpen(false);
    setBattlePortalOpen(false);
    setBattleDifficulty(difficulty);
    setIsPlayMode(true);
    setIsBattleActive(true);
    window.requestAnimationFrame(() => {
      playControlsRef.current?.deployBattle?.({ mode, stageId, difficulty });
    });
  }, [battleDifficulty]);

  const handleExitBattle = useCallback(() => {
    playControlsRef.current?.stopBattle?.();
    setBattleResult(null);
    setMapPanelOpen(false);
    setIsBattleActive(false);
    setIsPlayMode(false);
    setNearbyStoreKey(null);
    setMountStatus(null);
  }, []);

  const handleRestartBattle = useCallback(() => {
    setBattleResult(null);
    setIsBattleActive(true);
    setIsPlayMode(true);
    playControlsRef.current?.restartBattle?.();
  }, []);

  const handleNextBattleStage = useCallback(() => {
    setBattleResult(null);
    setIsBattleActive(true);
    setIsPlayMode(true);
    playControlsRef.current?.nextBattleStage?.();
  }, []);

  const handleBattleDifficultyChange = useCallback((key) => {
    setBattleDifficulty(key);
    playControlsRef.current?.setBattleDifficulty?.(key);
  }, []);

  const handleToggleBattlePause = useCallback(() => {
    playControlsRef.current?.toggleBattlePause?.();
  }, []);

  const handleEquipWeapon = useCallback((weaponId) => {
    playControlsRef.current?.equipWeapon?.(weaponId);
  }, []);

  const handleBuyOrUpgradeWeapon = useCallback((weaponId) => {
    return playControlsRef.current?.buyOrUpgradeWeapon?.(weaponId);
  }, []);

  const handleBuyOrEquipSkin = useCallback((skinId) => {
    return playControlsRef.current?.buyOrEquipSkin?.(skinId);
  }, []);

  const handleToggleCameraMode = useCallback(() => {
    playControlsRef.current?.toggleCameraMode?.();
  }, []);

  const handleReloadWeapon = useCallback(() => {
    playControlsRef.current?.reload?.();
  }, []);

  const handleMapChange = useCallback((map) => {
    setCurrentMapId(map?.id || 'home');
  }, []);

  const handleMapStatsChange = useCallback((stats) => {
    setMapStats(stats);
  }, []);

  const handleTeleportMap = useCallback((mapId) => {
    playControlsRef.current?.teleportMap?.(mapId);
    setMapPanelOpen(false);
  }, []);

  const handleMineBlock = useCallback(() => {
    playControlsRef.current?.mineBlock?.();
  }, []);

  const handlePlaceBlock = useCallback(() => {
    playControlsRef.current?.placeBlock?.();
  }, []);

  const handleCraftBlock = useCallback(() => {
    playControlsRef.current?.craftBlock?.();
  }, []);

  const handleBattleUpdate = useCallback((snapshot) => {
    setBattleSnapshot(snapshot);
  }, []);

  const handleBattleResult = useCallback(({ result, snapshot }) => {
    setBattleSnapshot(snapshot);
    setBattleResult(result);
  }, []);

  const handleCloseWebsite = useCallback(() => {
    const prevKey = openSiteStoreKey;
    setOpenSiteStoreKey(null);
    setEnteringStoreKey(null);
    setActiveStoreKey(null);
    if (isPlayMode) {
      playControlsRef.current?.stepOutOfStore(prevKey);
    } else {
      commandSeqRef.current += 1;
      setCameraCommand({ type: 'reset', seq: commandSeqRef.current });
    }
  }, [isPlayMode, openSiteStoreKey]);

  const handleResetView = useCallback(() => {
    commandSeqRef.current += 1;
    setIsPlayMode(false);
    setIsBattleActive(false);
    setBattleResult(null);
    setNearbyStoreKey(null);
    setViewMode('3d');
    setActiveStoreKey(null);
    setEnteringStoreKey(null);
    setOpenSiteStoreKey(null);
    setCameraCommand({ type: 'reset', seq: commandSeqRef.current });
  }, []);

  useEffect(() => {
    if (!openSiteStoreKey && viewMode !== '2d' && !battlePortalOpen && !isBattleActive) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (battlePortalOpen) {
          setBattlePortalOpen(false);
        } else if (isBattleActive && !battleResult) {
          playControlsRef.current?.toggleBattlePause?.();
        } else if (openSiteStoreKey) {
          handleCloseWebsite();
        } else if (viewMode === '2d') {
          setViewMode('3d');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openSiteStoreKey, viewMode, battlePortalOpen, isBattleActive, battleResult, handleCloseWebsite]);

  const handleLoadProgress = useCallback((pct) => setLoadProgress(pct), []);
  const handleLoadComplete = useCallback(() => {
    setLoadProgress(100);
    setIsLoading(false);
    setErrorMessage(null);
  }, []);
  const handleError = useCallback((message) => {
    setIsLoading(false);
    setErrorMessage(message);
  }, []);
  const handleRetry = useCallback(() => {
    setErrorMessage(null);
    setIsLoading(true);
    setLoadProgress(0);
    setReloadKey((prev) => prev + 1);
  }, []);

  const logoUrl = `${(import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')}logo.jpg`;

  return (
    <main className={`storefront-page${isNight ? ' theme-night' : ' theme-day'}${isBattleActive ? ' battle-active' : ''}`}>
      <StorefrontScene
        isNight={isNight}
        isSnowing={isSnowing}
        isMuted={isMuted}
        isPlayMode={isPlayMode && viewMode === '3d'}
        isBattleActive={isBattleActive && viewMode === '3d'}
        battleDifficulty={battleDifficulty}
        isWebsiteOpen={Boolean(openSiteStoreKey)}
        autoRotate={
          autoRotate360 && !isPlayMode && viewMode === '3d' && !activeStoreKey
        }
        cameraCommand={cameraCommand}
        reloadKey={reloadKey}
        playControlsRef={playControlsRef}
        onClickStoreMesh={triggerEnterStore}
        onHoverStore={setHoveredStoreKey}
        onNearbyStoreChange={setNearbyStoreKey}
        onMountStatusChange={setMountStatus}
        onCombatStatsChange={setCombatStats}
        onBattleUpdate={handleBattleUpdate}
        onBattleResult={handleBattleResult}
        onBattleSaveChange={setBattleSave}
        onNearPortalChange={setNearBattlePortal}
        onOpenBattlePortal={handleOpenBattlePortal}
        onMapChange={handleMapChange}
        onMapStatsChange={handleMapStatsChange}
        onScrollEnterStore={handleScrollEnterStore}
        onEnterAnimationComplete={handleEnterAnimationComplete}
        onLoadProgress={handleLoadProgress}
        onLoadComplete={handleLoadComplete}
        onError={handleError}
      />

      <div
        className={`status-overlay${!isLoading && !errorMessage ? ' hidden' : ''}`}
        role={errorMessage ? 'alert' : 'status'}
        aria-live="polite"
      >
        <div className="loader-bg-grid" aria-hidden="true" />
        <div className="loader-orb orb-1" aria-hidden="true" />
        <div className="loader-orb orb-2" aria-hidden="true" />
        <div className="loader-orb orb-3" aria-hidden="true" />

        {errorMessage ? (
          <div className="status-panel">
            <div className="status-label">3D Storefront Unavailable</div>
            <p className="status-detail">{errorMessage}</p>
            <button type="button" className="status-retry" onClick={handleRetry}>
              Retry
            </button>
          </div>
        ) : (
          <div className="status-panel loader-3d-card">
            <div className="loader-stage-3d" aria-hidden="true">
              <div className="loader-ring ring-a" />
              <div className="loader-ring ring-b" />
              <div className="loader-ring ring-c" />
              <div className="loader-cube">
                <span className="cube-face f-front" />
                <span className="cube-face f-back" />
                <span className="cube-face f-left" />
                <span className="cube-face f-right" />
                <span className="cube-face f-top" />
                <span className="cube-face f-bottom" />
              </div>
              <img
                src={logoUrl}
                alt="RoeunVathana Logo"
                className="status-logo"
              />
            </div>

            <div className="loader-brand-eyebrow">INTERACTIVE 3D &amp; 2D WORLD</div>
            <h2 className="loader-brand-title">Home WebSite RoeunVathana</h2>

            <div className="loader-2d-strip" aria-hidden="true">
              <span className="strip-item i1">🏠</span>
              <span className="strip-item i2">🏨</span>
              <span className="strip-item i3">🚂</span>
              <span className="strip-item i4">🐉</span>
              <span className="strip-item i5">🦁</span>
            </div>

            <div className="loader-progress-meta">
              <span className="status-label">
                {loadProgress < 35
                  ? 'Building 3D World & Sky...'
                  : loadProgress < 75
                    ? 'Loading Homes, Hotels & Zoo...'
                    : loadProgress < 100
                      ? 'Waking Express Train & Wildlife...'
                      : 'Entering 3D World...'}
              </span>
              <span className="loader-pct">{Math.max(loadProgress, 12)}%</span>
            </div>

            <div className="status-bar-track">
              <div
                className="status-bar-fill"
                style={{ width: `${Math.max(loadProgress, 12)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {enteringStore && !openSiteStore ? (
        <div
          className="floating-pill entering"
          style={{ '--accent': enteringStore.color }}
          role="status"
          aria-live="polite"
        >
          <span className={`dot ${enteringStore.dotClass}`} />
          <span>Opening {enteringStore.title} doors...</span>
        </div>
      ) : isPlayMode && nearbyStore && !openSiteStore ? (
        <div
          className="floating-pill entering"
          style={{ '--accent': nearbyStore.color }}
          role="status"
          aria-live="polite"
        >
          <span className={`dot ${nearbyStore.dotClass}`} />
          <strong>{nearbyStore.title}</strong>
          <span className="hint-sep">•</span>
          <span>Walk inside to open website</span>
        </div>
      ) : (
        viewMode === '3d' &&
        !isPlayMode &&
        hoveredStore &&
        !openSiteStore && (
          <div
            className="floating-pill hover-hint"
            style={{ '--accent': hoveredStore.color }}
          >
            <span className={`dot ${hoveredStore.dotClass}`} />
            <strong>{hoveredStore.title}</strong>
            <span className="hint-sep">•</span>
            <span>Click or scroll to enter</span>
          </div>
        )
      )}

      <header className={`hero-hud${viewMode === '2d' || isPlayMode ? ' compact' : ''}`}>
        <div className="brand-row">
          <img
            src={logoUrl}
            alt="RoeunVathana"
            className="brand-logo"
          />
          <span className="brand-name">ROEUNVATHANA</span>
          <span className="live-chip">
            <span className="live-dot" /> 4 Live Apps
          </span>
        </div>
        <div className="eyebrow">INTERACTIVE 3D &amp; 2D PORTAL</div>
        <h1 className="hero-title">Home WebSite RoeunVathana</h1>
        <p className="hero-sub">
          Click or scroll into any 3D house to open the doors &amp; enter its website.
        </p>
      </header>

      <div className="top-controls">
        <div className="mode-switch" role="group" aria-label="View mode">
          <button
            type="button"
            className={`mode-btn${viewMode === '3d' ? ' active' : ''}`}
            onClick={() => setViewMode('3d')}
          >
            3D World
          </button>
          <button
            type="button"
            className={`mode-btn${viewMode === '2d' ? ' active' : ''}`}
            onClick={() => setViewMode('2d')}
          >
            2D Hub
          </button>
        </div>

        <button
          type="button"
          className={`play-btn${isPlayMode ? ' active' : ''}`}
          title={isPlayMode ? 'Exit Play Mode' : 'Walk Around as a Character'}
          aria-label={isPlayMode ? 'Exit Play Mode' : 'Walk Around as a Character'}
          onClick={handleTogglePlayMode}
        >
          🎮 {isPlayMode ? 'Playing' : 'Play'}
        </button>

        <button
          type="button"
          className={`weather-btn${isSnowing ? ' active' : ''}`}
          title={isSnowing ? 'Switch to Normal Sky' : 'Drop Snow from Clouds'}
          aria-label={
            isSnowing ? 'Switch to Normal Sky' : 'Drop Snow from Clouds'
          }
          onClick={() => setIsSnowing((prev) => !prev)}
        >
          ❄ {isSnowing ? 'Snow' : 'Sky'}
        </button>

        <button
          type="button"
          className={`orbit-btn${autoRotate360 ? ' active' : ''}`}
          title={autoRotate360 ? 'Pause 360° Orbit' : 'Start 360° Orbit'}
          aria-label={autoRotate360 ? 'Pause 360° Orbit' : 'Start 360° Orbit'}
          onClick={() => setAutoRotate360((prev) => !prev)}
        >
          360°
        </button>

        <button
          type="button"
          className="theme-btn"
          title={isMuted ? 'Unmute 3D World Sound' : 'Mute 3D World Sound'}
          aria-label={isMuted ? 'Unmute 3D World Sound' : 'Mute 3D World Sound'}
          onClick={() => setIsMuted((prev) => !prev)}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>

        <button
          type="button"
          className="theme-btn"
          title={isNight ? 'Switch to Day Mode' : 'Switch to Night Mode'}
          aria-label={isNight ? 'Switch to Day Mode' : 'Switch to Night Mode'}
          onClick={() => setIsNight((prev) => !prev)}
        >
          {isNight ? '☀' : '☾'}
        </button>
        {isPlayMode && viewMode === '3d' && !isBattleActive && (
          <button
            type="button"
            className={`orbit-btn${combatStats?.cameraMode === 'first' ? ' active' : ''}`}
            title="Switch between Third-Person (TPP) and First-Person (FPP) — Key V"
            aria-label="Toggle TPP and FPP camera"
            onClick={(e) => {
              e.currentTarget.blur();
              handleToggleCameraMode();
            }}
          >
            📷 {combatStats?.cameraMode === 'first' ? 'FPP' : 'TPP'}
          </button>
        )}
        {!isBattleActive && (
          <button
            type="button"
            className="battle-start-top-btn"
            onClick={handleOpenBattlePortal}
            title="Open Shadow Warfare Battle Portal"
          >
            ⚔ Battle
          </button>
        )}
        {isBattleActive && (
          <button
            type="button"
            className="battle-exit-top-btn"
            onClick={handleExitBattle}
          >
            Exit Battle
          </button>
        )}
      </div>

      <OpenWorldBattleUi
        active={isBattleActive && viewMode === '3d'}
        nearPortal={nearBattlePortal && isPlayMode && viewMode === '3d' && !openSiteStore && !battlePortalOpen}
        result={battleResult}
        snapshot={battleSnapshot}
        combatStats={combatStats}
        save={battleSave}
        onOpenPortal={handleOpenBattlePortal}
        onRestart={handleRestartBattle}
        onNext={handleNextBattleStage}
        onExit={handleExitBattle}
        onTogglePause={handleToggleBattlePause}
        onEquipWeapon={handleEquipWeapon}
        onToggleCameraMode={handleToggleCameraMode}
        onReload={handleReloadWeapon}
      />

      <BattlePortalModal
        open={battlePortalOpen}
        save={battleSave}
        difficulty={battleDifficulty}
        onDifficultyChange={handleBattleDifficultyChange}
        onClose={() => setBattlePortalOpen(false)}
        onDeploy={handleDeployBattle}
        onEquipWeapon={handleEquipWeapon}
        onBuyOrUpgradeWeapon={handleBuyOrUpgradeWeapon}
        onBuyOrEquipSkin={handleBuyOrEquipSkin}
      />

      <MapTravelUi
        visible={isPlayMode && viewMode === '3d' && !isBattleActive && !openSiteStore}
        open={mapPanelOpen}
        maps={WORLD_MAPS}
        currentMapId={currentMapId}
        mapStats={mapStats}
        onToggle={() => setMapPanelOpen((previous) => !previous)}
        onTeleport={handleTeleportMap}
        onMine={handleMineBlock}
        onPlace={handlePlaceBlock}
        onCraft={handleCraftBlock}
      />

      <aside
        className={`store-card${
          viewMode === '3d' && activeStore && !enteringStore && !openSiteStore
            ? ' visible'
            : ''
        }`}
        style={{
          '--accent': activeStore?.color || '#a3e635',
          '--glow': activeStore?.glow || 'rgba(163, 230, 53, 0.35)',
        }}
        aria-hidden={
          viewMode !== '3d' ||
          !activeStore ||
          Boolean(enteringStore || openSiteStore)
        }
      >
        <div className="store-card-accent" />
        <div className="store-card-head">
          <span
            className="store-card-icon"
            style={{ background: activeStore?.gradient }}
          >
            <StoreIcon storeKey={activeStore?.key || 'game'} />
          </span>
          <div>
            <span className="store-card-cat">{activeStore?.category}</span>
            <h3>{activeStore?.title || 'Tyushop'}</h3>
          </div>
        </div>
        <p>{activeStore?.desc || ''}</p>
        {activeStore?.domain && (
          <div className="store-card-domain">{activeStore.domain}</div>
        )}
        {activeStore?.destination ? (
          <button
            type="button"
            className="store-cta"
            style={{ background: activeStore.gradient }}
            onClick={() => triggerEnterStore(activeStore.key)}
          >
            Open Door &amp; Enter →
          </button>
        ) : (
          <button
            type="button"
            className="store-cta coming-soon"
            disabled
            title="Store destination is not configured yet"
          >
            Coming soon
          </button>
        )}
      </aside>

      {viewMode === '2d' && !openSiteStore && (
        <Hub2DOverlay
          stores={STORE_LIST}
          onExplore3D={() => setViewMode('3d')}
          onEnter3DDoor={triggerEnterStore}
          onQuickOpen={openStoreDestination}
        />
      )}

      {isPlayMode && viewMode === '3d' && !openSiteStore && !isBattleActive && !battlePortalOpen && (
        <div
          className={`sw-crosshair${combatStats?.reloading ? ' reloading' : ''}`}
          aria-hidden="true"
        >
          <span className="ch-line top" />
          <span className="ch-line bottom" />
          <span className="ch-line left" />
          <span className="ch-line right" />
          <span className="ch-dot" />
        </div>
      )}

      {isPlayMode && viewMode === '3d' && !openSiteStore && !isBattleActive && mountStatus?.mounted && (
        <aside className={`driver-speedo-hud${combatStats?.isBoosting ? ' boosting' : ''}`} aria-label="Vehicle speedometer">
          <div className="speedo-top">
            <span>{mountStatus.icon} {mountStatus.label}</span>
            {combatStats?.isBoosting && <em className="speedo-nitro">NITRO</em>}
          </div>
          <div className="speedo-num">
            <strong>{combatStats?.speedKmh ?? 0}</strong>
            <span>KM/H</span>
          </div>
          <div className="speedo-bar">
            <i style={{ width: `${Math.min(100, Math.round(((combatStats?.speedKmh ?? 0) / 140) * 100))}%` }} />
          </div>
        </aside>
      )}

      {isPlayMode && viewMode === '3d' && !openSiteStore && !isBattleActive && mountStatus && (
        <button
          type="button"
          className={`mount-action-pill${mountStatus.mounted ? ' mounted' : ''}`}
          onClick={() => playControlsRef.current?.toggleMount()}
        >
          <span>{mountStatus.icon}</span>
          {mountStatus.mounted
            ? mountStatus.kind === 'dragon'
              ? `Flying ${mountStatus.label} · Space Up / C Down · F Exit`
              : `${mountStatus.kind === 'car' ? 'Driving' : 'Riding'} ${mountStatus.label} · F Exit`
            : `Press F · ${mountStatus.kind === 'car' ? 'Drive' : mountStatus.kind === 'dragon' ? 'Fly' : 'Ride'} ${mountStatus.label}`}
        </button>
      )}

      {isPlayMode && viewMode === '3d' && !openSiteStore && (
        <div className="game-hud" aria-label="Character controls">
          {!isBattleActive && (
            <div className="game-hint-bar">
              <span>
                <kbd>W</kbd>
                <kbd>A</kbd>
                <kbd>S</kbd>
                <kbd>D</kbd> Move
              </span>
              <span>
                <kbd>F</kbd> Drive Car / Ride Animal
              </span>
              <span>
                <kbd>Shift</kbd> Boost
              </span>
              <span>
                <kbd>Space</kbd> Jump / Fly Up
              </span>
              <span>
                <kbd>Click</kbd> / <kbd>E</kbd> Shoot
              </span>
              <span>
                <kbd>V</kbd> TPP / FPP
              </span>
              <span style={{ color: '#fde047', fontWeight: 700 }}>
                🎯 {combatStats.kills} · 🔫 {combatStats.ammo}/{combatStats.reserveAmmo ?? 48}
              </span>
            </div>
          )}

          <MobilePlayControls
            playControlsRef={playControlsRef}
            mountStatus={mountStatus}
            combatStats={combatStats}
          />
        </div>
      )}

      {!openSiteStore && !isPlayMode && (
        <nav className="dock" aria-label="Store navigation">
          {STORE_LIST.map((store) => (
            <button
              key={store.key}
              type="button"
              className={`dock-pill${activeStoreKey === store.key ? ' active' : ''}`}
              style={{ '--accent': store.color, '--glow': store.glow }}
              data-store={store.key}
              onClick={() => handleSelectStoreFromDock(store.key)}
            >
              <span className={`dot ${store.dotClass}`} />
              {store.title}
              <span className="arrow">→</span>
            </button>
          ))}
          <button
            type="button"
            className="dock-reset"
            title="Reset Camera"
            aria-label="Reset Camera"
            onClick={handleResetView}
          >
            ↻
          </button>
        </nav>
      )}

      <WebsiteViewer store={openSiteStore} onClose={handleCloseWebsite} />
    </main>
  );
}
