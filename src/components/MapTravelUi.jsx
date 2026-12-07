export default function MapTravelUi({
  visible,
  open,
  maps,
  currentMapId,
  mapStats,
  onToggle,
  onTeleport,
  onMine,
  onPlace,
  onCraft,
}) {
  if (!visible) return null;

  return (
    <>
      {!open && (
        <button type="button" className="map-toggle-fab" onClick={onToggle}>
          <span>🗺</span>
          <span>Maps</span>
        </button>
      )}
      {open && (
        <section className="map-travel-panel" aria-label="Map teleport menu">
          <div className="map-travel-head">
            <div>
              <span className="map-travel-kicker">WORLD TRAVEL</span>
              <strong>Teleport to a Map</strong>
            </div>
            <button type="button" className="map-close-btn" onClick={onToggle} aria-label="Close map menu">×</button>
          </div>
          <div className="map-list">
            {maps.map((map) => (
              <button
                type="button"
                key={map.id}
                className={`map-option${currentMapId === map.id ? ' active' : ''}`}
                style={{ '--map-accent': map.accent }}
                onClick={() => onTeleport(map.id)}
              >
                <span className="map-option-icon">{map.id === 'home' ? '⌂' : map.id === 'neon-district' ? '✦' : map.id === 'forest-ruins' ? '♧' : map.id === 'desert-outpost' ? '◈' : map.id === 'block-valley' ? '▦' : map.id === 'pine-outpost' ? '⚡' : '★'}</span>
                <span className="map-option-copy">
                  <strong>{map.name}</strong>
                  <small>{map.subtitle}</small>
                </span>
                <span className="map-option-status">{currentMapId === map.id ? 'HERE' : 'GO'}</span>
              </button>
            ))}
          </div>
          {currentMapId === 'block-valley' && (
            <div className="map-game-tools">
              <span className="map-tool-title">BLOCK VALLEY TOOLS</span>
              <div className="map-tool-actions">
                <button type="button" onClick={onMine}>⛏ Mine</button>
                <button type="button" onClick={onPlace}>▦ Place</button>
                <button type="button" onClick={onCraft}>✚ Craft</button>
              </div>
              <small>Mined {mapStats?.blocksMined ?? 0} · Placed {mapStats?.blocksPlaced ?? 0} · Crafted {mapStats?.craftedItems ?? 0}</small>
            </div>
          )}
          {currentMapId === 'obby-island' && (
            <div className="map-game-tools obby-tools">
              <span className="map-tool-title">OBBY PROGRESS</span>
              <small>Coins {mapStats?.coins ?? 0} · Checkpoint {mapStats?.checkpoint ?? 0}/4 {mapStats?.finished ? '· FINISHED' : ''}</small>
            </div>
          )}
        </section>
      )}
    </>
  );
}
