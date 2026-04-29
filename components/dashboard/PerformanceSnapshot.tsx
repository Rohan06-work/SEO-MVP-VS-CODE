'use client';

import AntigravityCard from './AntigravityCard';
import LiveAuditorCard from './LiveAuditorCard';
import MetricPulseCard from './MetricPulseCard';
import ProjectNexusCard from './ProjectNexusCard';

interface PerformanceSnapshotProps {
  missionScore: number;
  activeMissions: number;
  openOptimizationPressure: number;
  scoreChange: number;
  missionName: string;
  missionStatus: 'Generating' | 'Active' | 'Ready';
  missionArticlesCount: number;
  auditUrl: string;
  auditIssuesFound: number;
  onFixWithAi?: () => void;
}

export function PerformanceSnapshot({
  missionScore,
  activeMissions,
  openOptimizationPressure,
  scoreChange,
  missionName,
  missionStatus,
  missionArticlesCount,
  auditUrl,
  auditIssuesFound,
  onFixWithAi,
}: PerformanceSnapshotProps) {
  return (
    <section className="mt-4 rounded-3xl border border-teal-900/25 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 shadow-[0_30px_60px_rgba(2,6,23,0.55)] md:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-cyan-300">Performance Snapshot</p>
          <h2 className="m-0 mt-1 text-xl font-semibold text-white">Pro-Motion Metrics</h2>
          <p className="m-0 mt-1 text-sm text-slate-400">A quick read of mission health, velocity, and optimization load.</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <AntigravityCard
          title="Mission SEO Score"
          value={`${missionScore}/100`}
          description="Live quality score for your active content mission."
          delay={0}
        />
        <AntigravityCard
          title="Active Missions"
          value={activeMissions}
          description="Total mission workspaces currently in your pipeline."
          delay={0.06}
        />
        <AntigravityCard
          title="Optimization Pressure"
          value={openOptimizationPressure}
          description="Open content and audit issues still blocking publish confidence."
          delay={0.12}
        />
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <MetricPulseCard label="Optimization Signal" score={missionScore} change={scoreChange} />
        <ProjectNexusCard name={missionName} status={missionStatus} articlesCount={missionArticlesCount} />
        <LiveAuditorCard url={auditUrl} issuesFound={auditIssuesFound} onFixWithAi={onFixWithAi} />
      </div>
    </section>
  );
}

export default PerformanceSnapshot;
