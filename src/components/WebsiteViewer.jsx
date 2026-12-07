export default function WebsiteViewer({ store, onClose }) {
  if (!store?.destination) return null;

  return (
    <section
      className="website-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${store.title} Website`}
    >
      <div className="website-bar">
        <div className="website-bar-left">
          <button
            type="button"
            className="website-back-btn"
            onClick={onClose}
          >
            ← Back to 3D Storefront
          </button>
          <div className="website-title-group">
            <span className={`dot ${store.dotClass}`} />
            <span className="website-title">{store.title}</span>
            <span className="website-url">{store.destination}</span>
          </div>
        </div>
        <a
          className="website-external-btn"
          href={store.destination}
          target="_blank"
          rel="noopener noreferrer"
          style={{ background: store.gradient }}
        >
          Open in New Tab ↗
        </a>
      </div>

      <div className="website-frame-wrap">
        <iframe
          key={store.destination}
          src={store.destination}
          title={store.title}
          className="website-frame"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="fullscreen; clipboard-read; clipboard-write"
        />
      </div>
    </section>
  );
}
