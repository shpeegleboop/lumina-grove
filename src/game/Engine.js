import * as PIXI from 'pixi.js';
import { Grove } from './Grove.js';
import { Plant } from './Plant.js';
import { ParticleManager } from './ParticleManager.js';
import { CreatureManager } from './Creature.js';
import { ResourceManager } from './ResourceManager.js';
import { GROWTH_STAGES } from './data/plants.js';

export class Engine {
  constructor() {
    this.app = null;
    this.grove = new Grove(8, 6);
    this.plants = new Map(); // key: "x,y" → Plant
    this.resourceManager = new ResourceManager();
    this.particleManager = null;
    this.creatureManager = null;
    this.selectedSeed = null;
    this.width = 0;
    this.height = 0;
    this.initialized = false;

    // Layers
    this.bgLayer = null;
    this.groundLayer = null;
    this.plantLayer = null;
    this.creatureLayer = null;
    this.particleLayer = null;

    // Callbacks
    this.onCellClick = null;
    this.onPlantClick = null;
    this.onResourceCollect = null;
    this.onCreatureVisit = null;

    // Grid visual
    this.gridGraphics = null;

    // Background stars
    this.stars = [];

    // Spore emission timer
    this.sporeTimer = 0;
  }

  async init(canvas) {
    this.app = new PIXI.Application();
    await this.app.init({
      canvas,
      resizeTo: canvas.parentElement,
      backgroundColor: 0x07070a,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });

    this.width = this.app.screen.width;
    this.height = this.app.screen.height;

    // Create layers
    this.bgLayer = new PIXI.Container();
    this.groundLayer = new PIXI.Container();
    this.plantLayer = new PIXI.Container();
    this.plantLayer.sortableChildren = true;
    this.creatureLayer = new PIXI.Container();
    this.particleLayer = new PIXI.Container();

    this.app.stage.addChild(this.bgLayer);
    this.app.stage.addChild(this.groundLayer);
    this.app.stage.addChild(this.plantLayer);
    this.app.stage.addChild(this.creatureLayer);
    this.app.stage.addChild(this.particleLayer);

    // Draw background
    this.drawBackground();

    // Draw grid
    this.grove.layout(this.width, this.height);
    this.drawGrid();

    // Particle system
    this.particleManager = new ParticleManager(this.particleLayer);

    // Creature system
    this.creatureManager = new CreatureManager(this.creatureLayer, this.width, this.height);
    this.creatureManager.onCreatureVisit = (id) => {
      if (this.onCreatureVisit) this.onCreatureVisit(id);
    };

    // Interactivity on the ground layer
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = this.app.screen;
    this.app.stage.on('pointerdown', (e) => this.handleClick(e));

    // Game loop
    this.app.ticker.add((ticker) => this.update(ticker.deltaMS));

    // Resize handling
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(canvas.parentElement);

    this.initialized = true;
  }

  drawBackground() {
    const bg = new PIXI.Graphics();

    // Gradient from dark navy at top to void black at bottom
    bg.rect(0, 0, this.width, this.height);
    bg.fill({ color: 0x07070a });

    // Subtle gradient overlay at top (navy tint)
    const gradCanvas = document.createElement('canvas');
    gradCanvas.width = this.width;
    gradCanvas.height = this.height;
    const ctx = gradCanvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, 'rgba(15, 15, 40, 0.6)');
    gradient.addColorStop(0.4, 'rgba(10, 10, 25, 0.3)');
    gradient.addColorStop(1, 'rgba(7, 7, 10, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    const gradSprite = new PIXI.Sprite(PIXI.Texture.from(gradCanvas));
    this.bgLayer.addChild(bg);
    this.bgLayer.addChild(gradSprite);

    // Stars
    const starsGraphics = new PIXI.Graphics();
    for (let i = 0; i < 80; i++) {
      const x = Math.random() * this.width;
      const y = Math.random() * this.height * 0.5; // only top half
      const size = 0.5 + Math.random() * 1.5;
      const alpha = 0.2 + Math.random() * 0.5;
      starsGraphics.circle(x, y, size);
      starsGraphics.fill({ color: 0xf4f4fa, alpha });
      this.stars.push({ x, y, size, baseAlpha: alpha, phase: Math.random() * Math.PI * 2 });
    }
    this.bgLayer.addChild(starsGraphics);
    this.starsGraphics = starsGraphics;

    // Distant treeline silhouette
    const trees = new PIXI.Graphics();
    const treeY = this.height * 0.3;
    trees.moveTo(0, treeY + 30);
    for (let x = 0; x <= this.width; x += 20) {
      const h = 15 + Math.sin(x * 0.02) * 20 + Math.sin(x * 0.05) * 10 + Math.random() * 8;
      // Pointy tree tops
      if (Math.random() > 0.5) {
        trees.lineTo(x, treeY + 30 - h);
        trees.lineTo(x + 10, treeY + 30 - h + 12);
      } else {
        trees.lineTo(x, treeY + 30 - h * 0.7);
      }
    }
    trees.lineTo(this.width, this.height);
    trees.lineTo(0, this.height);
    trees.closePath();
    trees.fill({ color: 0x0a0a15, alpha: 0.8 });
    this.bgLayer.addChild(trees);

    // Moon
    const moon = new PIXI.Graphics();
    const moonX = this.width * 0.8;
    const moonY = this.height * 0.08;
    moon.circle(moonX, moonY, 20);
    moon.fill({ color: 0xf4f4fa, alpha: 0.15 });
    moon.circle(moonX, moonY, 12);
    moon.fill({ color: 0xf4f4fa, alpha: 0.1 });
    moon.circle(moonX, moonY, 6);
    moon.fill({ color: 0xf4f4fa, alpha: 0.2 });
    this.bgLayer.addChild(moon);
  }

  drawGrid() {
    if (this.gridGraphics) {
      this.groundLayer.removeChild(this.gridGraphics);
      this.gridGraphics.destroy();
    }

    this.gridGraphics = new PIXI.Graphics();

    for (let gx = 0; gx < this.grove.width; gx++) {
      for (let gy = 0; gy < this.grove.height; gy++) {
        const { x, y } = this.grove.gridToPixel(gx, gy);
        const half = this.grove.cellSize / 2 - 2;

        // Cell background
        this.gridGraphics.roundRect(x - half, y - half, half * 2, half * 2, 6);
        this.gridGraphics.fill({ color: 0x111122, alpha: 0.3 });

        // Cell border
        this.gridGraphics.roundRect(x - half, y - half, half * 2, half * 2, 6);
        this.gridGraphics.stroke({ color: 0x2a2a4a, alpha: 0.25, width: 1 });
      }
    }

    this.groundLayer.addChild(this.gridGraphics);
  }

  handleClick(e) {
    const pos = e.global || e.data?.global;
    if (!pos) return;

    const gridPos = this.grove.pixelToGrid(pos.x, pos.y);
    if (!gridPos) return;

    const key = `${gridPos.x},${gridPos.y}`;
    const plant = this.plants.get(key);

    if (plant) {
      // Click on existing plant
      if (plant.hasResource) {
        // Collect resource
        const result = this.resourceManager.collectFromPlant(plant);
        if (result && this.onResourceCollect) {
          this.particleManager.emitHarvestBurst(result.x, result.y, result.color);
          this.onResourceCollect(result.resource);
        }
      } else if (this.onPlantClick) {
        this.onPlantClick(gridPos.x, gridPos.y, plant);
      }
    } else {
      // Click on empty cell
      if (this.onCellClick) {
        this.onCellClick(gridPos.x, gridPos.y);
      }
    }
  }

  placePlant(gx, gy, plantId) {
    const key = `${gx},${gy}`;
    if (this.plants.has(key)) return false;

    const { x, y } = this.grove.gridToPixel(gx, gy);
    const plant = new Plant(gx, gy, plantId, x, y);
    this.plantLayer.addChild(plant.container);
    this.plants.set(key, plant);

    // Planting particle effect
    this.particleManager.emitHarvestBurst(x, y, plant.def.glowColor);

    return true;
  }

  removePlant(gx, gy) {
    const key = `${gx},${gy}`;
    const plant = this.plants.get(key);
    if (!plant) return null;

    this.plantLayer.removeChild(plant.container);
    plant.destroy();
    this.plants.delete(key);
    return plant.plantId;
  }

  waterPlant(gx, gy) {
    const key = `${gx},${gy}`;
    const plant = this.plants.get(key);
    if (!plant) return;

    plant.water();
    const { x, y } = this.grove.gridToPixel(gx, gy);
    this.particleManager.emitWaterSplash(x, y);
  }

  update(dt) {
    if (!this.initialized) return;

    const now = Date.now();

    // Update plants
    for (const plant of this.plants.values()) {
      plant.update(dt, now);
    }

    // Spore emissions from blooming plants
    this.sporeTimer += dt;
    if (this.sporeTimer > 800) {
      this.sporeTimer = 0;
      for (const plant of this.plants.values()) {
        if (plant.stage === GROWTH_STAGES.BLOOM && Math.random() < 0.15) {
          this.particleManager.emitSpore(
            plant.container.x + (Math.random() - 0.5) * 20,
            plant.container.y - 10,
            plant.def.glowColor
          );
        }
        // Gentle glow particles from all plants
        if (Math.random() < 0.05) {
          this.particleManager.emitPlantGlow(
            plant.container.x,
            plant.container.y,
            plant.def.glowColor
          );
        }
      }
    }

    // Update particles
    this.particleManager.update(dt, this.width, this.height);

    // Update creatures
    const grovePlants = Array.from(this.plants.values()).map(p => ({
      plantId: p.plantId,
      stage: p.stage,
    }));
    this.creatureManager.update(dt, grovePlants);

    // Auto-collect resources
    const autoCollected = this.resourceManager.checkAutoCollect(
      Array.from(this.plants.values()), 45000
    );
    for (const item of autoCollected) {
      if (this.onResourceCollect) {
        this.onResourceCollect(item.resource);
      }
    }
  }

  handleResize() {
    if (!this.app) return;
    this.width = this.app.screen.width;
    this.height = this.app.screen.height;
    this.grove.layout(this.width, this.height);
    this.creatureManager.resize(this.width, this.height);

    // Reposition plants
    for (const plant of this.plants.values()) {
      const { x, y } = this.grove.gridToPixel(plant.gridX, plant.gridY);
      plant.container.x = x;
      plant.container.y = y;
    }

    // Redraw grid
    this.drawGrid();
  }

  // Serialize plant state for saving
  getPlantStates() {
    const states = [];
    for (const plant of this.plants.values()) {
      states.push(plant.getState());
    }
    return states;
  }

  // Load plant states from save
  loadPlantStates(states) {
    // Clear existing
    for (const plant of this.plants.values()) {
      this.plantLayer.removeChild(plant.container);
      plant.destroy();
    }
    this.plants.clear();

    // Restore
    for (const state of states) {
      const { x, y } = this.grove.gridToPixel(state.gridX, state.gridY);
      const plant = new Plant(state.gridX, state.gridY, state.plantId, x, y);
      plant.loadState(state);
      this.plantLayer.addChild(plant.container);
      this.plants.set(`${state.gridX},${state.gridY}`, plant);
    }
  }

  setCursorSeed(seedId) {
    this.selectedSeed = seedId;
    // Could add visual cursor indicator here
  }

  emitDiscoveryEffect(gx, gy) {
    if (gx !== undefined && gy !== undefined) {
      const { x, y } = this.grove.gridToPixel(gx, gy);
      this.particleManager.emitDiscovery(x, y);
    } else {
      // Center of screen
      this.particleManager.emitDiscovery(this.width / 2, this.height / 2);
    }
  }

  destroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.particleManager) {
      this.particleManager.destroy();
    }
    if (this.creatureManager) {
      this.creatureManager.destroy();
    }
    for (const plant of this.plants.values()) {
      plant.destroy();
    }
    this.plants.clear();
    if (this.app) {
      this.app.destroy(true);
    }
  }
}
