'use client';

import { motion, useReducedMotion } from 'framer-motion';

export interface LiveAuditorCardProps {
  url: string;
  issuesFound: number;
  onFixWithAi?: () => void;
}

export function LiveAuditorCard({ url, issuesFound, onFixWithAi }: LiveAuditorCardProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 p-6 backdrop-blur-xl">
      <motion.div
        animate={reducedMotion ? undefined : { top: ['-10%', '110%'] }}
        transition={reducedMotion ? undefined : { repeat: Infinity, duration: 3, ease: 'linear' }}
        className="absolute left-0 right-0 z-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"
      />

      <div className="relative z-10">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_#3b82f6]" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">Live Audit Active</span>
        </div>

        <p className="mb-1 text-xs text-slate-500">Target URL</p>
        <p className="mb-4 truncate font-mono text-sm text-white">{url}</p>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-bold text-white">{issuesFound}</p>
            <p className="text-xs text-slate-500">Issues Identified</p>
          </div>
          <motion.button
            type="button"
            whileHover={reducedMotion ? undefined : { scale: 1.05 }}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
            onClick={onFixWithAi}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            Fix with AI
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default LiveAuditorCard;
