import * as PIXI from 'pixi.js';
import { createGlowTexture, createPlantTexture } from './GlowEffect.js';
import { getPlant, GROWTH_STAGES } from './data/plants.js';

export class Plant {
  constructor(gridX, gridY, plantId, pixelX, pixelY) {
    this.gridX = gridX;
    this.gridY = gridY;
    this.plantId = plantId;
    this.def = getPlant(plantId);
    this.stage = GROWTH_STAGES.SEED;
    this.age = 0;
    this.wateredUntil = 0;
    this.lastResourceTime = 0;
    this.hasResource = false;

    // Visual
    this.container = new PIXI.Container();
    this.container.x = pixelX;
    this.container.y = pixelY;
    this.container.sortableChildren = true;

    // Glow sprite (behind plant)
    this.glowSprite = new PIXI.Sprite(
      createGlowTexture(null, 80, this.def.glowColor)
    );
    this.glowSprite.anchor.set(0.5);
    this.glowSprite.blendMode = 'add';
    this.glowSprite.zIndex = 0;
    this.glowSprite.alpha = 0.3;
    this.glowSprite.scale.set(0.5);
    this.container.addChild(this.glowSprite);

    // Plant sprite
    this.sprite = new PIXI.Sprite(
      createPlantTexture(plantId, this.stage, this.def.glowColor, this.def.accentColor)
    );
    this.sprite.anchor.set(0.5, 0.6);
    this.sprite.zIndex = 1;
    this.sprite.scale.set(0.5);
    this.container.addChild(this.sprite);

    // Resource indicator (floating icon)
    this.resourceIndicator = new PIXI.Graphics();
    this.resourceIndicator.zIndex = 2;
    this.resourceIndicator.visible = false;
    this.container.addChild(this.resourceIndicator);

    // Animation state
    this.pulsePhase = Math.random() * Math.PI * 2;
    this.pulseSpeed = 1.5 + Math.random() * 1; // 1.5-2.5s cycle
    this.growthFlash = 0;
    this.bobPhase = Math.random() * Math.PI * 2;

    // Interactivity
    this.container.eventMode = 'static';
    this.container.cursor = 'pointer';
    this.container.hitArea = new PIXI.Circle(0, 0, 35);
  }

  update(dt, now) {
    const isWatered = now < this.wateredUntil;
    const growthMultiplier = isWatered ? 2 : 1;
    this.age += dt * growthMultiplier;

    // Check growth stage transitions
    const prevStage = this.stage;
    if (this.stage === GROWTH_STAGES.SEED && this.age >= this.def.growthTime[0]) {
      this.stage = GROWTH_STAGES.SPROUT;
    }
    if (this.stage === GROWTH_STAGES.SPROUT &&
        this.age >= this.def.growthTime[0] + this.def.growthTime[1]) {
      this.stage = GROWTH_STAGES.BLOOM;
    }

    // Stage transition effect
    if (this.stage !== prevStage) {
      this.growthFlash = 1;
      this.updateSprite();
    }

    // Growth flash decay
    if (this.growthFlash > 0) {
      this.growthFlash = Math.max(0, this.growthFlash - dt / 500);
    }

    // Resource generation (only at bloom stage)
    if (this.stage === GROWTH_STAGES.BLOOM && !this.hasResource) {
      if (now - this.lastResourceTime >= this.def.resourceInterval) {
        this.hasResource = true;
        this.showResourceIndicator();
      }
    }

    // Animate
    this.animate(dt, now);
  }

  animate(dt, now) {
    const time = now / 1000;

    // Glow pulsing (sine wave breathing)
    const pulseBase = this.stage === GROWTH_STAGES.BLOOM ? 0.6 :
                      this.stage === GROWTH_STAGES.SPROUT ? 0.35 : 0.2;
    const pulseAmp = this.stage === GROWTH_STAGES.BLOOM ? 0.2 : 0.1;
    const pulse = pulseBase + Math.sin(time * this.pulseSpeed + this.pulsePhase) * pulseAmp;
    this.glowSprite.alpha = pulse + this.growthFlash * 0.5;

    // Glow scale
    const glowScale = this.stage === GROWTH_STAGES.BLOOM ? 1.2 :
                       this.stage === GROWTH_STAGES.SPROUT ? 0.8 : 0.5;
    const breatheScale = 1 + Math.sin(time * this.pulseSpeed + this.pulsePhase) * 0.05;
    this.glowSprite.scale.set(glowScale * breatheScale + this.growthFlash * 0.3);

    // Plant sprite scale
    const plantScale = this.stage === GROWTH_STAGES.BLOOM ? 0.9 :
                        this.stage === GROWTH_STAGES.SPROUT ? 0.65 : 0.4;
    const bounce = this.growthFlash > 0 ? 1 + this.growthFlash * 0.2 : 1;
    this.sprite.scale.set(plantScale * bounce);

    // Gentle bob
    const bob = Math.sin(time * 0.8 + this.bobPhase) * 1.5;
    this.sprite.y = bob;
    this.glowSprite.y = bob;

    // Resource indicator float
    if (this.hasResource) {
      const floatY = -30 + Math.sin(time * 2) * 4;
      this.resourceIndicator.y = floatY;
      this.resourceIndicator.alpha = 0.7 + Math.sin(time * 3) * 0.3;
    }

    // Watered visual (slight blue tint on glow)
    if (Date.now() < this.wateredUntil) {
      this.glowSprite.tint = 0x88ccff;
    } else {
      this.glowSprite.tint = 0xffffff;
    }
  }

  updateSprite() {
    // Recreate plant texture for new stage
    const newTexture = createPlantTexture(
      this.plantId, this.stage, this.def.glowColor, this.def.accentColor
    );
    this.sprite.texture = newTexture;
  }

  showResourceIndicator() {
    this.resourceIndicator.clear();
    const color = this.def.glowColor;
    // Small glowing orb
    this.resourceIndicator.circle(0, 0, 5);
    this.resourceIndicator.fill({ color, alpha: 0.9 });
    this.resourceIndicator.circle(0, 0, 8);
    this.resourceIndicator.fill({ color, alpha: 0.3 });
    this.resourceIndicator.visible = true;
  }

  collectResource() {
    if (!this.hasResource) return null;
    this.hasResource = false;
    this.resourceIndicator.visible = false;
    this.lastResourceTime = Date.now();
    return this.def.resource;
  }

  water() {
    this.wateredUntil = Date.now() + 30000; // 30 seconds
  }

  getState() {
    return {
      gridX: this.gridX,
      gridY: this.gridY,
      plantId: this.plantId,
      stage: this.stage,
      age: this.age,
      wateredUntil: this.wateredUntil,
      lastResourceTime: this.lastResourceTime,
      hasResource: this.hasResource,
    };
  }

  loadState(state) {
    this.stage = state.stage || GROWTH_STAGES.SEED;
    this.age = state.age || 0;
    this.wateredUntil = state.wateredUntil || 0;
    this.lastResourceTime = state.lastResourceTime || 0;
    this.hasResource = state.hasResource || false;
    this.updateSprite();
    if (this.hasResource) {
      this.showResourceIndicator();
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
