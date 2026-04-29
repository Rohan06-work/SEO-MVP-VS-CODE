'use client';

import { SectionContainer } from "@/components/layout";

export default function PrivacyPage() {
  return (
    <main>
      <section style={{ padding: 'var(--space-4xl) var(--space-lg)' }}>
        <SectionContainer maxWidth="lg">
          <h1 style={{ marginBottom: 'var(--space-lg)' }}>Privacy Policy</h1>
          <p style={{
            color: 'var(--color-text-secondary)',
            marginBottom: 'var(--space-2xl)',
            fontSize: '0.95rem',
          }}>
            Last updated: January 2025
          </p>

          {[
            {
              title: '1. Information We Collect',
              content: [
                'When you create an account, we collect your name, email address, and company information.',
                'We collect information about how you use our service, including the projects you create, the keywords you search, and the content you generate.',
                'We automatically collect technical information such as your IP address, browser type, and device information.',
              ],
            },
            {
              title: '2. How We Use Your Information',
              content: [
                'To provide and improve our service.',
                'To send you updates and respond to your inquiries.',
                'To prevent fraud and maintain security.',
                'To comply with legal obligations.',
              ],
            },
            {
              title: '3. Data Security',
              content: [
                'We encrypt your data in transit and at rest using industry-standard encryption protocols.',
                'We implement strict access controls and regularly audit our security practices.',
                'However, no method of transmission over the Internet is 100% secure. We cannot guarantee absolute security.',
              ],
            },
            {
              title: '4. Third-Party Services',
              content: [
                'We use Supabase for authentication and database services.',
                'We use Stripe for payment processing.',
                'These third parties have their own privacy policies that govern their use of your data.',
              ],
            },
            {
              title: '5. Your Rights',
              content: [
                'You can request access to your personal data.',
                'You can request correction or deletion of your data.',
                'You can withdraw consent at any time.',
                'To exercise these rights, contact us at privacy@vibeseo.com.',
              ],
            },
            {
              title: '6. Changes to This Policy',
              content: [
                'We may update this privacy policy from time to time.',
                'Continued use of our service after changes constitutes acceptance of the updated policy.',
              ],
            },
          ].map((section) => (
            <div key={section.title} style={{ marginBottom: 'var(--space-3xl)' }}>
              <h2 style={{ marginBottom: 'var(--space-md)' }}>{section.title}</h2>
              <ul style={{
                listStyle: 'none',
                padding: 0,
              }}>
                {section.content.map((item, idx) => (
                  <li
                    key={idx}
                    style={{
                      marginBottom: 'var(--space-md)',
                      paddingLeft: 'var(--space-lg)',
                      position: 'relative',
                      lineHeight: 1.7,
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <span style={{
                      position: 'absolute',
                      left: 0,
                      color: '#0891b2',
                      fontWeight: 'bold',
                    }}>
                      •
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </SectionContainer>
      </section>
    </main>
  );
}