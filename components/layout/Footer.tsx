import Link from 'next/link';
import styles from './Footer.module.css';

const footerLinks = {
  platform: [
    { label: 'Product', href: '/product' },
    { label: 'Solutions', href: '/solutions' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Dashboard', href: '/dashboard' },
  ],
  resources: [
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
    { label: 'About', href: '/about' },
    { label: 'Login', href: '/login' },
  ],
  trust: [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
    { label: 'Contact', href: '/contact' },
    { label: 'Pricing', href: '/pricing' },
  ],
};

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.topBand}>
        <div className={styles.topBandInner}>
          <div>
            <span className={styles.kicker}>Built for smoother execution</span>
            <h2 className={styles.bandTitle}>Research, write, optimize, and publish in one calmer workflow.</h2>
          </div>
          <Link href="/login" className="btn btn-dark btn-lg">
            Open the app
          </Link>
        </div>
      </div>

      <div className={styles.container}>
        <div className={styles.brandColumn}>
          <Link href="/" className={styles.footerLogo}>
            <span className={styles.logoMark}>V</span>
            <span>
              <strong>Vibe SEO</strong>
              <span className={styles.logoMeta}>AI SEO Content Factory</span>
            </span>
          </Link>
          <p className={styles.tagline}>
            A redesigned SEO content platform for teams that want stronger research, clearer
            optimization, and cleaner publishing without the usual workflow mess.
          </p>
          <div className={styles.metricRow}>
            <div className={styles.metric}>
              <strong>One</strong>
              <span>workspace</span>
            </div>
            <div className={styles.metric}>
              <strong>Four</strong>
              <span>connected stages</span>
            </div>
            <div className={styles.metric}>
              <strong>Fewer</strong>
              <span>handoff gaps</span>
            </div>
          </div>
        </div>

        <div className={styles.linksGrid}>
          <div className={styles.linkSection}>
            <h3 className={styles.linkSectionTitle}>Platform</h3>
            <ul className={styles.linkList}>
              {footerLinks.platform.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.linkSection}>
            <h3 className={styles.linkSectionTitle}>Resources</h3>
            <ul className={styles.linkList}>
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.linkSection}>
            <h3 className={styles.linkSectionTitle}>Trust</h3>
            <ul className={styles.linkList}>
              {footerLinks.trust.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <p className={styles.copyright}>© {currentYear} Vibe SEO. All rights reserved.</p>
        <p className={styles.credit}>Workflow-led UI refresh and SEO-focused product framing.</p>
      </div>
    </footer>
  );
}
