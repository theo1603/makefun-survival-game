/* Emberfall Vale — the survivor: movement, gathering, eating, health/hunger,
   and the camp the player builds around. */
'use strict';
function createPlayer() {
  return {
    x: 1300, y: 950, vx: 0, vy: 0, facing: 1, moving: false,
    health: CONFIG.maxHealth, hunger: 82,
    inventory: { wood: 0, stone: 0, berry: 2, torch: 0 },
    attackTimer: 0, gatherTimer: 0, swing: 0, hurtFlash: 0,
    kills: 0, gathered: 0, built: 0, daysSurvived: 0,
    alive: true, selectedSlot: 0,
  };
}
function updatePlayer(player, world, input, dt) {
  if (!player.alive) return;
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(mx, my);
  if (len > 0) { mx /= len; my /= len; player.moving = true; if (mx !== 0) player.facing = mx > 0 ? 1 : -1; }
  else player.moving = false;
  const speed = CONFIG.playerSpeed * (isNight(world) ? 1.05 : 1);
  player.x = clampNumber(player.x + mx * speed * dt, 30, CONFIG.worldW - 30);
  player.y = clampNumber(player.y + my * speed * dt, 30, CONFIG.worldH - 30);
  // Keep out of the pond.
  const pd = distanceBetween(player.x, player.y, world.pond.x, world.pond.y);
  if (pd < world.pond.r + 12) {
    const a = Math.atan2(player.y - world.pond.y, player.x - world.pond.x);
    player.x = world.pond.x + Math.cos(a) * (world.pond.r + 12);
    player.y = world.pond.y + Math.sin(a) * (world.pond.r + 12);
  }
  // Hunger drains; faster at night, and starvation eats health.
  const drain = isNight(world) ? CONFIG.hungerDrainNight : CONFIG.hungerDrainPerSec;
  player.hunger = clampNumber(player.hunger - drain * dt, 0, CONFIG.maxHunger);
  if (player.hunger <= 0) {
    player.health -= CONFIG.starveDamagePerSec * dt;
    if (Math.random() < dt * 0.5) addWorldMessage(world, 'You are starving! Eat berries (key 4).');
  }
  if (player.health <= 0) { player.health = 0; player.alive = false; addWorldMessage(world, 'You did not survive the Vale… press R to try again.'); }
  player.attackTimer = Math.max(0, player.attackTimer - dt);
  player.gatherTimer = Math.max(0, player.gatherTimer - dt);
  player.swing = Math.max(0, player.swing - dt * 3);
  player.hurtFlash = Math.max(0, player.hurtFlash - dt * 2);
  player.daysSurvived = world.day;
}
function playerGatherOrAttack(player, world, creatures) {
  if (!player.alive || player.gatherTimer > 0) return;
  player.gatherTimer = 0.32; player.swing = 1;
  const foe = nearestCreatureInRange(creatures, player.x, player.y, CONFIG.attackRange);
  if (foe) { damageCreature(foe, CONFIG.attackDamage, world, player); AudioSynth.playEffect('hit'); return; }
  const target = nearestGatherable(world, player.x, player.y);
  if (target) { gatherFrom(world, target, player); player.gathered++; }
}
function playerEatBerry(player, world) {
  if (!player.alive) return;
  if (player.inventory.berry <= 0) { addWorldMessage(world, 'No berries — gather them from pink bushes.'); return; }
  if (player.hunger >= CONFIG.maxHunger && player.health >= CONFIG.maxHealth) { addWorldMessage(world, 'Already full and healthy. Save the berries.'); return; }
  player.inventory.berry -= 1;
  player.hunger = clampNumber(player.hunger + CONFIG.berryFood, 0, CONFIG.maxHunger);
  player.health = clampNumber(player.health + CONFIG.berryHeal, 0, CONFIG.maxHealth);
  addPickupFloat(world, player.x, player.y - 34, '+food', '#7ddb7d');
  AudioSynth.playEffect('eat');
}
function damagePlayer(player, amount, world) {
  if (!player.alive) return;
  player.health -= amount; player.hurtFlash = 1;
  AudioSynth.playEffect('hurt');
  if (player.health <= 0) { player.health = 0; player.alive = false; }
}
