import Link from 'next/link';
import { AppShell, SectionContainer } from '@/components/layout';

const automationIdeas = [
  'Auto-run AI readiness scan after each publish export',
  'Notify when mission SEO score drops below launch threshold',
  'Weekly reminder for missions blocked in the same stage',
];

export default function AutomationsPage() {
  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <div className="panel-card">
          <h1>Automations</h1>
          <p>
            Automations orchestrate recurring SEO operations so teams can focus on strategy instead of
            manual follow-up loops.
          </p>
          <ul style={{ marginTop: '0.8rem' }}>
            {automationIdeas.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.65rem' }}>
            <Link className="button secondary" href="/dashboard">
              Configure in Command Center
            </Link>
            <Link className="button secondary" href="/reports">
              View Impact Reports
            </Link>
          </div>
        </div>
      </SectionContainer>
    </AppShell>
  );
}
