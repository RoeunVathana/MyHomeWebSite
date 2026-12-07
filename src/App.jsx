import { useCallback, useEffect, useRef, useState } from 'react';
import StorefrontScene from './components/StorefrontScene';
import StoreIcon from './components/StoreIcon';
import Hub2DOverlay from './components/Hub2DOverlay';
import WebsiteViewer from './components/WebsiteViewer';
import { STORES, STORE_LIST } from './config/stores';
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
  const [nearbyStoreKey, setNearbyStoreKey] = useState(null);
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
        setNearbyStoreKey(null);
        commandSeqRef.current += 1;
        setCameraCommand({ type: 'reset', seq: commandSeqRef.current });
      }
      return next;
    });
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
    setNearbyStoreKey(null);
    setViewMode('3d');
    setActiveStoreKey(null);
    setEnteringStoreKey(null);
    setOpenSiteStoreKey(null);
    setCameraCommand({ type: 'reset', seq: commandSeqRef.current });
  }, []);

  useEffect(() => {
    if (!openSiteStoreKey && viewMode !== '2d') return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (openSiteStoreKey) {
          handleResetView();
        } else if (viewMode === '2d') {
          setViewMode('3d');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const logoUrl = `${(import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')}logo.jpg`;

  return () => window.removeEventListener('keydown', onKeyDown);
  }, [openSiteStoreKey, viewMode, handleResetView]);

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
    <main className={`storefront-page${isNight ? ' theme-night' : ' theme-day'}`}>
      <StorefrontScene
        isNight={isNight}
        isSnowing={isSnowing}
        isPlayMode={isPlayMode && viewMode === '3d'}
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
        {errorMessage ? (
          <div className="status-panel">
            <div className="status-label">3D Storefront Unavailable</div>
            <p className="status-detail">{errorMessage}</p>
            <button type="button" className="status-retry" onClick={handleRetry}>
              Retry
            </button>
          </div>
        ) : (
          <div className="status-panel">
            <img
              src={logoUrl}
              alt="RoeunVathana Logo"
              className="status-logo"
            />
            <div className="status-label">
              Loading 3D Storefront{loadProgress > 0 ? ` (${loadProgress}%)` : '...'}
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

      <header className={`hero-hud${viewMode === '2d' ? ' compact' : ''}`}>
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
          title={isNight ? 'Switch to Day Mode' : 'Switch to Night Mode'}
          aria-label={isNight ? 'Switch to Day Mode' : 'Switch to Night Mode'}
          onClick={() => setIsNight((prev) => !prev)}
        >
          {isNight ? '☀' : '☾'}
        </button>
      </div>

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

      {isPlayMode && viewMode === '3d' && !openSiteStore && (
        <div className="game-hud" aria-label="Character controls">
          <div className="game-hint-bar">
            <span>
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> / Arrows: Walk
            </span>
            <span>
              <kbd>Shift</kbd> Run
            </span>
            <span>
              <kbd>Space</kbd> Jump
            </span>
          </div>

          <div className="touch-pad">
            <div className="dpad">
              <button
                type="button"
                className="dpad-btn up"
                aria-label="Walk forward"
                onPointerDown={() => playControlsRef.current?.setTouchInput(0, 1)}
                onPointerUp={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerLeave={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerCancel={() => playControlsRef.current?.setTouchInput(0, 0)}
              >
                ▲
              </button>
              <button
                type="button"
                className="dpad-btn left"
                aria-label="Walk left"
                onPointerDown={() => playControlsRef.current?.setTouchInput(-1, 0)}
                onPointerUp={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerLeave={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerCancel={() => playControlsRef.current?.setTouchInput(0, 0)}
              >
                ◀
              </button>
              <button
                type="button"
                className="dpad-btn down"
                aria-label="Walk backward"
                onPointerDown={() => playControlsRef.current?.setTouchInput(0, -1)}
                onPointerUp={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerLeave={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerCancel={() => playControlsRef.current?.setTouchInput(0, 0)}
              >
                ▼
              </button>
              <button
                type="button"
                className="dpad-btn right"
                aria-label="Walk right"
                onPointerDown={() => playControlsRef.current?.setTouchInput(1, 0)}
                onPointerUp={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerLeave={() => playControlsRef.current?.setTouchInput(0, 0)}
                onPointerCancel={() => playControlsRef.current?.setTouchInput(0, 0)}
              >
                ▶
              </button>
            </div>
            <button
              type="button"
              className="jump-btn"
              onPointerDown={() => playControlsRef.current?.jump()}
            >
              Jump
            </button>
          </div>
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
