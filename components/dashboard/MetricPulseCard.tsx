'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export interface MetricPulseCardProps {
  label: string;
  score: number;
  change: number;
}

const RING_RADIUS = 28;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function MetricPulseCard({ label, score, change }: MetricPulseCardProps) {
  const reducedMotion = useReducedMotion();
  const clampedScore = Math.max(0, Math.min(100, score));
  const isHighPerformance = clampedScore >= 80;
  const isPositiveChange = change >= 0;

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 p-6 backdrop-blur-xl"
    >
      <div
        className={`absolute -inset-10 opacity-20 blur-[80px] transition-colors duration-1000 ${
          isHighPerformance ? 'bg-blue-600' : 'bg-orange-600/50'
        }`}
      />

      {isHighPerformance ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-blue-300/20 to-transparent"
          animate={reducedMotion ? undefined : { x: ['-100%', '180%'] }}
          transition={reducedMotion ? undefined : { repeat: Infinity, duration: 2.4, ease: 'linear' }}
        />
      ) : null}

      <div className="relative z-10 flex items-center justify-between">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <h2 className="text-4xl font-bold tracking-tight text-white">{clampedScore}%</h2>
        </div>

        <div className="relative h-16 w-16">
          <svg className="h-full w-full -rotate-90">
            <circle
              cx="32"
              cy="32"
              r={RING_RADIUS}
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              className="text-slate-800"
            />
            <motion.circle
              cx="32"
              cy="32"
              r={RING_RADIUS}
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={RING_CIRCUMFERENCE}
              initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
              animate={{ strokeDashoffset: RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * clampedScore) / 100 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className={isHighPerformance ? 'text-blue-500' : 'text-orange-500'}
            />
          </svg>
          {isHighPerformance ? (
            <motion.div
              animate={reducedMotion ? undefined : { opacity: [0.4, 1, 0.4] }}
              transition={reducedMotion ? undefined : { repeat: Infinity, duration: 2 }}
              className="absolute inset-0 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]"
            />
          ) : null}
        </div>
      </div>

      <div className="relative z-10 mt-4 flex items-center gap-2">
        <span className={`flex items-center text-xs font-bold ${isPositiveChange ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isPositiveChange ? <TrendingUp size={14} className="mr-1" /> : <TrendingDown size={14} className="mr-1" />}
          {isPositiveChange ? `+${change}%` : `${change}%`}
        </span>
        <span className="text-xs font-medium text-slate-500">vs last 30 days</span>
      </div>
    </motion.div>
  );
}

export default MetricPulseCard;
