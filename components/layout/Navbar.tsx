'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import styles from './Navbar.module.css';

const navLinks = [
  { href: '/product', label: 'Product' },
  { href: '/solutions', label: 'Solutions' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Resources' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo} onClick={() => setMobileMenuOpen(false)}>
          <span className={styles.logoMark}>V</span>
          <span className={styles.logoTextGroup}>
            <span className={styles.logoText}>Vibe SEO</span>
            <span className={styles.logoMeta}>AI SEO Content Factory</span>
          </span>
        </Link>

        <ul className={`${styles.navLinks} ${styles.desktopOnly}`}>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`${styles.navLink} ${isActive(link.href) ? styles.active : ''}`.trim()}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className={`${styles.actions} ${styles.desktopOnly}`}>
          <span className={styles.signal}>Workflow-first redesign</span>
          <Link href="/login" className="btn btn-ghost btn-sm">
            Sign in
          </Link>
          <Link href="/login" className="btn btn-dark btn-sm">
            Launch app
          </Link>
        </div>

        <button
          className={styles.mobileMenuButton}
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {mobileMenuOpen ? (
        <div className={styles.mobileMenu}>
          <ul className={styles.mobileNavLinks}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`${styles.mobileNavLink} ${isActive(link.href) ? styles.mobileActive : ''}`.trim()}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.mobileAuthButtons}>
            <Link href="/login" className="btn btn-ghost btn-lg" onClick={() => setMobileMenuOpen(false)}>
              Sign in
            </Link>
            <Link href="/login" className="btn btn-dark btn-lg" onClick={() => setMobileMenuOpen(false)}>
              Launch app
            </Link>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
