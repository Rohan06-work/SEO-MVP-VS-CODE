'use client';

import { useEffect, useMemo, useState } from 'react';
import { AppShell, SectionContainer } from '@/components/layout';
import { Button } from '@/components/ui';
import { authenticatedFetch } from '@/lib/authenticatedFetch';

interface OverviewResponse {
  plan: {
    slug: string;
    name: string;
    price: number;
    limits: {
      clusters: number;
      outlines: number;
      articles: number;
    };
  };
  usage: {
    clusters: number;
    outlines: number;
    articles: number;
  };
  counts: {
    projects: number;
    scans: number;
  };
}

export default function BillingPage() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    async function loadOverview() {
      setLoading(true);
      setMessage(null);
      try {
        const response = await authenticatedFetch('/api/dashboard/overview');
        const payload = (await response.json()) as OverviewResponse & { error?: string };
        if (!response.ok) {
          throw new Error(payload.error || 'Unable to load billing overview.');
        }
        setOverview(payload);
      } catch (error: unknown) {
        setMessage(error instanceof Error ? error.message : 'Unable to load billing overview.');
      } finally {
        setLoading(false);
      }
    }

    void loadOverview();
  }, []);

  const usageRows = useMemo(() => {
    if (!overview) {
      return [];
    }
    return [
      {
        label: 'Clusters',
        used: overview.usage.clusters,
        limit: overview.plan.limits.clusters,
      },
      {
        label: 'Outlines',
        used: overview.usage.outlines,
        limit: overview.plan.limits.outlines,
      },
      {
        label: 'Articles',
        used: overview.usage.articles,
        limit: overview.plan.limits.articles,
      },
    ];
  }, [overview]);

  async function startCheckout(planSlug: 'starter' | 'growth' | 'agency') {
    setCheckoutLoading(true);
    setMessage(null);
    try {
      const origin = window.location.origin;
      const response = await authenticatedFetch('/api/stripe/checkout', {
        method: 'POST',
        body: JSON.stringify({
          planSlug,
          successUrl: `${origin}/billing?status=success`,
          cancelUrl: `${origin}/billing?status=cancelled`,
        }),
      });
      const payload = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !payload.url) {
        throw new Error(payload.error || 'Unable to start checkout session.');
      }
      window.location.href = payload.url;
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : 'Unable to start checkout session.');
    } finally {
      setCheckoutLoading(false);
    }
  }

  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <div className="panel-card" style={{ marginBottom: '1rem' }}>
          <h1>Billing</h1>
          <p>
            Keep plan limits visible, understand usage pressure early, and upgrade before workflow
            blockers interrupt production.
          </p>
        </div>

        {loading ? <p>Loading billing data...</p> : null}
        {message ? <p className="message">{message}</p> : null}

        {!loading && overview ? (
          <div className="dashboard-grid">
            <section className="panel-card">
              <h2>Current Subscription</h2>
              <p>
                <strong>{overview.plan.name}</strong> (${overview.plan.price}/month)
              </p>
              <p className="cluster-meta">
                Active projects: {overview.counts.projects} • Recorded scans: {overview.counts.scans}
              </p>

              <h3 style={{ marginTop: '1rem' }}>Usage This Month</h3>
              <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.7rem' }}>
                {usageRows.map((row) => {
                  const percent = row.limit > 0 ? Math.min(100, Math.round((row.used / row.limit) * 100)) : 0;
                  const riskColor = percent >= 85 ? '#dc2626' : percent >= 65 ? '#d97706' : '#0f766e';
                  return (
                    <div key={row.label} style={{ border: '1px solid #e2e8f0', borderRadius: '14px', padding: '0.7rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem' }}>
                        <span>{row.label}</span>
                        <strong>
                          {row.used}/{row.limit}
                        </strong>
                      </div>
                      <div style={{ marginTop: '0.45rem', background: '#e2e8f0', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
                        <div style={{ width: `${percent}%`, height: '100%', background: riskColor }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel-card">
              <h2>Plans</h2>
              <p>Switch plans when monthly mission volume grows.</p>
              <div style={{ display: 'grid', gap: '0.75rem', marginTop: '0.8rem' }}>
                <div className="card" style={{ padding: '0.8rem' }}>
                  <h3>Starter</h3>
                  <p>$99/month • Best for solo operators</p>
                  <Button variant="secondary" onClick={() => void startCheckout('starter')} disabled={checkoutLoading}>
                    Choose Starter
                  </Button>
                </div>
                <div className="card" style={{ padding: '0.8rem' }}>
                  <h3>Growth</h3>
                  <p>$199/month • Best for active content teams</p>
                  <Button variant="secondary" onClick={() => void startCheckout('growth')} disabled={checkoutLoading}>
                    Choose Growth
                  </Button>
                </div>
                <div className="card" style={{ padding: '0.8rem' }}>
                  <h3>Agency</h3>
                  <p>$299/month • Best for high-volume operations</p>
                  <Button variant="secondary" onClick={() => void startCheckout('agency')} disabled={checkoutLoading}>
                    Choose Agency
                  </Button>
                </div>
              </div>

              <p className="cluster-meta" style={{ marginTop: '0.8rem' }}>
                Invoices and payment method management can be surfaced through Stripe customer portal next.
              </p>
            </section>
          </div>
        ) : null}
      </SectionContainer>
    </AppShell>
  );
}
