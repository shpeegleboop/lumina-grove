import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, AlertTriangle, Volume2, VolumeX } from 'lucide-react';

export default function SettingsPanel({ day, onReset, audioStarted, onToggleAudio }) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      {/* Audio */}
      <div className="space-y-2">
        <h3 className="text-xs font-medium opacity-50 uppercase tracking-wider">Audio</h3>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onToggleAudio}
          className="w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-xs font-medium"
          style={{
            background: audioStarted ? 'rgba(74, 222, 171, 0.1)' : 'rgba(42, 42, 74, 0.2)',
            border: audioStarted ? '1px solid rgba(74, 222, 171, 0.3)' : '1px solid rgba(42, 42, 74, 0.3)',
            color: audioStarted ? '#4adeab' : '#666688',
          }}
        >
          {audioStarted ? <Volume2 size={14} /> : <VolumeX size={14} />}
          {audioStarted ? 'Sound On' : 'Sound Off'}
        </motion.button>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        <h3 className="text-xs font-medium opacity-50 uppercase tracking-wider">Stats</h3>
        <div className="rounded-lg px-3 py-2" style={{
          background: 'rgba(42, 42, 74, 0.2)',
          border: '1px solid rgba(42, 42, 74, 0.3)',
        }}>
          <div className="flex justify-between text-xs">
            <span className="opacity-50">Day</span>
            <span style={{ color: '#c4b5fd' }}>{day}</span>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="space-y-2">
        <h3 className="text-xs font-medium opacity-50 uppercase tracking-wider">About</h3>
        <div className="rounded-lg px-3 py-3 space-y-1" style={{
          background: 'rgba(42, 42, 74, 0.15)',
          border: '1px solid rgba(42, 42, 74, 0.2)',
        }}>
          <p className="text-xs" style={{ color: '#c4b5fd' }}>Lumina Grove</p>
          <p className="text-[10px] opacity-40">
            A cozy bioluminescent gardening game. Tend your grove, discover new plants,
            and watch creatures visit your garden.
          </p>
          <p className="text-[10px] opacity-30 pt-1">
            No enemies. No timer. No stress. Just light in darkness.
          </p>
        </div>
      </div>

      {/* Reset */}
      <div className="space-y-2">
        <h3 className="text-xs font-medium opacity-50 uppercase tracking-wider">Danger Zone</h3>
        {!confirmReset ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setConfirmReset(true)}
            className="w-full py-2 rounded-lg flex items-center justify-center gap-2 text-xs"
            style={{
              background: 'rgba(248, 113, 113, 0.1)',
              border: '1px solid rgba(248, 113, 113, 0.2)',
              color: '#f87171',
            }}
          >
            <Trash2 size={12} />
            Start New Grove
          </motion.button>
        ) : (
          <div className="rounded-lg p-3 space-y-2" style={{
            background: 'rgba(248, 113, 113, 0.1)',
            border: '1px solid rgba(248, 113, 113, 0.3)',
          }}>
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} style={{ color: '#f87171' }} />
              <span className="text-xs" style={{ color: '#f87171' }}>
                This will erase all progress!
              </span>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="flex-1 py-1.5 rounded text-xs"
                style={{
                  background: 'rgba(248, 113, 113, 0.2)',
                  color: '#f87171',
                }}
              >
                Yes, reset
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-1.5 rounded text-xs"
                style={{
                  background: 'rgba(42, 42, 74, 0.3)',
                  color: '#8888aa',
                }}
              >
                Cancel
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
