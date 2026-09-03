import React, { forwardRef } from 'react';
import { clsx } from 'clsx';

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className, children, ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={clsx(
            'w-full bg-white dark:bg-[#001C3E] text-[#2E3644] dark:text-white text-sm rounded-xl border border-[#002B5B]/14 dark:border-white/15 px-3.5 py-2.5 transition-all outline-none cursor-pointer',
            'focus:border-[#002B5B] dark:focus:border-[#427D9D] focus:ring-2 focus:ring-[#002B5B]/10 dark:focus:ring-[#427D9D]/20',
            error && 'border-[#C63B3B] focus:border-[#C63B3B]',
            className
          )}
          {...props}
        >
          {children ||
            options.map((opt) => (
              <option key={String(opt.value)} value={opt.value}>
                {opt.label}
              </option>
            ))}
        </select>
        {error && <span className="text-xs text-[#C63B3B] font-medium">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
