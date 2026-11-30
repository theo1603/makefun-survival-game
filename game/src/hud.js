/* Emberfall Vale — the HUD: health + hunger bars, day/clock, inventory slots,
   crafting panel, messages and the title / game-over screens. Same palette
   and hand-drawn style as the world itself. */
'use strict';
function drawBar(ctx, x, y, w, h, frac, fill, label, icon) {
  ctx.fillStyle = 'rgba(20,16,10,0.72)'; roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 6); ctx.fill();
  ctx.fillStyle = '#3a2f22'; roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = fill; roundRect(ctx, x, y, Math.max(0, w * frac), h, 5); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(icon + ' ' + label, x + 8, y + h / 2 + 0.5);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawHud(ctx, game) {
  const { player, world } = game;
  const W = CONFIG.canvasW;
  // Top-left: health + hunger.
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  drawBar(ctx, 18, 16, 260, 22, player.health / CONFIG.maxHealth,
    player.health > 35 ? '#c94f43' : '#e02f1d', 'HP ' + Math.ceil(player.health) + ' / 100', '♥');
  drawBar(ctx, 18, 46, 260, 22, player.hunger / CONFIG.maxHunger,
    player.hunger > 25 ? '#d99a3d' : '#e07b1d', 'FOOD ' + Math.ceil(player.hunger) + ' / 100', '◆');
  // Top-center: day + clock (sun/moon arc drawn below the text).
  ctx.fillStyle = 'rgba(20,16,10,0.72)'; roundRect(ctx, W / 2 - 130, 14, 260, 56, 10); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Day ' + world.day + (isNight(world) ? ' — Night' : isDusk(world) ? ' — Dusk' : ' — Day'), W / 2, 34);
  const cx = W / 2, cy = 58;
  ctx.strokeStyle = 'rgba(255,233,176,0.5)'; ctx.beginPath(); ctx.arc(cx, cy + 4, 18, Math.PI, 0); ctx.stroke();
  const ang = Math.PI * (1 - world.timeOfDay);
  const sx = cx + Math.cos(ang) * 18, sy = cy + 4 - Math.sin(ang) * 18;
  ctx.fillStyle = isNight(world) ? '#e8e4d2' : '#ffd94d';
  ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 6.29); ctx.fill();
  if (world.raining) { ctx.fillStyle = '#9fc4e8'; ctx.font = '13px Georgia, serif'; ctx.fillText('rain — fires burn faster', W / 2, 66); }
  // Top-right: kills / gathered / built.
  ctx.fillStyle = 'rgba(20,16,10,0.72)'; roundRect(ctx, W - 218, 14, 200, 56, 10); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = '14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Foes driven off: ' + player.kills, W - 204, 34);
  ctx.fillText('Gathered ' + player.gathered + ' · Built ' + player.built, W - 204, 56);
  // Bottom: inventory bar. Icons are drawn shapes, not emoji, so they
  // render identically in every browser.
  const slots = [
    { icon: 'tree', name: 'Wood', n: player.inventory.wood },
    { icon: 'rock', name: 'Stone', n: player.inventory.stone },
    { icon: 'berry', name: 'Berry', n: player.inventory.berry },
    { icon: 'flame', name: 'Torch', n: player.inventory.torch },
  ];
  const bw = 92, gap = 10, total = slots.length * bw + (slots.length - 1) * gap;
  let x = (W - total) / 2;
  slots.forEach((s, i) => {
    ctx.fillStyle = player.selectedSlot === i ? 'rgba(255,209,102,0.35)' : 'rgba(20,16,10,0.72)';
    roundRect(ctx, x, CONFIG.canvasH - 62, bw, 48, 8); ctx.fill();
    ctx.strokeStyle = player.selectedSlot === i ? '#ffd166' : 'rgba(255,233,176,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    drawSlotIcon(ctx, s.icon, x + bw / 2, CONFIG.canvasH - 40);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(s.name + ' ×' + s.n, x + bw / 2, CONFIG.canvasH - 20);
    x += bw + gap;
  });
  // Crafting panel (right side) when open.
  if (game.craftOpen) drawCraftPanel(ctx, game);
  // World messages, bottom-center above inventory.
  ctx.textAlign = 'center'; ctx.font = '15px Georgia, serif';
  world.messages.forEach((m, i) => {
    ctx.globalAlpha = Math.min(1, m.life);
    ctx.fillStyle = 'rgba(20,16,10,0.75)'; roundRect(ctx, W / 2 - 260, CONFIG.canvasH - 128 - i * 26, 520, 22, 8); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.fillText(m.text, W / 2, CONFIG.canvasH - 112 - i * 26);
    ctx.globalAlpha = 1;
  });
  if (game.paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, CONFIG.canvasH);
    ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Paused', W / 2, CONFIG.canvasH / 2);
    ctx.font = '18px Georgia, serif'; ctx.fillText('Press P to keep surviving', W / 2, CONFIG.canvasH / 2 + 36);
  }
}
function drawSlotIcon(ctx, kind, x, y) {
  if (kind === 'tree') {
    ctx.fillStyle = '#3f7d3a';
    ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x - 9, y + 4); ctx.lineTo(x + 9, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 2, y + 4, 4, 6);
  } else if (kind === 'rock') {
    ctx.fillStyle = '#b9c2cc'; ctx.beginPath(); ctx.ellipse(x, y, 10, 7, 0, 0, 6.29); ctx.fill();
  } else if (kind === 'berry') {
    ctx.fillStyle = '#d66ba8';
    ctx.beginPath(); ctx.arc(x - 5, y - 2, 4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 5, y - 2, 4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + 4, 4, 0, 6.29); ctx.fill();
  } else {
    ctx.fillStyle = '#ff7a2a';
    ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x - 7, y + 4); ctx.lineTo(x + 7, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x - 4, y + 4); ctx.lineTo(x + 4, y + 4); ctx.closePath(); ctx.fill();
  }
}
function drawCraftPanel(ctx, game) {
  const { player } = game;
  const x = CONFIG.canvasW - 330, y = 92, w = 312;
  ctx.fillStyle = 'rgba(24,19,12,0.88)'; roundRect(ctx, x, y, w, 34 + RECIPES.length * 62, 10); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Crafting  (C to close)', x + 14, y + 22);
  RECIPES.forEach((r, i) => {
    const ry = y + 34 + i * 62, ok = canAfford(player, r.cost);
    ctx.fillStyle = ok ? 'rgba(255,209,102,0.14)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, x + 10, ry, w - 20, 54, 8); ctx.fill();
    ctx.fillStyle = ok ? '#ffe9b0' : '#9a8f7a'; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('[' + r.key + '] ' + r.name, x + 20, ry + 20);
    ctx.font = '13px Georgia, serif';
    ctx.fillText(costText(r.cost) + (ok ? '  ✓' : '  ✗'), x + 20, ry + 40);
    ctx.font = 'italic 12px Georgia, serif'; ctx.fillStyle = '#cbb98f';
    ctx.fillText(r.desc, x + 20, ry + 52);
  });
}
function drawTitleScreen(ctx, game) {
  const W = CONFIG.canvasW, H = CONFIG.canvasH;
  ctx.fillStyle = '#1c2b1e'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2c4a2f';
  for (let i = 0; i < 40; i++) { const x = (i * 197) % W, y = (i * 131) % H; ctx.beginPath(); ctx.arc(x, y, 26 + (i % 3) * 8, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 64px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Emberfall Vale', W / 2, 190);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A survival game — gather by day, build by dusk, survive the night.', W / 2, 236);
  ctx.font = '18px Georgia, serif'; ctx.fillStyle = '#e8dcc0';
  const lines = [
    'Gather wood, stone and berries. Craft a campfire, torches and palisades.',
    'Hunger drains — eat berries (4). At night the Gloomhowls come out.',
    'Firelight keeps them back. Walls slow them. Your axe answers the rest.',
    '',
    'WASD move · E / click gather & attack · 1 torch · 2 campfire · 3 wall · 5 snare',
  ];
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 300 + i * 30));
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Click or press Enter to begin', W / 2, 540);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#b9ac8d';
  ctx.fillText('Original game · no network · sounds made with WebAudio', W / 2, 580);
}
function drawGameOverScreen(ctx, game) {
  const W = CONFIG.canvasW, H = CONFIG.canvasH;
  ctx.fillStyle = 'rgba(10,6,4,0.72)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ff8a7a'; ctx.font = 'bold 52px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('The Vale claims another…', W / 2, H / 2 - 40);
  ctx.fillStyle = '#ffe9b0'; ctx.font = '20px Georgia, serif';
  ctx.fillText('You survived ' + game.player.daysSurvived + ' day(s) · ' + game.player.kills + ' creatures driven off · ' + game.player.gathered + ' gathered · ' + game.player.built + ' built', W / 2, H / 2 + 8);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Press R to try again', W / 2, H / 2 + 56);
}
