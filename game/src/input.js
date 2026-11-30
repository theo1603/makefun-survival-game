/* Emberfall Vale — keyboard + mouse input. Keys are read every frame;
   clicks gather/attack toward the mouse and wake the audio context. */
'use strict';
function createInput() {
  return { up: false, down: false, left: false, right: false, mouseX: 640, mouseY: 360, mouseDown: false, clicked: false };
}
function bindInput(input, canvas, game) {
  const keyMap = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
  window.addEventListener('keydown', (e) => {
    if (keyMap[e.key] || e.code in keyMap) { input[keyMap[e.code] || keyMap[e.key]] = true; e.preventDefault(); }
    if (e.code === 'KeyE') game.tryGather();
    if (e.code === 'Digit1') game.tryCraft('torch');
    if (e.code === 'Digit2') game.tryCraft('campfire');
    if (e.code === 'Digit3') game.tryCraft('palisade');
    if (e.code === 'Digit4') game.tryEat();
    if (e.code === 'Digit5') game.tryCraft('snare');
    if (e.code === 'KeyC') game.toggleCraftPanel();
    if (e.code === 'KeyM') { const m = AudioSynth.toggleMute(); game.say(m ? 'Sound muted.' : 'Sound on.'); }
    if (e.code === 'KeyP') game.togglePause();
    if (e.code === 'KeyR' && !game.player.alive) game.restart();
    if (e.code === 'Enter' && game.state === 'title') game.startGame();
  });
  window.addEventListener('keyup', (e) => { if (e.code in keyMap) input[keyMap[e.code]] = false; });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    AudioSynth.ensureContext();
    if (game.state === 'title') { game.startGame(); return; }
    input.mouseDown = true; input.clicked = true; game.tryGather();
  });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
