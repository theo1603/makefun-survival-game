/* Emberfall Vale — tiny WebAudio synth: no audio files, every sound is
   generated. Callers ask for a named effect; mute toggles everything. */
'use strict';
const AudioSynth = {
  ctx: null, muted: false,
  ensureContext() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  toggleMute() { this.muted = !this.muted; return this.muted; },
  playTone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ctx = this.ensureContext(); if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  },
  playEffect(name) {
    if (this.muted) return;
    if (name === 'chop') this.playTone(180, 0.12, 'square', 0.10, 90);
    else if (name === 'pickup') { this.playTone(520, 0.09, 'sine', 0.12); setTimeout(() => this.playTone(780, 0.12, 'sine', 0.10), 70); }
    else if (name === 'eat') this.playTone(300, 0.15, 'triangle', 0.12, 520);
    else if (name === 'craft') { this.playTone(440, 0.1, 'triangle', 0.12); setTimeout(() => this.playTone(660, 0.14, 'triangle', 0.12), 90); }
    else if (name === 'hit') this.playTone(140, 0.16, 'sawtooth', 0.14, 60);
    else if (name === 'hurt') this.playTone(220, 0.25, 'sawtooth', 0.14, 110);
    else if (name === 'creatureDie') this.playTone(320, 0.3, 'square', 0.10, 50);
    else if (name === 'night') { this.playTone(98, 0.7, 'sine', 0.10, 65); setTimeout(() => this.playTone(147, 0.7, 'sine', 0.07), 200); }
    else if (name === 'dawn') { this.playTone(392, 0.25, 'sine', 0.10); setTimeout(() => this.playTone(523, 0.3, 'sine', 0.10), 160); }
    else if (name === 'fire') this.playTone(90, 0.2, 'triangle', 0.06, 130);
  },
};
