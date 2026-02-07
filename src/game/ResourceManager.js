// ResourceManager handles passive resource generation from plants
// and resource collection tracking

export class ResourceManager {
  constructor() {
    this.pendingCollections = []; // { plantGridX, plantGridY, resource, pixelX, pixelY }
    this.onResourceReady = null; // callback
  }

  // Called by the engine when a plant has a resource ready
  notifyResourceReady(plant) {
    // Plant handles its own visual indicator
    // This is just for tracking/callbacks if needed
  }

  // Collect resource from a plant
  collectFromPlant(plant) {
    const resource = plant.collectResource();
    if (resource) {
      return {
        resource,
        x: plant.container.x,
        y: plant.container.y,
        color: plant.def.glowColor,
      };
    }
    return null;
  }

  // Check all plants for auto-collection (after delay)
  checkAutoCollect(plants, autoCollectDelay = 30000) {
    const now = Date.now();
    const collected = [];
    for (const plant of plants) {
      if (plant.hasResource && now - plant.lastResourceTime > autoCollectDelay) {
        const result = this.collectFromPlant(plant);
        if (result) collected.push(result);
      }
    }
    return collected;
  }
}
