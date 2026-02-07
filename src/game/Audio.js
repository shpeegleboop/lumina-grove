// Procedural audio system using Web Audio API
// No audio files needed — everything is synthesized

let ctx = null;
let masterGain = null;
let musicGain = null;
let sfxGain = null;
let ambientNodes = [];
let musicInterval = null;
let isPlaying = false;

// Pentatonic scale notes (dreamy, can't sound bad)
const PENTA = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
// Lower octave for bass
const BASS = [130.81, 146.83, 164.81, 196.00, 220.00];

function getCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.6;
    masterGain.connect(ctx.destination);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.3;
    musicGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(masterGain);
  }
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

// === AMBIENT SOUNDSCAPE ===

function createNoiseBuffer(duration = 2) {
  const c = getCtx();
  const sampleRate = c.sampleRate;
  const length = sampleRate * duration;
  const buffer = c.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function startAmbient() {
  if (isPlaying) return;
  const c = getCtx();
  isPlaying = true;

  // --- Wind layer: filtered noise ---
  const noiseBuffer = createNoiseBuffer(3);
  const noise = c.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;

  const windFilter = c.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.value = 300;
  windFilter.Q.value = 1;

  const windGain = c.createGain();
  windGain.gain.value = 0.04;

  noise.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(musicGain);
  noise.start();

  // Slowly modulate wind filter for movement
  const windLFO = c.createOscillator();
  windLFO.type = 'sine';
  windLFO.frequency.value = 0.1; // Very slow
  const lfoGain = c.createGain();
  lfoGain.gain.value = 150;
  windLFO.connect(lfoGain);
  lfoGain.connect(windFilter.frequency);
  windLFO.start();

  ambientNodes.push(noise, windFilter, windGain, windLFO, lfoGain);

  // --- Drone layer: two detuned sine waves ---
  const drone1 = c.createOscillator();
  drone1.type = 'sine';
  drone1.frequency.value = 65.41; // C2
  const droneGain1 = c.createGain();
  droneGain1.gain.value = 0.025;
  drone1.connect(droneGain1);
  droneGain1.connect(musicGain);
  drone1.start();

  const drone2 = c.createOscillator();
  drone2.type = 'sine';
  drone2.frequency.value = 98.00; // G2
  const droneGain2 = c.createGain();
  droneGain2.gain.value = 0.018;
  drone2.connect(droneGain2);
  droneGain2.connect(musicGain);
  drone2.start();

  ambientNodes.push(drone1, droneGain1, drone2, droneGain2);

  // --- Cricket layer: randomized high-pitched chirps ---
  startCrickets();

  // --- Music: gentle random pentatonic chimes ---
  startMusic();
}

function startCrickets() {
  const c = getCtx();

  function chirp() {
    if (!isPlaying) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 4000 + Math.random() * 2000;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0, now);

    // Rapid on-off pattern (chirp chirp chirp)
    const chirpCount = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < chirpCount; i++) {
      const t = now + i * 0.08;
      gain.gain.setValueAtTime(0.008, t);
      gain.gain.setValueAtTime(0, t + 0.04);
    }

    gain.gain.setValueAtTime(0, now + chirpCount * 0.08 + 0.1);

    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(now);
    osc.stop(now + chirpCount * 0.08 + 0.2);

    // Schedule next chirp
    const nextDelay = 2000 + Math.random() * 6000;
    setTimeout(chirp, nextDelay);
  }

  // Start a couple of cricket "voices"
  setTimeout(chirp, 1000);
  setTimeout(chirp, 3500);
}

function startMusic() {
  const c = getCtx();

  function playChime() {
    if (!isPlaying) return;

    const now = c.currentTime;
    const note = PENTA[Math.floor(Math.random() * PENTA.length)];

    // Main tone
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = note;

    // Soft harmonic
    const osc2 = c.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = note * 2; // octave up

    const gain = c.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 3);

    const gain2 = c.createGain();
    gain2.gain.setValueAtTime(0, now);
    gain2.gain.linearRampToValueAtTime(0.015, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 2);

    // Reverb-like effect using delay
    const delay = c.createDelay();
    delay.delayTime.value = 0.3;
    const delayGain = c.createGain();
    delayGain.gain.value = 0.3;

    osc.connect(gain);
    osc2.connect(gain2);
    gain.connect(musicGain);
    gain2.connect(musicGain);
    gain.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(musicGain);

    osc.start(now);
    osc.stop(now + 3.5);
    osc2.start(now);
    osc2.stop(now + 2.5);

    // Occasionally play a bass note too
    if (Math.random() < 0.3) {
      const bassNote = BASS[Math.floor(Math.random() * BASS.length)];
      const bassOsc = c.createOscillator();
      bassOsc.type = 'sine';
      bassOsc.frequency.value = bassNote;
      const bassGain = c.createGain();
      bassGain.gain.setValueAtTime(0, now + 0.5);
      bassGain.gain.linearRampToValueAtTime(0.02, now + 0.8);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 4);
      bassOsc.connect(bassGain);
      bassGain.connect(musicGain);
      bassOsc.start(now + 0.5);
      bassOsc.stop(now + 4.5);
    }
  }

  // Random intervals between chimes (3-8 seconds)
  function scheduleNext() {
    if (!isPlaying) return;
    playChime();
    const nextDelay = 3000 + Math.random() * 5000;
    musicInterval = setTimeout(scheduleNext, nextDelay);
  }

  scheduleNext();
}

function stopAmbient() {
  isPlaying = false;
  if (musicInterval) {
    clearTimeout(musicInterval);
    musicInterval = null;
  }
  for (const node of ambientNodes) {
    try { node.disconnect(); } catch (e) {}
    try { node.stop?.(); } catch (e) {}
  }
  ambientNodes = [];
}

// === SFX ===

function playTone(freq, duration = 0.3, volume = 0.1, type = 'sine', ramp = 'exp') {
  const c = getCtx();
  const now = c.currentTime;

  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;

  const gain = c.createGain();
  gain.gain.setValueAtTime(volume, now);
  if (ramp === 'exp') {
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  } else {
    gain.gain.linearRampToValueAtTime(0, now + duration);
  }

  osc.connect(gain);
  gain.connect(sfxGain);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

function playPlant() {
  // Soft ascending two-note chime
  const c = getCtx();
  const now = c.currentTime;
  const base = PENTA[Math.floor(Math.random() * 4) + 2]; // Higher notes

  // Note 1
  const osc1 = c.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.value = base;
  const g1 = c.createGain();
  g1.gain.setValueAtTime(0.12, now);
  g1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
  osc1.connect(g1);
  g1.connect(sfxGain);
  osc1.start(now);
  osc1.stop(now + 0.5);

  // Note 2 (a fifth up)
  const osc2 = c.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.value = base * 1.5;
  const g2 = c.createGain();
  g2.gain.setValueAtTime(0, now + 0.1);
  g2.gain.linearRampToValueAtTime(0.08, now + 0.15);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
  osc2.connect(g2);
  g2.connect(sfxGain);
  osc2.start(now + 0.1);
  osc2.stop(now + 0.7);
}

function playHarvest() {
  // Sparkly ascending arpeggio
  const c = getCtx();
  const now = c.currentTime;
  const notes = [PENTA[3], PENTA[5], PENTA[6]];

  notes.forEach((freq, i) => {
    const t = now + i * 0.08;
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.35);
  });
}

function playWater() {
  // Soft water drop — descending pitch with noise
  const c = getCtx();
  const now = c.currentTime;

  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(800, now);
  osc.frequency.exponentialRampToValueAtTime(200, now + 0.2);

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  osc.connect(gain);
  gain.connect(sfxGain);
  osc.start(now);
  osc.stop(now + 0.35);

  // Tiny splash noise
  const noiseBuffer = createNoiseBuffer(0.15);
  const noise = c.createBufferSource();
  noise.buffer = noiseBuffer;
  const nf = c.createBiquadFilter();
  nf.type = 'bandpass';
  nf.frequency.value = 2000;
  nf.Q.value = 0.5;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.04, now + 0.05);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  noise.connect(nf);
  nf.connect(ng);
  ng.connect(sfxGain);
  noise.start(now + 0.05);
}

function playDiscovery() {
  // Magical ascending scale with harmonics
  const c = getCtx();
  const now = c.currentTime;
  const notes = [PENTA[0], PENTA[2], PENTA[4], PENTA[5], PENTA[7]];

  notes.forEach((freq, i) => {
    const t = now + i * 0.12;

    // Main note
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

    // Harmonic
    const osc2 = c.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const gain2 = c.createGain();
    gain2.gain.setValueAtTime(0.04, t);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

    osc.connect(gain);
    osc2.connect(gain2);
    gain.connect(sfxGain);
    gain2.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.9);
    osc2.start(t);
    osc2.stop(t + 0.6);
  });
}

function playCreature() {
  // Soft mysterious two-note ping
  const c = getCtx();
  const now = c.currentTime;

  [0, 1].forEach(i => {
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 600 + i * 200;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.06, now + i * 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.5);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now + i * 0.15);
    osc.stop(now + i * 0.15 + 0.55);
  });
}

// === PUBLIC API ===

export const Audio = {
  start() {
    startAmbient();
  },

  stop() {
    stopAmbient();
  },

  toggle() {
    if (isPlaying) {
      stopAmbient();
    } else {
      startAmbient();
    }
    return isPlaying;
  },

  get playing() {
    return isPlaying;
  },

  setMusicVolume(v) {
    if (musicGain) musicGain.gain.value = v * 0.3;
  },

  setSfxVolume(v) {
    if (sfxGain) sfxGain.gain.value = v * 0.5;
  },

  // SFX
  plant: playPlant,
  harvest: playHarvest,
  water: playWater,
  discovery: playDiscovery,
  creature: playCreature,
};
