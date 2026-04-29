'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell, SectionContainer } from '@/components/layout';
import { authenticatedFetch } from '@/lib/authenticatedFetch';

interface ScanHistoryItem {
  id: string;
  scan_type: string;
  target_url: string;
  score: number;
  issues_count: number;
  created_at: string;
}

export default function SiteHealthAuditsPage() {
  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadScans() {
      setLoading(true);
      setError(null);
      try {
        const response = await authenticatedFetch('/api/seo/history?limit=20');
        const payload = (await response.json()) as { scans?: ScanHistoryItem[]; error?: string };
        if (!response.ok) {
          throw new Error(payload.error || 'Unable to load scan history.');
        }
        setScans(Array.isArray(payload.scans) ? payload.scans : []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Unable to load scan history.');
      } finally {
        setLoading(false);
      }
    }

    void loadScans();
  }, []);

  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <div className="panel-card" style={{ marginBottom: '1rem' }}>
          <h1>Site Health</h1>
          <p>Use audits as a repair queue. Resolve critical issues, rerun scans, and track score gains over time.</p>
          <Link className="button primary" href="/dashboard">
            Run New Audit
          </Link>
        </div>

        {loading ? <p>Loading audits...</p> : null}
        {error ? <p className="message">{error}</p> : null}

        {!loading && !error ? (
          <section className="panel-card">
            <h2>Recent Audits</h2>
            {scans.length === 0 ? (
              <p>No scans yet. Run your first audit from the command center.</p>
            ) : (
              <div className="article-list">
                {scans.map((scan) => (
                  <article key={scan.id} className="cluster-card">
                    <h3>{scan.scan_type.replace(/_/g, ' ')}</h3>
                    <p className="cluster-meta">{scan.target_url}</p>
                    <p className="cluster-meta">
                      Score {scan.score}/100 • {scan.issues_count} issues
                    </p>
                    <p className="cluster-meta">{new Date(scan.created_at).toLocaleString()}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </SectionContainer>
    </AppShell>
  );
}
