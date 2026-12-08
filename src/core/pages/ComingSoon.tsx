'use client';

import { useTranslation } from 'react-i18next';
import { HourglassIcon } from '@solar-icons/react/line-duotone/hourglass';

interface ComingSoonProps {
  /** i18n key for the screen title, e.g. `navigation.sessions`. */
  titleKey: string;
  /** Optional i18n key for a longer explanation. */
  descriptionKey?: string;
}

/**
 * Honest placeholder for a screen that is routed but not yet implemented.
 *
 * It deliberately shows NO invented data, statistics or activity entries:
 * a user must never mistake fabricated content for real server state. The
 * message states plainly that the screen is under construction.
 */
export function ComingSoon({ titleKey, descriptionKey }: ComingSoonProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <HourglassIcon className="h-8 w-8 text-primary" aria-hidden />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">{t(titleKey)}</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            {descriptionKey ? t(descriptionKey) : t('errors.comingSoon')}
          </p>
        </div>
        <p className="text-muted-foreground/70 text-sm">{t('errors.comingSoonBadge')}</p>
      </div>
    </div>
  );
}
