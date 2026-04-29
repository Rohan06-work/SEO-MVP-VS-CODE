'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Zap } from 'lucide-react';

export interface AntigravityCardProps {
  title: string;
  value: string | number;
  description: string;
  onAction?: () => void;
  delay?: number;
}

export function AntigravityCard({ title, value, description, onAction, delay = 0 }: AntigravityCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay }}
      whileHover={
        reduceMotion
          ? undefined
          : {
              scale: 1.02,
              boxShadow: '0 0 25px rgba(37, 99, 235, 0.24)',
            }
      }
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/45 p-6 text-white backdrop-blur-xl"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-48 w-48 bg-blue-600/10 blur-[100px] transition-all duration-300 group-hover:bg-blue-600/20" />

      <div className="relative mb-4 flex items-start justify-between gap-3">
        <div className="rounded-xl bg-blue-600/20 p-3 text-blue-300">
          <Zap size={20} />
        </div>
        <motion.button
          type="button"
          aria-label={`Open ${title} details`}
          whileHover={reduceMotion ? undefined : { rotate: 45 }}
          onClick={onAction}
          className="rounded-md p-1 text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <ArrowUpRight size={20} />
        </motion.button>
      </div>

      <h3 className="mb-1 text-sm font-medium text-slate-400">{title}</h3>
      <div className="mb-2 text-3xl font-bold text-white">{value}</div>
      <p className="text-xs leading-relaxed text-slate-400">{description}</p>

      <motion.div
        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-blue-600 to-cyan-400"
        initial={reduceMotion ? { width: '100%' } : { width: 0 }}
        whileHover={reduceMotion ? undefined : { width: '100%' }}
        transition={{ duration: 0.4 }}
      />
    </motion.div>
  );
}

export default AntigravityCard;
