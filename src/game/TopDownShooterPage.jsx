import { useEffect, useRef, useState } from 'react';
import {
  ARMOR_LEVELS,
  BAG_LEVELS,
  BUILDINGS,
  createInitialCrates,
  createInitialLoot,
  MAP_SIZE,
  WEAPONS,
} from './gameData';
import { soundEngine } from './soundEngine';
import './shooter.css';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

function circleRectCollide(cx, cy, r, rx, ry, rw, rh) {
  const nearestX = clamp(cx, rx, rx + rw);
  const nearestY = clamp(cy, ry, ry + rh);
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < r * r;
}

function getBuildingWalls(b) {
  const t = 14;
  const walls = [];
  const d = b.door;
  // Top wall
  if (Math.abs(d.y - b.y) < 10) {
    if (!d.open) walls.push({ x: b.x, y: b.y, w: b.w, h: t });
    else {
      walls.push({ x: b.x, y: b.y, w: d.x - b.x, h: t });
      walls.push({
        x: d.x + d.w,
        y: b.y,
        w: b.x + b.w - (d.x + d.w),
        h: t,
      });
    }
  } else {
    walls.push({ x: b.x, y: b.y, w: b.w, h: t });
  }
  // Bottom wall
  if (Math.abs(d.y - (b.y + b.h)) < 10) {
    if (!d.open) walls.push({ x: b.x, y: b.y + b.h - t, w: b.w, h: t });
    else {
      walls.push({ x: b.x, y: b.y + b.h - t, w: d.x - b.x, h: t });
      walls.push({
        x: d.x + d.w,
        y: b.y + b.h - t,
        w: b.x + b.w - (d.x + d.w),
        h: t,
      });
    }
  } else {
    walls.push({ x: b.x, y: b.y + b.h - t, w: b.w, h: t });
  }
  // Left & Right walls
  walls.push({ x: b.x, y: b.y, w: t, h: b.h });
  walls.push({ x: b.x + b.w - t, y: b.y, w: t, h: b.h });
  return walls;
}

export default function TopDownShooterPage() {
  const canvasRef = useRef(null);
  const minimapRef = useRef(null);
  const [hud, setHud] = useState({
    hp: 100,
    maxHp: 100,
    armor: 0,
    bagLevel: 1,
    bagCount: 2,
    bagMax: 10,
    weaponKey: 'pistol',
    ammo: 12,
    magSize: 12,
    reloading: false,
    medkits: 1,
    grenades: 1,
    kills: 0,
    aliveBots: 6,
    zoneTimer: 25,
    outsideZone: false,
    nearbyPrompt: null,
    gameOver: false,
    victory: false,
  });
  const [bagOpen, setBagOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [restartKey, setRestartKey] = useState(0);

  const actionsRef = useRef({
    loot: () => {},
    reload: () => {},
    useMedkit: () => {},
    throwGrenade: () => {},
    switchWeapon: () => {},
    setMoveStick: () => {},
    setAimStick: () => {},
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const buildings = BUILDINGS.map((b) => ({
      ...b,
      door: { ...b.door, open: false },
    }));
    const crates = createInitialCrates();
    const loot = createInitialLoot();

    const player = {
      x: 560,
      y: 760,
      r: 17,
      angle: -Math.PI / 2,
      hp: 100,
      maxHp: 100,
      armor: 0,
      bagLevel: 1,
      weapons: ['pistol'],
      activeWeaponIdx: 0,
      ammoByWeapon: { pistol: 12, ak47: 30, shotgun: 6, sniper: 5 },
      reloadingTimer: 0,
      fireCooldown: 0,
      medkits: 1,
      grenades: 1,
      walkPhase: 0,
      stepTimer: 0,
      muzzleFlash: 0,
      kills: 0,
    };

    const bots = Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2;
      return {
        id: `bot-${i}`,
        name: `Bot ${i + 1}`,
        x: 1100 + Math.cos(angle) * 620,
        y: 1100 + Math.sin(angle) * 620,
        r: 17,
        angle: Math.random() * Math.PI * 2,
        hp: 100,
        maxHp: 100,
        armor: i % 2,
        weaponKey: i % 3 === 0 ? 'ak47' : i % 3 === 1 ? 'shotgun' : 'pistol',
        fireCooldown: 0.4 + Math.random() * 0.5,
        medkits: 1,
        healTimer: 0,
        state: 'patrol', // 'looting' | 'cover' | 'flanking' | 'healing' | 'patrol'
        strafeDir: i % 2 === 0 ? 1 : -1,
        stateTimer: 1.5,
        walkPhase: Math.random() * 4,
        muzzleFlash: 0,
      };
    });

    const bullets = [];
    const grenades = [];
    const particles = [];
    const floatingTexts = [];
    const gunshots = []; // for minimap radar blips

    const spawnText = (x, y, text, color = '#ffffff') => {
      floatingTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
    };

    const zone = {
      x: MAP_SIZE / 2,
      y: MAP_SIZE / 2,
      radius: 1050,
      minRadius: 160,
      shrinkTimer: 18,
      shrinking: false,
    };

    const camera = { x: player.x, y: player.y, shake: 0 };
    const keys = {};
    const mouse = { x: canvas.width / 2, y: canvas.height / 2, down: false };
    const touchMove = { x: 0, y: 0 };
    const touchAim = { x: 0, y: 0, active: false };

    const spawnParticles = (x, y, color, count = 8, speed = 150) => {
      for (let i = 0; i < count; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.8);
        particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.25 + Math.random() * 0.3,
          maxLife: 0.55,
          color,
          size: 2.5 + Math.random() * 3,
        });
      }
    };

    const resolveWalls = (entity) => {
      for (const b of buildings) {
        for (const w of getBuildingWalls(b)) {
          if (circleRectCollide(entity.x, entity.y, entity.r, w.x, w.y, w.w, w.h)) {
            const cx = clamp(entity.x, w.x, w.x + w.w);
            const cy = clamp(entity.y, w.y, w.y + w.h);
            const dx = entity.x - cx;
            const dy = entity.y - cy;
            const d = Math.hypot(dx, dy) || 0.001;
            const overlap = entity.r - d;
            entity.x += (dx / d) * overlap;
            entity.y += (dy / d) * overlap;
          }
        }
      }
      for (const c of crates) {
        if (circleRectCollide(entity.x, entity.y, entity.r, c.x - 18, c.y - 18, 36, 36)) {
          const dx = entity.x - c.x;
          const dy = entity.y - c.y;
          const d = Math.hypot(dx, dy) || 0.001;
          entity.x += (dx / d) * 3;
          entity.y += (dy / d) * 3;
        }
      }
    };

    const fireWeapon = (shooter, weaponKey, isPlayer) => {
      const w = WEAPONS[weaponKey];
      if (!w) return;
      if (isPlayer) {
        if (shooter.reloadingTimer > 0) return;
        if (shooter.ammoByWeapon[weaponKey] <= 0) {
          shooter.reloadingTimer = w.reloadTime;
          soundEngine.playReload();
          return;
        }
        shooter.ammoByWeapon[weaponKey] -= 1;
        camera.shake = Math.min(14, camera.shake + w.shake);
      }
      shooter.fireCooldown = w.fireRate;
      shooter.muzzleFlash = 0.07;

      const dToPlayer = dist(shooter.x, shooter.y, player.x, player.y);
      soundEngine.playGunshot(weaponKey, isPlayer ? 1 : Math.max(0.08, 1 - dToPlayer / 900));
      gunshots.push({ x: shooter.x, y: shooter.y, life: 1.4 });

      for (let i = 0; i < w.pellets; i += 1) {
        const a = shooter.angle + (Math.random() - 0.5) * w.spread;
        const bx = shooter.x + Math.cos(a) * 24;
        const by = shooter.y + Math.sin(a) * 24;
        bullets.push({
          x: bx,
          y: by,
          prevX: bx,
          prevY: by,
          vx: Math.cos(a) * w.speed,
          vy: Math.sin(a) * w.speed,
          damage: w.damage,
          rangeLeft: w.range,
          color: w.color,
          ownerIsPlayer: isPlayer,
        });
      }
    };

    const doLootOrDoor = () => {
      // Toggle nearby door
      for (const b of buildings) {
        const d = b.door;
        if (dist(player.x, player.y, d.x + d.w / 2, d.y) < 72) {
          d.open = !d.open;
          soundEngine.playDoor();
          return;
        }
      }
      // Pick up nearby loot
      const bagCap = BAG_LEVELS[player.bagLevel].capacity;
      const usedSlots = player.weapons.length + player.medkits + player.grenades;
      for (let i = 0; i < loot.length; i += 1) {
        const item = loot[i];
        if (dist(player.x, player.y, item.x, item.y) < 58) {
          if (item.type === 'armor' && item.level > player.armor) {
            player.armor = item.level;
            loot.splice(i, 1);
            soundEngine.playPickup();
            return;
          }
          if (item.type === 'bag' && item.level > player.bagLevel) {
            player.bagLevel = item.level;
            loot.splice(i, 1);
            soundEngine.playPickup();
            return;
          }
          if (item.type === 'weapon') {
            if (!player.weapons.includes(item.weaponKey)) {
              if (usedSlots >= bagCap) return;
              player.weapons.push(item.weaponKey);
              player.activeWeaponIdx = player.weapons.length - 1;
            } else {
              player.ammoByWeapon[item.weaponKey] = WEAPONS[item.weaponKey].magSize;
            }
            loot.splice(i, 1);
            soundEngine.playPickup();
            return;
          }
          if (item.type === 'medkit' && usedSlots < bagCap) {
            player.medkits += 1;
            loot.splice(i, 1);
            soundEngine.playPickup();
            return;
          }
          if (item.type === 'grenade' && usedSlots < bagCap) {
            player.grenades += 1;
            loot.splice(i, 1);
            soundEngine.playPickup();
            return;
          }
        }
      }
    };

    const doReload = () => {
      const wKey = player.weapons[player.activeWeaponIdx];
      const w = WEAPONS[wKey];
      if (player.reloadingTimer <= 0 && player.ammoByWeapon[wKey] < w.magSize) {
        player.reloadingTimer = w.reloadTime;
        soundEngine.playReload();
      }
    };

    const doUseMedkit = () => {
      if (player.medkits > 0 && player.hp < player.maxHp) {
        player.medkits -= 1;
        player.hp = Math.min(player.maxHp, player.hp + 45);
        soundEngine.playPickup();
      }
    };

    const doThrowGrenade = () => {
      if (player.grenades <= 0) return;
      player.grenades -= 1;
      grenades.push({
        x: player.x + Math.cos(player.angle) * 24,
        y: player.y + Math.sin(player.angle) * 24,
        vx: Math.cos(player.angle) * 420,
        vy: Math.sin(player.angle) * 420,
        fuse: 1.25,
      });
    };

    actionsRef.current = {
      loot: doLootOrDoor,
      reload: doReload,
      useMedkit: doUseMedkit,
      throwGrenade: doThrowGrenade,
      switchWeapon: (idx) => {
        if (idx >= 0 && idx < player.weapons.length) {
          player.activeWeaponIdx = idx;
          player.reloadingTimer = 0;
        }
      },
      setMoveStick: (x, y) => {
        touchMove.x = x;
        touchMove.y = y;
      },
      setAimStick: (x, y, active) => {
        touchAim.x = x;
        touchAim.y = y;
        touchAim.active = active;
      },
    };

    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (k === 'f') doLootOrDoor();
      if (k === 'r') doReload();
      if (k === 'h') doUseMedkit();
      if (k === 'g') doThrowGrenade();
      if (k === 'b') setBagOpen((prev) => !prev);
      if (['1', '2', '3', '4'].includes(k)) {
        actionsRef.current.switchWeapon(Number(k) - 1);
      }
    };
    const onKeyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
    };
    const onMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onMouseDown = () => {
      mouse.down = true;
    };
    const onMouseUp = () => {
      mouse.down = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncTimer = 0;

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const aliveBots = bots.filter((b) => b.hp > 0);
      const gameOver = player.hp <= 0;
      const victory = !gameOver && aliveBots.length === 0;

      if (!gameOver && !victory) {
        // 1. Player Movement
        let mx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + touchMove.x;
        let my = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + touchMove.y;
        const mLen = Math.hypot(mx, my);
        if (mLen > 1) {
          mx /= mLen;
          my /= mLen;
        }
        const speed = 240;
        player.x += mx * speed * dt;
        player.y += my * speed * dt;
        resolveWalls(player);
        player.x = clamp(player.x, player.r, MAP_SIZE - player.r);
        player.y = clamp(player.y, player.r, MAP_SIZE - player.r);

        if (mLen > 0.1) {
          player.walkPhase += dt * 11;
          player.stepTimer -= dt;
          if (player.stepTimer <= 0) {
            soundEngine.playFootstep();
            player.stepTimer = 0.28;
          }
        }

        // Aim & Fire
        if (touchAim.active && Math.hypot(touchAim.x, touchAim.y) > 0.2) {
          player.angle = Math.atan2(touchAim.y, touchAim.x);
        } else {
          player.angle = Math.atan2(
            mouse.y - canvas.height / 2,
            mouse.x - canvas.width / 2
          );
        }

        const wKey = player.weapons[player.activeWeaponIdx];
        if (player.reloadingTimer > 0) {
          player.reloadingTimer -= dt;
          if (player.reloadingTimer <= 0) {
            player.ammoByWeapon[wKey] = WEAPONS[wKey].magSize;
          }
        }
        player.fireCooldown = Math.max(0, player.fireCooldown - dt);
        player.muzzleFlash = Math.max(0, player.muzzleFlash - dt);

        if ((mouse.down || touchAim.active) && player.fireCooldown <= 0) {
          fireWeapon(player, wKey, true);
        }

        // 2. Shrinking Safe Zone
        if (!zone.shrinking) {
          zone.shrinkTimer -= dt;
          if (zone.shrinkTimer <= 0) zone.shrinking = true;
        } else if (zone.radius > zone.minRadius) {
          zone.radius = Math.max(zone.minRadius, zone.radius - 16 * dt);
        }

        if (dist(player.x, player.y, zone.x, zone.y) > zone.radius) {
          player.hp = Math.max(0, player.hp - 6 * dt);
        }

        // 3. Smarter Bot AI (Looting, Taking Cover, Flanking, Healing)
        for (const bot of aliveBots) {
          bot.fireCooldown = Math.max(0, bot.fireCooldown - dt);
          bot.muzzleFlash = Math.max(0, bot.muzzleFlash - dt);
          bot.stateTimer -= dt;

          if (dist(bot.x, bot.y, zone.x, zone.y) > zone.radius) {
            bot.hp -= 5 * dt;
          }

          const dToPlayer = dist(bot.x, bot.y, player.x, player.y);

          if (bot.hp < 40 && bot.medkits > 0) {
            bot.state = 'healing';
          } else if (dToPlayer < 460) {
            bot.state = bot.hp < 60 && bot.stateTimer > 0 ? 'cover' : 'flanking';
          } else if (bot.weaponKey === 'pistol' && loot.length > 0) {
            bot.state = 'looting';
          } else {
            bot.state = 'patrol';
          }

          let moveX = 0;
          let moveY = 0;

          if (bot.state === 'healing') {
            // Retreat away from player & heal
            const awayA = Math.atan2(bot.y - player.y, bot.x - player.x);
            moveX = Math.cos(awayA);
            moveY = Math.sin(awayA);
            bot.healTimer += dt;
            if (bot.healTimer >= 1.8) {
              bot.medkits -= 1;
              bot.hp = Math.min(bot.maxHp, bot.hp + 45);
              bot.healTimer = 0;
            }
          } else if (bot.state === 'looting' && loot.length > 0) {
            const targetLoot = loot[0];
            const la = Math.atan2(targetLoot.y - bot.y, targetLoot.x - bot.x);
            moveX = Math.cos(la);
            moveY = Math.sin(la);
            if (dist(bot.x, bot.y, targetLoot.x, targetLoot.y) < 34) {
              if (targetLoot.type === 'weapon') bot.weaponKey = targetLoot.weaponKey;
              if (targetLoot.type === 'armor') bot.armor = targetLoot.level;
              loot.shift();
            }
          } else if (bot.state === 'flanking' || bot.state === 'cover') {
            const toP = Math.atan2(player.y - bot.y, player.x - bot.x);
            bot.angle = toP;
            if (bot.stateTimer <= 0) {
              bot.strafeDir *= -1;
              bot.stateTimer = 1.4 + Math.random();
            }
            const strafeA = toP + (Math.PI / 2) * bot.strafeDir;
            moveX = Math.cos(strafeA) * 0.8 + (dToPlayer > 280 ? Math.cos(toP) * 0.5 : 0);
            moveY = Math.sin(strafeA) * 0.8 + (dToPlayer > 280 ? Math.sin(toP) * 0.5 : 0);

            if (bot.fireCooldown <= 0 && dToPlayer < 430) {
              fireWeapon(bot, bot.weaponKey, false);
              bot.fireCooldown += 0.32;
            }
          } else {
            // Patrol toward safe zone center
            const toCenter = Math.atan2(zone.y - bot.y, zone.x - bot.x);
            moveX = Math.cos(toCenter);
            moveY = Math.sin(toCenter);
            bot.angle = toCenter;
          }

          bot.x += moveX * 135 * dt;
          bot.y += moveY * 135 * dt;
          bot.walkPhase += dt * 7;
          resolveWalls(bot);
          bot.x = clamp(bot.x, bot.r, MAP_SIZE - bot.r);
          bot.y = clamp(bot.y, bot.r, MAP_SIZE - bot.r);
        }

        // 4. Bullets & Destructible Crates
        for (let i = bullets.length - 1; i >= 0; i -= 1) {
          const b = bullets[i];
          b.prevX = b.x;
          b.prevY = b.y;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.rangeLeft -= Math.hypot(b.vx * dt, b.vy * dt);

          let hit = b.rangeLeft <= 0;

          // Wall hit
          if (!hit) {
            for (const bld of buildings) {
              for (const w of getBuildingWalls(bld)) {
                if (circleRectCollide(b.x, b.y, 3, w.x, w.y, w.w, w.h)) {
                  hit = true;
                  spawnParticles(b.x, b.y, '#cbd5e1', 4, 90);
                  break;
                }
              }
              if (hit) break;
            }
          }

          // Crate hit
          if (!hit) {
            for (let ci = crates.length - 1; ci >= 0; ci -= 1) {
              const c = crates[ci];
              if (circleRectCollide(b.x, b.y, 4, c.x - 18, c.y - 18, 36, 36)) {
                hit = true;
                c.hp -= b.damage;
                spawnParticles(b.x, b.y, '#d97706', 6, 110);
                if (c.hp <= 0) {
                  crates.splice(ci, 1);
                  soundEngine.playCrateBreak();
                  spawnText(c.x, c.y - 16, c.rare ? 'RARE DROP!' : 'CRATE BROKEN!', '#fbbf24');
                  loot.push(
                    c.rare
                      ? { id: `drop-${Date.now()}-${ci}`, type: 'weapon', weaponKey: 'sniper', x: c.x, y: c.y, label: 'Sniper Rifle' }
                      : { id: `drop-${Date.now()}-${ci}`, type: 'grenade', x: c.x, y: c.y, label: 'Grenade' }
                  );
                }
                break;
              }
            }
          }

          // Hit Bots / Player
          if (!hit && b.ownerIsPlayer) {
            for (const bot of aliveBots) {
              if (bot.hp > 0 && dist(b.x, b.y, bot.x, bot.y) < bot.r) {
                hit = true;
                const red = ARMOR_LEVELS[bot.armor].reduction;
                const dmg = Math.round(b.damage * (1 - red));
                bot.hp = Math.max(0, bot.hp - dmg);
                spawnParticles(b.x, b.y, '#ef4444', 7, 130);
                spawnText(bot.x, bot.y - 24, `-${dmg}`, '#fca5a5');
                if (bot.hp <= 0) {
                  player.kills += 1;
                  spawnText(bot.x, bot.y - 40, `ELIMINATED!`, '#4ade80');
                  loot.push({ id: `med-${Date.now()}`, type: 'medkit', x: bot.x, y: bot.y, label: 'Medkit' });
                }
                break;
              }
            }
          } else if (!hit && !b.ownerIsPlayer) {
            if (dist(b.x, b.y, player.x, player.y) < player.r) {
              hit = true;
              const red = ARMOR_LEVELS[player.armor].reduction;
              player.hp = Math.max(0, player.hp - b.damage * (1 - red));
              camera.shake = Math.min(14, camera.shake + 6);
              spawnParticles(b.x, b.y, '#ef4444', 7, 130);
            }
          }

          if (hit) bullets.splice(i, 1);
        }

        // 5. Grenades
        for (let i = grenades.length - 1; i >= 0; i -= 1) {
          const g = grenades[i];
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          g.vx *= Math.exp(-3.5 * dt);
          g.vy *= Math.exp(-3.5 * dt);
          g.fuse -= dt;
          if (g.fuse <= 0) {
            soundEngine.playExplosion();
            camera.shake = 14;
            spawnParticles(g.x, g.y, '#fb923c', 26, 260);
            for (const bot of aliveBots) {
              const d = dist(g.x, g.y, bot.x, bot.y);
              if (bot.hp > 0 && d < 150) {
                bot.hp = Math.max(0, bot.hp - 95 * (1 - d / 160));
                if (bot.hp === 0) player.kills += 1;
              }
            }
            if (dist(g.x, g.y, player.x, player.y) < 130) {
              player.hp = Math.max(0, player.hp - 50);
            }
            grenades.splice(i, 1);
          }
        }
      }

      // Particles, Floating Texts & Gunshots
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = floatingTexts.length - 1; i >= 0; i -= 1) {
        const ft = floatingTexts[i];
        ft.y -= 28 * dt;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }
      for (let i = gunshots.length - 1; i >= 0; i -= 1) {
        gunshots[i].life -= dt;
        if (gunshots[i].life <= 0) gunshots.splice(i, 1);
      }

      // Smooth Camera + Shake
      camera.x += (player.x - camera.x) * (1 - Math.exp(-10 * dt));
      camera.y += (player.y - camera.y) * (1 - Math.exp(-10 * dt));
      camera.shake = Math.max(0, camera.shake - 28 * dt);
      const sx = (Math.random() - 0.5) * camera.shake;
      const sy = (Math.random() - 0.5) * camera.shake;

      // === RENDER WORLD ===
      ctx.fillStyle = '#1b3a24';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(
        canvas.width / 2 - camera.x + sx,
        canvas.height / 2 - camera.y + sy
      );

      // Infinite textured grass grid around camera viewport
      const gridStep = 80;
      const viewLeft = camera.x - canvas.width / 2 - gridStep;
      const viewRight = camera.x + canvas.width / 2 + gridStep;
      const viewTop = camera.y - canvas.height / 2 - gridStep;
      const viewBottom = camera.y + canvas.height / 2 + gridStep;
      const startX = Math.floor(viewLeft / gridStep) * gridStep;
      const startY = Math.floor(viewTop / gridStep) * gridStep;

      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      for (let gx = startX; gx <= viewRight; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, viewTop);
        ctx.lineTo(gx, viewBottom);
        ctx.stroke();
      }
      for (let gy = startY; gy <= viewBottom; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(viewLeft, gy);
        ctx.lineTo(viewRight, gy);
        ctx.stroke();
      }

      // Buildings (Wood/Concrete floors + Walls + Doors)
      for (const b of buildings) {
        ctx.fillStyle = b.floorColor;
        ctx.fillRect(b.x, b.y, b.w, b.h);

        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.font = '700 16px Inter, sans-serif';
        ctx.fillText(b.name, b.x + 18, b.y + 32);

        ctx.fillStyle = b.wallColor;
        for (const w of getBuildingWalls(b)) {
          ctx.fillRect(w.x, w.y, w.w, w.h);
        }

        // Door indicator
        ctx.fillStyle = b.door.open ? 'rgba(56, 189, 248, 0.25)' : '#b45309';
        ctx.fillRect(b.door.x, b.door.y - 6, b.door.w, 12);
      }

      // Wooden Supply Crates
      for (const c of crates) {
        ctx.fillStyle = c.rare ? '#b45309' : '#92400e';
        ctx.fillRect(c.x - 18, c.y - 18, 36, 36);
        ctx.strokeStyle = c.rare ? '#fbbf24' : '#d97706';
        ctx.lineWidth = 3;
        ctx.strokeRect(c.x - 18, c.y - 18, 36, 36);
      }

      // Ground Loot with pulsing neon aura
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
      for (const item of loot) {
        const itemColor =
          item.type === 'weapon'
            ? '#38bdf8'
            : item.type === 'armor'
              ? '#a855f7'
              : item.type === 'bag'
                ? '#f59e0b'
                : '#4ade80';
        ctx.strokeStyle = itemColor;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.35 + pulse * 0.45;
        ctx.beginPath();
        ctx.arc(item.x, item.y, 13 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.fillStyle = itemColor;
        ctx.beginPath();
        ctx.arc(item.x, item.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, item.x, item.y - 18);
      }
      ctx.textAlign = 'left';

      // Draw Characters (Custom Top-Down Sprites with Walking Legs & Weapon Barrel)
      const drawPerson = (p, bodyColor, weaponKey) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        // Walking legs
        const legOff = Math.sin(p.walkPhase) * 6;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-10 + legOff, -13, 8, 6);
        ctx.fillRect(-10 - legOff, 7, 8, 6);

        // Torso
        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.arc(0, 0, p.r - 2, 0, Math.PI * 2);
        ctx.fill();
        if (p.armor > 0) {
          ctx.strokeStyle = ARMOR_LEVELS[p.armor].color;
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        // Weapon barrel
        ctx.fillStyle = WEAPONS[weaponKey]?.color || '#cbd5e1';
        ctx.fillRect(8, -3, 18, 6);

        // Muzzle flash
        if (p.muzzleFlash > 0) {
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(30, 0, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      for (const bot of aliveBots) {
        drawPerson(bot, '#e11d48', bot.weaponKey);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(bot.x - 18, bot.y - 28, 36, 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(bot.x - 18, bot.y - 28, 36 * (bot.hp / bot.maxHp), 5);
      }

      if (player.hp > 0) {
        drawPerson(player, '#22c55e', player.weapons[player.activeWeaponIdx]);
      }

      // Bullets & Trails
      for (const b of bullets) {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(b.prevX, b.prevY);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Grenades
      for (const g of grenades) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(g.x, g.y, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Particles & Floating Damage/Loot Popups
      for (const pt of particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.font = '800 14px Inter, sans-serif';
      for (const ft of floatingTexts) {
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;

      // Shrinking Safe Zone Ring
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.restore();

      // === MINI-MAP RADAR ===
      const mm = minimapRef.current;
      if (mm) {
        const mctx = mm.getContext('2d');
        const ms = mm.width;
        const scale = ms / MAP_SIZE;
        mctx.fillStyle = 'rgba(9, 15, 30, 0.9)';
        mctx.fillRect(0, 0, ms, ms);
        mctx.fillStyle = '#475569';
        for (const b of buildings) {
          mctx.fillRect(b.x * scale, b.y * scale, b.w * scale, b.h * scale);
        }
        mctx.strokeStyle = '#38bdf8';
        mctx.lineWidth = 1.5;
        mctx.beginPath();
        mctx.arc(zone.x * scale, zone.y * scale, zone.radius * scale, 0, Math.PI * 2);
        mctx.stroke();

        mctx.fillStyle = '#fb923c';
        for (const gs of gunshots) {
          mctx.beginPath();
          mctx.arc(gs.x * scale, gs.y * scale, 3, 0, Math.PI * 2);
          mctx.fill();
        }
        mctx.fillStyle = '#4ade80';
        mctx.beginPath();
        mctx.arc(player.x * scale, player.y * scale, 3.5, 0, Math.PI * 2);
        mctx.fill();
      }

      // Sync React HUD at ~15fps
      hudSyncTimer += dt;
      if (hudSyncTimer >= 0.065) {
        hudSyncTimer = 0;
        const activeW = player.weapons[player.activeWeaponIdx];
        let prompt = null;
        for (const b of buildings) {
          if (dist(player.x, player.y, b.door.x + b.door.w / 2, b.door.y) < 72) {
            prompt = `[F] ${b.door.open ? 'Close' : 'Open'} ${b.name} Door`;
            break;
          }
        }
        if (!prompt) {
          for (const item of loot) {
            if (dist(player.x, player.y, item.x, item.y) < 58) {
              prompt = `[F] Pick up ${item.label}`;
              break;
            }
          }
        }

        setHud({
          hp: Math.ceil(player.hp),
          maxHp: player.maxHp,
          armor: player.armor,
          bagLevel: player.bagLevel,
          bagCount: player.weapons.length + player.medkits + player.grenades,
          bagMax: BAG_LEVELS[player.bagLevel].capacity,
          weaponKey: activeW,
          ammo: player.ammoByWeapon[activeW],
          magSize: WEAPONS[activeW].magSize,
          reloading: player.reloadingTimer > 0,
          medkits: player.medkits,
          grenades: player.grenades,
          kills: player.kills,
          aliveBots: aliveBots.length,
          zoneTimer: Math.max(0, Math.ceil(zone.shrinkTimer)),
          outsideZone: dist(player.x, player.y, zone.x, zone.y) > zone.radius,
          nearbyPrompt: prompt,
          gameOver,
          victory,
        });
      }
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [restartKey]);

  const goHome = () => {
    window.location.assign('/');
  };

  return (
    <main className="shooter-page">
      <canvas ref={canvasRef} className="shooter-canvas" />
      {hud.outsideZone && <div className="shooter-storm-vignette" />}

      {/* Top-Left Mini-Map Radar */}
      <div className="shooter-minimap-wrap">
        <canvas ref={minimapRef} width={132} height={132} className="shooter-minimap" />
        <div className="shooter-zone-tag">
          {hud.outsideZone ? '⚠ OUTSIDE SAFE ZONE' : `Safe Zone: ${hud.zoneTimer}s`}
        </div>
      </div>

      {/* Top-Right Controls */}
      <div className="shooter-top-right">
        <div className="shooter-stat-pill">Alive: {hud.aliveBots + 1}</div>
        <div className="shooter-stat-pill">Kills: {hud.kills}</div>
        <button
          type="button"
          className="shooter-btn"
          onClick={() => {
            soundEngine.muted = !muted;
            setMuted((m) => !m);
          }}
        >
          {muted ? '🔇 Muted' : '🔊 Sound'}
        </button>
        <button type="button" className="shooter-btn primary" onClick={goHome}>
          ← Back to 3D Home
        </button>
      </div>

      {hud.nearbyPrompt && (
        <div className="shooter-prompt">{hud.nearbyPrompt}</div>
      )}

      {/* Bottom HUD */}
      <div className="shooter-bottom-hud">
        <div className="shooter-bars">
          <div className="shooter-hp-row">
            <span>HP {hud.hp}</span>
            <div className="shooter-bar-track">
              <div className="shooter-bar-fill hp" style={{ width: `${hud.hp}%` }} />
            </div>
          </div>
          <div className="shooter-meta-row">
            <span style={{ color: ARMOR_LEVELS[hud.armor].color }}>
              🛡 {ARMOR_LEVELS[hud.armor].name}
            </span>
            <span>
              🔫 {WEAPONS[hud.weaponKey].name} ({hud.reloading ? 'Reloading...' : `${hud.ammo}/${hud.magSize}`})
            </span>
          </div>
        </div>

        <div className="shooter-quick-actions">
          <button type="button" className="shooter-act" onClick={() => actionsRef.current.loot()}>
            Loot / Door (F)
          </button>
          <button type="button" className="shooter-act" onClick={() => actionsRef.current.reload()}>
            Reload (R)
          </button>
          <button type="button" className="shooter-act" onClick={() => actionsRef.current.useMedkit()}>
            Medkit ({hud.medkits})
          </button>
          <button type="button" className="shooter-act" onClick={() => actionsRef.current.throwGrenade()}>
            Grenade ({hud.grenades})
          </button>
          <button type="button" className="shooter-act" onClick={() => setBagOpen((b) => !b)}>
            Bag ({hud.bagCount}/{hud.bagMax})
          </button>
        </div>
      </div>

      {/* Mobile Dual Touch Joysticks */}
      <div className="shooter-mobile-sticks">
        <div
          className="stick-pad"
          onPointerDown={(e) => e.currentTarget.setPointerCapture?.(e.pointerId)}
          onPointerMove={(e) => {
            if (e.buttons === 0 && e.pointerType === 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            const dx = clamp((e.clientX - (r.left + r.width / 2)) / 36, -1, 1);
            const dy = clamp((e.clientY - (r.top + r.height / 2)) / 36, -1, 1);
            actionsRef.current.setMoveStick(dx, dy);
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
            }
            actionsRef.current.setMoveStick(0, 0);
          }}
          onPointerCancel={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
            }
            actionsRef.current.setMoveStick(0, 0);
          }}
        >
          MOVE
        </div>
        <div
          className="stick-pad aim"
          onPointerDown={(e) => e.currentTarget.setPointerCapture?.(e.pointerId)}
          onPointerMove={(e) => {
            if (e.buttons === 0 && e.pointerType === 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            const dx = clamp((e.clientX - (r.left + r.width / 2)) / 36, -1, 1);
            const dy = clamp((e.clientY - (r.top + r.height / 2)) / 36, -1, 1);
            actionsRef.current.setAimStick(dx, dy, true);
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
            }
            actionsRef.current.setAimStick(0, 0, false);
          }}
          onPointerCancel={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
            }
            actionsRef.current.setAimStick(0, 0, false);
          }}
        >
          AIM / FIRE
        </div>
      </div>

      {bagOpen && (
        <div className="shooter-modal" role="dialog" aria-label="Backpack">
          <div className="shooter-modal-card">
            <h3>
              {BAG_LEVELS[hud.bagLevel].name} ({hud.bagCount}/{hud.bagMax} slots)
            </h3>
            <p>Armor: {ARMOR_LEVELS[hud.armor].name} ({Math.round(ARMOR_LEVELS[hud.armor].reduction * 100)}% dmg reduction)</p>
            <p>Medkits: {hud.medkits} • Grenades: {hud.grenades}</p>
            <button type="button" className="shooter-btn primary" onClick={() => setBagOpen(false)}>
              Close Bag
            </button>
          </div>
        </div>
      )}

      {(hud.gameOver || hud.victory) && (
        <div className="shooter-modal" role="dialog" aria-label="Match Result">
          <div className="shooter-modal-card">
            <h2>{hud.victory ? '🏆 Victory Royale!' : '💀 Eliminated'}</h2>
            <p>Kills: {hud.kills}</p>
            <div className="shooter-modal-actions">
              <button
                type="button"
                className="shooter-btn primary"
                onClick={() => setRestartKey((k) => k + 1)}
              >
                Play Again
              </button>
              <button type="button" className="shooter-btn" onClick={goHome}>
                Back to 3D Home
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
