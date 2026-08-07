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
    success: 'bg-[#E4F4EC] text-[#2F9E6D]',
    warning: 'bg-[#FAEFD6] text-[#C98A12]',
    danger: 'bg-[#FBE6E6] text-[#C63B3B]',
    info: 'bg-[#ECF3F6] text-[#427D9D]',
    neutral: 'bg-[#E9EDF2] text-[#5E6878]',
    primary: 'bg-[#002B5B]/10 text-[#002B5B]',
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
