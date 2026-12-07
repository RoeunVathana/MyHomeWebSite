import { TOTAL_STAGES } from '../game/openWorldCampaign';
import { WEAPON_LIST } from '../game/weaponsConfig';

function TacticalMiniMap({ radar }) {
  if (!radar) return null;
  const size = 112;
  const half = size / 2;
  const scale = (half - 10) / Math.max(12, radar.radius || 24);

  const clampDot = (dx, dz) => {
    const x = half + dx * scale;
    const y = half + dz * scale;
    return {
      x: Math.max(8, Math.min(size - 8, x)),
      y: Math.max(8, Math.min(size - 8, y)),
    };
  };

  const pDot = clampDot(radar.playerX || 0, radar.playerZ || 0);

  return (
    <div className="sw-minimap" aria-label="Tactical radar">
      <div className="sw-radar-sweep" aria-hidden="true" />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={half} cy={half} r={half - 4} fill="rgba(7,12,28,0.88)" stroke="rgba(56,189,248,0.65)" strokeWidth="2" />
        <circle cx={half} cy={half} r={half * 0.66} fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx={half} cy={half} r={half * 0.34} fill="none" stroke="rgba(56,189,248,0.16)" strokeWidth="1" />
        <line x1={half} y1="6" x2={half} y2={size - 6} stroke="rgba(56,189,248,0.16)" strokeWidth="1" />
        <line x1="6" y1={half} x2={size - 6} y2={half} stroke="rgba(56,189,248,0.16)" strokeWidth="1" />

        {(radar.pickups || []).map((pk, idx) => {
          const pt = clampDot(pk.x, pk.z);
          const color = pk.type === 'health' ? '#4ade80' : pk.type === 'shield' ? '#38bdf8' : '#facc15';
          return <circle key={`pk-${idx}`} cx={pt.x} cy={pt.y} r="3" fill={color} />;
        })}

        {(radar.beacons || []).map((bc, idx) => {
          const pt = clampDot(bc.x, bc.z);
          return <rect key={`bc-${idx}`} x={pt.x - 3.5} y={pt.y - 3.5} width="7" height="7" fill="#22d3ee" />;
        })}

        {(radar.enemies || []).map((en, idx) => {
          const pt = clampDot(en.x, en.z);
          return (
            <circle
              key={`en-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={en.isBoss ? '5.2' : '3.3'}
              fill={en.isBoss ? '#facc15' : '#f43f5e'}
            />
          );
        })}

        <circle cx={pDot.x} cy={pDot.y} r="4.2" fill="#a3e635" stroke="#0f172a" strokeWidth="1.5" />
      </svg>
      <span className="sw-minimap-label">RADAR</span>
    </div>
  );
}

export default function OpenWorldBattleUi({
  active,
  nearPortal,
  result,
  snapshot,
  combatStats,
  save,
  onOpenPortal,
  onRestart,
  onNext,
  onExit,
  onTogglePause,
  onEquipWeapon,
  onToggleCameraMode,
  onReload,
}) {
  if (result) {
    const won = result === 'victory';
    const stars = snapshot.starsEarned || 0;
    return (
      <section className={`battle-result-screen${won ? ' victory' : ' defeat'}`} role="dialog" aria-modal="true">
        <div className="battle-result-card">
          <div className="battle-result-kicker">
            {won ? 'MISSION COMPLETE' : 'MISSION FAILED'}
          </div>
          <h2>{won ? 'Area Secured' : 'Operator Down'}</h2>
          {won && stars > 0 && (
            <div className="sw-result-stars" aria-label={`${stars} out of 3 stars`}>
              {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
            </div>
          )}
          <p>
            {won
              ? `${snapshot.chapterName} · ${snapshot.stageName} cleared!`
              : 'Your tactical checkpoint is ready. Regroup and deploy again.'}
          </p>
          <div className="battle-result-stats">
            <span>Score <strong>{snapshot.score}</strong></span>
            <span>XP <strong>+{snapshot.rewardXp ?? 0}</strong></span>
            <span>Coins <strong>+{snapshot.rewardCoins ?? 0} 🪙</strong></span>
            {(snapshot.rewardGems || 0) > 0 && (
              <span>Gems <strong>+{snapshot.rewardGems} 💎</strong></span>
            )}
          </div>
          {snapshot.newlyUnlockedAchievements?.length > 0 && (
            <div className="sw-result-ach">
              🏆 Unlocked: {snapshot.newlyUnlockedAchievements.map((a) => a.name).join(', ')}
            </div>
          )}
          <div className="battle-result-actions">
            <button
              type="button"
              className="battle-primary-btn"
              onClick={won && snapshot.mode === 'campaign' && snapshot.stageId < TOTAL_STAGES ? onNext : onRestart}
            >
              {won && snapshot.mode === 'campaign' && snapshot.stageId < TOTAL_STAGES
                ? 'Next Mission →'
                : 'Play Again'}
            </button>
            <button type="button" className="battle-secondary-btn" onClick={onExit}>
              Return to Lobby
            </button>
          </div>
        </div>
      </section>
    );
  }

  const hpPct = Math.max(0, Math.min(100, ((snapshot.health || 0) / (snapshot.maxHealth || 100)) * 100));
  const shieldPct = Math.max(0, Math.min(100, ((snapshot.shield || 0) / (snapshot.maxShield || 60)) * 100));
  const staminaPct = Math.max(0, Math.min(100, combatStats?.stamina ?? 100));
  const unlockedWeapons = save?.unlockedWeapons || ['pistol', 'assault', 'shotgun'];
  const activeWeaponId = combatStats?.weaponId || save?.equippedWeaponId || 'assault';

  return (
    <>
      {!active && nearPortal && (
        <button
          type="button"
          className="sw-portal-prompt"
          onClick={onOpenPortal}
        >
          <span className="sw-portal-key">E</span>
          <span>Press E to Enter Battle Arena</span>
        </button>
      )}

      {active && (
        <div className="sw-battle-hud-layer" aria-label="Battle HUD">
          {/* Screen-Edge Damage Vignette Flash (Crimson HP / Cyan Shield) */}
          {(snapshot.damageFlashSeq || 0) > 0 && (
            <div
              key={`dmg-${snapshot.damageFlashSeq}`}
              className={`sw-damage-vignette ${snapshot.damageFlashType === 'shield' ? 'shield' : 'health'}`}
              aria-hidden="true"
            />
          )}

          {/* Center Tactical Crosshair + Hitmarker X Burst */}
          <div className={`sw-crosshair${combatStats?.reloading ? ' reloading' : ''}`} aria-hidden="true">
            <span className="ch-line top" />
            <span className="ch-line bottom" />
            <span className="ch-line left" />
            <span className="ch-line right" />
            <span className="ch-dot" />
            {(snapshot.hitMarkerSeq || 0) > 0 && (
              <span
                key={`hm-${snapshot.hitMarkerSeq}`}
                className={`sw-hitmarker${snapshot.hitMarkerKill ? ' kill' : ''}`}
              />
            )}
          </div>

          {/* Cinematic Wave / Boss Warning / Checkpoint Banner */}
          {snapshot.bannerText && (
            <div className={`sw-battle-banner ${snapshot.bannerKind || 'info'}`} role="status">
              <strong>{snapshot.bannerText}</strong>
              {snapshot.bannerSub && <span>{snapshot.bannerSub}</span>}
            </div>
          )}

          {/* Kill-Streak Combo Badge */}
          {snapshot.comboLabel && (
            <div key={`combo-${snapshot.comboCount}-${snapshot.killsInMatch}`} className="sw-combo-badge">
              {snapshot.comboLabel}
            </div>
          )}

          {/* Pickup & Beacon Toast */}
          {snapshot.pickupToast && (
            <div key={`pk-${snapshot.pickupToast}`} className="sw-pickup-toast">
              {snapshot.pickupToast}
            </div>
          )}

          {/* Top-Left Mission & Objective Card */}
          <section className="sw-hud-mission">
            <div className="sw-hud-kicker">
              {snapshot.chapterName} · {snapshot.difficultyLabel}
              {snapshot.maxWaves > 1 && snapshot.maxWaves < 100 ? ` · WAVE ${snapshot.wave}/${snapshot.maxWaves}` : ''}
              {snapshot.maxWaves >= 100 ? ` · WAVE ${snapshot.wave}` : ''}
            </div>
            <strong>{snapshot.stageName}</strong>
            <div className="sw-hud-obj">{snapshot.objective}</div>
            <div className="sw-hud-meta-row">
              <span>🎯 Hostiles: <b>{snapshot.remainingEnemies}</b></span>
              <span>⭐ Score: <b>{snapshot.score}</b></span>
              {snapshot.timeLeft > 0 && (
                <span className="sw-timer">⏱ {snapshot.timeLeft}s</span>
              )}
            </div>
          </section>

          {/* Top-Center Boss Health Bar */}
          {snapshot.bossMaxHealth > 0 && (
            <div className="sw-boss-hud">
              <div className="sw-boss-title">
                <span>👑 {snapshot.bossName || 'CHAPTER BOSS'}</span>
                <em>PHASE {snapshot.bossPhase || 1}</em>
              </div>
              <div className="sw-boss-track">
                <i style={{ width: `${(snapshot.bossHealth / snapshot.bossMaxHealth) * 100}%` }} />
              </div>
            </div>
          )}

          {/* Top-Right Tactical Mini-Map & Quick Controls */}
          <div className="sw-hud-topright">
            <div className="sw-hud-quickbtns">
              <button
                type="button"
                className="sw-hud-chip"
                onClick={onToggleCameraMode}
                title="Switch Third-Person (TPP) / First-Person (FPP) — Key V"
              >
                📷 {combatStats?.cameraMode === 'first' ? 'FPP' : 'TPP'}
              </button>
              <button
                type="button"
                className="sw-hud-chip"
                onClick={onTogglePause}
              >
                {snapshot.paused ? '▶ Resume' : '⏸ Pause'}
              </button>
            </div>
            <TacticalMiniMap radar={snapshot.radar} />
          </div>

          {/* Bottom-Left Vitals (Health, Shield, Stamina) */}
          <section className="sw-hud-vitals">
            <div className="sw-meter health">
              <span>HP</span>
              <div><i style={{ width: `${hpPct}%` }} /></div>
              <b>{snapshot.health}</b>
            </div>
            <div className="sw-meter shield">
              <span>SHIELD</span>
              <div><i style={{ width: `${shieldPct}%` }} /></div>
              <b>{snapshot.shield}</b>
            </div>
            <div className="sw-meter stamina">
              <span>STAMINA</span>
              <div><i style={{ width: `${staminaPct}%` }} /></div>
              <b>{staminaPct}</b>
            </div>
          </section>

          {/* Bottom-Center Weapon Hotbar (Keys 1-7) */}
          <div className="sw-weapon-hotbar" aria-label="Weapon slots">
            {WEAPON_LIST.filter((w) => unlockedWeapons.includes(w.id)).map((w) => (
              <button
                key={w.id}
                type="button"
                className={`sw-hotbar-slot${activeWeaponId === w.id ? ' active' : ''}`}
                style={{ '--w-color': w.color }}
                onClick={() => onEquipWeapon?.(w.id)}
                title={`${w.name} (Key ${w.slot})`}
              >
                <span className="sw-slot-key">{w.slot}</span>
                <span>{w.icon}</span>
                <small>{w.name.split(' ')[0]}</small>
              </button>
            ))}
          </div>

          {/* Bottom-Right Ammo & Reload */}
          <section className="sw-hud-ammo" onClick={onReload} role="button" tabIndex={0}>
            <span className="sw-ammo-weapon">{combatStats?.weaponName || 'Blaster'}</span>
            <div className="sw-ammo-readout">
              <strong>{combatStats?.reloading ? 'RELOAD' : combatStats?.ammo ?? 16}</strong>
              <span>/ {combatStats?.reserveAmmo >= 900 ? '∞' : combatStats?.reserveAmmo ?? 48}</span>
            </div>
            <small>[R] Reload · [V] Cam · [C] Crouch</small>
          </section>
        </div>
      )}

      {active && snapshot.paused && (
        <div className="battle-pause-overlay" role="dialog" aria-label="Battle paused">
          <div className="battle-pause-card">
            <span className="battle-result-kicker">TACTICAL PAUSE</span>
            <h2>Battle Paused</h2>
            <p>Mission progress &amp; checkpoint are safe.</p>
            <div className="battle-result-actions">
              <button type="button" className="battle-primary-btn" onClick={onTogglePause}>
                Resume Battle
              </button>
              <button type="button" className="battle-secondary-btn" onClick={onRestart}>
                Restart Mission
              </button>
              <button type="button" className="battle-secondary-btn" onClick={onExit}>
                Return to Lobby
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
