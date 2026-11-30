/* Emberfall Vale — the game loop: builds the world, steps the simulation,
   renders each frame, and exposes the live state for testing and screenshots. */
'use strict';
const EmberfallGame = {
  canvas: null, ctx: null, world: null, player: null, creatures: [],
  input: null, state: 'title', craftOpen: false, paused: false,
  camera: { x: 0, y: 0 }, lastTime: 0, spawnTimer: 0,
  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    const params = new URLSearchParams(window.location.search);
    const seed = Number(params.get('seed') || '7');
    this.world = createWorld(seed);
    this.player = createPlayer();
    this.creatures = [];
    this.input = createInput();
    bindInput(this.input, this.canvas, this);
    const shot = params.get('shot');
    if (shot) applyShotSetup(this, shot);
    this.lastTime = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000 || 0.016);
      this.lastTime = now;
      this.update(dt);
      this.render();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    window.__game = this;
    window.__ready = true;
  },
  startGame() { if (this.state === 'title') { this.state = 'playing'; AudioSynth.ensureContext(); this.say('Day 1 — gather wood and stone before dusk.'); } },
  restart() {
    const params = new URLSearchParams(window.location.search);
    this.world = createWorld(Number(params.get('seed') || '7'));
    this.player = createPlayer(); this.creatures = []; this.state = 'playing'; this.craftOpen = false;
  },
  say(text) { addWorldMessage(this.world, text); },
  toggleCraftPanel() { this.craftOpen = !this.craftOpen; },
  togglePause() { if (this.state === 'playing') this.paused = !this.paused; },
  tryGather() { if (this.state === 'playing' && !this.paused) playerGatherOrAttack(this.player, this.world, this.creatures); },
  tryCraft(id) { if (this.state === 'playing' && !this.paused) craftRecipe(this.world, this.player, id); },
  tryEat() { if (this.state === 'playing' && !this.paused) playerEatBerry(this.player, this.world); },
  update(dt) {
    if (this.state !== 'playing' || this.paused) return;
    updateWorldClock(this.world, dt);
    updatePlayer(this.player, this.world, this.input, dt);
    updateSnares(this.world, this.player, dt);
    this.spawnTimer += dt;
    if (this.spawnTimer > 2.5) { this.spawnTimer = 0; spawnNightCreatures(this.world, this.player, this.creatures); }
    updateCreatures(this.creatures, this.world, this.player, dt);
  },
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
    if (this.state === 'title') { drawTitleScreen(ctx, this); return; }
    renderGame(ctx, this);
    drawHud(ctx, this);
    if (!this.player.alive) drawGameOverScreen(ctx, this);
  },
};
window.addEventListener('DOMContentLoaded', () => EmberfallGame.init());
