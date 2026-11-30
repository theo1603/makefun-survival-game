/* Emberfall Vale — crafting: spend gathered wood and stone to answer the
   night. Every recipe trades one resource for safety somewhere else. */
'use strict';
const RECIPES = [
  { id: 'torch', name: 'Ember Torch', key: '1', cost: { wood: 2 }, desc: 'Light that keeps Gloomhowls away.', build: (w, p) => { p.inventory.torch += 1; } },
  { id: 'campfire', name: 'Campfire', key: '2', cost: { wood: 5, stone: 3 }, desc: 'Firelight creatures will not cross.', build: (w, p) => { w.campfires.push({ x: p.x + p.facing * 60, y: p.y + 30, fuel: 90, dead: false }); } },
  { id: 'palisade', name: 'Palisade Wall', key: '3', cost: { wood: 4 }, desc: 'Stakes that block creatures.', build: (w, p) => { w.palisades.push({ x: p.x + p.facing * 70, y: p.y, hp: 60 }); } },
  { id: 'snare', name: 'Berry Snare', key: '5', cost: { wood: 3, stone: 1 }, desc: '+1 berry every few seconds.', build: (w, p) => { w.torches.push({ x: p.x, y: p.y, snare: true, timer: 0 }); } },
];
function canAfford(player, cost) {
  for (const k of Object.keys(cost)) if ((player.inventory[k] || 0) < cost[k]) return false;
  return true;
}
function costText(cost) {
  return Object.keys(cost).map((k) => cost[k] + ' ' + k).join(' + ');
}
function craftRecipe(world, player, recipeId) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe || !player.alive) return false;
  if (!canAfford(player, recipe.cost)) {
    addWorldMessage(world, 'Not enough for ' + recipe.name + ': need ' + costText(recipe.cost) + '.');
    return false;
  }
  for (const k of Object.keys(recipe.cost)) player.inventory[k] -= recipe.cost[k];
  recipe.build(world, player);
  player.built += 1;
  addPickupFloat(world, player.x, player.y - 40, recipe.name + ' built!', '#ffd166');
  addWorldMessage(world, recipe.name + ' built — ' + recipe.desc);
  AudioSynth.playEffect('craft');
  return true;
}
function updateSnares(world, player, dt) {
  for (const t of world.torches) {
    if (!t.snare) continue;
    t.timer += dt;
    if (t.timer > 14) { t.timer = 0; player.inventory.berry += 1; addWorldMessage(world, 'Your snare caught berries! +1 berry.'); AudioSynth.playEffect('pickup'); }
  }
}
function torchLit(player) { return player.inventory.torch > 0; }
