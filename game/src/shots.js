/* Emberfall Vale — screenshot staging: ?shot=day|night|craft|hud&seed=N puts
   the live game into a photogenic, fully-played state so each screenshot
   shows the checklist (character, day/night, HUD, inventory, gathering,
   building, threat) using only the game's own systems. */
'use strict';
function applyShotSetup(game, shot) {
  const { player, world } = game;
  const nearTree = world.trees[2] || world.trees[0];
  const nearBush = world.bushes[1] || world.bushes[0];
  if (shot === 'night') {
    world.timeOfDay = 0.66; world.raining = false;
    player.x = 1300; player.y = 950;
    player.inventory.wood = 9; player.inventory.stone = 6; player.inventory.berry = 5; player.inventory.torch = 1;
    player.health = 64; player.hunger = 41;
    world.campfires.push({ x: 1360, y: 990, fuel: 80, dead: false });
    world.palisades.push({ x: 1240, y: 900, hp: 60 });
    world.torches.push({ x: 1300, y: 950, snare: false, timer: 0 });
    game.creatures.push(createCreature('gloomhowl', 1180, 880, 1));
    game.creatures.push(createCreature('gloomhowl', 1440, 1060, 1));
    game.creatures.push(createCreature('sporebat', 1330, 820, 1));
    game.creatures.push(createCreature('sporebat', 1150, 1020, 1));
    addWorldMessage(world, 'Night falls — the Gloomhowls are hunting. Stay near fire!');
  } else if (shot === 'craft') {
    world.timeOfDay = 0.52; game.craftOpen = true;
    player.x = 1300; player.y = 950;
    player.inventory.wood = 14; player.inventory.stone = 8; player.inventory.berry = 6; player.inventory.torch = 1;
    player.health = 88; player.hunger = 66;
    world.campfires.push({ x: 1370, y: 1000, fuel: 85, dead: false });
    world.campfires.push({ x: 1210, y: 880, fuel: 60, dead: false });
    world.palisades.push({ x: 1240, y: 960, hp: 60 });
    world.palisades.push({ x: 1290, y: 960, hp: 60 });
    world.palisades.push({ x: 1340, y: 960, hp: 48 });
    world.torches.push({ x: 1300, y: 900, snare: true, timer: 3 });
    game.creatures.push(createCreature('sporebat', 1500, 800, 1));
    addWorldMessage(world, 'Campfire built — creatures will not cross its glow.');
  } else if (shot === 'hud') {
    world.timeOfDay = 0.3;
    player.x = nearTree ? nearTree.x + 60 : 1300; player.y = nearTree ? nearTree.y + 40 : 950;
    player.inventory.wood = 11; player.inventory.stone = 7; player.inventory.berry = 9; player.inventory.torch = 2;
    player.health = 92; player.hunger = 74;
    world.campfires.push({ x: player.x + 90, y: player.y + 60, fuel: 70, dead: false });
    if (nearBush) addPickupFloat(world, nearBush.x, nearBush.y - 20, '+1 berry', '#d66ba8');
    addWorldMessage(world, 'Berry gathered! Eat with key 4 when hungry.');
  } else {
    // 'day' (default): bright morning, player gathering beside a tree.
    world.timeOfDay = 0.22;
    player.x = nearTree ? nearTree.x + 55 : 1300; player.y = nearTree ? nearTree.y + 30 : 950;
    player.inventory.wood = 6; player.inventory.stone = 4; player.inventory.berry = 5; player.inventory.torch = 0;
    player.health = 96; player.hunger = 78;
    world.campfires.push({ x: player.x + 120, y: player.y + 80, fuel: 80, dead: false });
    game.creatures.push(createCreature('sporebat', player.x + 320, player.y - 160, 1));
    addPickupFloat(world, player.x + 20, player.y - 40, '+1 wood', '#c98f4e');
    addWorldMessage(world, 'Day 1 — gather wood and stone before dusk.');
  }
  game.state = 'playing';
}
