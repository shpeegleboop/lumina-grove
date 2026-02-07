import * as PIXI from 'pixi.js';
import { CREATURES, CREATURE_LIST } from './data/creatures.js';

export class CreatureManager {
  constructor(container, width, height) {
    this.container = container;
    this.width = width;
    this.height = height;
    this.creatures = [];
    this.checkTimer = 0;
    this.checkInterval = 5000; // Check for new creatures every 5s
    this.maxCreatures = 6;
    this.onCreatureVisit = null; // callback
  }

  checkSpawns(grovePlants) {
    if (this.creatures.length >= this.maxCreatures) return;

    for (const creatureDef of CREATURE_LIST) {
      // Already have this creature type?
      if (this.creatures.some(c => c.id === creatureDef.id)) continue;

      const probability = creatureDef.attractedBy(grovePlants);
      if (probability > 0 && Math.random() < probability) {
        this.spawnCreature(creatureDef);
        break; // Only spawn one per check
      }
    }
  }

  spawnCreature(def) {
    const creature = new CreatureEntity(def, this.width, this.height);
    this.container.addChild(creature.container);
    this.creatures.push(creature);

    if (this.onCreatureVisit) {
      this.onCreatureVisit(def.id);
    }
  }

  update(dt, grovePlants) {
    this.checkTimer += dt;
    if (this.checkTimer >= this.checkInterval) {
      this.checkTimer = 0;
      this.checkSpawns(grovePlants);
    }

    // Update existing creatures
    for (let i = this.creatures.length - 1; i >= 0; i--) {
      const creature = this.creatures[i];
      creature.update(dt);

      // Remove if lifetime exceeded
      if (creature.age > creature.lifetime) {
        creature.fadeOut();
        if (creature.alpha <= 0) {
          this.container.removeChild(creature.container);
          creature.destroy();
          this.creatures.splice(i, 1);
        }
      }
    }
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  getVisitedIds() {
    return [...new Set(this.creatures.map(c => c.id))];
  }

  destroy() {
    for (const creature of this.creatures) {
      creature.destroy();
    }
    this.creatures = [];
  }
}

class CreatureEntity {
  constructor(def, areaWidth, areaHeight) {
    this.id = def.id;
    this.def = def;
    this.areaWidth = areaWidth;
    this.areaHeight = areaHeight;
    this.age = 0;
    this.lifetime = 30000 + Math.random() * 30000; // 30-60 seconds
    this.alpha = 0; // Fade in
    this.fadingOut = false;

    this.container = new PIXI.Container();

    // Starting position (from edge)
    const edge = Math.floor(Math.random() * 4);
    switch (edge) {
      case 0: this.x = -20; this.y = Math.random() * areaHeight; break;
      case 1: this.x = areaWidth + 20; this.y = Math.random() * areaHeight; break;
      case 2: this.x = Math.random() * areaWidth; this.y = -20; break;
      case 3: this.x = Math.random() * areaWidth; this.y = areaHeight + 20; break;
    }

    // Target wander area (center-ish)
    this.targetX = areaWidth * 0.2 + Math.random() * areaWidth * 0.6;
    this.targetY = areaHeight * 0.2 + Math.random() * areaHeight * 0.6;
    this.wanderTimer = 0;
    this.wanderInterval = 3000 + Math.random() * 4000;

    // Visual
    this.graphics = new PIXI.Graphics();
    this.container.addChild(this.graphics);

    // Glow
    this.glow = new PIXI.Graphics();
    this.glow.circle(0, 0, 12 * (def.size || 1));
    this.glow.fill({ color: def.color, alpha: 0.2 });
    this.glow.blendMode = 'add';
    this.container.addChild(this.glow);

    this.drawCreature();
    this.phaseOffset = Math.random() * Math.PI * 2;
  }

  drawCreature() {
    this.graphics.clear();
    const color = this.def.color;
    const size = (this.def.size || 1) * 4;

    switch (this.def.behavior) {
      case 'swarm':
        // Multiple small dots
        for (let i = 0; i < 5; i++) {
          const ox = (Math.random() - 0.5) * 16;
          const oy = (Math.random() - 0.5) * 12;
          this.graphics.circle(ox, oy, 1.5);
          this.graphics.fill({ color: 0xffffff, alpha: 0.9 });
          this.graphics.circle(ox, oy, 3);
          this.graphics.fill({ color, alpha: 0.3 });
        }
        break;

      case 'flutter':
        // Wing shapes
        this.graphics.ellipse(-size, -1, size * 1.2, size * 0.8);
        this.graphics.fill({ color, alpha: 0.6 });
        this.graphics.ellipse(size, -1, size * 1.2, size * 0.8);
        this.graphics.fill({ color, alpha: 0.6 });
        // Body
        this.graphics.ellipse(0, 0, 2, size * 0.5);
        this.graphics.fill({ color: 0xffffff, alpha: 0.7 });
        break;

      case 'crawl':
        // Small oval body
        this.graphics.ellipse(0, 0, size * 1.2, size * 0.7);
        this.graphics.fill({ color, alpha: 0.7 });
        // Shell highlights
        this.graphics.circle(-2, -1, 1.5);
        this.graphics.fill({ color: 0xffffff, alpha: 0.4 });
        break;

      case 'hop':
        // Frog shape
        this.graphics.ellipse(0, 0, size, size * 0.7);
        this.graphics.fill({ color, alpha: 0.7 });
        // Eyes
        this.graphics.circle(-3, -3, 1.5);
        this.graphics.fill({ color: 0xffffff, alpha: 0.8 });
        this.graphics.circle(3, -3, 1.5);
        this.graphics.fill({ color: 0xffffff, alpha: 0.8 });
        break;

      case 'fly':
        // Small winged body
        this.graphics.circle(0, 0, size * 0.5);
        this.graphics.fill({ color: 0xffffff, alpha: 0.8 });
        this.graphics.circle(0, 0, size);
        this.graphics.fill({ color, alpha: 0.25 });
        break;

      case 'dance':
      case 'drift':
        // Ethereal orb
        this.graphics.circle(0, 0, size * 0.6);
        this.graphics.fill({ color: 0xffffff, alpha: 0.9 });
        this.graphics.circle(0, 0, size * 1.5);
        this.graphics.fill({ color, alpha: 0.15 });
        break;

      default:
        this.graphics.circle(0, 0, size);
        this.graphics.fill({ color, alpha: 0.7 });
    }
  }

  update(dt) {
    this.age += dt;
    const time = this.age / 1000;

    // Fade in
    if (!this.fadingOut && this.alpha < 1) {
      this.alpha = Math.min(1, this.alpha + dt / 2000);
    }

    // Wander
    this.wanderTimer += dt;
    if (this.wanderTimer >= this.wanderInterval) {
      this.wanderTimer = 0;
      this.targetX = this.areaWidth * 0.1 + Math.random() * this.areaWidth * 0.8;
      this.targetY = this.areaHeight * 0.1 + Math.random() * this.areaHeight * 0.8;
      this.wanderInterval = 3000 + Math.random() * 4000;
    }

    // Move toward target
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const speed = this.def.speed * 30; // pixels per second

    if (dist > 5) {
      this.x += (dx / dist) * speed * dt / 1000;
      this.y += (dy / dist) * speed * dt / 1000;
    }

    // Behavior-specific animation
    switch (this.def.behavior) {
      case 'flutter':
        // Wing flapping
        this.container.scale.x = 1;
        this.container.scale.y = 0.85 + Math.sin(time * 8 + this.phaseOffset) * 0.15;
        this.y += Math.sin(time * 2 + this.phaseOffset) * 0.3;
        break;

      case 'hop':
        // Occasional hop
        if (Math.sin(time * 0.5) > 0.9) {
          this.y -= Math.abs(Math.sin(time * 4)) * 2;
        }
        break;

      case 'swarm':
        this.x += Math.sin(time * 3 + this.phaseOffset) * 0.5;
        this.y += Math.cos(time * 2.5 + this.phaseOffset) * 0.4;
        break;

      case 'dance':
        this.x += Math.sin(time * 4 + this.phaseOffset) * 1;
        this.y += Math.cos(time * 3 + this.phaseOffset) * 0.8;
        break;

      case 'drift':
        this.x += Math.sin(time * 1.5 + this.phaseOffset) * 0.5;
        this.y += Math.cos(time * 1 + this.phaseOffset) * 0.3;
        break;

      case 'crawl':
        // Stick closer to bottom
        this.targetY = Math.max(this.targetY, this.areaHeight * 0.6);
        break;

      case 'fly':
        this.x += Math.sin(time * 5 + this.phaseOffset) * 0.8;
        this.y += Math.cos(time * 4 + this.phaseOffset) * 0.6;
        break;
    }

    // Glow pulse
    this.glow.alpha = 0.15 + Math.sin(time * 2 + this.phaseOffset) * 0.1;

    // Apply position
    this.container.x = this.x;
    this.container.y = this.y;
    this.container.alpha = this.alpha;
  }

  fadeOut() {
    this.fadingOut = true;
    this.alpha = Math.max(0, this.alpha - 0.02);
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
