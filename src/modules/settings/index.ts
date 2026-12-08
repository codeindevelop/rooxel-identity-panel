export { SettingsView } from './views/SettingsView';
export { useAppearanceSettings, useUpdateLocalization } from './hooks/use-settings';
export { settingsApi } from './api/settings.api';
export { generateSettingsMetadata } from './seo/metadata';
export type {
  AppearanceFormData,
  LocalizationFormData,
  SettingsTab,
} from './types/settings.types';
