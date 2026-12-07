import * as THREE from 'three';
import {
  TOTAL_STAGES,
  getDifficulty,
  getStageById,
} from '../game/openWorldCampaign';
import {
  SKINS_BY_ID,
  WEAPON_LIST,
  getWeaponStats,
} from '../game/weaponsConfig';
import {
  evaluateAchievements,
  loadSaveData,
  persistSaveData,
  purchaseOrEquipSkin,
  purchaseOrUpgradeWeapon,
} from '../game/saveSystem';
import { ARENA_ORIGIN, createBattleArenaBuilder } from './battleArenaBuilder';

const ENEMY_ARCHETYPES = {
  basic: {
    label: 'Trooper',
    color: '#334155',
    headColor: '#64748b',
    eyeColor: '#fb7185',
    scale: 1.0,
    hpMult: 1.0,
    speedMult: 1.0,
    dmgMult: 1.0,
    attackRange: 2.3,
    ranged: false,
    score: 100,
  },
  fast: {
    label: 'Scout Striker',
    color: '#0f766e',
    headColor: '#14b8a6',
    eyeColor: '#fde047',
    scale: 0.88,
    hpMult: 0.72,
    speedMult: 1.45,
    dmgMult: 0.85,
    attackRange: 2.1,
    ranged: false,
    score: 120,
  },
  heavy: {
    label: 'Juggernaut',
    color: '#44403c',
    headColor: '#78716c',
    eyeColor: '#f97316',
    scale: 1.28,
    hpMult: 1.85,
    speedMult: 0.72,
    dmgMult: 1.45,
    attackRange: 2.6,
    ranged: false,
    score: 180,
  },
  robot: {
    label: 'Sentinel Drone',
    color: '#1e3a8a',
    headColor: '#3b82f6',
    eyeColor: '#22d3ee',
    scale: 0.96,
    hpMult: 1.1,
    speedMult: 1.12,
    dmgMult: 0.95,
    attackRange: 10.5,
    ranged: true,
    projColor: '#22d3ee',
    projSpeed: 14,
    score: 150,
  },
  elite: {
    label: 'Shadow Elite',
    color: '#3b0764',
    headColor: '#7e22ce',
    eyeColor: '#f43f5e',
    scale: 1.12,
    hpMult: 1.5,
    speedMult: 1.18,
    dmgMult: 1.3,
    attackRange: 12.0,
    ranged: true,
    projColor: '#f43f5e',
    projSpeed: 17,
    score: 240,
  },
  miniboss: {
    label: 'Chapter Boss',
    color: '#4c1d95',
    headColor: '#6d28d9',
    eyeColor: '#facc15',
    scale: 1.65,
    hpMult: 4.8,
    speedMult: 0.88,
    dmgMult: 1.75,
    attackRange: 13.5,
    ranged: true,
    projColor: '#facc15',
    projSpeed: 16,
    score: 600,
  },
  finalboss: {
    label: 'Shadow Core Omega',
    color: '#1f0826',
    headColor: '#be123c',
    eyeColor: '#f43f5e',
    scale: 2.05,
    hpMult: 8.5,
    speedMult: 0.95,
    dmgMult: 2.1,
    attackRange: 15.0,
    ranged: true,
    projColor: '#fb7185',
    projSpeed: 18.5,
    score: 1500,
  },
};

function makeHealthBar() {
  const group = new THREE.Group();
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.13),
    new THREE.MeshBasicMaterial({
      color: '#0f172a',
      transparent: true,
      opacity: 0.9,
      depthTest: false,
    })
  );
  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.08),
    new THREE.MeshBasicMaterial({
      color: '#4ade80',
      toneMapped: false,
      depthTest: false,
    })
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

  const arenaBuilder = createBattleArenaBuilder(scene);

  // Shared projectile & VFX geometries
  const projGeom = new THREE.SphereGeometry(0.18, 8, 8);
  const pickupGeom = new THREE.OctahedronGeometry(0.35, 0);
  const vfxRingGeom = new THREE.RingGeometry(0.35, 0.62, 24);
  const vfxSparkGeom = new THREE.OctahedronGeometry(0.18, 0);
  const vfxParticles = [];

  const groundSampler = { fn: () => 0.14 };
  let save = loadSaveData();

  const applyEquippedLoadout = () => {
    const wStats = getWeaponStats(
      save.equippedWeaponId,
      save.weaponLevels[save.equippedWeaponId] || 1
    );
    playerController.setWeaponConfig?.(wStats);
    const skin = SKINS_BY_ID[save.equippedSkinId] || SKINS_BY_ID['cyber-default'];
    playerController.applySkin?.(skin);
  };

  // Apply saved skin & weapon on boot
  applyEquippedLoadout();

  const state = {
    active: false,
    phase: 'idle',
    paused: false,
    mode: save.lastMode || 'campaign',
    stageId: save.unlockedStage,
    difficulty: save.difficulty || 'normal',
    wave: 1,
    maxWaves: 1,
    timeLeft: 0,
    elapsed: 0,
    beaconsRequired: 0,
    beaconsCollected: 0,
    playerHealth: 100,
    playerMaxHealth: 100,
    playerShield: 60,
    playerMaxShield: 60,
    lastDamagedAt: -10,
    damageFlashType: '', // 'shield' | 'health'
    damageFlashSeq: 0,
    hitMarkerSeq: 0,
    hitMarkerKill: false,
    comboCount: 0,
    comboTimer: 0,
    comboLabel: '',
    bannerText: '',
    bannerSub: '',
    bannerKind: 'info', // 'info' | 'boss' | 'checkpoint'
    bannerTimer: 0,
    pickupToast: '',
    pickupToastTimer: 0,
    score: 0,
    killsInMatch: 0,
    rewardXp: 0,
    rewardCoins: 0,
    rewardGems: 0,
    starsEarned: 0,
    newlyUnlockedAchievements: [],
    bossPhase: 1,
    bossSummonedPhase2: false,
    bossSummonedPhase3: false,
    arenaRadius: 24,
    lastSnapshotAt: 0,
    savedLobbyPos: new THREE.Vector3(0, 0.14, 6.2),
    checkpointPos: new THREE.Vector3(ARENA_ORIGIN.x, 0.14, ARENA_ORIGIN.z + 10),
  };

  const enemies = [];
  const pickups = [];
  const enemyProjectiles = [];
  const beacons = [];
  const playerPos = new THREE.Vector3();
  const callbacks = {
    onUpdate: null,
    onResult: null,
    onSaveChange: null,
  };

  const notifySave = () => {
    callbacks.onSaveChange?.({ ...save });
  };

  const disposeObject = (obj) => {
    obj.traverse((child) => {
      if (child.geometry && child.geometry !== projGeom && child.geometry !== pickupGeom) {
        child.geometry.dispose();
      }
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    });
  };

  const spawnBurstVfx = (x, y, z, colorHex, count = 7, big = false) => {
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      toneMapped: false,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(vfxRingGeom, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, Math.max(0.18, y * 0.25), z);
    root.add(ring);
    vfxParticles.push({
      mesh: ring,
      mat: ringMat,
      kind: 'ring',
      life: big ? 0.55 : 0.38,
      maxLife: big ? 0.55 : 0.38,
      grow: big ? 13 : 7.5,
    });

    for (let i = 0; i < count; i += 1) {
      const spMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.95,
        toneMapped: false,
      });
      const sp = new THREE.Mesh(vfxSparkGeom, spMat);
      sp.position.set(x, y, z);
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const spd = (big ? 8.5 : 5.2) + Math.random() * 3.5;
      root.add(sp);
      vfxParticles.push({
        mesh: sp,
        mat: spMat,
        kind: 'spark',
        vx: Math.cos(a) * spd,
        vy: 3.2 + Math.random() * 4.5,
        vz: Math.sin(a) * spd,
        life: big ? 0.65 : 0.45,
        maxLife: big ? 0.65 : 0.45,
      });
    }
  };

  const showBanner = (text, sub = '', kind = 'info', duration = 2.6) => {
    state.bannerText = text;
    state.bannerSub = sub;
    state.bannerKind = kind;
    state.bannerTimer = duration;
  };

  const showPickupToast = (text) => {
    state.pickupToast = text;
    state.pickupToastTimer = 1.6;
  };

  const clearStageObjects = () => {
    for (const enemy of enemies) {
      root.remove(enemy.root);
      disposeObject(enemy.root);
    }
    for (const pk of pickups) {
      root.remove(pk.mesh);
      pk.mesh.material.dispose();
    }
    for (const pr of enemyProjectiles) {
      root.remove(pr.mesh);
      pr.mesh.material.dispose();
    }
    for (const bc of beacons) {
      root.remove(bc.mesh);
      disposeObject(bc.mesh);
    }
    for (const fx of vfxParticles) {
      root.remove(fx.mesh);
      fx.mat.dispose();
    }
    enemies.length = 0;
    pickups.length = 0;
    enemyProjectiles.length = 0;
    beacons.length = 0;
    vfxParticles.length = 0;
    playerController.setBattleTargets?.([]);
  };

  const spawnPickup = (type, x, z) => {
    const color =
      type === 'health' ? '#4ade80' : type === 'shield' ? '#38bdf8' : '#facc15';
    const mesh = new THREE.Mesh(
      pickupGeom,
      new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    );
    mesh.position.set(x, 0.72, z);
    root.add(mesh);
    pickups.push({ type, mesh, x, z, phase: pickups.length * 1.3, collected: false });
  };

  const spawnBeacon = (x, z) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: new THREE.Color('#22d3ee'),
      emissiveIntensity: 1.4,
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), mat);
    core.position.y = 1.1;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 8, 24), mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.14;
    g.add(core, ring);
    g.position.set(x, 0, z);
    root.add(g);
    beacons.push({ mesh: g, core, x, z, collected: false });
  };

  const spawnEnemyProjectile = (originX, originY, originZ, dirX, dirZ, speed, damage, color) => {
    const mesh = new THREE.Mesh(
      projGeom,
      new THREE.MeshBasicMaterial({ color: color || '#fb7185', toneMapped: false })
    );
    mesh.position.set(originX, originY, originZ);
    root.add(mesh);
    enemyProjectiles.push({
      mesh,
      vx: dirX * speed,
      vz: dirZ * speed,
      damage,
      life: 3.2,
    });
  };

  const makeEnemy = (enemyIndex, archetypeKey, stage, difficulty, totalInWave) => {
    const arch = ENEMY_ARCHETYPES[archetypeKey] || ENEMY_ARCHETYPES.basic;
    const isBoss = archetypeKey === 'miniboss' || archetypeKey === 'finalboss';
    const scale = arch.scale;

    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: arch.color,
      emissive: isBoss ? new THREE.Color(arch.headColor) : new THREE.Color('#000000'),
      emissiveIntensity: isBoss ? 0.35 : 0,
      roughness: 0.45,
      metalness: 0.65,
    });
    const headMat = new THREE.MeshStandardMaterial({
      color: arch.headColor,
      roughness: 0.38,
      metalness: 0.7,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: arch.eyeColor, toneMapped: false });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.05, 0.58), bodyMat);
    body.position.y = 0.78;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.55), headMat);
    head.position.y = 1.58;
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.04), eyeMat);
    eye.position.set(0, 1.62, 0.29);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.72, 0.2), bodyMat);
    const armR = armL.clone();
    armL.position.set(-0.57, 0.76, 0);
    armR.position.set(0.57, 0.76, 0);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.6, 0.25), bodyMat);
    const legR = legL.clone();
    legL.position.set(-0.22, 0.05, 0);
    legR.position.set(0.22, 0.05, 0);
    group.add(body, head, eye, armL, armR, legL, legR);

    // Extra visual crown / shoulder pauldrons for Heavy, Elite & Bosses
    if (isBoss || archetypeKey === 'heavy' || archetypeKey === 'elite') {
      const pauldronGeo = new THREE.BoxGeometry(0.36, 0.28, 0.42);
      const pL = new THREE.Mesh(pauldronGeo, headMat);
      pL.position.set(-0.62, 1.24, 0);
      const pR = pL.clone();
      pR.position.x = 0.62;
      group.add(pL, pR);
    }

    const bar = makeHealthBar();
    bar.position.y = 2.45;
    group.add(bar);

    const waveScale = 1 + (state.wave - 1) * 0.16;
    const baseHp = (75 + stage.chapter * 18 + stage.stage * 8) * arch.hpMult * waveScale;
    const hp = Math.round(baseHp * difficulty.health * (isBoss ? difficulty.boss : 1));
    const speed = (1.75 + stage.chapter * 0.06) * arch.speedMult * difficulty.speed;
    const damage = (6 + stage.chapter * 0.85) * arch.dmgMult * difficulty.damage;

    const angle = (enemyIndex / Math.max(1, totalInWave)) * Math.PI * 2 + Math.random() * 0.4;
    const radius = isBoss
      ? Math.min(state.arenaRadius * 0.5, 11)
      : Math.min(state.arenaRadius * 0.78, 8 + (enemyIndex % 3) * 3.2);
    const spawnX = ARENA_ORIGIN.x + Math.cos(angle) * radius;
    const spawnZ = ARENA_ORIGIN.z + Math.sin(angle) * radius - (isBoss ? 5 : 2);
    group.position.set(spawnX, 0.14, spawnZ);
    group.scale.setScalar(scale);

    const enemy = {
      id: `sw-enemy-${stage.id}-${state.wave}-${enemyIndex}`,
      archetype: archetypeKey,
      label: arch.label,
      root: group,
      armL,
      armR,
      legL,
      legR,
      bar,
      isBoss,
      isFinalBoss: archetypeKey === 'finalboss',
      hp,
      maxHp: hp,
      speed,
      damage,
      attackRange: arch.attackRange,
      ranged: arch.ranged,
      projColor: arch.projColor,
      projSpeed: arch.projSpeed || 15,
      aiState: 'patrol', // idle | patrol | detect | chase | attack | retreat | defeated
      patrolOriginX: spawnX,
      patrolOriginZ: spawnZ,
      patrolAngle: angle,
      strafeDir: enemyIndex % 2 === 0 ? 1 : -1,
      attackTimer: 0.7 + (enemyIndex % 4) * 0.25,
      phase: enemyIndex * 0.9,
      defeated: false,
      defeatTimer: 0,
      hitTimer: 0,
      target: null,
    };

    const target = {
      obj: group,
      entity: { isMounted: false },
      hp,
      maxHp: hp,
      hitRadius: isBoss ? 1.75 : 0.95 * scale,
      hitY: isBoss ? 1.65 : 0.95 * scale,
      lockY: isBoss ? 2.8 : 1.7 * scale,
      respawn: Infinity,
      battleOwned: true,
      onDefeat: () => {
        if (enemy.defeated) return;
        enemy.defeated = true;
        enemy.aiState = 'defeated';
        enemy.defeatTimer = 0.7;
        enemy.attackTimer = Infinity;

        // Multi-spark 3D explosion + shockwave ring!
        spawnBurstVfx(
          enemy.root.position.x,
          enemy.root.position.y + (enemy.isBoss ? 1.8 : 1.0),
          enemy.root.position.z,
          enemy.isBoss ? '#facc15' : arch.eyeColor,
          enemy.isBoss ? 14 : 7,
          enemy.isBoss
        );

        // Live Kill-Streak Combo system!
        state.comboCount = state.comboTimer > 0 ? state.comboCount + 1 : 1;
        state.comboTimer = 4.2;
        const comboMult = Math.min(3, 1 + (state.comboCount - 1) * 0.25);
        state.comboLabel = enemy.isBoss
          ? '👑 BOSS SLAIN!'
          : state.comboCount >= 5
            ? `🔥 UNSTOPPABLE ×${state.comboCount}!`
            : state.comboCount === 4
              ? '⚡ MEGA KILL ×4!'
              : state.comboCount === 3
                ? '💥 TRIPLE KILL ×3!'
                : state.comboCount === 2
                  ? '⚔ DOUBLE KILL ×2!'
                  : '';

        state.score += Math.round(arch.score * difficulty.rewardMult * comboMult);
        state.killsInMatch += 1;
        save.stats.totalKills = (save.stats.totalKills || 0) + 1;
        if (enemy.isBoss) {
          save.stats.bossesDefeated = (save.stats.bossesDefeated || 0) + 1;
        }
        // Chance to drop health/shield/ammo pickup on defeat
        if (Math.random() < 0.38 * difficulty.pickupRate) {
          const dropRoll = Math.random();
          const dropType = dropRoll < 0.4 ? 'health' : dropRoll < 0.72 ? 'ammo' : 'shield';
          spawnPickup(dropType, enemy.root.position.x, enemy.root.position.z);
        }
        worldAudio?.playHit?.();
      },
    };
    enemy.target = target;
    root.add(group);
    enemies.push(enemy);
    return target;
  };

  const syncBattleTargets = () => {
    const activeTargets = enemies
      .filter((e) => !e.defeated && e.target.hp > 0)
      .map((e) => e.target);
    playerController.setBattleTargets?.(activeTargets);
  };

  const spawnWave = (stage, difficulty) => {
    const isBossWave =
      state.mode === 'boss' ||
      (state.mode === 'campaign' && stage.isBoss && state.wave === state.maxWaves) ||
      ((state.mode === 'survival' || state.mode === 'endless') && state.wave % 3 === 0);

    let count = Math.max(3, Math.round(stage.baseEnemies * difficulty.count));
    if (state.mode === 'training') count = 4;
    else if (state.mode === 'survival' || state.mode === 'endless') {
      count = Math.round((3 + state.wave * 1.4) * difficulty.count);
    } else if (state.mode === 'boss') {
      count = 2;
    }

    const pool = stage.archetypes || ['basic', 'robot'];
    for (let i = 0; i < count; i += 1) {
      const arch = pool[(i + state.wave) % pool.length];
      makeEnemy(i, arch, stage, difficulty, count);
    }

    if (isBossWave) {
      const bossType = stage.isFinalBoss ? 'finalboss' : 'miniboss';
      makeEnemy(count, bossType, stage, difficulty, count + 1);
      state.bossPhase = 1;
      state.bossSummonedPhase2 = false;
      state.bossSummonedPhase3 = false;
      showBanner(
        `👑 BOSS DETECTED: ${stage.bossName}`,
        'Eliminate the target to secure the chapter',
        'boss',
        3.2
      );
    } else if (state.wave > 1) {
      showBanner(
        `⚔ WAVE ${state.wave} INCOMING`,
        'Checkpoint Reached · +25 Shield Restored',
        'checkpoint',
        2.6
      );
    } else {
      showBanner(
        `⚔ ${stage.name.toUpperCase()}`,
        stage.objective,
        'info',
        2.5
      );
    }

    // Spawn tactical supply pickups each wave
    spawnPickup('health', ARENA_ORIGIN.x - 6, ARENA_ORIGIN.z + 4);
    spawnPickup('ammo', ARENA_ORIGIN.x + 6, ARENA_ORIGIN.z + 4);
    spawnPickup('shield', ARENA_ORIGIN.x, ARENA_ORIGIN.z - 6);

    syncBattleTargets();
  };

  const buildSnapshot = () => {
    const stage = getStageById(state.stageId);
    const living = enemies.filter((e) => !e.defeated && e.target.hp > 0);
    const boss = enemies.find((e) => e.isBoss && !e.defeated && e.target.hp > 0);
    const curPos = playerController.getAvatarPosition?.(playerPos) || ARENA_ORIGIN;

    return {
      active: state.active,
      phase: state.phase,
      paused: state.paused,
      mode: state.mode,
      chapter: stage.chapter,
      chapterName: stage.chapterName,
      environmentLabel: stage.theme?.label || stage.chapterName,
      stage: stage.stage,
      stageId: stage.id,
      stageName: state.mode === 'campaign'
        ? stage.name
        : state.mode === 'training'
          ? 'Combat Training Range'
          : state.mode === 'survival'
            ? `Survival Wave ${state.wave}`
            : state.mode === 'endless'
              ? `Endless Wave ${state.wave}`
              : stage.bossName,
      objective:
        state.beaconsRequired > 0 && state.beaconsCollected < state.beaconsRequired
          ? `Collect Beacons (${state.beaconsCollected}/${state.beaconsRequired}) & clear hostiles`
          : stage.objective,
      wave: state.wave,
      maxWaves: state.maxWaves,
      timeLeft: Math.ceil(state.timeLeft),
      difficulty: state.difficulty,
      difficultyLabel: getDifficulty(state.difficulty).label,
      health: Math.max(0, Math.round(state.playerHealth)),
      maxHealth: state.playerMaxHealth,
      shield: Math.max(0, Math.round(state.playerShield)),
      maxShield: state.playerMaxShield,
      score: state.score,
      killsInMatch: state.killsInMatch,
      remainingEnemies: living.length,
      bossName: boss ? (stage.isFinalBoss ? 'Shadow Core Omega' : stage.bossName) : '',
      bossPhase: state.bossPhase,
      bossHealth: boss ? Math.max(0, Math.round(boss.target.hp)) : 0,
      bossMaxHealth: boss ? boss.target.maxHp : 0,
      damageFlashType: state.damageFlashType,
      damageFlashSeq: state.damageFlashSeq,
      hitMarkerSeq: state.hitMarkerSeq,
      hitMarkerKill: state.hitMarkerKill,
      comboCount: state.comboTimer > 0 ? state.comboCount : 0,
      comboLabel: state.comboTimer > 0 ? state.comboLabel : '',
      bannerText: state.bannerTimer > 0 ? state.bannerText : '',
      bannerSub: state.bannerTimer > 0 ? state.bannerSub : '',
      bannerKind: state.bannerKind,
      pickupToast: state.pickupToastTimer > 0 ? state.pickupToast : '',
      rewardXp: state.rewardXp,
      rewardCoins: state.rewardCoins,
      rewardGems: state.rewardGems,
      starsEarned: state.starsEarned,
      newlyUnlockedAchievements: state.newlyUnlockedAchievements,
      // Save progression summary
      xp: save.xp,
      level: save.level,
      coins: save.coins,
      gems: save.gems,
      unlockedStage: save.unlockedStage,
      equippedWeaponId: save.equippedWeaponId,
      radar: {
        originX: ARENA_ORIGIN.x,
        originZ: ARENA_ORIGIN.z,
        radius: state.arenaRadius,
        playerX: curPos.x - ARENA_ORIGIN.x,
        playerZ: curPos.z - ARENA_ORIGIN.z,
        playerYaw: playerController.getFacingYaw?.() || 0,
        enemies: living.map((e) => ({
          x: e.root.position.x - ARENA_ORIGIN.x,
          z: e.root.position.z - ARENA_ORIGIN.z,
          isBoss: e.isBoss,
        })),
        pickups: pickups
          .filter((p) => !p.collected)
          .map((p) => ({
            x: p.x - ARENA_ORIGIN.x,
            z: p.z - ARENA_ORIGIN.z,
            type: p.type,
          })),
        beacons: beacons
          .filter((b) => !b.collected)
          .map((b) => ({
            x: b.x - ARENA_ORIGIN.x,
            z: b.z - ARENA_ORIGIN.z,
          })),
      },
    };
  };

  const emitSnapshot = (force = false) => {
    const now = performance.now();
    if (!force && now - state.lastSnapshotAt < 100) return;
    state.lastSnapshotAt = now;
    callbacks.onUpdate?.(buildSnapshot());
  };

  const finish = (result) => {
    if (!state.active || state.phase !== 'active') return;
    state.phase = result;
    state.active = false;
    state.paused = false;
    playerController.setBattleFrozen?.(true);

    const stage = getStageById(state.stageId);
    const diff = getDifficulty(state.difficulty);

    if (result === 'victory' || state.mode === 'survival' || state.mode === 'endless') {
      const won = result === 'victory';
      const waveBonus = state.mode === 'survival' || state.mode === 'endless' ? state.wave * 35 : 0;
      const mult = won ? diff.rewardMult : 0.45;
      const xpGain = Math.round((stage.rewardXp + waveBonus) * mult);
      const coinGain = Math.round((stage.rewardCoins + waveBonus * 0.6) * mult);
      const gemGain = won ? stage.rewardGems : 0;

      state.rewardXp = xpGain;
      state.rewardCoins = coinGain;
      state.rewardGems = gemGain;

      // 1-3 star mission rating based on remaining HP
      const hpRatio = state.playerHealth / state.playerMaxHealth;
      state.starsEarned = won ? (hpRatio >= 0.7 ? 3 : hpRatio >= 0.35 ? 2 : 1) : 0;

      save.xp += xpGain;
      save.coins += coinGain;
      save.gems += gemGain;
      save.level = Math.max(1, Math.floor(save.xp / 450) + 1);

      if (won && state.mode === 'campaign') {
        const prev = save.completedStages[stage.id];
        save.completedStages[stage.id] = {
          stars: Math.max(prev?.stars || 0, state.starsEarned),
          bestScore: Math.max(prev?.bestScore || 0, state.score),
        };
        save.unlockedStage = Math.max(
          save.unlockedStage,
          Math.min(TOTAL_STAGES, stage.id + 1)
        );
        save.stats.missionsCleared = (save.stats.missionsCleared || 0) + 1;
      }
      if (state.mode === 'survival' || state.mode === 'endless') {
        save.stats.bestSurvivalWave = Math.max(save.stats.bestSurvivalWave || 0, state.wave);
        save.stats.bestEndlessScore = Math.max(save.stats.bestEndlessScore || 0, state.score);
      }

      state.newlyUnlockedAchievements = evaluateAchievements(save);
      persistSaveData(save);
      notifySave();
    } else {
      state.rewardXp = 0;
      state.rewardCoins = 0;
      state.rewardGems = 0;
      state.starsEarned = 0;
      state.newlyUnlockedAchievements = [];
    }

    emitSnapshot(true);
    callbacks.onResult?.({ result, snapshot: buildSnapshot() });
  };

  const exitToLobby = () => {
    const wasInBattle = state.active || state.phase !== 'idle';
    state.active = false;
    state.phase = 'idle';
    state.paused = false;
    root.visible = false;
    clearStageObjects();
    arenaBuilder.clearArena();
    playerController.setArenaBounds?.(null, null);
    playerController.setInfiniteReserve?.(false);
    playerController.setBattleFrozen?.(false);
    if (wasInBattle) {
      playerController.teleportTo?.({
        x: state.savedLobbyPos.x,
        z: state.savedLobbyPos.z,
        yaw: Math.PI,
      });
    }
  };

  const start = ({
    mode = state.mode || 'campaign',
    stageId = save.unlockedStage,
    difficulty = save.difficulty || 'normal',
  } = {}) => {
    clearStageObjects();

    // Save player's current Lobby position before entering the isolated Battle Arena
    if (!state.active && state.phase === 'idle') {
      const cur = playerController.getAvatarPosition?.(new THREE.Vector3());
      if (cur && Math.hypot(cur.x - ARENA_ORIGIN.x, cur.z - ARENA_ORIGIN.z) > 60) {
        state.savedLobbyPos.copy(cur);
      }
    }

    const safeStageId =
      mode === 'training'
        ? 1
        : mode === 'campaign'
          ? Math.min(save.unlockedStage, Math.max(1, Number(stageId) || 1))
          : Math.max(1, Math.min(TOTAL_STAGES, Number(stageId) || 1));

    const stage = getStageById(safeStageId);
    const difficultyData = getDifficulty(difficulty);

    state.mode = mode;
    state.stageId = stage.id;
    state.difficulty = difficultyData.key;
    save.difficulty = difficultyData.key;
    save.lastMode = mode;
    persistSaveData(save);

    state.active = true;
    state.phase = 'active';
    state.paused = false;
    state.wave = 1;
    state.maxWaves =
      mode === 'survival' || mode === 'endless'
        ? 999
        : mode === 'boss' || mode === 'training'
          ? 1
          : stage.waves;
    state.timeLeft = mode === 'campaign' && stage.timeLimit > 0 ? stage.timeLimit : 0;
    state.elapsed = 0;
    state.beaconsRequired = mode === 'campaign' && stage.type === 'rescue' ? 2 : 0;
    state.beaconsCollected = 0;
    state.playerHealth = 100;
    state.playerMaxHealth = 100;
    state.playerShield = 60;
    state.playerMaxShield = 60;
    state.lastDamagedAt = -10;
    state.score = 0;
    state.killsInMatch = 0;
    state.rewardXp = 0;
    state.rewardCoins = 0;
    state.rewardGems = 0;
    state.starsEarned = 0;
    state.newlyUnlockedAchievements = [];
    state.lastSnapshotAt = 0;

    // Build dedicated 3D Arena matching chapter theme!
    const arenaInfo = arenaBuilder.buildArena(stage.environment, stage.mapRadius);
    state.arenaRadius = arenaInfo.radius;
    state.checkpointPos.copy(arenaInfo.spawnPoint);

    root.visible = true;
    applyEquippedLoadout();
    playerController.setBattleFrozen?.(false);
    playerController.setInfiniteReserve?.(mode === 'training');
    playerController.setArenaBounds?.(ARENA_ORIGIN, state.arenaRadius);
    playerController.resetCombatStats?.();
    playerController.teleportTo?.({
      x: arenaInfo.spawnPoint.x,
      y: 0.14,
      z: arenaInfo.spawnPoint.z,
      yaw: Math.PI,
    });

    if (state.beaconsRequired > 0) {
      spawnBeacon(ARENA_ORIGIN.x - 8, ARENA_ORIGIN.z - 6);
      spawnBeacon(ARENA_ORIGIN.x + 8, ARENA_ORIGIN.z - 6);
    }

    spawnWave(stage, difficultyData);
    emitSnapshot(true);
  };

  const update = ({ dt, t }) => {
    if (!state.active || state.phase !== 'active' || state.paused) return;
    arenaBuilder.update({ t, dt });

    const currentPlayer = playerController.getAvatarPosition?.(playerPos);
    if (!currentPlayer) return;

    state.elapsed += dt;
    if (state.comboTimer > 0) state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    if (state.pickupToastTimer > 0) state.pickupToastTimer = Math.max(0, state.pickupToastTimer - dt);

    // Animate 3D combat VFX (shockwave rings + explosion sparks)
    for (let i = vfxParticles.length - 1; i >= 0; i -= 1) {
      const fx = vfxParticles[i];
      fx.life -= dt;
      const p = Math.max(0, fx.life / fx.maxLife);
      if (fx.kind === 'ring') {
        const sc = 1 + (1 - p) * fx.grow;
        fx.mesh.scale.set(sc, sc, 1);
        fx.mat.opacity = p * 0.85;
      } else {
        fx.mesh.position.x += fx.vx * dt;
        fx.mesh.position.y += fx.vy * dt;
        fx.mesh.position.z += fx.vz * dt;
        fx.vy -= 14 * dt;
        fx.mesh.rotation.x += dt * 7;
        fx.mesh.rotation.y += dt * 9;
        fx.mesh.scale.setScalar(Math.max(0.05, p));
        fx.mat.opacity = p;
      }
      if (fx.life <= 0) {
        root.remove(fx.mesh);
        fx.mat.dispose();
        vfxParticles.splice(i, 1);
      }
    }

    // Timed mission countdown
    if (state.timeLeft > 0) {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      if (state.timeLeft <= 0) {
        finish('defeat');
        return;
      }
    }

    // Smooth shield regeneration after 4 seconds out of damage
    if (state.elapsed - state.lastDamagedAt > 4.0 && state.playerShield < state.playerMaxShield) {
      state.playerShield = Math.min(state.playerMaxShield, state.playerShield + 9 * dt);
    }

    const stage = getStageById(state.stageId);
    const difficultyData = getDifficulty(state.difficulty);

    // 1. Update Enemy AI State Machine
    for (const enemy of enemies) {
      const ratio = THREE.MathUtils.clamp(enemy.target.hp / enemy.target.maxHp, 0, 1);
      enemy.bar.userData.fill.scale.x = ratio;
      enemy.bar.userData.fill.position.x = -(1 - ratio) * 0.54;
      enemy.bar.quaternion.copy(camera.quaternion);
      enemy.bar.visible = !enemy.defeated && enemy.target.hp > 0;

      if (enemy.defeated) {
        enemy.defeatTimer -= dt;
        enemy.root.position.y += dt * 0.9;
        enemy.root.scale.multiplyScalar(Math.max(0.92, 1 - dt * 1.1));
        if (enemy.defeatTimer <= 0) enemy.root.visible = false;
        continue;
      }

      // Final Boss 3-Phase Logic
      if (enemy.isFinalBoss) {
        if (ratio < 0.66 && !state.bossSummonedPhase2) {
          state.bossSummonedPhase2 = true;
          state.bossPhase = 2;
          showBanner('⚡ BOSS PHASE 2 — REINFORCEMENTS', 'Shadow Core summoned tactical drones!', 'boss', 2.8);
          spawnBurstVfx(enemy.root.position.x, 1.8, enemy.root.position.z, '#c084fc', 10, true);
          makeEnemy(enemies.length, 'robot', stage, difficultyData, 2);
          makeEnemy(enemies.length, 'fast', stage, difficultyData, 2);
          syncBattleTargets();
        } else if (ratio < 0.33 && !state.bossSummonedPhase3) {
          state.bossSummonedPhase3 = true;
          state.bossPhase = 3;
          showBanner('🔥 BOSS PHASE 3 — SHADOW OVERDRIVE', 'Extreme speed & elite guard deployed!', 'boss', 3.0);
          spawnBurstVfx(enemy.root.position.x, 1.8, enemy.root.position.z, '#f43f5e', 14, true);
          enemy.speed *= 1.28;
          makeEnemy(enemies.length, 'elite', stage, difficultyData, 2);
          syncBattleTargets();
        }
      }

      enemy.hitTimer = Math.max(0, enemy.hitTimer - dt);
      const dx = currentPlayer.x - enemy.root.position.x;
      const dz = currentPlayer.z - enemy.root.position.z;
      const dist = Math.hypot(dx, dz);
      const inv = dist > 0.001 ? 1 / dist : 0;

      // State transitions: patrol -> detect -> chase -> attack -> retreat
      if (ratio < 0.25 && enemy.ranged && dist < 7.5 && !enemy.isBoss) {
        enemy.aiState = 'retreat';
      } else if (dist <= enemy.attackRange) {
        enemy.aiState = 'attack';
      } else if (dist < 32) {
        enemy.aiState = 'chase';
      } else {
        enemy.aiState = 'patrol';
      }

      let moveX = 0;
      let moveZ = 0;

      if (enemy.aiState === 'patrol') {
        enemy.patrolAngle += dt * 0.7;
        const tx = enemy.patrolOriginX + Math.cos(enemy.patrolAngle) * 3.5;
        const tz = enemy.patrolOriginZ + Math.sin(enemy.patrolAngle) * 3.5;
        const pdx = tx - enemy.root.position.x;
        const pdz = tz - enemy.root.position.z;
        const pd = Math.hypot(pdx, pdz) || 1;
        moveX = (pdx / pd) * enemy.speed * 0.5;
        moveZ = (pdz / pd) * enemy.speed * 0.5;
        enemy.root.rotation.y = Math.atan2(pdx, pdz);
      } else if (enemy.aiState === 'chase') {
        moveX = dx * inv * enemy.speed;
        moveZ = dz * inv * enemy.speed;
        // Fast scouts weave slightly as they close in
        if (enemy.archetype === 'fast') {
          moveX += -dz * inv * enemy.speed * 0.35 * enemy.strafeDir;
          moveZ += dx * inv * enemy.speed * 0.35 * enemy.strafeDir;
        }
        enemy.root.rotation.y = Math.atan2(dx, dz);
      } else if (enemy.aiState === 'retreat') {
        moveX = -dx * inv * enemy.speed * 0.85;
        moveZ = -dz * inv * enemy.speed * 0.85;
        enemy.root.rotation.y = Math.atan2(dx, dz);
      } else if (enemy.aiState === 'attack') {
        enemy.root.rotation.y = Math.atan2(dx, dz);
        // Ranged units strafe gently while firing
        if (enemy.ranged && dist > 4.5) {
          moveX = -dz * inv * enemy.speed * 0.4 * enemy.strafeDir;
          moveZ = dx * inv * enemy.speed * 0.4 * enemy.strafeDir;
        }
        enemy.attackTimer -= dt;
        if (enemy.attackTimer <= 0) {
          if (enemy.ranged) {
            enemy.attackTimer = enemy.isBoss ? (state.bossPhase >= 3 ? 0.85 : 1.25) : 1.55;
            const spreadCount = enemy.isFinalBoss && state.bossPhase >= 2 ? 3 : enemy.isBoss ? 2 : 1;
            const baseA = Math.atan2(dx, dz);
            const half = (spreadCount - 1) * 0.5;
            for (let s = 0; s < spreadCount; s += 1) {
              const a = baseA + (s - half) * 0.22;
              spawnEnemyProjectile(
                enemy.root.position.x + Math.sin(a) * 0.8,
                1.15 * enemy.root.scale.y,
                enemy.root.position.z + Math.cos(a) * 0.8,
                Math.sin(a),
                Math.cos(a),
                enemy.projSpeed,
                enemy.damage,
                enemy.projColor
              );
            }
          } else {
            enemy.attackTimer = 1.3;
            applyPlayerDamage(enemy.damage);
            if (!state.active) return;
          }
          enemy.hitTimer = 0.16;
        }
      }

      // Clamp enemy inside Arena boundary
      const nx = enemy.root.position.x + moveX * dt;
      const nz = enemy.root.position.z + moveZ * dt;
      const dArena = Math.hypot(nx - ARENA_ORIGIN.x, nz - ARENA_ORIGIN.z);
      if (dArena < state.arenaRadius - 1.2) {
        enemy.root.position.x = nx;
        enemy.root.position.z = nz;
      }

      // Limb walk animation
      const mSpeed = Math.hypot(moveX, moveZ);
      const swing = Math.sin(t * 7 + enemy.phase) * Math.min(0.65, mSpeed * 0.22);
      enemy.legL.rotation.x = swing;
      enemy.legR.rotation.x = -swing;
      enemy.armL.rotation.x = -swing * 0.8;
      enemy.armR.rotation.x = enemy.ranged ? -1.1 : swing * 0.8;
    }

    // 2. Update Enemy Ranged Projectiles
    for (let i = enemyProjectiles.length - 1; i >= 0; i -= 1) {
      const p = enemyProjectiles[i];
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.z += p.vz * dt;
      p.life -= dt;
      let hit = p.life <= 0;
      if (!hit) {
        const dPlayer = Math.hypot(
          p.mesh.position.x - currentPlayer.x,
          p.mesh.position.z - currentPlayer.z
        );
        if (dPlayer < 0.95) {
          hit = true;
          applyPlayerDamage(p.damage);
          if (!state.active) return;
        }
      }
      if (hit) {
        root.remove(p.mesh);
        p.mesh.material.dispose();
        enemyProjectiles.splice(i, 1);
      }
    }

    // 3. Collect Pickups (Health / Shield / Ammo)
    for (const pk of pickups) {
      if (pk.collected) continue;
      pk.mesh.rotation.y = t * 2.0;
      pk.mesh.position.y = 0.7 + Math.sin(t * 2.8 + pk.phase) * 0.14;
      if (Math.hypot(currentPlayer.x - pk.x, currentPlayer.z - pk.z) < 1.65) {
        pk.collected = true;
        pk.mesh.visible = false;
        if (pk.type === 'health') {
          state.playerHealth = Math.min(state.playerMaxHealth, state.playerHealth + 35);
          spawnBurstVfx(pk.x, 0.8, pk.z, '#4ade80', 5, false);
          showPickupToast('💚 +35 HEALTH');
        } else if (pk.type === 'shield') {
          state.playerShield = Math.min(state.playerMaxShield, state.playerShield + 35);
          spawnBurstVfx(pk.x, 0.8, pk.z, '#38bdf8', 5, false);
          showPickupToast('🛡️ +35 SHIELD');
        } else {
          playerController.addAmmo?.(24);
          spawnBurstVfx(pk.x, 0.8, pk.z, '#facc15', 5, false);
          showPickupToast('🔫 +24 AMMO');
        }
        worldAudio?.playHit?.();
      }
    }

    // 4. Collect Rescue Objective Beacons
    for (const bc of beacons) {
      if (bc.collected) continue;
      bc.core.rotation.y = t * 2.4;
      bc.core.position.y = 1.1 + Math.sin(t * 3.0) * 0.15;
      if (Math.hypot(currentPlayer.x - bc.x, currentPlayer.z - bc.z) < 1.8) {
        bc.collected = true;
        bc.mesh.visible = false;
        state.beaconsCollected += 1;
        state.score += 150;
        spawnBurstVfx(bc.x, 1.0, bc.z, '#22d3ee', 8, false);
        showPickupToast(`📡 BEACON SECURED (${state.beaconsCollected}/${state.beaconsRequired})`);
        worldAudio?.playHit?.();
      }
    }

    // 5. Wave & Mission Completion Check
    const livingCount = enemies.filter((e) => !e.defeated && e.target.hp > 0).length;
    if (livingCount === 0) {
      const beaconsDone = state.beaconsCollected >= state.beaconsRequired;
      if (state.mode === 'training') {
        // Training mode respawns a fresh target wave after clearing, or wins on wave 2!
        if (state.wave < 2) {
          state.wave += 1;
          state.playerShield = state.playerMaxShield;
          spawnWave(stage, difficultyData);
          emitSnapshot(true);
          return;
        }
        finish('victory');
        return;
      }

      if (state.wave < state.maxWaves) {
        // Advance to next wave & grant checkpoint shield boost
        state.wave += 1;
        state.playerShield = Math.min(state.playerMaxShield, state.playerShield + 25);
        spawnWave(stage, difficultyData);
        emitSnapshot(true);
      } else if (beaconsDone) {
        finish('victory');
      }
    } else {
      emitSnapshot();
    }
  };

  const applyPlayerDamage = (amount) => {
    state.lastDamagedAt = state.elapsed;
    const shieldAbsorb = Math.min(state.playerShield, amount * 0.75);
    state.playerShield -= shieldAbsorb;
    state.playerHealth -= amount - shieldAbsorb;
    state.damageFlashType = shieldAbsorb >= amount * 0.5 ? 'shield' : 'health';
    state.damageFlashSeq += 1;
    worldAudio?.playHit?.();
    emitSnapshot(true);
    if (state.playerHealth <= 0) {
      state.playerHealth = 0;
      finish('defeat');
    }
  };

  playerController.setHitFeedbackHandler?.(({ isKill }) => {
    if (!state.active) return;
    state.hitMarkerSeq += 1;
    state.hitMarkerKill = Boolean(isKill);
    emitSnapshot(true);
  });

  // Wire 1-7 weapon hotkeys directly to unlocked weapons
  playerController.setWeaponSwitchHandler?.((slot) => {
    const targetWeapon = WEAPON_LIST.find((w) => w.slot === slot);
    if (!targetWeapon) return;
    if (!save.unlockedWeapons.includes(targetWeapon.id)) return;
    save.equippedWeaponId = targetWeapon.id;
    persistSaveData(save);
    applyEquippedLoadout();
    notifySave();
    emitSnapshot(true);
  });

  return {
    root,
    setGroundSampler(fn) {
      groundSampler.fn = fn || groundSampler.fn;
    },
    setCallbacks(next) {
      callbacks.onUpdate = next?.onUpdate || null;
      callbacks.onResult = next?.onResult || null;
      callbacks.onSaveChange = next?.onSaveChange || null;
    },
    getSaveData() {
      return { ...save };
    },
    equipWeapon(weaponId) {
      if (!save.unlockedWeapons.includes(weaponId)) return false;
      save.equippedWeaponId = weaponId;
      persistSaveData(save);
      applyEquippedLoadout();
      notifySave();
      emitSnapshot(true);
      return true;
    },
    buyOrUpgradeWeapon(weaponId) {
      const res = purchaseOrUpgradeWeapon(save, weaponId);
      if (res.ok) {
        applyEquippedLoadout();
        notifySave();
        emitSnapshot(true);
      }
      return res;
    },
    buyOrEquipSkin(skinId) {
      const res = purchaseOrEquipSkin(save, skinId);
      if (res.ok) {
        applyEquippedLoadout();
        notifySave();
      }
      return res;
    },
    setActive(isActive) {
      if (!isActive) {
        exitToLobby();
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
      start({ mode: state.mode, stageId: state.stageId, difficulty: state.difficulty });
    },
    nextStage() {
      const next = Math.min(TOTAL_STAGES, Math.max(state.stageId + 1, save.unlockedStage));
      start({ mode: 'campaign', stageId: next, difficulty: state.difficulty });
    },
    setDifficulty(key) {
      state.difficulty = getDifficulty(key).key;
      save.difficulty = state.difficulty;
      persistSaveData(save);
      notifySave();
    },
    update,
    getSnapshot: buildSnapshot,
    dispose() {
      clearStageObjects();
      arenaBuilder.dispose();
      scene.remove(root);
      projGeom.dispose();
      pickupGeom.dispose();
      vfxRingGeom.dispose();
      vfxSparkGeom.dispose();
    },
  };
}
