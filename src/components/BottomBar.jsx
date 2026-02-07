import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Bug, FlaskConical, Settings, Droplets } from 'lucide-react';
import { PLANTS } from '../game/data/plants.js';

export default function BottomBar({
  seeds,
  selectedSeed,
  onSelectSeed,
  discoveredPlants,
  onOpenPanel,
  waterMode,
  onToggleWater,
}) {
  // Only show seeds the player has discovered and has at least 1
  const availableSeeds = discoveredPlants
    .filter(id => PLANTS[id] && (seeds[id] || 0) > 0)
    .map(id => ({ ...PLANTS[id], count: seeds[id] || 0 }));

  // Also show seeds with 0 count if discovered (greyed out)
  const allDiscoveredSeeds = discoveredPlants
    .filter(id => PLANTS[id])
    .map(id => ({ ...PLANTS[id], count: seeds[id] || 0 }));

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
      className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-between px-3 py-2"
      style={{
        background: 'linear-gradient(to top, rgba(7,7,10,0.95) 0%, rgba(7,7,10,0.6) 70%, transparent 100%)',
      }}
    >
      {/* Seed selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pr-2"
        style={{ scrollbarWidth: 'none' }}>
        {/* Water tool */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggleWater}
          className="flex flex-col items-center justify-center rounded-lg px-2 py-1.5 min-w-[52px] transition-colors"
          style={{
            background: waterMode ? 'rgba(103, 232, 249, 0.2)' : 'rgba(42, 42, 74, 0.4)',
            border: waterMode ? '1px solid rgba(103, 232, 249, 0.5)' : '1px solid rgba(42, 42, 74, 0.5)',
          }}
          title="Water plants (speeds growth)"
        >
          <Droplets size={16} style={{ color: '#67e8f9' }} />
          <span className="text-[10px] mt-0.5 opacity-60">Water</span>
        </motion.button>

        <div className="w-px h-8 mx-1" style={{ background: 'rgba(42, 42, 74, 0.5)' }} />

        {allDiscoveredSeeds.map((seed) => {
          const isSelected = selectedSeed === seed.id;
          const hasSeeds = seed.count > 0;
          return (
            <motion.button
              key={seed.id}
              whileHover={{ scale: hasSeeds ? 1.1 : 1 }}
              whileTap={{ scale: hasSeeds ? 0.95 : 1 }}
              onClick={() => hasSeeds && onSelectSeed(isSelected ? null : seed.id)}
              className="flex flex-col items-center justify-center rounded-lg px-2 py-1.5 min-w-[52px] transition-colors"
              style={{
                background: isSelected
                  ? `rgba(${parseInt(seed.glowColorHex.slice(1, 3), 16)}, ${parseInt(seed.glowColorHex.slice(3, 5), 16)}, ${parseInt(seed.glowColorHex.slice(5, 7), 16)}, 0.2)`
                  : 'rgba(42, 42, 74, 0.3)',
                border: isSelected
                  ? `1px solid ${seed.glowColorHex}60`
                  : '1px solid rgba(42, 42, 74, 0.4)',
                opacity: hasSeeds ? 1 : 0.35,
                cursor: hasSeeds ? 'pointer' : 'default',
              }}
              title={`${seed.name} (${seed.count})`}
            >
              <div
                className="w-4 h-4 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${seed.glowColorHex} 30%, transparent 70%)`,
                  boxShadow: isSelected ? `0 0 8px ${seed.glowColorHex}80` : 'none',
                }}
              />
              <span className="text-[10px] mt-0.5 truncate max-w-[44px]" style={{
                color: isSelected ? seed.glowColorHex : '#8888aa',
              }}>
                {seed.name.split(' ')[0]}
              </span>
              <span className="text-[9px] tabular-nums" style={{ color: '#666688' }}>
                x{seed.count}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Menu buttons */}
      <div className="flex items-center gap-1.5 ml-2">
        <MenuButton icon={<FlaskConical size={16} />} label="Craft" onClick={() => onOpenPanel('crafting')} />
        <MenuButton icon={<BookOpen size={16} />} label="Recipes" onClick={() => onOpenPanel('recipes')} />
        <MenuButton icon={<Bug size={16} />} label="Creatures" onClick={() => onOpenPanel('creatures')} />
        <MenuButton icon={<Settings size={16} />} label="Settings" onClick={() => onOpenPanel('settings')} />
      </div>
    </motion.div>
  );
}

function MenuButton({ icon, label, onClick }) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex flex-col items-center justify-center rounded-lg px-2 py-1.5 transition-colors"
      style={{
        background: 'rgba(42, 42, 74, 0.3)',
        border: '1px solid rgba(42, 42, 74, 0.4)',
      }}
    >
      <span style={{ color: '#8888cc' }}>{icon}</span>
      <span className="text-[10px] mt-0.5" style={{ color: '#666688' }}>{label}</span>
    </motion.button>
  );
}
