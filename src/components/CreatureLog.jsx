import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { CREATURE_LIST } from '../game/data/creatures.js';

const RARITY_COLORS = {
  common: '#4adeab',
  uncommon: '#67e8f9',
  rare: '#a78bfa',
  very_rare: '#f472b6',
  legendary: '#fbbf24',
};

const RARITY_LABELS = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  very_rare: 'Very Rare',
  legendary: 'Legendary',
};

export default function CreatureLog({ discoveredCreatures }) {
  return (
    <div className="space-y-4">
      <p className="text-xs opacity-50">
        Creatures visit groves with the right plant combinations.
      </p>

      <div className="space-y-2">
        {CREATURE_LIST.map(creature => {
          const discovered = discoveredCreatures.includes(creature.id);
          const rarityColor = RARITY_COLORS[creature.rarity] || '#888';

          return (
            <motion.div
              key={creature.id}
              layout
              className="rounded-lg px-3 py-2.5"
              style={{
                background: discovered
                  ? 'rgba(42, 42, 74, 0.25)'
                  : 'rgba(20, 20, 35, 0.3)',
                border: discovered
                  ? `1px solid ${creature.colorHex}30`
                  : '1px solid rgba(42, 42, 74, 0.2)',
              }}
            >
              {discovered ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{
                          background: `radial-gradient(circle, ${creature.colorHex} 40%, transparent 70%)`,
                          boxShadow: `0 0 8px ${creature.colorHex}50`,
                        }}
                      />
                      <span className="text-xs font-medium" style={{ color: creature.colorHex }}>
                        {creature.name}
                      </span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded"
                      style={{
                        color: rarityColor,
                        background: `${rarityColor}15`,
                        border: `1px solid ${rarityColor}30`,
                      }}>
                      {RARITY_LABELS[creature.rarity]}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-40 leading-tight">
                    {creature.description}
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2 opacity-25">
                  <div className="w-4 h-4 rounded-full" style={{ background: 'rgba(42, 42, 74, 0.5)' }} />
                  <span className="text-xs italic">???</span>
                  <span className="text-[10px] ml-auto px-1.5 py-0.5 rounded"
                    style={{
                      color: rarityColor,
                      background: `${rarityColor}10`,
                      border: `1px solid ${rarityColor}20`,
                    }}>
                    {RARITY_LABELS[creature.rarity]}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="text-center pt-2">
        <p className="text-[10px] opacity-30">
          {discoveredCreatures.length} / {CREATURE_LIST.length} creatures discovered
        </p>
      </div>
    </div>
  );
}
