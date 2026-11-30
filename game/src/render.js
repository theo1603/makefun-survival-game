/* Emberfall Vale — the renderer: camera, terrain, trees/rocks/bushes, the
   pond, campfires and walls, creatures, the player, rain, and the day/night
   lighting that changes what is safe. */
'use strict';
function renderGame(ctx, game) {
  const { player, world } = game;
  const camX = clampNumber(player.x - CONFIG.canvasW / 2, 0, CONFIG.worldW - CONFIG.canvasW);
  const camY = clampNumber(player.y - CONFIG.canvasH / 2, 0, CONFIG.worldH - CONFIG.canvasH);
  game.camera = { x: camX, y: camY };
  drawTerrain(ctx, world, camX, camY);
  drawPond(ctx, world, camX, camY);
  drawStructures(ctx, world, camX, camY);
  drawResources(ctx, world, camX, camY);
  drawCreatures(ctx, game, camX, camY);
  drawPlayer(ctx, game, camX, camY);
  drawPickups(ctx, world, camX, camY);
  drawWeather(ctx, world, camX, camY);
  drawLighting(ctx, game, camX, camY);
}
function drawTerrain(ctx, world, camX, camY) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasH);
  const light = daylightLevel(world);
  g.addColorStop(0, light > 0.5 ? '#5d8a4a' : '#2e4a33');
  g.addColorStop(1, light > 0.5 ? '#4a743c' : '#243d2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  // Grass tufts and flowers, drawn in world space.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (const f of world.flowers) {
    const x = f.x - camX, y = f.y - camY;
    if (x < -10 || x > CONFIG.canvasW + 10 || y < -10 || y > CONFIG.canvasH + 10) continue;
    ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(x - 1, y + 3, 2, 6);
  }
}
function drawPond(ctx, world, camX, camY) {
  const p = world.pond, x = p.x - camX, y = p.y - camY;
  ctx.fillStyle = '#3f7d9e'; ctx.beginPath(); ctx.ellipse(x, y, p.r, p.r * 0.72, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(x - 40, y - 24, 70, 18, -0.3, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'italic 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Mirror Pond — fish sleep here', x, y + 6);
}
function drawResources(ctx, world, camX, camY) {
  for (const t of world.trees) {
    const x = t.x - camX, y = t.y - camY;
    if (x < -60 || x > CONFIG.canvasW + 60 || y < -60 || y > CONFIG.canvasH + 60) continue;
    const sway = Math.sin(world.timeOfDay * 20 + t.sway) * 2;
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 5 * t.size, y - 6, 10 * t.size, 26);
    ctx.fillStyle = t.kind === 'ember' ? '#c96a2e' : t.kind === 'pine' ? '#2f6b34' : '#3f7d3a';
    ctx.beginPath(); ctx.moveTo(x + sway, y - 78 * t.size); ctx.lineTo(x - 30 * t.size, y - 8); ctx.lineTo(x + 30 * t.size, y - 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + sway, y - 96 * t.size); ctx.lineTo(x - 20 * t.size, y - 44); ctx.lineTo(x + 20 * t.size, y - 44); ctx.closePath(); ctx.fill();
    if (t.hp < 3) { ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center'; ctx.fillText('✕'.repeat(3 - t.hp), x, y - 100 * t.size); }
  }
  for (const r of world.rocks) {
    const x = r.x - camX, y = r.y - camY;
    if (x < -50 || x > CONFIG.canvasW + 50 || y < -50 || y > CONFIG.canvasH + 50) continue;
    ctx.fillStyle = 'rgb(' + r.grey + ',' + r.grey + ',' + (r.grey + 8) + ')';
    ctx.beginPath(); ctx.ellipse(x, y, 26 * r.size, 19 * r.size, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(x - 8, y - 7, 10, 5, -0.4, 0, 6.29); ctx.fill();
  }
  for (const b of world.bushes) {
    const x = b.x - camX, y = b.y - camY;
    if (x < -50 || x > CONFIG.canvasW + 50 || y < -50 || y > CONFIG.canvasH + 50) continue;
    ctx.fillStyle = '#2f6b2f'; ctx.beginPath(); ctx.arc(x, y, 24 * b.size, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#d66ba8';
    for (let i = 0; i < b.berries; i++) { const a = i * 2.1; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 13, y + Math.sin(a) * 10 - 4, 4.5, 0, 6.29); ctx.fill(); }
  }
}
function drawStructures(ctx, world, camX, camY) {
  for (const f of world.campfires) {
    const x = f.x - camX, y = f.y - camY;
    ctx.fillStyle = '#8a8f96';
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 20, y + Math.sin(a) * 12, 6, 0, 6.29); ctx.fill(); }
    if (!f.dead) {
      const flick = Math.sin(Date.now() / 90) * 4;
      ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.moveTo(x, y - 34 - flick); ctx.lineTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.moveTo(x, y - 20 - flick); ctx.lineTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.closePath(); ctx.fill();
    } else { ctx.fillStyle = '#666'; ctx.font = '13px Georgia'; ctx.textAlign = 'center'; ctx.fillText('cold ash', x, y - 26); }
  }
  for (const w of world.palisades) {
    const x = w.x - camX, y = w.y - camY;
    ctx.fillStyle = '#7a5a30';
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 16 - 7, y + 18); ctx.lineTo(x + i * 16 - 7, y - 22); ctx.lineTo(x + i * 16, y - 32); ctx.lineTo(x + i * 16 + 7, y - 22); ctx.lineTo(x + i * 16 + 7, y + 18); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(Math.ceil(w.hp) + ' hp', x, y - 38);
  }
  for (const t of world.torches) {
    const x = t.x - camX, y = t.y - camY;
    if (t.snare) {
      ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.29); ctx.stroke();
      ctx.fillStyle = '#d66ba8'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffe9b0'; ctx.font = '12px Georgia'; ctx.textAlign = 'center'; ctx.fillText('snare', x, y - 28);
    } else {
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 3, y - 8, 6, 22);
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(x, y - 12, 7 + Math.sin(Date.now() / 120) * 1.5, 0, 6.29); ctx.fill();
    }
  }
}
function drawCreatures(ctx, game, camX, camY) {
  for (const c of game.creatures) {
    const x = c.x - camX, y = c.y - camY;
    if (x < -60 || x > CONFIG.canvasW + 60 || y < -60 || y > CONFIG.canvasH + 60) continue;
    if (c.kind === 'gloomhowl') {
      ctx.fillStyle = c.flash > 0 ? '#fff' : '#3a3f4d';
      ctx.beginPath(); ctx.ellipse(x, y, 26, 16, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 16, y - 10); ctx.lineTo(x + 24, y - 26); ctx.lineTo(x + 30, y - 8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 6, y - 12); ctx.lineTo(x + 12, y - 26); ctx.lineTo(x + 18, y - 10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 26, y - 2); ctx.lineTo(x - 40, y - 12); ctx.lineTo(x - 38, y + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(x + 20, y - 6, 3, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(x + 14, y - 8, 3, 0, 6.29); ctx.fill();
    } else {
      const flap = Math.sin(c.wobble * 2) * 8;
      ctx.fillStyle = c.flash > 0 ? '#fff' : '#6a4a8a';
      ctx.beginPath(); ctx.ellipse(x - 16, y - 6 - flap, 16, 7, -0.5, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 16, y - 6 + flap, 16, 7, 0.5, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(x + 4, y - 2, 2.5, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 20, y - 38, 40, 5);
    ctx.fillStyle = '#e05252'; ctx.fillRect(x - 20, y - 38, 40 * Math.max(0, c.hp / c.maxHp), 5);
    ctx.fillStyle = '#ffe9b0'; ctx.font = '11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(c.kind === 'gloomhowl' ? 'Gloomhowl' : 'Sporebat', x, y - 42);
  }
}
function drawPlayer(ctx, game, camX, camY) {
  const p = game.player, x = p.x - camX, y = p.y - camY;
  const bob = p.moving ? Math.sin(Date.now() / 130) * 2 : 0;
  // Torch glow drawn under the player when lit.
  if (torchLit(p)) {
    const g = ctx.createRadialGradient(x, y, 10, x, y, CONFIG.torchLightRadius);
    g.addColorStop(0, 'rgba(255,180,60,0.28)'); g.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, CONFIG.torchLightRadius, 0, 6.29); ctx.fill();
  }
  ctx.save();
  if (p.hurtFlash > 0) ctx.globalAlpha = 0.55 + 0.45 * Math.sin(Date.now() / 40);
  // Shadow, body, head, hat, axe.
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 18, 7, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3f7d4a'; ctx.fillRect(x - 13, y - 8 + bob, 26, 24);
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(x, y - 16 + bob, 12, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.arc(x, y - 20 + bob, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 14, y - 24 + bob, 28, 5);
  ctx.fillStyle = '#20242c'; ctx.beginPath(); ctx.arc(x - 4, y - 16 + bob, 1.8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4, y - 16 + bob, 1.8, 0, 6.29); ctx.fill();
  const swingA = p.swing > 0 ? -0.9 + (1 - p.swing) * 1.6 : 0.3;
  ctx.save(); ctx.translate(x + p.facing * 14, y + bob); ctx.rotate(p.facing * swingA);
  ctx.fillStyle = '#8a5a2a'; ctx.fillRect(0, -3, 26, 5);
  ctx.fillStyle = '#c9ccd4'; ctx.beginPath(); ctx.moveTo(24, -9); ctx.lineTo(36, 0); ctx.lineTo(24, 9); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  // Name tag + direction tick.
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('Wren the Forager', x, y - 34 + bob);
}
function drawPickups(ctx, world, camX, camY) {
  ctx.textAlign = 'center'; ctx.font = 'bold 15px Georgia, serif';
  for (const p of world.pickups) {
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x - camX, p.y - camY);
  }
  ctx.globalAlpha = 1;
}
function drawWeather(ctx, world, camX, camY) {
  if (!world.raining) return;
  ctx.strokeStyle = 'rgba(180,200,230,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (const d of world.rainDrops) {
    const x = d.x - camX, y = d.y - camY;
    if (x < -10 || x > CONFIG.canvasW + 10 || y < -10 || y > CONFIG.canvasH + 10) continue;
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14);
  }
  ctx.stroke();
}
function drawLighting(ctx, game, camX, camY) {
  const { world, player } = game;
  const light = daylightLevel(world);
  if (light > 0.75 && !isNight(world)) return;
  const dark = isNight(world) ? 0.62 : (1 - light) * 0.45;
  // Darkness is painted on an offscreen canvas and its light holes are cut
  // out there — never on the main canvas, where destination-out would
  // erase the world, the player and the fires themselves.
  if (!drawLighting.offscreen) drawLighting.offscreen = document.createElement('canvas');
  const off = drawLighting.offscreen;
  off.width = CONFIG.canvasW; off.height = CONFIG.canvasH;
  const octx = off.getContext('2d');
  octx.clearRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  octx.fillStyle = 'rgba(8,10,26,' + dark.toFixed(2) + ')';
  octx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  octx.globalCompositeOperation = 'destination-out';
  const holes = [];
  for (const f of world.campfires) if (!f.dead) holes.push([f.x - camX, f.y - camY, CONFIG.fireLightRadius]);
  for (const t of world.torches) if (!t.snare) holes.push([t.x - camX, t.y - camY, CONFIG.torchLightRadius]);
  holes.push([player.x - camX, player.y - camY, torchLit(player) ? 200 : 120]);
  for (const [hx, hy, hr] of holes) {
    const g = octx.createRadialGradient(hx, hy, 10, hx, hy, hr);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = g; octx.beginPath(); octx.arc(hx, hy, hr, 0, 6.29); octx.fill();
  }
  octx.globalCompositeOperation = 'source-over';
  ctx.drawImage(off, 0, 0);
}
