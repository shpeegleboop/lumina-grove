import { useState, useCallback, useRef } from 'react';
import { STARTER_PLANTS } from '../game/data/plants.js';
import { findRecipe, canAffordRecipe, RECIPES } from '../game/data/recipes.js';

const INITIAL_STATE = {
  day: 1,
  dayStartTime: Date.now(),
  inventory: {
    seeds: {
      moonbloom: 5,
      ember_moss: 3,
      starshroom: 3,
    },
    resources: {},
  },
  discovered: {
    recipes: [],
    creatures: [],
    plants: [...STARTER_PLANTS],
  },
  settings: {
    musicVolume: 0.5,
    sfxVolume: 0.7,
  },
};

export function useGameState() {
  const [state, setState] = useState(() => {
    // Try to load from localStorage
    try {
      const saved = localStorage.getItem('lumina-grove-save');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_STATE, ...parsed };
      }
    } catch (e) {
      console.warn('Failed to load save:', e);
    }
    return { ...INITIAL_STATE, dayStartTime: Date.now() };
  });

  const [plantStates, setPlantStates] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina-grove-plants');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  // Save game state
  const saveGame = useCallback((currentState, currentPlantStates) => {
    try {
      localStorage.setItem('lumina-grove-save', JSON.stringify(currentState));
      if (currentPlantStates) {
        localStorage.setItem('lumina-grove-plants', JSON.stringify(currentPlantStates));
      }
    } catch (e) {
      console.warn('Failed to save:', e);
    }
  }, []);

  // Add resource
  const addResource = useCallback((resourceId, amount = 1) => {
    setState(prev => {
      const next = {
        ...prev,
        inventory: {
          ...prev.inventory,
          resources: {
            ...prev.inventory.resources,
            [resourceId]: (prev.inventory.resources[resourceId] || 0) + amount,
          },
        },
      };
      return next;
    });
  }, []);

  // Add seed
  const addSeed = useCallback((seedId, amount = 1) => {
    setState(prev => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        seeds: {
          ...prev.inventory.seeds,
          [seedId]: (prev.inventory.seeds[seedId] || 0) + amount,
        },
      },
    }));
  }, []);

  // Use seed (decrement count)
  const useSeed = useCallback((seedId) => {
    setState(prev => {
      const current = prev.inventory.seeds[seedId] || 0;
      if (current <= 0) return prev;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          seeds: {
            ...prev.inventory.seeds,
            [seedId]: current - 1,
          },
        },
      };
    });
  }, []);

  // Attempt crafting
  const tryCraft = useCallback((ingredients) => {
    const recipe = findRecipe(ingredients);
    if (!recipe) return null;

    // Check if we can afford it
    let canAfford = true;
    setState(prev => {
      if (!canAffordRecipe(recipe, prev.inventory.resources)) {
        canAfford = false;
        return prev;
      }

      // Deduct resources
      const newResources = { ...prev.inventory.resources };
      for (const [res, amount] of Object.entries(recipe.ingredients)) {
        newResources[res] = (newResources[res] || 0) - amount;
      }

      // Add result
      const newSeeds = { ...prev.inventory.seeds };
      if (recipe.type === 'seed') {
        newSeeds[recipe.result] = (newSeeds[recipe.result] || 0) + 1;
      }

      // Discover recipe & plant
      const newDiscovered = { ...prev.discovered };
      if (!newDiscovered.recipes.includes(recipe.id)) {
        newDiscovered.recipes = [...newDiscovered.recipes, recipe.id];
      }
      if (recipe.type === 'seed' && !newDiscovered.plants.includes(recipe.result)) {
        newDiscovered.plants = [...newDiscovered.plants, recipe.result];
      }

      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          resources: newResources,
          seeds: newSeeds,
        },
        discovered: newDiscovered,
      };
    });

    return canAfford ? recipe : null;
  }, []);

  // Discover creature
  const discoverCreature = useCallback((creatureId) => {
    setState(prev => {
      if (prev.discovered.creatures.includes(creatureId)) return prev;
      return {
        ...prev,
        discovered: {
          ...prev.discovered,
          creatures: [...prev.discovered.creatures, creatureId],
        },
      };
    });
  }, []);

  // Increment day
  const nextDay = useCallback(() => {
    setState(prev => ({
      ...prev,
      day: prev.day + 1,
    }));
  }, []);

  // Reset game
  const resetGame = useCallback(() => {
    localStorage.removeItem('lumina-grove-save');
    localStorage.removeItem('lumina-grove-plants');
    setState({ ...INITIAL_STATE, dayStartTime: Date.now() });
    setPlantStates([]);
  }, []);

  // Check if player has a seed
  const hasSeed = useCallback((seedId) => {
    return (state.inventory.seeds[seedId] || 0) > 0;
  }, [state.inventory.seeds]);

  return {
    state,
    plantStates,
    setPlantStates,
    saveGame,
    addResource,
    addSeed,
    useSeed,
    tryCraft,
    discoverCreature,
    nextDay,
    resetGame,
    hasSeed,
  };
}
