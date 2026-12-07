const SESSION_KEY = 'roeunvathana_storefront_session_v1';

const DEFAULT_SESSION = {
  viewMode: '3d',
  isNight: true,
  isSnowing: false,
  autoRotate360: true,
};

export function loadSessionSettings() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return DEFAULT_SESSION;
    const parsed = JSON.parse(raw);
    return {
      viewMode: parsed.viewMode === '2d' ? '2d' : '3d',
      isNight:
        typeof parsed.isNight === 'boolean'
          ? parsed.isNight
          : DEFAULT_SESSION.isNight,
      isSnowing:
        typeof parsed.isSnowing === 'boolean'
          ? parsed.isSnowing
          : DEFAULT_SESSION.isSnowing,
      autoRotate360:
        typeof parsed.autoRotate360 === 'boolean'
          ? parsed.autoRotate360
          : DEFAULT_SESSION.autoRotate360,
    };
  } catch {
    return DEFAULT_SESSION;
  }
}

export function saveSessionSettings(settings) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or restricted sessionStorage environments
  }
}
