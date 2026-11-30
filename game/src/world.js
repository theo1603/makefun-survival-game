/* Emberfall Vale — the world: terrain, trees, rocks, berry bushes, the pond,
   the day/night clock, weather, and everything the player can gather. */
'use strict';
function createWorld(seed) {
  const rng = makeSeededRandom(seed);
  const world = {
    seed, rng,
    timeOfDay: 0.12,          // 0..1 through the cycle; 0 = dawn
    day: 1,
    raining: false, rainTimer: 0, rainDrops: [],
    trees: [], rocks: [], bushes: [], flowers: [], pond: null,
    campfires: [], palisades: [], torches: [],
    pickups: [],              // floating +1 wood/stone/berry feedback
    messages: [],
  };
  world.pond = { x: 2050, y: 1450, r: 190 };
  const farFromPond = (x, y) => distanceBetween(x, y, world.pond.x, world.pond.y) > world.pond.r + 90;
  const farFromSpawn = (x, y) => distanceBetween(x, y, 1300, 950) > 130;
  for (let i = 0; i < CONFIG.treeCount; i++) {
    const x = rangeRandom(rng, 90, CONFIG.worldW - 90), y = rangeRandom(rng, 90, CONFIG.worldH - 90);
    if (!farFromPond(x, y) || !farFromSpawn(x, y)) continue;
    world.trees.push({ x, y, kind: pickRandom(rng, ['pine', 'oak', 'ember']), hp: 3, sway: rng() * 6.28, size: rangeRandom(rng, 0.85, 1.25) });
  }
  for (let i = 0; i < CONFIG.rockCount; i++) {
    const x = rangeRandom(rng, 80, CONFIG.worldW - 80), y = rangeRandom(rng, 80, CONFIG.worldH - 80);
    if (!farFromPond(x, y) || !farFromSpawn(x, y)) continue;
    world.rocks.push({ x, y, hp: 3, size: rangeRandom(rng, 0.8, 1.3), grey: Math.floor(rangeRandom(rng, 110, 160)) });
  }
  for (let i = 0; i < CONFIG.bushCount; i++) {
    const x = rangeRandom(rng, 90, CONFIG.worldW - 90), y = rangeRandom(rng, 90, CONFIG.worldH - 90);
    if (!farFromPond(x, y) || !farFromSpawn(x, y)) continue;
    world.bushes.push({ x, y, berries: 3, regrow: 0, size: rangeRandom(rng, 0.9, 1.2) });
  }
  for (let i = 0; i < CONFIG.flowerCount; i++) {
    world.flowers.push({ x: rangeRandom(rng, 40, CONFIG.worldW - 40), y: rangeRandom(rng, 40, CONFIG.worldH - 40), color: pickRandom(rng, ['#e8a2c0', '#f2d06b', '#b9a7f2', '#f2f2f2']) });
  }
  return world;
}
function isNight(world) { return world.timeOfDay >= CONFIG.nightStart && world.timeOfDay < CONFIG.nightEnd; }
function isDusk(world) { return world.timeOfDay >= CONFIG.nightStart - 0.08 && world.timeOfDay < CONFIG.nightStart; }
function daylightLevel(world) {
  // 1 = full noon sun, 0 = deep night. Smooth ramps at dawn and dusk.
  const t = world.timeOfDay;
  if (t < 0.05) return 0.25 + t / 0.05 * 0.55;
  if (t < 0.5) return 0.8 + Math.sin((t - 0.05) / 0.45 * Math.PI) * 0.2;
  if (t < CONFIG.nightStart) return 0.8 - (t - 0.5) / (CONFIG.nightStart - 0.5) * 0.55;
  if (t < CONFIG.nightEnd) return 0.12;
  return 0.12 + (t - CONFIG.nightEnd) / (1 - CONFIG.nightEnd) * 0.25;
}
function updateWorldClock(world, dt) {
  const prev = world.timeOfDay;
  world.timeOfDay += dt / CONFIG.dayLengthSec;
  if (world.timeOfDay >= 1) { world.timeOfDay -= 1; world.day += 1; world.raining = world.rng() < CONFIG.rainChancePerDay; world.rainTimer = 0; }
  if (prev < CONFIG.nightStart && world.timeOfDay >= CONFIG.nightStart) {
    addWorldMessage(world, 'Night falls — the Gloomhowls are hunting. Stay near fire!');
    AudioSynth.playEffect('night');
  }
  if (prev < CONFIG.nightEnd && world.timeOfDay >= CONFIG.nightEnd) {
    addWorldMessage(world, 'Dawn breaks over the Vale. Day ' + world.day + ' begins.');
    AudioSynth.playEffect('dawn');
  }
  if (world.raining) {
    world.rainTimer += dt;
    if (world.rainDrops.length < 120) world.rainDrops.push({ x: Math.random() * CONFIG.worldW, y: Math.random() * CONFIG.worldH, s: 500 + Math.random() * 300 });
    for (const d of world.rainDrops) { d.y += d.s * dt; d.x -= 120 * dt; if (d.y > CONFIG.worldH) { d.y = -10; d.x = Math.random() * CONFIG.worldW; } }
  }
  // Berry bushes slowly regrow.
  for (const b of world.bushes) { if (b.berries < 3) { b.regrow += dt; if (b.regrow > 25) { b.berries++; b.regrow = 0; } } }
  // Campfires burn down slowly; a fire that dies leaves cold ash.
  for (const f of world.campfires) { f.fuel -= dt; if (f.fuel <= 0 && !f.dead) { f.dead = true; addWorldMessage(world, 'A campfire has burned out.'); } }
  updateWorldPickups(world, dt);
}
function updateWorldPickups(world, dt) {
  for (let i = world.pickups.length - 1; i >= 0; i--) {
    const p = world.pickups[i]; p.life -= dt; p.y -= 34 * dt;
    if (p.life <= 0) world.pickups.splice(i, 1);
  }
  for (let i = world.messages.length - 1; i >= 0; i--) {
    world.messages[i].life -= dt;
    if (world.messages[i].life <= 0) world.messages.splice(i, 1);
  }
}
function addWorldMessage(world, text) { world.messages.push({ text, life: 5 }); if (world.messages.length > 3) world.messages.shift(); }
function addPickupFloat(world, x, y, text, color) { world.pickups.push({ x, y, text, color: color || '#fff', life: 2.5 }); }
function nearestGatherable(world, px, py) {
  let best = null, bestD = CONFIG.gatherRange;
  for (const t of world.trees) { const d = distanceBetween(px, py, t.x, t.y); if (d < bestD) { bestD = d; best = { type: 'tree', obj: t }; } }
  for (const r of world.rocks) { const d = distanceBetween(px, py, r.x, r.y); if (d < bestD) { bestD = d; best = { type: 'rock', obj: r }; } }
  for (const b of world.bushes) { if (b.berries <= 0) continue; const d = distanceBetween(px, py, b.x, b.y); if (d < bestD) { bestD = d; best = { type: 'bush', obj: b }; } }
  return best;
}
function gatherFrom(world, target, player) {
  if (target.type === 'tree') {
    target.obj.hp -= 1; player.inventory.wood += 1;
    addPickupFloat(world, target.obj.x, target.obj.y - 30, '+1 wood', '#c98f4e');
    AudioSynth.playEffect('chop');
    if (target.obj.hp <= 0) { world.trees.splice(world.trees.indexOf(target.obj), 1); player.inventory.wood += 2; addWorldMessage(world, 'Tree felled! +2 bonus wood.'); }
  } else if (target.type === 'rock') {
    target.obj.hp -= 1; player.inventory.stone += 1;
    addPickupFloat(world, target.obj.x, target.obj.y - 24, '+1 stone', '#b9c2cc');
    AudioSynth.playEffect('chop');
    if (target.obj.hp <= 0) { world.rocks.splice(world.rocks.indexOf(target.obj), 1); player.inventory.stone += 2; addWorldMessage(world, 'Rock broken! +2 bonus stone.'); }
  } else if (target.type === 'bush') {
    target.obj.berries -= 1; player.inventory.berry += 1;
    addPickupFloat(world, target.obj.x, target.obj.y - 20, '+1 berry', '#d66ba8');
    AudioSynth.playEffect('pickup');
  }
}
function nearestFireLight(world, x, y) {
  // Distance to the closest lit campfire or torch; Infinity when none.
  let best = Infinity;
  for (const f of world.campfires) if (!f.dead) best = Math.min(best, distanceBetween(x, y, f.x, f.y) - CONFIG.fireLightRadius);
  for (const t of world.torches) best = Math.min(best, distanceBetween(x, y, t.x, t.y) - CONFIG.torchLightRadius);
  return best;
}
