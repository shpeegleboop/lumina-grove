import * as PIXI from 'pixi.js';

// Pre-rendered glow texture cache
const glowTextureCache = new Map();

/**
 * Creates a radial gradient glow texture.
 * Uses additive blending for beautiful soft glows.
 */
export function createGlowTexture(renderer, radius = 64, color = 0xffffff) {
  const key = `${radius}_${color}`;
  if (glowTextureCache.has(key)) {
    return glowTextureCache.get(key);
  }

  const canvas = document.createElement('canvas');
  const size = radius * 2;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Extract RGB from hex color
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;

  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.6)`);
  gradient.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, 0.3)`);
  gradient.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.1)`);
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = PIXI.Texture.from(canvas);
  glowTextureCache.set(key, texture);
  return texture;
}

/**
 * Creates the main plant sprite shape (procedurally generated).
 * Each plant type has a unique visual.
 */
export function createPlantTexture(plantId, stage, color, accentColor) {
  const canvas = document.createElement('canvas');
  const size = 80;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  const ar = (accentColor >> 16) & 0xff;
  const ag = (accentColor >> 8) & 0xff;
  const ab = accentColor & 0xff;

  const scale = stage === 0 ? 0.3 : stage === 1 ? 0.6 : 1.0;
  const alpha = stage === 0 ? 0.5 : stage === 1 ? 0.75 : 1.0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  switch (plantId) {
    case 'moonbloom':
      drawFlower(ctx, r, g, b, ar, ag, ab, 5);
      break;
    case 'ember_moss':
      drawMoss(ctx, r, g, b);
      break;
    case 'starshroom':
      drawMushroom(ctx, r, g, b, ar, ag, ab);
      break;
    case 'crystal_fern':
      drawFern(ctx, r, g, b, ar, ag, ab);
      break;
    case 'twilight_lily':
      drawFlower(ctx, r, g, b, ar, ag, ab, 6);
      break;
    case 'dewbell':
      drawBell(ctx, r, g, b);
      break;
    case 'whisper_vine':
      drawVine(ctx, r, g, b, ar, ag, ab);
      break;
    case 'prism_rose':
      drawRose(ctx, r, g, b, ar, ag, ab);
      break;
    case 'nightcap_giant':
      drawMushroom(ctx, r, g, b, ar, ag, ab, true);
      break;
    case 'lantern_pod':
      drawLantern(ctx, r, g, b, ar, ag, ab);
      break;
    case 'aurora_grass':
      drawGrass(ctx, r, g, b, ar, ag, ab);
      break;
    case 'starweaver':
      drawStarweaver(ctx, r, g, b, ar, ag, ab);
      break;
    case 'sunstone_bloom':
      drawFlower(ctx, r, g, b, ar, ag, ab, 8);
      break;
    case 'void_orchid':
      drawOrchid(ctx, r, g, b, ar, ag, ab);
      break;
    case 'frost_crown':
      drawCrystal(ctx, r, g, b, ar, ag, ab);
      break;
    case 'heartwood_tree':
      drawTree(ctx, r, g, b, ar, ag, ab);
      break;
    default:
      drawFlower(ctx, r, g, b, ar, ag, ab, 5);
  }

  ctx.restore();
  return PIXI.Texture.from(canvas);
}

// === Drawing functions ===

function drawFlower(ctx, r, g, b, ar, ag, ab, petals = 5) {
  // Stem
  ctx.strokeStyle = `rgba(${Math.floor(r * 0.4)}, ${Math.floor(g * 0.6)}, ${Math.floor(b * 0.4)}, 0.8)`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.quadraticCurveTo(-2, 5, 0, -5);
  ctx.stroke();

  // Petals
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.8)`;
    ctx.beginPath();
    ctx.ellipse(0, -14, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Center
  ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.9)`;
  ctx.beginPath();
  ctx.arc(0, -5, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoss(ctx, r, g, b) {
  // Carpet of small bumps
  for (let i = 0; i < 12; i++) {
    const x = (Math.random() - 0.5) * 30;
    const y = (Math.random() - 0.5) * 20 + 5;
    const rad = 4 + Math.random() * 6;
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.4 + Math.random() * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rad, rad * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMushroom(ctx, r, g, b, ar, ag, ab, large = false) {
  const scale = large ? 1.3 : 1;
  // Stem
  ctx.fillStyle = `rgba(${Math.floor(r * 0.6)}, ${Math.floor(g * 0.6)}, ${Math.floor(b * 0.6)}, 0.7)`;
  ctx.beginPath();
  ctx.fillRect(-4 * scale, -2 * scale, 8 * scale, 20 * scale);

  // Cap
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.85)`;
  ctx.beginPath();
  ctx.ellipse(0, -5 * scale, 16 * scale, 12 * scale, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Spots
  ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.5)`;
  ctx.beginPath();
  ctx.arc(-6 * scale, -10 * scale, 2.5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4 * scale, -8 * scale, 2 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawFern(ctx, r, g, b, ar, ag, ab) {
  // Multiple fronds
  for (let f = 0; f < 3; f++) {
    const baseAngle = (f - 1) * 0.4;
    ctx.save();
    ctx.rotate(baseAngle);
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.7)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.quadraticCurveTo(0, -5, 2 * (f - 1), -20);
    ctx.stroke();

    // Leaves
    for (let i = 0; i < 5; i++) {
      const y = 10 - i * 6;
      const leafLen = 8 - i * 0.8;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.5 + i * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(leafLen * 0.5, y, leafLen, 2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-leafLen * 0.5, y, leafLen, 2, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawBell(ctx, r, g, b) {
  // Stem
  ctx.strokeStyle = `rgba(${r * 0.5}, ${g * 0.7}, ${b * 0.5}, 0.7)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.quadraticCurveTo(5, 0, 0, -10);
  ctx.stroke();

  // Bell shape
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.7)`;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.quadraticCurveTo(-10, -12, 0, -15);
  ctx.quadraticCurveTo(10, -12, 8, 0);
  ctx.quadraticCurveTo(0, 3, -8, 0);
  ctx.fill();

  // Dew drop
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
  ctx.beginPath();
  ctx.arc(0, 3, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawVine(ctx, r, g, b, ar, ag, ab) {
  for (let i = 0; i < 3; i++) {
    const offsetX = (i - 1) * 8;
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.7)`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(offsetX, 18);
    const cp1x = offsetX + Math.sin(i) * 8;
    const cp1y = 0;
    const cp2x = offsetX - Math.sin(i) * 6;
    const cp2y = -15;
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, offsetX + (i - 1) * 3, -22);
    ctx.stroke();

    // Small leaves
    ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.6)`;
    ctx.beginPath();
    ctx.ellipse(cp1x + 3, cp1y, 4, 2, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRose(ctx, r, g, b, ar, ag, ab) {
  // Stem
  ctx.strokeStyle = `rgba(50, 120, 50, 0.6)`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.lineTo(0, -3);
  ctx.stroke();

  // Layered petals (rose spiral)
  for (let layer = 3; layer >= 0; layer--) {
    const radius = 6 + layer * 3.5;
    const count = 5 + layer;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + layer * 0.3;
      const px = Math.cos(angle) * (radius * 0.5);
      const py = Math.sin(angle) * (radius * 0.5) - 8;
      const a = 0.4 + (3 - layer) * 0.15;
      // Shift color per layer for rainbow effect
      const hueShift = (layer * 30 + i * 20) % 360;
      ctx.fillStyle = `hsla(${hueShift + 280}, 80%, 75%, ${a})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 5, 7, angle, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLantern(ctx, r, g, b, ar, ag, ab) {
  // Stem
  ctx.strokeStyle = `rgba(${r * 0.4}, ${g * 0.4}, ${b * 0.4}, 0.6)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.quadraticCurveTo(8, 0, 3, -8);
  ctx.stroke();

  // Pod
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.8)`;
  ctx.beginPath();
  ctx.ellipse(3, -12, 10, 8, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Inner glow
  ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.6)`;
  ctx.beginPath();
  ctx.ellipse(3, -12, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGrass(ctx, r, g, b, ar, ag, ab) {
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 5;
    const height = 18 + Math.random() * 12;
    const sway = Math.sin(i * 0.8) * 4;
    // Alternate colors for aurora effect
    const useAccent = i % 2 === 0;
    const cr = useAccent ? ar : r;
    const cg = useAccent ? ag : g;
    const cb = useAccent ? ab : b;
    ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, 0.7)`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 15);
    ctx.quadraticCurveTo(x + sway, 15 - height / 2, x + sway * 1.5, 15 - height);
    ctx.stroke();
  }
}

function drawStarweaver(ctx, r, g, b, ar, ag, ab) {
  // Ethereal plant with star-like points
  ctx.strokeStyle = `rgba(${r * 0.6}, ${g * 0.6}, ${b * 0.6}, 0.5)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.lineTo(0, -5);
  ctx.stroke();

  // Star points
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const len = 12 + (i % 2) * 6;
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.4 + (i % 2) * 0.3})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(Math.cos(angle) * len, -8 + Math.sin(angle) * len);
    ctx.stroke();

    // Star dot at tip
    ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.8)`;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * len, -8 + Math.sin(angle) * len, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOrchid(ctx, r, g, b, ar, ag, ab) {
  // Stem
  ctx.strokeStyle = `rgba(${r * 0.3}, ${g * 0.3}, ${b * 0.3}, 0.6)`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.quadraticCurveTo(-3, 5, 0, -5);
  ctx.stroke();

  // Dark center
  ctx.fillStyle = `rgba(${Math.floor(r * 0.3)}, ${Math.floor(g * 0.2)}, ${Math.floor(b * 0.3)}, 0.9)`;
  ctx.beginPath();
  ctx.ellipse(0, -10, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bright edges (3 petals)
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(0, -10);
    ctx.rotate(angle);
    ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.9)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 5, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCrystal(ctx, r, g, b, ar, ag, ab) {
  // Multiple crystal shards pointing up
  const shards = [
    { x: 0, h: 25, w: 6 },
    { x: -8, h: 18, w: 5 },
    { x: 7, h: 20, w: 5 },
    { x: -4, h: 14, w: 4 },
    { x: 5, h: 16, w: 4 },
  ];

  shards.forEach(({ x, h, w }) => {
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.6)`;
    ctx.beginPath();
    ctx.moveTo(x - w, 10);
    ctx.lineTo(x, 10 - h);
    ctx.lineTo(x + w, 10);
    ctx.closePath();
    ctx.fill();

    // Bright edge
    ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.8)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 10 - h);
    ctx.lineTo(x + w, 10);
    ctx.stroke();
  });
}

function drawTree(ctx, r, g, b, ar, ag, ab) {
  // Trunk
  ctx.fillStyle = `rgba(${Math.floor(r * 0.4)}, ${Math.floor(g * 0.3)}, ${Math.floor(b * 0.3)}, 0.8)`;
  ctx.beginPath();
  ctx.fillRect(-5, -5, 10, 25);

  // Canopy (large, glowing)
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.5)`;
  ctx.beginPath();
  ctx.arc(0, -15, 20, 0, Math.PI * 2);
  ctx.fill();

  // Inner glow
  ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.4)`;
  ctx.beginPath();
  ctx.arc(0, -15, 12, 0, Math.PI * 2);
  ctx.fill();

  // Branches
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.6)`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(Math.cos(angle) * 16, -15 + Math.sin(angle) * 14);
    ctx.stroke();
  }
}
