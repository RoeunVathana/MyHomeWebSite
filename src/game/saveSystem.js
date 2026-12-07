import { TOTAL_STAGES } from './openWorldCampaign';
import { ACHIEVEMENTS, SKINS_BY_ID, WEAPONS_BY_ID, getWeaponStats } from './weaponsConfig';

const SAVE_KEY = 'homeweb.shadow_warfare.save.v2';
const LEGACY_SAVE_KEY = 'homeweb.open-world-battle.v1';

export function createDefaultSave() {
  return {
    version: 2,
    xp: 0,
    level: 1,
    coins: 80,
    gems: 2,
    difficulty: 'normal',
    lastMode: 'campaign',
    unlockedStage: 1,
    completedStages: {}, // { [stageId]: { stars: 1..3, bestScore: number } }
    unlockedWeapons: ['pistol', 'assault', 'shotgun'],
    weaponLevels: {
      pistol: 1,
      assault: 1,
      shotgun: 1,
    },
    equippedWeaponId: 'assault',
    unlockedSkins: ['cyber-default'],
    equippedSkinId: 'cyber-default',
    claimedAchievements: {},
    stats: {
      totalKills: 0,
      bossesDefeated: 0,
      bestSurvivalWave: 0,
      bestEndlessScore: 0,
      missionsCleared: 0,
    },
  };
}

export function loadSaveData() {
  const base = createDefaultSave();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeSave(parsed, base);
    }
    // Migrate from v1 open-world-battle save if present
    const legacyRaw = window.localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const completed = {};
      for (const key of Object.keys(legacy.completedStages || {})) {
        const id = Number(key);
        if (id >= 1 && id <= TOTAL_STAGES) {
          completed[id] = { stars: 2, bestScore: legacy.score || 300 };
        }
      }
      const migrated = normalizeSave(
        {
          ...base,
          xp: Number(legacy.xp) || 0,
          coins: Math.max(base.coins, Number(legacy.coins) || 0),
          level: Math.max(1, Number(legacy.level) || 1),
          difficulty: legacy.difficulty || 'normal',
          unlockedStage: Math.max(1, Math.min(TOTAL_STAGES, Number(legacy.unlockedStage) || 1)),
          completedStages: completed,
        },
        base
      );
      persistSaveData(migrated);
      return migrated;
    }
  } catch {
    // LocalStorage may be blocked in private browsing
  }
  return base;
}

function normalizeSave(parsed, base) {
  const unlockedWeapons = Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length > 0
    ? Array.from(new Set(['pistol', 'assault', 'shotgun', ...parsed.unlockedWeapons.filter((id) => WEAPONS_BY_ID[id])]))
    : base.unlockedWeapons;

  const unlockedSkins = Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
    ? Array.from(new Set(['cyber-default', ...parsed.unlockedSkins.filter((id) => SKINS_BY_ID[id])]))
    : base.unlockedSkins;

  const equippedWeaponId = unlockedWeapons.includes(parsed.equippedWeaponId)
    ? parsed.equippedWeaponId
    : 'assault';

  const equippedSkinId = unlockedSkins.includes(parsed.equippedSkinId)
    ? parsed.equippedSkinId
    : 'cyber-default';

  const xp = Math.max(0, Number(parsed.xp) || 0);
  return {
    ...base,
    ...parsed,
    version: 2,
    xp,
    level: Math.max(1, Math.floor(xp / 450) + 1),
    coins: Math.max(0, Number(parsed.coins) || 0),
    gems: Math.max(0, Number(parsed.gems) || 0),
    unlockedStage: Math.max(1, Math.min(TOTAL_STAGES, Number(parsed.unlockedStage) || 1)),
    completedStages: parsed.completedStages && typeof parsed.completedStages === 'object' ? parsed.completedStages : {},
    unlockedWeapons,
    weaponLevels: { ...base.weaponLevels, ...(parsed.weaponLevels || {}) },
    equippedWeaponId,
    unlockedSkins,
    equippedSkinId,
    claimedAchievements: parsed.claimedAchievements && typeof parsed.claimedAchievements === 'object' ? parsed.claimedAchievements : {},
    stats: { ...base.stats, ...(parsed.stats || {}) },
  };
}

export function persistSaveData(save) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function evaluateAchievements(save) {
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (save.claimedAchievements[ach.id]) continue;
    if (ach.check(save)) {
      save.claimedAchievements[ach.id] = true;
      save.coins += ach.rewardCoins;
      save.gems += ach.rewardGems;
      newlyUnlocked.push(ach);
    }
  }
  return newlyUnlocked;
}

export function purchaseOrUpgradeWeapon(save, weaponId) {
  const weapon = WEAPONS_BY_ID[weaponId];
  if (!weapon) return { ok: false, reason: 'Unknown weapon' };
  const owned = save.unlockedWeapons.includes(weaponId);

  if (!owned) {
    if (save.coins < weapon.unlockCoins || save.gems < weapon.unlockGems) {
      return { ok: false, reason: 'Not enough Coins or Gems' };
    }
    save.coins -= weapon.unlockCoins;
    save.gems -= weapon.unlockGems;
    save.unlockedWeapons = [...save.unlockedWeapons, weaponId];
    save.weaponLevels[weaponId] = 1;
    save.equippedWeaponId = weaponId;
    evaluateAchievements(save);
    persistSaveData(save);
    return { ok: true, action: 'unlocked', save };
  }

  const stats = getWeaponStats(weaponId, save.weaponLevels[weaponId] || 1);
  if (stats.level >= stats.maxLevel) {
    return { ok: false, reason: 'Already at Max Level' };
  }
  if (save.coins < stats.nextUpgradeCoins) {
    return { ok: false, reason: 'Not enough Coins' };
  }
  save.coins -= stats.nextUpgradeCoins;
  save.weaponLevels[weaponId] = stats.level + 1;
  persistSaveData(save);
  return { ok: true, action: 'upgraded', save };
}

export function purchaseOrEquipSkin(save, skinId) {
  const skin = SKINS_BY_ID[skinId];
  if (!skin) return { ok: false, reason: 'Unknown skin' };
  const owned = save.unlockedSkins.includes(skinId);
  if (!owned) {
    if (save.coins < skin.unlockCoins || save.gems < skin.unlockGems) {
      return { ok: false, reason: 'Not enough Coins or Gems' };
    }
    save.coins -= skin.unlockCoins;
    save.gems -= skin.unlockGems;
    save.unlockedSkins = [...save.unlockedSkins, skinId];
  }
  save.equippedSkinId = skinId;
  persistSaveData(save);
  return { ok: true, save };
}
