import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Sparkles } from 'lucide-react';
import { RESOURCES, RECIPES, canAffordRecipe } from '../game/data/recipes.js';
import { PLANTS } from '../game/data/plants.js';

export default function CraftingPanel({ resources, onCraft, discoveredRecipes }) {
  const [selectedIngredients, setSelectedIngredients] = useState({});
  const [craftResult, setCraftResult] = useState(null);

  // Available resources (non-zero)
  const availableResources = Object.entries(resources)
    .filter(([id, count]) => count > 0 && RESOURCES[id])
    .map(([id, count]) => ({ ...RESOURCES[id], count }));

  const adjustIngredient = (resourceId, delta) => {
    setSelectedIngredients(prev => {
      const current = prev[resourceId] || 0;
      const max = resources[resourceId] || 0;
      const next = Math.max(0, Math.min(max, current + delta));
      if (next === 0) {
        const { [resourceId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [resourceId]: next };
    });
    setCraftResult(null);
  };

  const totalSelected = Object.values(selectedIngredients).reduce((s, v) => s + v, 0);

  const handleCraft = () => {
    if (totalSelected === 0) return;
    const result = onCraft(selectedIngredients);
    if (result) {
      setCraftResult(result);
      setSelectedIngredients({});
    } else {
      setCraftResult({ failed: true });
      setTimeout(() => setCraftResult(null), 1500);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs opacity-50">
        Combine resources to discover new seeds. Experiment!
      </p>

      {/* Available resources */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-medium opacity-60 uppercase tracking-wider">Resources</h3>
        {availableResources.length === 0 ? (
          <p className="text-xs opacity-30 italic">No resources yet. Harvest from mature plants!</p>
        ) : (
          <div className="grid grid-cols-1 gap-1">
            {availableResources.map(res => {
              const selected = selectedIngredients[res.id] || 0;
              return (
                <div key={res.id}
                  className="flex items-center justify-between rounded-lg px-3 py-2"
                  style={{
                    background: selected > 0
                      ? `rgba(${hexToRgb(res.color)}, 0.1)`
                      : 'rgba(42, 42, 74, 0.2)',
                    border: selected > 0
                      ? `1px solid ${res.color}40`
                      : '1px solid rgba(42, 42, 74, 0.3)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span>{res.icon}</span>
                    <span className="text-xs" style={{ color: res.color }}>{res.name}</span>
                    <span className="text-[10px] opacity-40">({res.count})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => adjustIngredient(res.id, -1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-xs"
                      style={{
                        background: 'rgba(42, 42, 74, 0.4)',
                        color: selected > 0 ? '#f4f4fa' : '#444466',
                      }}
                    >
                      -
                    </motion.button>
                    <span className="text-sm tabular-nums w-4 text-center" style={{
                      color: selected > 0 ? res.color : '#444466',
                    }}>
                      {selected}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => adjustIngredient(res.id, 1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-xs"
                      style={{
                        background: 'rgba(42, 42, 74, 0.4)',
                        color: selected < res.count ? '#f4f4fa' : '#444466',
                      }}
                    >
                      +
                    </motion.button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Craft button */}
      <motion.button
        whileHover={{ scale: totalSelected > 0 ? 1.02 : 1 }}
        whileTap={{ scale: totalSelected > 0 ? 0.98 : 1 }}
        onClick={handleCraft}
        disabled={totalSelected === 0}
        className="w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors"
        style={{
          background: totalSelected > 0
            ? 'linear-gradient(135deg, rgba(167, 139, 250, 0.3), rgba(139, 92, 246, 0.3))'
            : 'rgba(42, 42, 74, 0.2)',
          border: totalSelected > 0
            ? '1px solid rgba(167, 139, 250, 0.4)'
            : '1px solid rgba(42, 42, 74, 0.3)',
          color: totalSelected > 0 ? '#c4b5fd' : '#444466',
          cursor: totalSelected > 0 ? 'pointer' : 'default',
        }}
      >
        <FlaskConical size={14} />
        Craft ({totalSelected} resource{totalSelected !== 1 ? 's' : ''})
      </motion.button>

      {/* Craft result */}
      <AnimatePresence>
        {craftResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-lg p-3 text-center"
            style={{
              background: craftResult.failed
                ? 'rgba(248, 113, 113, 0.1)'
                : 'rgba(167, 139, 250, 0.15)',
              border: craftResult.failed
                ? '1px solid rgba(248, 113, 113, 0.3)'
                : '1px solid rgba(167, 139, 250, 0.3)',
            }}
          >
            {craftResult.failed ? (
              <p className="text-xs" style={{ color: '#f87171' }}>
                No recipe found with those ingredients. Try a different combination!
              </p>
            ) : (
              <div className="space-y-1">
                <Sparkles size={16} className="mx-auto" style={{ color: '#fbbf24' }} />
                <p className="text-sm font-medium" style={{ color: '#c4b5fd' }}>
                  Discovered: {PLANTS[craftResult.result]?.name || craftResult.result}!
                </p>
                <p className="text-xs opacity-50">
                  New seed added to your inventory.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint for known recipes */}
      {discoveredRecipes.length > 0 && (
        <div className="pt-2 border-t" style={{ borderColor: 'rgba(42, 42, 74, 0.3)' }}>
          <p className="text-[10px] opacity-30">
            {discoveredRecipes.length} recipe{discoveredRecipes.length !== 1 ? 's' : ''} discovered.
            Check the Recipe Book!
          </p>
        </div>
      )}
    </div>
  );
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return `${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}`;
}
