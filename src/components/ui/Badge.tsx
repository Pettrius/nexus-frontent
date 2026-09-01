import React from 'react';
import { clsx } from 'clsx';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className,
  ...props
}) => {
  const base = 'inline-flex items-center font-semibold rounded-full tracking-wide';

  const variants = {
    success: 'bg-[#E4F4EC] dark:bg-emerald-500/20 text-[#2F9E6D] dark:text-emerald-300',
    warning: 'bg-[#FAEFD6] dark:bg-amber-500/20 text-[#C98A12] dark:text-amber-300',
    danger: 'bg-[#FBE6E6] dark:bg-rose-500/20 text-[#C63B3B] dark:text-rose-400',
    info: 'bg-[#ECF3F6] dark:bg-sky-500/20 text-[#427D9D] dark:text-sky-300',
    neutral: 'bg-[#E9EDF2] dark:bg-white/10 text-[#5E6878] dark:text-[#9BBEC8]',
    primary: 'bg-[#002B5B]/10 dark:bg-white/15 text-[#002B5B] dark:text-white',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
  };

  return (
    <span className={clsx(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
