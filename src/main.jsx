import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import TopDownShooterPage from './game/TopDownShooterPage';

const isGameRoute =
  window.location.pathname === '/game' ||
  window.location.hash === '#/game';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isGameRoute ? <TopDownShooterPage /> : <App />}
  </StrictMode>
);
