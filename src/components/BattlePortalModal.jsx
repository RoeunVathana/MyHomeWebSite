import { useState } from 'react';
import {
  CHAPTERS,
  DIFFICULTIES,
  GAME_MODES,
} from '../game/openWorldCampaign';
import {
  ACHIEVEMENTS,
  CHARACTER_SKINS,
  WEAPON_LIST,
  getWeaponStats,
} from '../game/weaponsConfig';

const CHAPTER_ICONS = ['🎯', '🏘️', '⚡', '🏜️', '🏙️', '🧪', '🏰', '👑'];

export default function BattlePortalModal({
  open,
  save,
  difficulty,
  onDifficultyChange,
  onClose,
  onDeploy,
  onEquipWeapon,
  onBuyOrUpgradeWeapon,
  onBuyOrEquipSkin,
}) {
  const [tab, setTab] = useState('campaign');
  const [selectedMode, setSelectedMode] = useState(save?.lastMode || 'campaign');
  const [selectedChapterIdx, setSelectedChapterIdx] = useState(() =>
    Math.min(7, Math.floor(((save?.unlockedStage || 1) - 1) / 5))
  );
  const [selectedStageId, setSelectedStageId] = useState(save?.unlockedStage || 1);
  const [shopNotice, setShopNotice] = useState('');

  if (!open || !save) return null;

  const chapter = CHAPTERS[selectedChapterIdx] || CHAPTERS[0];
  const diffData = DIFFICULTIES[difficulty] || DIFFICULTIES.normal;
  const xpIntoLevel = save.xp % 450;
  const xpPct = Math.min(100, Math.round((xpIntoLevel / 450) * 100));

  const chapterClearedCount = chapter.stages.filter((s) =>
    Boolean(save.completedStages?.[s.id])
  ).length;
  const chapterStars = chapter.stages.reduce(
    (sum, s) => sum + (save.completedStages?.[s.id]?.stars || 0),
    0
  );

  const activeStage =
    selectedMode === 'training'
      ? CHAPTERS[0].stages[0]
      : selectedMode === 'boss'
        ? chapter.stages[4]
        : chapter.stages.find((s) => s.id === selectedStageId) || chapter.stages[0];

  const handleWeaponAction = (weaponId) => {
    const owned = save.unlockedWeapons.includes(weaponId);
    const res = onBuyOrUpgradeWeapon?.(weaponId);
    if (res && !res.ok) {
      setShopNotice(res.reason || 'Insufficient funds');
      setTimeout(() => setShopNotice(''), 2200);
    } else if (owned) {
      setShopNotice('✨ Weapon upgraded!');
      setTimeout(() => setShopNotice(''), 1800);
    } else {
      setShopNotice('⚡ Weapon unlocked & equipped!');
      setTimeout(() => setShopNotice(''), 1800);
    }
  };

  const handleSkinAction = (skinId) => {
    const res = onBuyOrEquipSkin?.(skinId);
    if (res && !res.ok) {
      setShopNotice(res.reason || 'Insufficient funds');
      setTimeout(() => setShopNotice(''), 2200);
    } else {
      setShopNotice('🧥 Character skin equipped!');
      setTimeout(() => setShopNotice(''), 1600);
    }
  };

  const handleDeploy = () => {
    onDeploy?.({
      mode: selectedMode,
      stageId: activeStage.id,
      difficulty,
    });
  };

  return (
    <div className="sw-modal-backdrop" role="dialog" aria-modal="true" aria-label="Shadow Warfare Battle Arena">
      <div className="sw-modal-shell sw-v2">
        <div className="sw-top-beam" aria-hidden="true" />

        <header className="sw-modal-header">
          <div className="sw-brand">
            <span className="sw-kicker">SHADOW WARFARE · BATTLE PORTAL</span>
            <h2>Open-World Battle Arena</h2>
          </div>

          <div className="sw-profile-strip">
            <div className="sw-level-badge">
              <span className="sw-lvl-pill">LVL {save.level}</span>
              <div className="sw-xp-bar"><i style={{ width: `${xpPct}%` }} /></div>
              <small>{xpPct}%</small>
            </div>
            <div className="sw-currency">🪙 <strong>{save.coins}</strong></div>
            <div className="sw-currency gems">💎 <strong>{save.gems}</strong></div>
            <button type="button" className="sw-close-btn" onClick={onClose} aria-label="Close Battle Portal">
              ×
            </button>
          </div>
        </header>

        <nav className="sw-tabs" role="tablist">
          {[
            { id: 'campaign', label: '⚔ Campaign & Modes' },
            { id: 'armory', label: '🔫 Weapon Armory' },
            { id: 'skins', label: '🧥 Character Skins' },
            { id: 'achievements', label: '🏆 Achievements' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`sw-tab-btn${tab === item.id ? ' active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {shopNotice && <div className="sw-shop-notice">{shopNotice}</div>}

        <div className="sw-modal-body">
          {tab === 'campaign' && (
            <div className="sw-campaign-layout">
              <div className="sw-modes-row">
                {GAME_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`sw-mode-card${selectedMode === m.id ? ' active' : ''}`}
                    style={{ '--mode-accent': m.accent }}
                    onClick={() => setSelectedMode(m.id)}
                  >
                    <span className="sw-mode-orb">{m.icon}</span>
                    <strong>{m.name}</strong>
                    <small>{m.tagline}</small>
                  </button>
                ))}
              </div>

              <div className="sw-diff-row">
                <span className="sw-section-label">DIFFICULTY</span>
                <div className="sw-diff-pills">
                  {Object.values(DIFFICULTIES).map((d) => (
                    <button
                      key={d.key}
                      type="button"
                      className={`sw-diff-pill${difficulty === d.key ? ' active' : ''}`}
                      style={{ '--diff-color': d.color }}
                      onClick={() => onDifficultyChange?.(d.key)}
                    >
                      <span className="sw-diff-dot" />
                      {d.label}
                    </button>
                  ))}
                </div>
                <span className="sw-diff-mult" style={{ color: diffData.color }}>
                  Rewards ×{diffData.rewardMult.toFixed(2)}
                </span>
              </div>

              <div className="sw-chapters-grid">
                <div className="sw-chapter-col">
                  <span className="sw-section-label">8 CAMPAIGN CHAPTERS</span>
                  <div className="sw-chapter-list">
                    {CHAPTERS.map((ch, idx) => {
                      const chStartId = idx * 5 + 1;
                      const unlocked =
                        selectedMode !== 'campaign' || save.unlockedStage >= chStartId;
                      const cleared = ch.stages.filter((s) =>
                        Boolean(save.completedStages?.[s.id])
                      ).length;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          className={`sw-chapter-item${selectedChapterIdx === idx ? ' active' : ''}${!unlocked ? ' locked' : ''}`}
                          style={{ '--ch-accent': ch.accent }}
                          onClick={() => {
                            setSelectedChapterIdx(idx);
                            if (unlocked) {
                              const firstPlayable =
                                ch.stages.find((s) => s.id === save.unlockedStage)?.id ||
                                ch.stages[0].id;
                              setSelectedStageId(firstPlayable);
                            }
                          }}
                        >
                          <span className="sw-ch-icon">{CHAPTER_ICONS[idx]}</span>
                          <span className="sw-ch-copy">
                            <strong>
                              <em className="sw-ch-tag">CH {String(ch.id).padStart(2, '0')}</em> {ch.name}
                            </strong>
                            <small>{ch.subtitle}</small>
                          </span>
                          <span className="sw-ch-lock">
                            {unlocked ? `${cleared}/5` : '🔒'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sw-missions-panel">
                  <div
                    className="sw-chapter-hero"
                    style={{ '--ch-accent': chapter.accent }}
                  >
                    <div className="sw-chapter-hero-left">
                      <span className="sw-chapter-hero-icon">{CHAPTER_ICONS[selectedChapterIdx]}</span>
                      <div>
                        <span className="sw-section-label">
                          CHAPTER {chapter.id} · {chapter.theme.label.toUpperCase()}
                        </span>
                        <h3>{chapter.name}</h3>
                        <p>{chapter.subtitle}</p>
                      </div>
                    </div>
                    <div className="sw-chapter-hero-right">
                      <span className="sw-boss-chip">👑 {chapter.bossName}</span>
                      <div className="sw-chapter-progress">
                        <span>{chapterClearedCount}/5 Cleared · ★ {chapterStars}/15</span>
                        <div className="sw-ch-prog-track">
                          <i style={{ width: `${(chapterClearedCount / 5) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="sw-mission-cards">
                    {chapter.stages.map((st) => {
                      const unlocked =
                        selectedMode !== 'campaign' || save.unlockedStage >= st.id;
                      const record = save.completedStages?.[st.id];
                      const stars = record?.stars || 0;
                      const isSelected = activeStage.id === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          disabled={!unlocked}
                          className={`sw-mission-card${isSelected ? ' active' : ''}${st.isBoss ? ' boss' : ''}`}
                          onClick={() => setSelectedStageId(st.id)}
                        >
                          <div className="sw-mission-top">
                            <span className="sw-mission-badge">
                              {st.isBoss ? '👑 BOSS' : `M${st.stage}`}
                            </span>
                            <span className="sw-stars">
                              {stars > 0
                                ? '★'.repeat(stars) + '☆'.repeat(3 - stars)
                                : unlocked
                                  ? 'READY'
                                  : '🔒'}
                            </span>
                          </div>
                          <strong className="sw-mission-name">{st.name}</strong>
                          <p>{st.objective}</p>
                          <div className="sw-mission-rewards">
                            <span>+{st.rewardXp} XP</span>
                            <span>+{st.rewardCoins} 🪙</span>
                            {st.rewardGems > 0 && <span>+{st.rewardGems} 💎</span>}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Sleek Selected Mission Briefing Strip */}
                  <div className="sw-mission-briefing" style={{ '--ch-accent': chapter.accent }}>
                    <div className="sw-briefing-left">
                      <span className="sw-section-label">SELECTED DEPLOYMENT BRIEFING</span>
                      <strong>
                        {activeStage.isBoss ? '👑 ' : '⚔ '}
                        {activeStage.name}
                      </strong>
                      <small>{activeStage.objective}</small>
                    </div>
                    <div className="sw-briefing-stats">
                      <div><span>WAVES</span><b>{selectedMode === 'survival' || selectedMode === 'endless' ? '∞' : activeStage.waves}</b></div>
                      <div><span>HOSTILES</span><b>{Math.round(activeStage.baseEnemies * diffData.count)}+</b></div>
                      <div><span>REWARD</span><b>+{Math.round(activeStage.rewardCoins * diffData.rewardMult)} 🪙</b></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'armory' && (
            <div className="sw-armory-grid">
              {WEAPON_LIST.map((w) => {
                const owned = save.unlockedWeapons.includes(w.id);
                const level = save.weaponLevels[w.id] || 1;
                const stats = getWeaponStats(w.id, level);
                const equipped = save.equippedWeaponId === w.id;
                const dmgPct = Math.min(100, Math.round((stats.damage * stats.pellets) / 1.4));
                const magPct = Math.min(100, Math.round((stats.magSize / 42) * 100));
                const ratePct = Math.min(100, Math.round((1 - Math.min(0.75, stats.fireCooldown)) * 115));
                return (
                  <div
                    key={w.id}
                    className={`sw-weapon-card${equipped ? ' equipped' : ''}`}
                    style={{ '--w-color': w.color }}
                  >
                    <div className="sw-weapon-head">
                      <span className="sw-weapon-orb">{w.icon}</span>
                      <div>
                        <span className="sw-weapon-cat">Slot {w.slot} · {w.category}</span>
                        <h4>{w.name}</h4>
                      </div>
                      {owned && <span className="sw-weapon-lvl">Lv.{level}/{w.maxLevel}</span>}
                    </div>
                    <p className="sw-weapon-desc">{w.description}</p>
                    <div className="sw-stat-bars">
                      <div className="sw-stat-line">
                        <span>DMG</span>
                        <div><i style={{ width: `${dmgPct}%` }} /></div>
                        <b>{stats.damage}{stats.pellets > 1 ? `×${stats.pellets}` : ''}</b>
                      </div>
                      <div className="sw-stat-line">
                        <span>RATE</span>
                        <div><i style={{ width: `${ratePct}%` }} /></div>
                        <b>{Math.round(1 / stats.fireCooldown)}/s</b>
                      </div>
                      <div className="sw-stat-line">
                        <span>MAG</span>
                        <div><i style={{ width: `${magPct}%` }} /></div>
                        <b>{stats.magSize}</b>
                      </div>
                    </div>
                    <div className="sw-weapon-actions">
                      {owned ? (
                        <>
                          <button
                            type="button"
                            className={`sw-btn-small${equipped ? ' active' : ''}`}
                            onClick={() => onEquipWeapon?.(w.id)}
                          >
                            {equipped ? '✓ Equipped' : 'Equip'}
                          </button>
                          {stats.level < stats.maxLevel && (
                            <button
                              type="button"
                              className="sw-btn-upgrade"
                              onClick={() => handleWeaponAction(w.id)}
                            >
                              Upgrade · {stats.nextUpgradeCoins} 🪙
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          className="sw-btn-upgrade"
                          onClick={() => handleWeaponAction(w.id)}
                        >
                          Unlock · {w.unlockCoins} 🪙 {w.unlockGems > 0 ? `+ ${w.unlockGems} 💎` : ''}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'skins' && (
            <div className="sw-skins-grid">
              {CHARACTER_SKINS.map((skin) => {
                const owned = save.unlockedSkins.includes(skin.id);
                const equipped = save.equippedSkinId === skin.id;
                return (
                  <div
                    key={skin.id}
                    className={`sw-skin-card${equipped ? ' equipped' : ''}`}
                    style={{ '--skin-neon': skin.neon, '--skin-accent': skin.accent }}
                  >
                    <div className="sw-skin-preview">
                      <div className="sw-skin-avatar" style={{ background: skin.jacket, borderColor: skin.neon }}>
                        <span className="sw-skin-visor" style={{ background: skin.neon, boxShadow: `0 0 14px ${skin.neon}` }} />
                        <span className="sw-skin-chest" style={{ background: skin.accent }} />
                      </div>
                      <div className="sw-skin-swatch-col">
                        <span style={{ background: skin.jacket }} />
                        <span style={{ background: skin.neon }} />
                        <span style={{ background: skin.accent }} />
                      </div>
                    </div>
                    <h4>{skin.name}</h4>
                    <button
                      type="button"
                      className={equipped ? 'sw-btn-small active' : 'sw-btn-upgrade'}
                      onClick={() => handleSkinAction(skin.id)}
                    >
                      {equipped
                        ? '✓ Equipped'
                        : owned
                          ? 'Equip Skin'
                          : `Unlock · ${skin.unlockCoins} 🪙${skin.unlockGems > 0 ? ` + ${skin.unlockGems} 💎` : ''}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'achievements' && (
            <div className="sw-ach-grid">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = Boolean(save.claimedAchievements?.[ach.id]);
                return (
                  <div key={ach.id} className={`sw-ach-card${unlocked ? ' unlocked' : ''}`}>
                    <span className="sw-ach-orb">{unlocked ? '🏆' : '🔒'}</span>
                    <div>
                      <h4>{ach.name}</h4>
                      <p>{ach.desc}</p>
                    </div>
                    <span className="sw-ach-reward">
                      +{ach.rewardCoins} 🪙 +{ach.rewardGems} 💎
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <footer className="sw-modal-footer">
          <div className="sw-footer-meta">
            <span>🎯 Kills: <strong>{save.stats?.totalKills || 0}</strong></span>
            <span>👑 Bosses: <strong>{save.stats?.bossesDefeated || 0}</strong></span>
            <span>🛡️ Best Wave: <strong>{save.stats?.bestSurvivalWave || 0}</strong></span>
          </div>
          <div className="sw-footer-actions">
            <button type="button" className="battle-secondary-btn" onClick={onClose}>
              Stay in Lobby
            </button>
            <button type="button" className="battle-primary-btn sw-deploy-cta" onClick={handleDeploy}>
              Deploy {GAME_MODES.find((m) => m.id === selectedMode)?.name} ⚔
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
