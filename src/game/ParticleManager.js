import * as PIXI from 'pixi.js';

class Particle {
  constructor(x, y, config) {
    this.x = x;
    this.y = y;
    this.vx = config.vx || 0;
    this.vy = config.vy || 0;
    this.color = config.color || 0xffffff;
    this.size = config.size || 2;
    this.lifetime = config.lifetime || 3000;
    this.age = 0;
    this.alpha = config.alpha || 1;
    this.maxAlpha = config.alpha || 1;
    this.drift = config.drift || 0;
    this.driftSpeed = config.driftSpeed || 2;
    this.driftOffset = Math.random() * Math.PI * 2;
    this.fadeIn = config.fadeIn || 0;
    this.gravity = config.gravity || 0;
    this.shrink = config.shrink !== undefined ? config.shrink : true;
    this.type = config.type || 'mote';
  }

  update(dt) {
    this.age += dt;
    const progress = this.age / this.lifetime;

    // Movement
    this.x += this.vx * dt / 1000;
    this.y += this.vy * dt / 1000;
    this.vy += this.gravity * dt / 1000;

    // Sine wave drift
    if (this.drift > 0) {
      this.x += Math.sin(this.age / 1000 * this.driftSpeed + this.driftOffset) * this.drift * dt / 1000;
    }

    // Alpha
    if (progress < this.fadeIn) {
      this.alpha = this.maxAlpha * (progress / this.fadeIn);
    } else {
      this.alpha = this.maxAlpha * (1 - (progress - this.fadeIn) / (1 - this.fadeIn));
    }

    return this.age < this.lifetime;
  }
}

export class ParticleManager {
  constructor(container) {
    this.container = container;
    this.particles = [];
    this.graphics = new PIXI.Graphics();
    this.container.addChild(this.graphics);
    this.maxParticles = 250;
    this.ambientTimer = 0;
  }

  emit(x, y, config, count = 1) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        // Remove oldest
        this.particles.shift();
      }
      const spreadX = (config.spread || 0) * (Math.random() - 0.5);
      const spreadY = (config.spread || 0) * (Math.random() - 0.5);
      this.particles.push(new Particle(
        x + spreadX,
        y + spreadY,
        {
          ...config,
          vx: (config.vx || 0) + (config.vxRandom || 0) * (Math.random() - 0.5),
          vy: (config.vy || 0) + (config.vyRandom || 0) * (Math.random() - 0.5),
          size: (config.size || 2) + (config.sizeRandom || 0) * Math.random(),
          lifetime: (config.lifetime || 3000) + (config.lifetimeRandom || 0) * Math.random(),
        }
      ));
    }
  }

  emitAmbientMotes(width, height) {
    // Soft floating upward motes across the scene
    this.emit(
      Math.random() * width,
      height + 10,
      {
        color: Math.random() > 0.6 ? 0x4adeab : Math.random() > 0.5 ? 0xaaccff : 0xf4f4fa,
        size: 1 + Math.random() * 1.5,
        lifetime: 6000 + Math.random() * 4000,
        vy: -8 - Math.random() * 12,
        vx: (Math.random() - 0.5) * 5,
        drift: 1.5,
        driftSpeed: 1 + Math.random(),
        alpha: 0.15 + Math.random() * 0.25,
        fadeIn: 0.2,
        type: 'mote',
      }
    );
  }

  emitSpore(x, y, color) {
    this.emit(x, y, {
      color,
      size: 2 + Math.random() * 2,
      lifetime: 3000 + Math.random() * 2000,
      vy: -6 - Math.random() * 8,
      vxRandom: 10,
      drift: 2,
      driftSpeed: 1.5,
      alpha: 0.3 + Math.random() * 0.2,
      fadeIn: 0.15,
      type: 'spore',
    }, 1);
  }

  emitHarvestBurst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const speed = 30 + Math.random() * 40;
      this.emit(x, y, {
        color,
        size: 2 + Math.random() * 2,
        lifetime: 600 + Math.random() * 400,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 0.8,
        fadeIn: 0,
        type: 'sparkle',
      });
    }
  }

  emitWaterSplash(x, y) {
    for (let i = 0; i < 8; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8;
      const speed = 20 + Math.random() * 30;
      this.emit(x, y, {
        color: 0x67e8f9,
        size: 2 + Math.random() * 2,
        lifetime: 500 + Math.random() * 300,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 60,
        alpha: 0.7,
        fadeIn: 0,
        type: 'water',
      });
    }
  }

  emitPlantGlow(x, y, color) {
    // Gentle upward particles from a plant
    this.emit(x, y, {
      color,
      size: 1 + Math.random(),
      lifetime: 2000 + Math.random() * 1500,
      vy: -5 - Math.random() * 5,
      vxRandom: 6,
      spread: 15,
      drift: 1,
      alpha: 0.2 + Math.random() * 0.15,
      fadeIn: 0.25,
      type: 'glow',
    });
  }

  emitFirefly(width, height) {
    this.emit(
      Math.random() * width,
      Math.random() * height,
      {
        color: 0xfbbf24,
        size: 2.5 + Math.random(),
        lifetime: 8000 + Math.random() * 5000,
        vy: -2 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 8,
        drift: 3,
        driftSpeed: 0.8 + Math.random() * 0.5,
        alpha: 0.5 + Math.random() * 0.3,
        fadeIn: 0.15,
        type: 'firefly',
      }
    );
  }

  emitDiscovery(x, y) {
    // Big celebratory burst
    for (let i = 0; i < 25; i++) {
      const angle = (i / 25) * Math.PI * 2;
      const speed = 40 + Math.random() * 60;
      const colors = [0xfbbf24, 0xa78bfa, 0x4adeab, 0xf472b6, 0x67e8f9, 0xf4f4fa];
      this.emit(x, y, {
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2 + Math.random() * 3,
        lifetime: 800 + Math.random() * 600,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        gravity: 30,
        alpha: 0.9,
        fadeIn: 0,
        type: 'sparkle',
      });
    }
  }

  update(dt, width, height) {
    // Ambient particle emission
    this.ambientTimer += dt;
    if (this.ambientTimer > 200) {
      this.ambientTimer = 0;
      if (this.particles.length < this.maxParticles - 20) {
        this.emitAmbientMotes(width, height);
        if (Math.random() < 0.15) {
          this.emitFirefly(width, height);
        }
      }
    }

    // Update all particles
    this.particles = this.particles.filter(p => p.update(dt));

    // Render
    this.graphics.clear();
    for (const p of this.particles) {
      if (p.alpha <= 0) continue;

      if (p.type === 'firefly') {
        // Fireflies get a glow circle
        this.graphics.circle(p.x, p.y, p.size * 3);
        this.graphics.fill({ color: p.color, alpha: p.alpha * 0.15 });
        this.graphics.circle(p.x, p.y, p.size);
        this.graphics.fill({ color: 0xffffff, alpha: p.alpha });
      } else {
        this.graphics.circle(p.x, p.y, p.size);
        this.graphics.fill({ color: p.color, alpha: p.alpha });
      }
    }
  }

  destroy() {
    this.container.removeChild(this.graphics);
    this.graphics.destroy();
    this.particles = [];
  }
}
