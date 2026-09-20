import React, { forwardRef } from 'react';
import { clsx } from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className, ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-semibold uppercase tracking-wider text-[#5E6878] dark:text-[#9BBEC8]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3 text-[#5E6878] dark:text-[#9BBEC8] pointer-events-none flex items-center">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={clsx(
              'w-full bg-white dark:bg-[#001C3E] text-[#2E3644] dark:text-white placeholder:text-[#8B95A3] dark:placeholder:text-[#9BBEC8]/50 text-sm rounded-xl border border-[#002B5B]/14 dark:border-white/15 px-3.5 py-2.5 transition-all outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
              'focus:border-[#002B5B] dark:focus:border-[#427D9D] focus:ring-2 focus:ring-[#002B5B]/10 dark:focus:ring-[#427D9D]/20',
              leftIcon && 'pl-9',
              rightIcon && 'pr-9',
              error && 'border-[#C63B3B] focus:border-[#C63B3B] focus:ring-[#C63B3B]/10',
              className
            )}
            {...props}
            onFocus={(e) => {
              if (props.type === 'number') {
                setTimeout(() => {
                  try {
                    e.target.select();
                  } catch {
                    // Alguns navegadores recusam select() em input number: sem problema.
                  }
                }, 0);
              }
              props.onFocus?.(e);
            }}
          />
          {rightIcon && (
            <div className="absolute right-3 text-[#5E6878] dark:text-[#9BBEC8] flex items-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error ? (
          <span className="text-xs text-[#C63B3B] font-medium">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-[#5E6878] dark:text-[#9BBEC8]">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
