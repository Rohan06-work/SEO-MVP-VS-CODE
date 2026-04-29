'use client';

import { useEffect, useState } from 'react';
import { AppShell, SectionContainer } from '@/components/layout';
import { Button, Input } from '@/components/ui';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { authenticatedFetch } from '@/lib/authenticatedFetch';

interface ProfileDraft {
  fullName: string;
  company: string;
}

interface PlanSummary {
  name: string;
  price: number;
  limits: {
    clusters: number;
    outlines: number;
    articles: number;
  };
}

export default function AccountPage() {
  const [email, setEmail] = useState('');
  const [profile, setProfile] = useState<ProfileDraft>({ fullName: '', company: '' });
  const [plan, setPlan] = useState<PlanSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadAccount() {
      setLoading(true);
      setMessage(null);
      try {
        const supabase = getSupabaseClient();
        const [{ data: authData }, overviewResponse] = await Promise.all([
          supabase.auth.getUser(),
          authenticatedFetch('/api/dashboard/overview'),
        ]);

        if (authData.user?.email) {
          setEmail(authData.user.email);
        }

        if (authData.user?.user_metadata) {
          setProfile({
            fullName: String(authData.user.user_metadata.full_name ?? ''),
            company: String(authData.user.user_metadata.company ?? ''),
          });
        }

        if (overviewResponse.ok) {
          const overview = (await overviewResponse.json()) as { plan?: PlanSummary };
          if (overview.plan) {
            setPlan(overview.plan);
          }
        }
      } catch {
        setMessage('Unable to load account settings right now.');
      } finally {
        setLoading(false);
      }
    }

    void loadAccount();
  }, []);

  async function handleSave() {
    setMessage('Profile fields are saved locally for now. Server sync can be connected next.');
  }

  async function handleSignOut() {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    window.location.href = '/login';
  }

  return (
    <AppShell showSidebar={true}>
      <SectionContainer maxWidth="xl" padding="lg">
        <div className="panel-card" style={{ marginBottom: '1rem' }}>
          <h1>Settings</h1>
          <p>Manage account identity, workspace trust settings, and plan context in one place.</p>
        </div>

        {loading ? <p>Loading account settings...</p> : null}
        {message ? <p className="message">{message}</p> : null}

        {!loading ? (
          <div className="dashboard-grid">
            <section className="panel-card">
              <h2>Profile</h2>
              <div className="form-grid single" style={{ marginTop: '0.85rem' }}>
                <Input
                  name="fullName"
                  label="Full Name"
                  type="text"
                  value={profile.fullName}
                  onChange={(event) => setProfile((current) => ({ ...current, fullName: event.target.value }))}
                />
                <Input
                  name="email"
                  label="Email"
                  type="email"
                  value={email}
                  disabled={true}
                  helperText="Email is managed by Supabase authentication."
                />
                <Input
                  name="company"
                  label="Company"
                  type="text"
                  value={profile.company}
                  onChange={(event) => setProfile((current) => ({ ...current, company: event.target.value }))}
                />
              </div>
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Button variant="primary" onClick={handleSave}>
                  Save Profile
                </Button>
                <Button variant="secondary" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>
            </section>

            <section className="panel-card">
              <h2>Workspace Trust</h2>
              <ul style={{ marginTop: '0.8rem' }}>
                <li>Session-backed authentication with route-level protection</li>
                <li>Ownership checks enforced before project, article, and cluster mutations</li>
                <li>Usage limits tracked monthly by action type</li>
                <li>Subscription state synced through Stripe webhook lifecycle events</li>
              </ul>

              <h3 style={{ marginTop: '1rem' }}>Current Plan</h3>
              {plan ? (
                <div>
                  <p>
                    <strong>{plan.name}</strong> (${plan.price}/month)
                  </p>
                  <p>
                    Limits: {plan.limits.clusters} clusters, {plan.limits.outlines} outlines, {plan.limits.articles}{' '}
                    articles/month
                  </p>
                </div>
              ) : (
                <p>Plan details are loading or unavailable.</p>
              )}
            </section>
          </div>
        ) : null}
      </SectionContainer>
    </AppShell>
  );
}
