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
    default: 'bg-white dark:bg-[#00244D] border border-[#002B5B]/10 dark:border-white/15 text-[#002B5B] dark:text-white shadow-xs',
    sunken: 'bg-[#EDF1F6] dark:bg-[#001C3E] border border-transparent dark:border-white/10 text-[#002B5B] dark:text-white',
    glass: 'nexus-glass-card dark:bg-[#00244D]/80 dark:border-white/20 dark:text-white',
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
