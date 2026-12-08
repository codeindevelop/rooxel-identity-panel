import {
  ACCENT_PRESETS,
  THEME_MODES,
  type AccentPreset,
  type ThemeMode,
} from '@/core/theme';
import { yup, type ValidationTranslator } from '@/lib/yup-validate';

export interface AppearanceFormData {
  theme: ThemeMode;
  accentPreset: AccentPreset;
  reducedMotion: boolean;
}

export interface LocalizationFormData {
  language: string;
  timezone: string;
}

const ACCENT_IDS = ACCENT_PRESETS.map((item) => item.id) as AccentPreset[];

export function createAppearanceSchema(
  t?: ValidationTranslator
): yup.ObjectSchema<AppearanceFormData> {
  const translate: ValidationTranslator = t ?? ((key) => key);

  return yup.object({
    theme: yup
      .mixed<ThemeMode>()
      .oneOf([...THEME_MODES], translate('validation.required'))
      .required(translate('validation.required')),
    accentPreset: yup
      .mixed<AccentPreset>()
      .oneOf(ACCENT_IDS, translate('validation.required'))
      .required(translate('validation.required')),
    reducedMotion: yup.boolean().required().default(false),
  });
}

export function createLocalizationSchema(
  t?: ValidationTranslator
): yup.ObjectSchema<LocalizationFormData> {
  const translate: ValidationTranslator = t ?? ((key) => key);

  return yup.object({
    language: yup.string().trim().min(1).required(translate('validation.required')),
    timezone: yup.string().trim().min(1).required(translate('validation.required')),
  });
}

export const appearanceSchema = createAppearanceSchema();
export const localizationSchema = createLocalizationSchema();

export type SettingsTab = 'appearance' | 'localization' | 'notifications' | 'privacy';
