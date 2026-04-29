'use client';

import React from 'react';
import Sidebar from './Sidebar';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: React.ReactNode;
  showSidebar?: boolean;
}

export default function AppShell({
  children,
  showSidebar = true,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <div className={styles.main}>
        {showSidebar && <Sidebar />}
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
