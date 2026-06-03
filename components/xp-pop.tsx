"use client";

import { motion, AnimatePresence } from "framer-motion";

interface XpPopProps {
  xp: number;
  visible: boolean;
}

export default function XpPop({ xp, visible }: XpPopProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="xp-pop"
          initial={{ opacity: 1, y: 0, scale: 1 }}
          animate={{ opacity: 0, y: -80, scale: 1.3 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="fixed inset-0 flex items-center justify-center pointer-events-none z-[100]"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="text-6xl font-black font-mono text-[#d4f600] drop-shadow-[0_0_30px_rgba(212,246,0,0.8)]">
              +{xp} XP
            </span>
            <span className="text-sm font-mono text-[#a8c400] uppercase tracking-widest">
              lesson complete
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
