'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { cn } from '@/core/utils/cn';
import { AnimatedFieldError } from '@/lib/yup-validate';
import { evaluatePasswordStrength, generateSecurePassword } from '../utils/password-generator';

interface PasswordFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  currentValue?: string;
  showStrength?: boolean;
  showGenerator?: boolean;
  onGeneratePassword?: (generated: string) => void;
  rightLabelSlot?: React.ReactNode;
}

export const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(
  (
    {
      id,
      label,
      error,
      currentValue = '',
      showStrength = false,
      showGenerator = false,
      onGeneratePassword,
      rightLabelSlot,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const t = useTranslations();
    const [revealed, setRevealed] = React.useState(false);
    const [copiedGenerated, setCopiedGenerated] = React.useState(false);

    const strength = React.useMemo(
      () => evaluatePasswordStrength(currentValue),
      [currentValue]
    );

    const strengthLabelKeys = [
      '',
      'security.weak',
      'security.fair',
      'security.good',
      'security.strong',
      'security.veryStrong',
    ] as const;

    const strengthBarClasses = [
      '',
      'bg-destructive',
      'bg-[#FFC000]',
      'bg-amber-500',
      'bg-lime-500',
      'bg-teal-500',
    ] as const;

    const handleGenerate = () => {
      const next = generateSecurePassword();
      setRevealed(true);
      onGeneratePassword?.(next);
    };

    const handleCopy = async () => {
      if (!currentValue || !navigator.clipboard) return;
      await navigator.clipboard.writeText(currentValue);
      setCopiedGenerated(true);
      window.setTimeout(() => setCopiedGenerated(false), 2000);
    };

    const errorId = error ? `${id}-error` : undefined;

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={id} className="block text-sm font-medium text-foreground">
            {label}
          </label>
          <div className="flex items-center gap-2">
            {showGenerator ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleGenerate}
                disabled={disabled}
                className="h-7 gap-1 px-2 text-xs text-primary hover:text-primary"
              >
                <AppIcon name="key" className="size-3.5" />
                <span>{t('auth.generatePassword')}</span>
              </Button>
            ) : null}
            {rightLabelSlot}
          </div>
        </div>

        <div className="relative">
          <span
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          >
            <AppIcon name="lock" className="size-4" />
          </span>

          <input
            ref={ref}
            id={id}
            type={revealed ? 'text' : 'password'}
            disabled={disabled}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={errorId}
            className={cn(
              'flex h-10 w-full rounded-lg border border-input bg-background ps-10 pe-20 py-2 text-sm ring-offset-background transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-destructive focus-visible:ring-destructive',
              className
            )}
            {...props}
          />

          <div className="absolute end-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
            {showGenerator && currentValue ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleCopy}
                disabled={disabled}
                aria-label={t('common.copy')}
                title={t('common.copy')}
              >
                {copiedGenerated ? (
                  <AppIcon name="checkCircle" className="size-3.5 text-teal-600 dark:text-teal-400" />
                ) : (
                  <AppIcon name="copy" className="size-3.5" />
                )}
              </Button>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setRevealed((prev) => !prev)}
              disabled={disabled}
              aria-label={revealed ? t('auth.hidePassword') : t('auth.showPassword')}
              aria-pressed={revealed}
            >
              <AppIcon name={revealed ? 'eyeOff' : 'eye'} className="size-4" />
            </Button>
          </div>
        </div>

        <AnimatedFieldError id={errorId} message={error} />

        {showStrength && currentValue ? (
          <div className="space-y-1.5 pt-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  'h-full transition-all duration-300',
                  strengthBarClasses[strength.score] || 'bg-transparent'
                )}
                style={{ width: `${(strength.score / 5) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {strength.score > 0
                  ? t(strengthLabelKeys[strength.score] || 'security.weak')
                  : ''}
              </span>
              <span>{t('auth.passwordPolicyHint')}</span>
            </div>
          </div>
        ) : null}
      </div>
    );
  }
);

PasswordField.displayName = 'PasswordField';
