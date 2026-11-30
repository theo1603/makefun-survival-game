/* Emberfall Vale — deterministic seeded random numbers, so the world
   (and every screenshot) is the same on every load with the same seed. */
'use strict';
function makeSeededRandom(seed) {
  let s = seed >>> 0 || 1;
  return function nextRandom() {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
function pickRandom(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function rangeRandom(rng, min, max) { return min + rng() * (max - min); }
function clampNumber(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function distanceBetween(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
