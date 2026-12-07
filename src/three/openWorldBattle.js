import * as THREE from 'three';
import { getDifficulty, getStageById } from '../game/openWorldCampaign';

const SAVE_KEY = 'homeweb.open-world-battle.v1';

function readProgress() {
  const fallback = {
    unlockedStage: 1,
    completedStages: {},
    difficulty: 'normal',
    xp: 0,
    coins: 0,
    level: 1,
    weaponLevel: 1,
    score: 0,
  };
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      unlockedStage: Math.max(1, Math.min(50, Number(parsed.unlockedStage) || 1)),
      completedStages: parsed.completedStages || {},
      weaponLevel: Math.max(1, Math.min(10, Number(parsed.weaponLevel) || 1)),
    };
  } catch {
    return fallback;
  }
}

function writeProgress(progress) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Storage may be disabled; the session remains playable in memory.
  }
}

function makeHealthBar() {
  const group = new THREE.Group();
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.12),
    new THREE.MeshBasicMaterial({ color: '#111827', transparent: true, opacity: 0.9, depthTest: false })
  );
  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.075),
    new THREE.MeshBasicMaterial({ color: '#4ade80', toneMapped: false, depthTest: false })
  );
  fill.position.z = 0.01;
  group.add(back, fill);
  group.userData.fill = fill;
  return group;
}

export function createOpenWorldBattle(scene, camera, playerController, worldAudio) {
  const root = new THREE.Group();
  root.name = 'IntegratedOpenWorldBattle';
  root.visible = false;
  scene.add(root);

  const enemyBodyMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    roughness: 0.5,
    metalness: 0.62,
  });
  const enemyHeadMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    roughness: 0.42,
    metalness: 0.72,
  });
  const enemyEyeMat = new THREE.MeshBasicMaterial({ color: '#fb7185', toneMapped: false });
  const bossBodyMat = new THREE.MeshStandardMaterial({
    color: '#4c1d95',
    emissive: new THREE.Color('#7c3aed'),
    emissiveIntensity: 0.32,
    roughness: 0.35,
    metalness: 0.7,
  });
  const bossEyeMat = new THREE.MeshBasicMaterial({ color: '#facc15', toneMapped: false });

  const groundSampler = { fn: () => 0.14 };
  const progress = readProgress();
  const state = {
    active: false,
    phase: 'idle',
    paused: false,
    stageId: progress.unlockedStage,
    difficulty: progress.difficulty,
    playerHealth: 100,
    playerMaxHealth: 100,
    playerShield: 60,
    playerMaxShield: 60,
    score: progress.score || 0,
    xp: progress.xp || 0,
    coins: progress.coins || 0,
    weaponLevel: progress.weaponLevel || 1,
    rewardXp: 0,
    rewardCoins: 0,
    remaining: 0,
    boss: null,
    lastSnapshotAt: 0,
  };
  const enemies = [];
  const pickups = [];
  const playerPos = new THREE.Vector3();
  const callbacks = {
    onUpdate: null,
    onResult: null,
  };

  const makeEnemy = (enemyIndex, isBoss, stage, difficulty, origin) => {
    const scale = isBoss ? 1.55 : 1;
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.82 * scale, 1.05 * scale, 0.58 * scale),
      isBoss ? bossBodyMat : enemyBodyMat
    );
    body.position.y = 0.78 * scale;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.62 * scale, 0.5 * scale, 0.55 * scale),
      isBoss ? bossBodyMat : enemyHeadMat
    );
    head.position.y = 1.58 * scale;
    const eye = new THREE.Mesh(
      new THREE.BoxGeometry(0.34 * scale, 0.09 * scale, 0.035 * scale),
      isBoss ? bossEyeMat : enemyEyeMat
    );
    eye.position.set(0, 1.62 * scale, 0.29 * scale);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.72 * scale, 0.2 * scale), isBoss ? bossBodyMat : enemyBodyMat);
    const armR = armL.clone();
    armL.position.set(-0.57 * scale, 0.76 * scale, 0);
    armR.position.set(0.57 * scale, 0.76 * scale, 0);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.23 * scale, 0.6 * scale, 0.25 * scale), isBoss ? bossBodyMat : enemyBodyMat);
    const legR = legL.clone();
    legL.position.set(-0.22 * scale, 0.05 * scale, 0);
    legR.position.set(0.22 * scale, 0.05 * scale, 0);
    group.add(body, head, eye, armL, armR, legL, legR);

    const bar = makeHealthBar();
    bar.position.y = isBoss ? 3.25 : 2.35;
    group.add(bar);

    const hp = Math.round((isBoss ? 520 + stage.chapter * 90 : 90 + stage.chapter * 18 + stage.stage * 8) * difficulty.health * (isBoss ? difficulty.boss : 1));
    const enemy = {
      id: `battle-enemy-${stage.id}-${enemyIndex}`,
      root: group,
      bar,
      isBoss,
      hp,
      maxHp: hp,
      speed: (isBoss ? 1.25 : 1.7 + stage.chapter * 0.08) * difficulty.speed,
      damage: (isBoss ? 14 + stage.chapter * 2 : 5 + stage.chapter * 0.7) * difficulty.damage,
      attackRange: isBoss ? 4.2 : 2.1,
      attackCooldown: 1.2 + enemyIndex * 0.08,
      attackTimer: 0.5 + enemyIndex * 0.17,
      phase: enemyIndex * 0.8,
      defeated: false,
      defeatTimer: 0,
      hitTimer: 0,
      target: null,
    };
    const angle = (enemyIndex / Math.max(1, stage.baseEnemies)) * Math.PI * 2 + 0.4;
    const radius = isBoss ? Math.min(stage.mapRadius * 0.65, 14) : 7 + (enemyIndex % 3) * 2.1;
    group.position.set(
      origin.x + Math.cos(angle) * radius,
      groundSampler.fn(origin.x, origin.z),
      origin.z + Math.sin(angle) * radius
    );
    group.scale.setScalar(scale);
    const target = {
      obj: group,
      entity: { isMounted: false },
      hp,
      maxHp: hp,
      hitRadius: isBoss ? 1.5 : 0.9,
      hitY: isBoss ? 1.4 : 0.95,
      lockY: isBoss ? 2.4 : 1.65,
      respawn: Infinity,
      battleOwned: true,
      onDefeat: () => {
        if (enemy.defeated) return;
        enemy.defeated = true;
        enemy.defeatTimer = 0.85;
        enemy.attackTimer = Infinity;
        state.score += isBoss ? 500 : 100;
        worldAudio?.playHit?.();
      },
    };
    enemy.target = target;
    root.add(group);
    enemies.push(enemy);
    return target;
  };

  const addPickup = (type, x, z, color) => {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.8,
        roughness: 0.3,
        metalness: 0.35,
      })
    );
    mesh.position.set(x, groundSampler.fn(x, z) + 0.7, z);
    root.add(mesh);
    pickups.push({ type, mesh, x, z, phase: pickups.length * 1.4, collected: false });
  };

  const clearStageObjects = () => {
    for (const enemy of enemies) root.remove(enemy.root);
    for (const pickup of pickups) {
      root.remove(pickup.mesh);
      pickup.mesh.geometry.dispose();
      pickup.mesh.material.dispose();
    }
    enemies.length = 0;
    pickups.length = 0;
    playerController.setBattleTargets?.([]);
  };

  const buildSnapshot = () => {
    const stage = getStageById(state.stageId);
    const living = enemies.filter((enemy) => !enemy.defeated && enemy.target.hp > 0);
    const boss = enemies.find((enemy) => enemy.isBoss && !enemy.defeated);
    return {
      active: state.active,
      phase: state.phase,
      chapter: stage.chapter,
      chapterName: `Chapter ${String(stage.chapter).padStart(2, '0')}`,
      stage: stage.stage,
      stageId: stage.id,
      stageName: stage.name,
      objective: stage.objective,
      difficulty: state.difficulty,
      difficultyLabel: getDifficulty(state.difficulty).label,
      health: Math.max(0, Math.round(state.playerHealth)),
      maxHealth: state.playerMaxHealth,
      shield: Math.max(0, Math.round(state.playerShield)),
      maxShield: state.playerMaxShield,
      score: state.score,
      xp: state.xp,
      coins: state.coins,
      remainingEnemies: living.length,
      bossHealth: boss ? Math.max(0, Math.round(boss.target.hp)) : 0,
      bossMaxHealth: boss ? boss.target.maxHp : 0,
      unlockedStage: progress.unlockedStage,
      level: progress.level,
      weaponLevel: state.weaponLevel,
      paused: state.paused,
      rewardXp: state.rewardXp,
      rewardCoins: state.rewardCoins,
    };
  };

  const emitSnapshot = (force = false) => {
    const now = performance.now();
    if (!force && now - state.lastSnapshotAt < 100) return;
    state.lastSnapshotAt = now;
    callbacks.onUpdate?.(buildSnapshot());
  };

  const finish = (result) => {
    if (!state.active || state.phase !== 'active' || state.paused) return;
    state.phase = result;
    state.active = false;
    state.paused = false;
    playerController.setBattleFrozen?.(true);
    if (result === 'victory') {
      const stage = getStageById(state.stageId);
      progress.completedStages[stage.id] = true;
      progress.unlockedStage = Math.max(progress.unlockedStage, Math.min(50, stage.id + 1));
      progress.xp += stage.rewardXp;
      progress.coins += stage.rewardCoins;
      state.rewardXp = stage.rewardXp;
      state.rewardCoins = stage.rewardCoins;
      progress.score = state.score;
      progress.level = Math.max(1, Math.floor(progress.xp / 500) + 1);
      progress.weaponLevel = Math.max(progress.weaponLevel || 1, 1 + Math.floor(stage.id / 5));
      state.xp = progress.xp;
      state.coins = progress.coins;
      state.weaponLevel = progress.weaponLevel;
      writeProgress(progress);
    }
    emitSnapshot(true);
    callbacks.onResult?.({ result, snapshot: buildSnapshot() });
  };

  const start = ({ stageId = progress.unlockedStage, difficulty = progress.difficulty } = {}) => {
    clearStageObjects();
    const stage = getStageById(Math.min(progress.unlockedStage, stageId));
    const difficultyData = getDifficulty(difficulty);
    state.stageId = stage.id;
    state.difficulty = difficultyData.key;
    progress.difficulty = difficultyData.key;
    state.active = true;
    state.phase = 'active';
    state.paused = false;
    state.playerHealth = 100;
    state.playerShield = 60;
    state.score = 0;
    state.rewardXp = 0;
    state.rewardCoins = 0;
    state.lastSnapshotAt = 0;
    root.visible = true;
    playerController.setBattleFrozen?.(false);
    playerController.setWeaponLevel?.(progress.weaponLevel);
    playerController.resetCombatStats?.();
    const origin = playerController.getAvatarPosition?.(new THREE.Vector3()) || new THREE.Vector3(0, 0.14, 6.2);
    const enemyCount = Math.max(3, Math.round(stage.baseEnemies * difficultyData.count));
    const targets = [];
    for (let i = 0; i < enemyCount; i += 1) {
      targets.push(makeEnemy(i, false, stage, difficultyData, origin));
    }
    if (stage.isBoss) {
      targets.push(makeEnemy(enemyCount, true, stage, difficultyData, origin));
    }
    addPickup('health', origin.x - 4.5, origin.z + 2.4, '#4ade80');
    addPickup('ammo', origin.x + 4.5, origin.z - 2.2, '#facc15');
    playerController.setBattleTargets?.(targets);
    emitSnapshot(true);
  };

  const update = ({ dt, t }) => {
    if (!state.active || state.phase !== 'active' || state.paused) return;
    const currentPlayer = playerController.getAvatarPosition?.(playerPos);
    if (!currentPlayer) return;

    for (const enemy of enemies) {
      const ratio = THREE.MathUtils.clamp(enemy.target.hp / enemy.target.maxHp, 0, 1);
      enemy.bar.userData.fill.scale.x = ratio;
      enemy.bar.userData.fill.position.x = -(1 - ratio) * 0.525;
      enemy.bar.quaternion.copy(camera.quaternion);
      enemy.bar.visible = !enemy.defeated && enemy.target.hp > 0;

      if (enemy.defeated) {
        enemy.defeatTimer -= dt;
        enemy.root.position.y += dt * 0.8;
        enemy.root.scale.multiplyScalar(Math.max(0.94, 1 - dt * 0.8));
        if (enemy.defeatTimer <= 0) enemy.root.visible = false;
        continue;
      }

      enemy.hitTimer = Math.max(0, enemy.hitTimer - dt);
      const dx = currentPlayer.x - enemy.root.position.x;
      const dz = currentPlayer.z - enemy.root.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance > enemy.attackRange) {
        const inv = distance > 0.001 ? 1 / distance : 0;
        enemy.root.position.x += dx * inv * enemy.speed * dt;
        enemy.root.position.z += dz * inv * enemy.speed * dt;
        enemy.root.position.y += (groundSampler.fn(enemy.root.position.x, enemy.root.position.z) - enemy.root.position.y) * (1 - Math.exp(-12 * dt));
        enemy.root.rotation.y = Math.atan2(dx, dz);
      } else {
        enemy.attackTimer -= dt;
        enemy.root.rotation.y = Math.atan2(dx, dz);
        if (enemy.attackTimer <= 0) {
          enemy.attackTimer = enemy.isBoss ? 1.1 : 1.45;
          const shieldDamage = Math.min(state.playerShield, enemy.damage * 0.7);
          state.playerShield -= shieldDamage;
          state.playerHealth -= enemy.damage - shieldDamage;
          enemy.hitTimer = 0.18;
          worldAudio?.playHit?.();
          if (state.playerHealth <= 0) {
            state.playerHealth = 0;
            finish('defeat');
            break;
          }
        }
      }
      enemy.root.position.y += Math.sin(t * 5 + enemy.phase) * 0.002;
      enemy.root.scale.x = enemy.hitTimer > 0 ? 1.08 : 1;
    }

    for (const pickup of pickups) {
      if (pickup.collected) continue;
      pickup.mesh.rotation.y = t * 1.8;
      pickup.mesh.position.y = groundSampler.fn(pickup.x, pickup.z) + 0.65 + Math.sin(t * 2.5 + pickup.phase) * 0.12;
      if (Math.hypot(currentPlayer.x - pickup.x, currentPlayer.z - pickup.z) < 1.5) {
        pickup.collected = true;
        pickup.mesh.visible = false;
        if (pickup.type === 'health') {
          state.playerHealth = Math.min(state.playerMaxHealth, state.playerHealth + 30);
          state.playerShield = Math.min(state.playerMaxShield, state.playerShield + 20);
        } else {
          playerController.addAmmo?.(12);
        }
      }
    }

    const living = enemies.some((enemy) => !enemy.defeated && enemy.target.hp > 0);
    if (!living) finish('victory');
    else emitSnapshot();
  };

  return {
    root,
    setGroundSampler(fn) {
      groundSampler.fn = fn || groundSampler.fn;
    },
    setCallbacks(next) {
      callbacks.onUpdate = next?.onUpdate || null;
      callbacks.onResult = next?.onResult || null;
    },
    setActive(isActive) {
      if (isActive) {
        if (!state.active && state.phase !== 'active') start();
      } else {
        state.active = false;
        state.phase = 'idle';
        state.paused = false;
        root.visible = false;
        clearStageObjects();
        playerController.setBattleFrozen?.(false);
      }
    },
    setPaused(isPaused) {
      if (!state.active || state.phase !== 'active') return;
      state.paused = Boolean(isPaused);
      playerController.setBattleFrozen?.(state.paused);
      emitSnapshot(true);
    },
    togglePause() {
      if (!state.active || state.phase !== 'active') return;
      state.paused = !state.paused;
      playerController.setBattleFrozen?.(state.paused);
      emitSnapshot(true);
    },
    start,
    restart() {
      start({ stageId: state.stageId, difficulty: state.difficulty });
    },
    nextStage() {
      const next = Math.min(50, Math.max(state.stageId + 1, progress.unlockedStage));
      start({ stageId: next, difficulty: state.difficulty });
    },
    setDifficulty(key) {
      state.difficulty = getDifficulty(key).key;
      progress.difficulty = state.difficulty;
      writeProgress(progress);
    },
    update,
    getSnapshot: buildSnapshot,
    dispose() {
      clearStageObjects();
      scene.remove(root);
      enemyBodyMat.dispose();
      enemyHeadMat.dispose();
      enemyEyeMat.dispose();
      bossBodyMat.dispose();
      bossEyeMat.dispose();
    },
  };
}
