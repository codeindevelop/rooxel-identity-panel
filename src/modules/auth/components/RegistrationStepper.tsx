'use client';

import { useLocale, useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import { formatLocaleNumber } from '@/lib/format-locale-number';
import type { SignUpStep } from '../store/auth-flow.store';

interface RegistrationStepperProps {
  currentStep: SignUpStep;
}

export function RegistrationStepper({ currentStep }: RegistrationStepperProps) {
  const t = useTranslations('auth');
  const locale = useLocale();

  const steps: Array<{ step: SignUpStep; label: string }> = [
    { step: 1, label: t('stepAccountInfo') },
    { step: 2, label: t('stepSecurity') },
    { step: 3, label: t('stepVerify') },
  ];

  return (
    <nav aria-label={t('registrationProgress')} className="mb-6">
      <ol className="grid grid-cols-3 gap-2">
        {steps.map(({ step, label }) => {
          const isDone = currentStep > step;
          const isActive = currentStep === step;
          return (
            <li key={step} className="flex flex-col items-center gap-1.5 text-center">
              <div
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors',
                  isDone && 'border-teal-500 bg-teal-500 text-white',
                  isActive && 'border-primary bg-primary text-primary-foreground',
                  !isDone && !isActive && 'border-border bg-muted text-muted-foreground'
                )}
                aria-current={isActive ? 'step' : undefined}
              >
                {isDone ? (
                  <AppIcon name="check" className="size-3.5" />
                ) : (
                  formatLocaleNumber(step, { locale })
                )}
              </div>
              <span
                className={cn(
                  'text-xs',
                  isActive ? 'font-medium text-foreground' : 'text-muted-foreground'
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
