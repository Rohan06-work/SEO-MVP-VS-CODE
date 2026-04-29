import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  description,
  children,
}) => {
  return (
    <header className="page-header" role="banner">
      {subtitle && <p className="eyebrow">{subtitle}</p>}
      <h1 className="page-header-title">{title}</h1>
      {description && <p className="page-header-subtitle">{description}</p>}
      {children}
    </header>
  );
};

export default PageHeader;
