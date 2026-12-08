'use client';

import * as React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLocale, useTranslations } from 'next-intl';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Label } from '@/core/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/core/ui/select';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '@/i18n';
import { useAuthStore } from '@/store';
import { SETTINGS_TIMEZONES } from '../constants/settings.constants';
import { useUpdateLocalization } from '../hooks/use-settings';
import {
  createLocalizationSchema,
  type LocalizationFormData,
} from '../types/settings.types';

export function LocalizationSettingsCard() {
  const t = useTranslations();
  const activeLocale = useLocale();
  const user = useAuthStore((state) => state.user);
  const updateLocalization = useUpdateLocalization();

  const resolvedTimezone =
    user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const schema = React.useMemo(
    () => createLocalizationSchema((key, values) => t(key, values)),
    [t]
  );

  const form = useForm<LocalizationFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<LocalizationFormData>,
    defaultValues: {
      language: user?.locale || activeLocale || DEFAULT_LOCALE,
      timezone: resolvedTimezone,
    },
  });

  React.useEffect(() => {
    if (user) {
      form.reset({
        language: user.locale || activeLocale || DEFAULT_LOCALE,
        timezone: user.timezone || 'UTC',
      });
    }
  }, [user, activeLocale, form]);

  const onSubmit = (data: LocalizationFormData) => {
    updateLocalization.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="globe" className="h-5 w-5" />
          {t('settings.language')}
        </CardTitle>
        <CardDescription>{t('settings.languageDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="settings-language">{t('settings.preferredLanguage')}</Label>
            <Controller
              control={form.control}
              name="language"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={updateLocalization.isPending}
                >
                  <SelectTrigger id="settings-language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_LOCALES.map((locale) => (
                      <SelectItem key={locale.code} value={locale.code}>
                        <span className="flex items-center gap-2">
                          <span>{locale.nativeName}</span>
                          <span className="text-muted-foreground">({locale.name})</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="settings-timezone">{t('settings.timezone')}</Label>
            <Controller
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={updateLocalization.isPending}
                >
                  <SelectTrigger id="settings-timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SETTINGS_TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <p className="text-sm text-muted-foreground">
              {t('settings.currentTimezone')}: {Intl.DateTimeFormat().resolvedOptions().timeZone}
            </p>
          </div>

          <Button
            type="submit"
            className="w-full sm:w-auto"
            loading={updateLocalization.isPending}
          >
            <AppIcon name="save" className="me-2 h-4 w-4" />
            {t('settings.savePreferences')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
