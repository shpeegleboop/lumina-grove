// Crafting recipes
// Each recipe: ingredients (resource counts) → result (seed type or decoration)
export const RECIPES = [
  // === TIER 2 SEEDS ===
  {
    id: 'crystal_fern',
    type: 'seed',
    result: 'crystal_fern',
    ingredients: { moonlight_dew: 2, spore_dust: 1 },
    tier: 2,
  },
  {
    id: 'twilight_lily',
    type: 'seed',
    result: 'twilight_lily',
    ingredients: { ember_dust: 2, moonlight_dew: 1 },
    tier: 2,
  },
  {
    id: 'dewbell',
    type: 'seed',
    result: 'dewbell',
    ingredients: { moonlight_dew: 1, crystal_shard: 1 },
    tier: 2,
  },
  {
    id: 'whisper_vine',
    type: 'seed',
    result: 'whisper_vine',
    ingredients: { spore_dust: 2, ember_dust: 1 },
    tier: 2,
  },

  // === TIER 3 SEEDS ===
  {
    id: 'prism_rose',
    type: 'seed',
    result: 'prism_rose',
    ingredients: { twilight_nectar: 2, crystal_shard: 1 },
    tier: 3,
  },
  {
    id: 'nightcap_giant',
    type: 'seed',
    result: 'nightcap_giant',
    ingredients: { spore_dust: 3, twilight_nectar: 1 },
    tier: 3,
  },
  {
    id: 'lantern_pod',
    type: 'seed',
    result: 'lantern_pod',
    ingredients: { vine_silk: 2, ember_dust: 1 },
    tier: 3,
  },
  {
    id: 'aurora_grass',
    type: 'seed',
    result: 'aurora_grass',
    ingredients: { pure_dew: 1, prism_petal: 1 },
    tier: 3,
  },

  // === TIER 4 — LEGENDARY SEEDS ===
  {
    id: 'starweaver',
    type: 'seed',
    result: 'starweaver',
    ingredients: { stardust: 3, aurora_thread: 2, prism_petal: 1 },
    tier: 4,
  },
  {
    id: 'sunstone_bloom',
    type: 'seed',
    result: 'sunstone_bloom',
    ingredients: { stardust: 3, lantern_oil: 2, ember_dust: 3 },
    tier: 4,
  },
  {
    id: 'void_orchid',
    type: 'seed',
    result: 'void_orchid',
    ingredients: { stardust: 5, shadow_essence: 3, twilight_nectar: 2 },
    tier: 4,
  },
  {
    id: 'frost_crown',
    type: 'seed',
    result: 'frost_crown',
    ingredients: { stardust: 3, crystal_shard: 3, pure_dew: 2 },
    tier: 4,
  },
  {
    id: 'heartwood_tree',
    type: 'seed',
    result: 'heartwood_tree',
    ingredients: { stardust: 5, vine_silk: 3, shadow_essence: 2, lantern_oil: 2 },
    tier: 4,
  },
];

export const RESOURCES = {
  // Basic
  moonlight_dew: { id: 'moonlight_dew', name: 'Moonlight Dew', tier: 1, color: '#aaccff', icon: '💧' },
  ember_dust: { id: 'ember_dust', name: 'Ember Dust', tier: 1, color: '#ff8844', icon: '🔥' },
  spore_dust: { id: 'spore_dust', name: 'Spore Dust', tier: 1, color: '#fbbf24', icon: '✨' },
  // Tier 2
  crystal_shard: { id: 'crystal_shard', name: 'Crystal Shard', tier: 2, color: '#4adeab', icon: '💎' },
  twilight_nectar: { id: 'twilight_nectar', name: 'Twilight Nectar', tier: 2, color: '#a78bfa', icon: '🌸' },
  pure_dew: { id: 'pure_dew', name: 'Pure Dew', tier: 2, color: '#67e8f9', icon: '💦' },
  vine_silk: { id: 'vine_silk', name: 'Vine Silk', tier: 2, color: '#86efac', icon: '🌿' },
  // Tier 3
  prism_petal: { id: 'prism_petal', name: 'Prism Petal', tier: 3, color: '#f0abfc', icon: '🌺' },
  shadow_essence: { id: 'shadow_essence', name: 'Shadow Essence', tier: 3, color: '#8b5cf6', icon: '🔮' },
  lantern_oil: { id: 'lantern_oil', name: 'Lantern Oil', tier: 3, color: '#fde68a', icon: '🏮' },
  aurora_thread: { id: 'aurora_thread', name: 'Aurora Thread', tier: 3, color: '#34d399', icon: '🧵' },
  // Special
  stardust: { id: 'stardust', name: 'Stardust', tier: 4, color: '#f4f4fa', icon: '⭐' },
};

export function findRecipe(ingredients) {
  return RECIPES.find(recipe => {
    const keys = Object.keys(recipe.ingredients);
    const inputKeys = Object.keys(ingredients).filter(k => ingredients[k] > 0);
    if (keys.length !== inputKeys.length) return false;
    return keys.every(k => ingredients[k] >= recipe.ingredients[k]) &&
           inputKeys.every(k => recipe.ingredients[k] !== undefined);
  });
}

export function canAffordRecipe(recipe, resources) {
  return Object.entries(recipe.ingredients).every(
    ([res, amount]) => (resources[res] || 0) >= amount
  );
}
