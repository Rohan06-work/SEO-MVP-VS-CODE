'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Layers, MoreVertical } from 'lucide-react';

export interface ProjectNexusCardProps {
  name: string;
  status: 'Generating' | 'Active' | 'Ready';
  articlesCount: number;
}

export function ProjectNexusCard({ name, status, articlesCount }: ProjectNexusCardProps) {
  const reducedMotion = useReducedMotion();
  const isProcessing = status === 'Generating';
  const progressWidth = isProcessing ? '65%' : status === 'Ready' ? '100%' : '82%';

  return (
    <motion.div
      layoutId={`project-nexus-${name}`}
      whileHover={reducedMotion ? undefined : { y: -5 }}
      className={`relative overflow-hidden rounded-2xl p-1 ${
        isProcessing
          ? 'bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-600 bg-[length:200%_auto] animate-gradient-x'
          : 'bg-white/5'
      }`}
    >
      <div className="h-full rounded-[14px] bg-slate-950 p-5">
        <div className="mb-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-500">
              <Layers size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-white">{name}</h3>
              <p className="text-xs text-slate-500">Active Campaign</p>
            </div>
          </div>
          <button
            type="button"
            aria-label={`More options for ${name}`}
            className="text-slate-600 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <MoreVertical size={18} />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Content Progress</span>
            <span className="font-bold text-blue-400">{articlesCount} Articles</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: progressWidth }}
              className={`h-full ${isProcessing ? 'animate-pulse bg-blue-500' : 'bg-emerald-500'}`}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${isProcessing ? 'animate-ping bg-blue-500' : 'bg-emerald-500'}`} />
          <span
            className={`text-[10px] font-bold uppercase tracking-tight ${
              isProcessing ? 'text-blue-400' : 'text-emerald-400'
            }`}
          >
            {status}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default ProjectNexusCard;
