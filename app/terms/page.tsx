'use client';

import { SectionContainer } from "@/components/layout";

export default function TermsPage() {
  return (
    <main>
      <section style={{ padding: 'var(--space-4xl) var(--space-lg)' }}>
        <SectionContainer maxWidth="lg">
          <h1 style={{ marginBottom: 'var(--space-lg)' }}>Terms of Service</h1>
          <p style={{
            color: 'var(--color-text-secondary)',
            marginBottom: 'var(--space-2xl)',
            fontSize: '0.95rem',
          }}>
            Last updated: January 2025
          </p>

          {[
            {
              title: '1. Acceptance of Terms',
              content: [
                'By accessing and using Vibe SEO, you accept and agree to be bound by the terms and provision of this agreement.',
                'If you do not agree to abide by the above, please do not use this service.',
              ],
            },
            {
              title: '2. Use License',
              content: [
                'Permission is granted to temporarily download one copy of the materials (information or software) on Vibe SEO for personal, non-commercial transitory viewing only.',
                'This is the grant of a license, not a transfer of title, and under this license you may not:',
                '• modify or copy the materials',
                '• use the materials for any commercial purpose or for any public display',
                '• attempt to decompile or reverse engineer any software contained on Vibe SEO',
                '• remove any copyright or other proprietary notations from the materials',
                '• transfer the materials to another person or "mirror" the materials on any other server',
              ],
            },
            {
              title: '3. Disclaimer',
              content: [
                'The materials on Vibe SEO are provided "as is". We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.',
              ],
            },
            {
              title: '4. Limitations',
              content: [
                'In no event shall Vibe SEO or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on Vibe SEO, even if we or our authorized representative has been notified orally or in writing of the possibility of such damage.',
              ],
            },
            {
              title: '5. Accuracy of Materials',
              content: [
                'The materials appearing on Vibe SEO could include technical, typographical, or photographic errors.',
                'We do not warrant that any of the materials on Vibe SEO are accurate, complete, or current.',
                'We may make changes to the materials contained on Vibe SEO at any time without notice.',
              ],
            },
            {
              title: '6. Links',
              content: [
                'We have not reviewed all of the sites linked to our website and are not responsible for the contents of any such linked site.',
                'The inclusion of any link does not imply endorsement by us of the site. Use of any such linked website is at the user\'s own risk.',
              ],
            },
            {
              title: '7. Modifications',
              content: [
                'We may revise these terms of service for Vibe SEO at any time without notice.',
                'By using this website, you are agreeing to be bound by the then current version of these terms of service.',
              ],
            },
            {
              title: '8. Governing Law',
              content: [
                'These terms and conditions are governed by and construed in accordance with the laws of the jurisdiction in which we operate.',
                'You irrevocably submit to the exclusive jurisdiction of the courts in that location.',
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
                      paddingLeft: item.startsWith('•') ? 'var(--space-2xl)' : 'var(--space-lg)',
                      position: 'relative',
                      lineHeight: 1.7,
                      color: item.startsWith('•') ? 'var(--color-text-secondary)' : 'var(--color-text-secondary)',
                      fontWeight: item.startsWith('•') ? 'normal' : 'normal',
                    }}
                  >
                    {!item.startsWith('•') && (
                      <span style={{
                        position: 'absolute',
                        left: 0,
                        color: '#0891b2',
                        fontWeight: 'bold',
                      }}>
                        •
                      </span>
                    )}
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