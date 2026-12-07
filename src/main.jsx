import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
const App = lazy(() => import('./App'));
const TopDownShooterPage = lazy(() => import('./game/TopDownShooterPage'));

const normalizedPathname = window.location.pathname.replace(/\/+$/, '') || '/';
const isGameRoute =
  (normalizedPathname === '/game' || normalizedPathname.startsWith('/game/')) ||
  window.location.hash === '#/game';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={<div style={{ padding: 24, color: '#fff' }}>Loading world…</div>}>
      {isGameRoute ? <TopDownShooterPage /> : <App />}
    </Suspense>
  </StrictMode>
);
