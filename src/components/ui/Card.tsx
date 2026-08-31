import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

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
  const base = 'rounded-xl transition-all duration-200';

  const variants = {
    default: 'bg-white border border-[#002B5B]/10 shadow-xs',
    sunken: 'bg-[#EDF1F6] border border-transparent',
    glass: 'nexus-glass-card',
  };

  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  return (
    <div className={twMerge(clsx(base, variants[variant], paddings[padding], className))} {...props}>
      {children}
    </div>
  );
};
