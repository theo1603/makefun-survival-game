/* Emberfall Vale — shared tuning numbers. One place for every balance knob. */
'use strict';
const CONFIG = {
  canvasW: 1280, canvasH: 720,
  worldW: 2600, worldH: 1900,
  dayLengthSec: 120,          // one full day/night cycle
  nightStart: 0.58,           // fraction of the cycle when dusk begins
  nightEnd: 0.96,
  playerSpeed: 235,
  playerRadius: 18,
  gatherRange: 78,
  attackRange: 92,
  attackDamage: 34,
  attackCooldown: 0.38,
  maxHealth: 100,
  maxHunger: 100,
  hungerDrainPerSec: 0.55,    // faster at night
  hungerDrainNight: 0.85,
  starveDamagePerSec: 3,
  berryFood: 22,
  berryHeal: 4,
  creatureSpawnNight: 5,      // max night creatures alive at once
  fireLightRadius: 260,
  torchLightRadius: 170,
  rainChancePerDay: 0.45,
  treeCount: 64,
  rockCount: 34,
  bushCount: 26,
  flowerCount: 90,
};
