import { DIFFICULTIES } from '../game/openWorldCampaign';

export default function OpenWorldBattleUi({
  active,
  showLauncher,
  result,
  snapshot,
  difficulty,
  onDifficultyChange,
  onStart,
  onRestart,
  onNext,
  onExit,
  onTogglePause,
}) {
  if (result) {
    const won = result === 'victory';
    return (
      <section className={`battle-result-screen${won ? ' victory' : ' defeat'}`} role="dialog" aria-modal="true">
        <div className="battle-result-card">
          <div className="battle-result-kicker">{won ? 'MISSION COMPLETE' : 'MISSION FAILED'}</div>
          <h2>{won ? 'Area Secured' : 'Operator Down'}</h2>
          <p>
            {won
              ? `Chapter ${snapshot.chapter} · Stage ${snapshot.stage} cleared.`
              : 'Your checkpoint is ready. Re-enter the world and try again.'}
          </p>
          <div className="battle-result-stats">
            <span>Score <strong>{snapshot.score}</strong></span>
            <span>XP <strong>+{won ? snapshot.rewardXp ?? 0 : 0}</strong></span>
            <span>Coins <strong>+{won ? snapshot.rewardCoins ?? 0 : 0}</strong></span>
          </div>
          <div className="battle-result-actions">
            <button type="button" className="battle-primary-btn" onClick={won && snapshot.stageId < 50 ? onNext : onRestart}>
              {won && snapshot.stageId < 50 ? 'Next Stage →' : 'Restart Stage'}
            </button>
            <button type="button" className="battle-secondary-btn" onClick={onExit}>
              Return to Lobby
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {showLauncher && (
        <section className="battle-launch-card" aria-label="Start integrated battle">
          <div className="battle-launch-copy">
            <span className="battle-launch-kicker">OPEN-WORLD COMBAT</span>
            <strong>Start Battle</strong>
            <span>Defend the existing 3D world through 10 chapters.</span>
          </div>
          <label className="battle-difficulty-select">
            <span>Difficulty</span>
            <select value={difficulty} onChange={(event) => onDifficultyChange(event.target.value)}>
              {Object.values(DIFFICULTIES).map((item) => (
                <option key={item.key} value={item.key}>{item.label}</option>
              ))}
            </select>
          </label>
          <button type="button" className="battle-primary-btn" onClick={onStart}>
            Start Battle ⚔
          </button>
        </section>
      )}

      {active && (
        <section className="battle-hud" aria-label="Battle status">
          <div className="battle-hud-topline">
            <div>
              <span className="battle-hud-kicker">{snapshot.chapterName}</span>
              <strong>Stage {snapshot.stage} · {snapshot.stageName}</strong>
            </div>
            <button type="button" className="battle-pause-btn" onClick={onTogglePause}>
              {snapshot.paused ? 'Resume' : 'Pause'}
            </button>
          </div>
          <div className="battle-hud-grid">
            <div className="battle-meter health"><span>HP</span><div><i style={{ width: `${(snapshot.health / snapshot.maxHealth) * 100}%` }} /></div><b>{snapshot.health}</b></div>
            <div className="battle-meter shield"><span>SHIELD</span><div><i style={{ width: `${(snapshot.shield / snapshot.maxShield) * 100}%` }} /></div><b>{snapshot.shield}</b></div>
            <div className="battle-ammo"><span>AMMO</span><strong>{snapshot.ammo ?? '—'}</strong></div>
            <div className="battle-enemies"><span>HOSTILES</span><strong>{snapshot.remainingEnemies}</strong></div>
          </div>
          <div className="battle-objective"><span>OBJECTIVE</span><strong>{snapshot.objective}</strong><em>{snapshot.difficultyLabel}</em></div>
          {snapshot.bossMaxHealth > 0 && (
            <div className="battle-boss-bar"><span>BOSS · {snapshot.stageName}</span><div><i style={{ width: `${(snapshot.bossHealth / snapshot.bossMaxHealth) * 100}%` }} /></div></div>
          )}
        </section>
      )}
      {active && snapshot.paused && (
        <div className="battle-pause-overlay" role="dialog" aria-label="Battle paused">
          <div className="battle-pause-card">
            <span className="battle-result-kicker">TACTICAL PAUSE</span>
            <h2>Battle Paused</h2>
            <p>Resume when you are ready to continue the fight.</p>
            <button type="button" className="battle-primary-btn" onClick={onTogglePause}>Resume Battle</button>
          </div>
        </div>
      )}
    </>
  );
}
