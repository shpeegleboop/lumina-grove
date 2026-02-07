import { motion, AnimatePresence } from 'framer-motion';

export default function Toast({ message, color, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="absolute top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg"
          style={{
            background: 'rgba(17, 17, 34, 0.95)',
            border: `1px solid ${color || '#a78bfa'}40`,
            boxShadow: `0 4px 20px rgba(0,0,0,0.5), 0 0 15px ${color || '#a78bfa'}20`,
          }}
        >
          <p className="text-xs font-medium text-center whitespace-nowrap" style={{ color: color || '#c4b5fd' }}>
            {message}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
