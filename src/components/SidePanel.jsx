import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function SidePanel({ isOpen, onClose, title, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 z-30"
            style={{ background: 'rgba(0,0,0,0.4)' }}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute right-0 top-0 bottom-0 z-40 w-80 max-w-[85vw] overflow-y-auto"
            style={{
              background: 'linear-gradient(135deg, rgba(17,17,34,0.97) 0%, rgba(10,10,20,0.98) 100%)',
              borderLeft: '1px solid rgba(42, 42, 74, 0.5)',
              boxShadow: '-8px 0 32px rgba(0,0,0,0.5)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 sticky top-0 z-10"
              style={{
                background: 'rgba(17,17,34,0.95)',
                borderBottom: '1px solid rgba(42, 42, 74, 0.3)',
              }}>
              <h2 className="text-sm font-medium tracking-wide" style={{ color: '#c4b5fd' }}>
                {title}
              </h2>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-1 rounded"
                style={{ color: '#666688' }}
              >
                <X size={18} />
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-4">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
