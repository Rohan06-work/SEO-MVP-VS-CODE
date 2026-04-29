import React from 'react';
import styles from './SectionContainer.module.css';

interface SectionContainerProps {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export default function SectionContainer({
  children,
  maxWidth = 'lg',
  padding = 'lg',
  className = '',
}: SectionContainerProps) {
  const containerClass = `${styles.container} ${styles[`maxWidth-${maxWidth}`]} ${styles[`padding-${padding}`]} ${className}`;

  return <div className={containerClass}>{children}</div>;
}
