import Link from 'next/link';
import { AppShell, SectionContainer } from '@/components/layout';

const librarySections = [
  {
    title: 'Drafts In Progress',
    description: 'Open active mission drafts and finish optimization before export.',
    action: 'Go to Missions',
    href: '/missions',
  },
  {
    title: 'Published Exports',
    description: 'Track markdown, HTML, and JSON export runs from publish-ready missions.',
    action: 'Open Command Center',
    href: '/dashboard',
  },
  {
    title: 'Content Templates',
    description: 'Reusable structures for intros, FAQs, and conversion-focused section blocks.',
    action: 'Manage in Editor',
    href: '/dashboard',
  },
];

export default function ContentLibraryPage() {
  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <div className="panel-card" style={{ marginBottom: '1rem' }}>
          <h1>Content Library</h1>
          <p>Manage reusable assets and active draft workstreams from one content-focused view.</p>
        </div>

        <div className="dashboard-grid">
          {librarySections.map((section) => (
            <article key={section.title} className="panel-card">
              <h2>{section.title}</h2>
              <p>{section.description}</p>
              <Link className="button secondary" href={section.href}>
                {section.action}
              </Link>
            </article>
          ))}
        </div>
      </SectionContainer>
    </AppShell>
  );
}
