import { motion } from 'framer-motion';
import { Moon, Volume2, VolumeX } from 'lucide-react';
import { RESOURCES } from '../game/data/recipes.js';

const SHOWN_RESOURCES = ['moonlight_dew', 'ember_dust', 'spore_dust'];

export default function TopBar({ day, resources, audioOn, onToggleAudio }) {
  // Show top 3 basic resources + any non-zero higher ones
  const displayResources = [];

  for (const id of SHOWN_RESOURCES) {
    displayResources.push({
      ...RESOURCES[id],
      count: resources[id] || 0,
    });
  }

  // Add any non-zero tier 2+ resources
  for (const [id, count] of Object.entries(resources)) {
    if (count > 0 && !SHOWN_RESOURCES.includes(id) && RESOURCES[id]) {
      displayResources.push({
        ...RESOURCES[id],
        count,
      });
    }
  }

  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-2"
      style={{
        background: 'linear-gradient(to bottom, rgba(7,7,10,0.9) 0%, rgba(7,7,10,0.5) 70%, transparent 100%)',
        pointerEvents: 'none',
      }}
    >
      {/* Title */}
      <div className="flex items-center gap-2" style={{ pointerEvents: 'auto' }}>
        <Moon size={18} className="text-grove-purple opacity-70" />
        <span className="text-base font-medium tracking-wide opacity-90"
          style={{ color: '#c4b5fd' }}>
          Lumina Grove
        </span>
      </div>

      {/* Day counter + audio toggle */}
      <div className="flex items-center gap-3 text-sm opacity-60" style={{ pointerEvents: 'auto' }}>
        <span>Day {day}</span>
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          onClick={onToggleAudio}
          style={{ color: audioOn ? '#4adeab' : '#444466' }}
          title={audioOn ? 'Mute' : 'Unmute'}
        >
          {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </motion.button>
      </div>

      {/* Resources */}
      <div className="flex items-center gap-3" style={{ pointerEvents: 'auto' }}>
        {displayResources.slice(0, 6).map((res) => (
          <motion.div
            key={res.id}
            className="flex items-center gap-1 text-sm"
            initial={false}
            animate={{ scale: [1, 1] }}
          >
            <span className="text-xs">{res.icon}</span>
            <motion.span
              key={res.count}
              initial={{ scale: 1.3, color: res.color }}
              animate={{ scale: 1, color: '#f4f4fa' }}
              transition={{ duration: 0.3 }}
              className="tabular-nums"
              style={{ minWidth: '1.2em', textAlign: 'right' }}
            >
              {res.count}
            </motion.span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
