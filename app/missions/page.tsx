import Link from 'next/link';
import ProjectList from '@/components/ProjectList';
import { AppShell, SectionContainer } from '@/components/layout';

export default function MissionsPage() {
  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <div className="panel-card" style={{ marginBottom: '1rem' }}>
          <h1>Missions</h1>
          <p>
            Missions are the operating unit of Vibe SEO. Each mission tracks one complete workflow:
            topic, cluster, draft, optimize, audit, and export.
          </p>
          <div className="button-group" style={{ display: 'flex', gap: '0.65rem', marginTop: '0.8rem' }}>
            <Link className="button primary" href="/projects/new">
              Create Mission
            </Link>
            <Link className="button secondary" href="/dashboard">
              Open Command Center
            </Link>
          </div>
        </div>
        <ProjectList basePath="/missions" />
      </SectionContainer>
    </AppShell>
  );
}
