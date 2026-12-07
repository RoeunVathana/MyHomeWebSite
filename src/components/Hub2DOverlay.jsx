import StoreIcon from './StoreIcon';

export default function Hub2DOverlay({
  stores,
  onExplore3D,
  onEnter3DDoor,
  onQuickOpen,
}) {
  return (
    <section className="hub-2d-overlay" aria-label="2D Store Hub">
      <div className="hub-2d-container">
        <div className="hub-2d-header">
          <div>
            <div className="eyebrow">2D QUICK LAUNCH HUB</div>
            <h2 className="hub-2d-title">Choose Your Destination</h2>
          </div>
          <button type="button" className="hub-2d-close" onClick={onExplore3D}>
            Explore in 3D ✦
          </button>
        </div>

        <div className="hub-2d-grid">
          {stores.map((store, index) => (
            <article
              key={store.key}
              className="hub-card"
              style={{
                '--accent': store.color,
                '--glow': store.glow,
                '--grad': store.gradient,
                '--delay': `${index * 65}ms`,
              }}
            >
              <div className="hub-card-ambient" aria-hidden="true" />

              <div className="hub-card-top">
                <span
                  className="hub-card-icon"
                  style={{ background: store.gradient }}
                >
                  <StoreIcon storeKey={store.key} />
                </span>
                <span className="hub-card-cat">{store.category}</span>
              </div>

              <h3 className="hub-card-title">{store.title}</h3>
              <p className="hub-card-desc">{store.desc}</p>

              <div className="hub-card-domain" title={store.destination}>
                <span className={`dot ${store.dotClass}`} />
                <span>{store.domain}</span>
              </div>

              <div className="hub-card-actions">
                <button
                  type="button"
                  className="hub-btn-primary"
                  style={{ background: store.gradient }}
                  onClick={() => onEnter3DDoor(store.key)}
                >
                  <span>Open 3D Door</span>
                  <span className="btn-arrow">→</span>
                </button>
                <button
                  type="button"
                  className="hub-btn-secondary"
                  onClick={() => onQuickOpen(store.key)}
                >
                  {store.allowEmbed === false ? 'Open Website ↗' : 'Quick Preview'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
