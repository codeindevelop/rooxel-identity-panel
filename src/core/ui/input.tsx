'use client';

import * as React from 'react';
import { cn } from '@/core/utils/cn';
import { AnimatedFieldError } from '@/lib/yup-validate';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right' | 'start' | 'end';
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, hint, icon, iconPosition = 'start', id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : generatedId);
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const isStart = iconPosition === 'left' || iconPosition === 'start';

    return (
      <div className="w-full">
        {label ? (
          <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-foreground">
            {label}
          </label>
        ) : null}
        <div className="relative">
          {icon && isStart ? (
            <div className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </div>
          ) : null}
          <input
            type={type}
            id={inputId}
            className={cn(
              'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
              icon && isStart && 'ps-10',
              icon && !isStart && 'pe-10',
              error && 'border-destructive focus-visible:ring-destructive',
              className
            )}
            ref={ref}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            {...props}
          />
          {icon && !isStart ? (
            <div className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </div>
          ) : null}
        </div>
        <AnimatedFieldError id={errorId} message={error} />
        {hint && !error ? (
          <p id={hintId} className="mt-1.5 text-sm text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };
