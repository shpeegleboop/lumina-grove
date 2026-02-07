import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { RECIPES, RESOURCES } from '../game/data/recipes.js';
import { PLANTS } from '../game/data/plants.js';

export default function RecipeBook({ discoveredRecipes, resources }) {
  // Group recipes by tier
  const tiers = [
    { label: 'Tier 2', recipes: RECIPES.filter(r => r.tier === 2) },
    { label: 'Tier 3', recipes: RECIPES.filter(r => r.tier === 3) },
    { label: 'Legendary', recipes: RECIPES.filter(r => r.tier === 4) },
  ];

  return (
    <div className="space-y-4">
      <p className="text-xs opacity-50">
        Discover recipes by experimenting in the crafting panel.
      </p>

      {tiers.map(tier => (
        <div key={tier.label} className="space-y-2">
          <h3 className="text-xs font-medium opacity-50 uppercase tracking-wider">
            {tier.label}
          </h3>
          <div className="space-y-1.5">
            {tier.recipes.map(recipe => {
              const discovered = discoveredRecipes.includes(recipe.id);
              const plant = PLANTS[recipe.result];

              return (
                <motion.div
                  key={recipe.id}
                  layout
                  className="rounded-lg px-3 py-2"
                  style={{
                    background: discovered
                      ? 'rgba(42, 42, 74, 0.25)'
                      : 'rgba(20, 20, 35, 0.3)',
                    border: discovered
                      ? `1px solid ${plant?.glowColorHex || '#8888cc'}30`
                      : '1px solid rgba(42, 42, 74, 0.2)',
                  }}
                >
                  {discovered ? (
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            background: `radial-gradient(circle, ${plant?.glowColorHex || '#fff'} 30%, transparent 70%)`,
                            boxShadow: `0 0 6px ${plant?.glowColorHex || '#fff'}60`,
                          }}
                        />
                        <span className="text-xs font-medium" style={{ color: plant?.glowColorHex || '#fff' }}>
                          {plant?.name || recipe.result}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {Object.entries(recipe.ingredients).map(([resId, amount], i) => {
                          const res = RESOURCES[resId];
                          return (
                            <span key={resId} className="flex items-center gap-0.5">
                              {i > 0 && <span className="text-[10px] opacity-30 mx-0.5">+</span>}
                              <span className="text-[10px]">{res?.icon}</span>
                              <span className="text-[10px]" style={{ color: res?.color || '#888' }}>
                                {amount}x {res?.name || resId}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 opacity-30">
                      <Lock size={12} />
                      <span className="text-xs italic">Unknown recipe</span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="text-center pt-2">
        <p className="text-[10px] opacity-30">
          {discoveredRecipes.length} / {RECIPES.length} recipes discovered
        </p>
      </div>
    </div>
  );
}
