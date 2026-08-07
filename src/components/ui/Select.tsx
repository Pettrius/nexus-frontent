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
          <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={clsx(
            'w-full bg-white text-[#2E3644] text-sm rounded-lg border border-[#002B5B]/14 px-3 py-2.5 transition-all outline-none cursor-pointer',
            'focus:border-[#002B5B] focus:ring-2 focus:ring-[#002B5B]/10',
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
