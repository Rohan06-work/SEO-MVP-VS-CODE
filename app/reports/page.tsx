import Link from 'next/link';
import { AppShell, SectionContainer } from '@/components/layout';

const reportCards = [
  {
    title: 'Mission Throughput',
    detail: 'Track how quickly missions move from topic to publish-ready exports.',
  },
  {
    title: 'SEO Quality Trend',
    detail: 'Monitor score progression over draft versions and optimization passes.',
  },
  {
    title: 'Audit Resolution Velocity',
    detail: 'Measure how many technical issues are being closed per scan cycle.',
  },
];

export default function ReportsPage() {
  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <div className="panel-card" style={{ marginBottom: '1rem' }}>
          <h1>Reports</h1>
          <p>
            Reports translate daily execution into system-level visibility for operators, managers, and
            client stakeholders.
          </p>
          <Link className="button primary" href="/dashboard">
            Back to Command Center
          </Link>
        </div>

        <div className="dashboard-grid">
          {reportCards.map((card) => (
            <article key={card.title} className="panel-card">
              <h2>{card.title}</h2>
              <p>{card.detail}</p>
            </article>
          ))}
        </div>
      </SectionContainer>
    </AppShell>
  );
}
