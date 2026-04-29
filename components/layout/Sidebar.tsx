'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabaseClient';
import styles from './Sidebar.module.css';

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const navItems: NavItem[] = [
  { label: 'Command Center', href: '/dashboard', icon: 'CC' },
  { label: 'Missions', href: '/missions', icon: 'MS' },
  { label: 'Content', href: '/content/library', icon: 'CT' },
  { label: 'Site Health', href: '/site-health/audits', icon: 'SH' },
  { label: 'Automations', href: '/automations', icon: 'AU' },
  { label: 'Reports', href: '/reports', icon: 'RP' },
  { label: 'Billing', href: '/billing', icon: 'BL' },
  { label: 'Settings', href: '/account', icon: 'ST' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              pathname.startsWith(item.href + '/');
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`${styles.navItem} ${
                    isActive ? styles.active : ''
                  }`}
                >
                  <span className={styles.icon}>{item.icon}</span>
                  <span className={styles.label}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Menu Section */}
      <div className={styles.footer}>
        <div className={styles.divider}></div>
        <button type="button" className={styles.logoutButton} onClick={handleLogout}>
          <span>LG</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
