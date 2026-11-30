/* Emberfall Vale — the threats: Gloomhowls that stalk at night and Sporebats
   that drift in from the dark. Firelight holds them back; walls slow them. */
'use strict';
function createCreature(kind, x, y, day) {
  if (kind === 'gloomhowl') return { kind, x, y, hp: 60 + day * 8, maxHp: 60 + day * 8, speed: 118 + day * 4, damage: 11, radius: 20, attackTimer: 0, wobble: Math.random() * 6.28, flash: 0 };
  return { kind, x, y, hp: 34 + day * 5, maxHp: 34 + day * 5, speed: 88 + day * 4, damage: 7, radius: 15, attackTimer: 0, wobble: Math.random() * 6.28, flash: 0 };
}
function spawnNightCreatures(world, player, creatures) {
  if (!isNight(world)) return;
  const target = Math.min(CONFIG.creatureSpawnNight, 2 + world.day);
  const alive = creatures.filter((c) => c.kind === 'gloomhowl' || c.kind === 'sporebat').length;
  if (alive >= target) return;
  const angle = Math.random() * Math.PI * 2;
  const dist = 620 + Math.random() * 260;
  const x = clampNumber(player.x + Math.cos(angle) * dist, 40, CONFIG.worldW - 40);
  const y = clampNumber(player.y + Math.sin(angle) * dist, 40, CONFIG.worldH - 40);
  const kind = Math.random() < 0.6 ? 'gloomhowl' : 'sporebat';
  creatures.push(createCreature(kind, x, y, world.day));
}
function updateCreatures(creatures, world, player, dt) {
  for (let i = creatures.length - 1; i >= 0; i--) {
    const c = creatures[i];
    c.flash = Math.max(0, c.flash - dt * 3);
    c.attackTimer = Math.max(0, c.attackTimer - dt);
    c.wobble += dt * 3;
    const d = distanceBetween(c.x, c.y, player.x, player.y);
    // Firelight frightens them: they circle outside a lit campfire's glow.
    const fireDist = nearestFireLight(world, c.x, c.y);
    let tx = player.x, ty = player.y;
    if (fireDist < 0 && d < 420) {
      // Back away from the fire, circling the player instead of charging in.
      const a = Math.atan2(c.y - player.y, c.x - player.x);
      tx = player.x + Math.cos(a + 1.2) * 300; ty = player.y + Math.sin(a + 1.2) * 300;
    }
    let dx = tx - c.x, dy = ty - c.y;
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    if (c.kind === 'sporebat') { dx += Math.cos(c.wobble) * 0.5; dy += Math.sin(c.wobble * 1.3) * 0.5; const l2 = Math.hypot(dx, dy) || 1; dx /= l2; dy /= l2; }
    // Palisades block: creatures stop at a wall and chew on it instead.
    const wall = nearestPalisade(world, c.x + dx * 30, c.y + dy * 30);
    if (wall && d > 60) { wall.hp -= 4 * dt; if (wall.hp <= 0) { world.palisades.splice(world.palisades.indexOf(wall), 1); addWorldMessage(world, 'A palisade was smashed!'); } }
    else { c.x += dx * c.speed * dt; c.y += dy * c.speed * dt; }
    c.x = clampNumber(c.x, 20, CONFIG.worldW - 20);
    c.y = clampNumber(c.y, 20, CONFIG.worldH - 20);
    if (d < c.radius + CONFIG.playerRadius + 6 && c.attackTimer <= 0 && player.alive) {
      c.attackTimer = 0.9; damagePlayer(player, c.damage, world);
      addPickupFloat(world, player.x, player.y - 30, '-' + c.damage + ' HP', '#ff6b6b');
    }
    if (c.hp <= 0) creatures.splice(i, 1);
  }
  // Dawn scatters the night creatures.
  if (!isNight(world) && !isDusk(world) && world.timeOfDay < 0.1) {
    for (let i = creatures.length - 1; i >= 0; i--) if (Math.random() < 0.1) creatures.splice(i, 1);
  }
}
function nearestPalisade(world, x, y) {
  for (const w of world.palisades) if (distanceBetween(x, y, w.x, w.y) < 46) return w;
  return null;
}
function nearestCreatureInRange(creatures, x, y, range) {
  let best = null, bestD = range;
  for (const c of creatures) { const d = distanceBetween(x, y, c.x, c.y); if (d < bestD) { bestD = d; best = c; } }
  return best;
}
function damageCreature(creature, amount, world, player) {
  creature.hp -= amount; creature.flash = 1;
  addPickupFloat(world, creature.x, creature.y - 26, '-' + amount, '#ffd166');
  if (creature.hp <= 0) {
    player.kills += 1;
    player.inventory.berry += 1; // the creature drops a foraged snack
    addWorldMessage(world, 'Threat driven off! +1 berry found on it.');
    AudioSynth.playEffect('creatureDie');
  }
}
