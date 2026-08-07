import React from 'react';
import { clsx } from 'clsx';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'sunken' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  className,
  ...props
}) => {
  const base = 'rounded-2xl transition-all duration-200';

  const variants = {
    default: 'bg-white border border-[#002B5B]/8 shadow-[0_2px_6px_rgba(0,43,91,0.06)]',
    sunken: 'bg-[#EDF1F6] border border-transparent',
    glass: 'nexus-glass-card',
  };

  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div className={clsx(base, variants[variant], paddings[padding], className)} {...props}>
      {children}
    </div>
  );
};
