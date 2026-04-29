import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

interface CardSectionProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div className={`card ${className}`.trim()} onClick={onClick} role="article">
      {children}
    </div>
  );
};

export const CardHeader: React.FC<CardSectionProps> = ({ children, className = '' }) => {
  return <div className={`card-header ${className}`.trim()}>{children}</div>;
};

export const CardBody: React.FC<CardSectionProps> = ({ children, className = '' }) => {
  return <div className={`card-body ${className}`.trim()}>{children}</div>;
};

export const CardFooter: React.FC<CardSectionProps> = ({ children, className = '' }) => {
  return <div className={`card-footer ${className}`.trim()}>{children}</div>;
};

export default Card;
