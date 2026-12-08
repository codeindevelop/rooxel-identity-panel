'use client';

import * as React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { useForm, useWatch, type Resolver } from 'react-hook-form';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { ACCENT_PRESETS, type AccentPreset, type ThemeMode } from '@/core/theme';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { Switch } from '@/core/ui/switch';
import { cn } from '@/core/utils/cn';
import { useAppearanceSettings } from '../hooks/use-settings';
import {
  createAppearanceSchema,
  type AppearanceFormData,
} from '../types/settings.types';

const PRESET_SWATCH_CLASSES: Record<AccentPreset, string> = {
  blue: 'bg-[#398BFE] text-white',
  lime: 'bg-[#D1FB14] text-[#0E0E10]',
  turquoise: 'bg-[#01F7D8] text-[#0E0E10]',
  black: 'bg-[#0E0E10] text-white',
  yellow: 'bg-[#FFC000] text-[#0E0E10]',
};

export function AppearanceSettingsCard() {
  const t = useTranslations();
  const { theme, accentPreset, reducedMotion, saveAppearance } = useAppearanceSettings();

  const schema = React.useMemo(
    () => createAppearanceSchema((key, values) => t(key, values)),
    [t]
  );

  const form = useForm<AppearanceFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<AppearanceFormData>,
    defaultValues: {
      theme,
      accentPreset,
      reducedMotion,
    },
  });

  React.useEffect(() => {
    form.reset({ theme, accentPreset, reducedMotion });
  }, [theme, accentPreset, reducedMotion, form]);

  const selectedTheme = useWatch({ control: form.control, name: 'theme' });
  const selectedPreset = useWatch({ control: form.control, name: 'accentPreset' });
  const isReducedMotion = useWatch({ control: form.control, name: 'reducedMotion' });

  const themes: Array<{
    id: ThemeMode;
    label: string;
    icon: SolarIconName;
    previewClass: string;
  }> = [
    {
      id: 'light',
      label: t('settings.light'),
      icon: 'sun',
      previewClass: 'border border-border bg-white text-zinc-900',
    },
    {
      id: 'dark',
      label: t('settings.dark'),
      icon: 'moon',
      previewClass: 'border border-zinc-800 bg-zinc-900 text-zinc-100',
    },
    {
      id: 'system',
      label: t('settings.system'),
      icon: 'monitor',
      previewClass: 'border border-border bg-gradient-to-br from-white to-zinc-900 text-foreground',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="palette" className="h-5 w-5" />
          {t('settings.theme')}
        </CardTitle>
        <CardDescription>{t('settings.themeDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(saveAppearance)} className="space-y-6">
          <div className="space-y-2">
            <Label>{t('settings.colorTheme')}</Label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {themes.map((item) => {
                const isActive = selectedTheme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      form.setValue('theme', item.id, { shouldDirty: true, shouldValidate: true })
                    }
                    aria-pressed={isActive}
                    className={cn(
                      'relative flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all',
                      isActive
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-lg',
                        item.previewClass
                      )}
                    >
                      <AppIcon name={item.icon} className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium">{item.label}</span>
                    {isActive && (
                      <AppIcon name="check" className="absolute end-2 top-2 h-4 w-4 text-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div>
              <Label>{t('settings.accentPreset')}</Label>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {t('settings.accentDescription')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {ACCENT_PRESETS.map((preset) => {
                const isActive = selectedPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      form.setValue('accentPreset', preset.id, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    aria-pressed={isActive}
                    className={cn(
                      'relative flex flex-col items-center gap-2 rounded-lg border-2 p-3 transition-all',
                      isActive
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 shadow-xs',
                        PRESET_SWATCH_CLASSES[preset.id]
                      )}
                    >
                      {isActive ? <AppIcon name="check" className="h-4 w-4" /> : null}
                    </span>
                    <span className="text-xs font-medium">{t(`settings.presets.${preset.id}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <Label htmlFor="settings-reduced-motion">{t('settings.reducedMotion')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('settings.reducedMotionDescription')}
              </p>
            </div>
            <Switch
              id="settings-reduced-motion"
              checked={Boolean(isReducedMotion)}
              onCheckedChange={(checked) =>
                form.setValue('reducedMotion', checked, { shouldDirty: true })
              }
            />
          </div>

          <p className="text-xs text-muted-foreground">{t('settings.browserLocalNotice')}</p>

          <Button type="submit" className="w-full sm:w-auto">
            <AppIcon name="save" className="me-2 h-4 w-4" />
            {t('settings.savePreferences')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
