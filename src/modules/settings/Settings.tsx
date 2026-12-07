'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/core/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/core/ui/tabs';
import { Separator } from '@/core/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select';
import { Switch } from '@/core/ui/switch';
import { useTranslation } from 'react-i18next';
import { useAuthStore, useUIStore } from '@/store';
import { authService } from '@/modules/auth/services/auth.service';
import { toast } from 'sonner';
import { Palette, Bell, Shield, Globe, Clock, Loader2, Check, Save, Sun, Moon, Monitor, Layers, Mail, Smartphone } from 'lucide-react';
import { cn } from '@/core/utils/cn';
import { Badge } from '@/core/ui/badge';

const appearanceSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  density: z.enum(['comfortable', 'compact', 'spacious']),
  reducedMotion: z.boolean(),
});

const notificationsSchema = z.object({
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
  securityAlerts: z.boolean(),
  marketingEmails: z.boolean(),
  weeklyDigest: z.boolean(),
});

const privacySchema = z.object({
  profileVisibility: z.enum(['public', 'private', 'contacts']),
  showEmail: z.boolean(),
  showPhone: z.boolean(),
  showOnlineStatus: z.boolean(),
  allowIndexing: z.boolean(),
});

const localizationSchema = z.object({
  language: z.string(),
  timezone: z.string(),
  dateFormat: z.enum(['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']),
  timeFormat: z.enum(['12h', '24h']),
  firstDayOfWeek: z.enum(['0', '1', '6']),
});

type AppearanceFormData = z.infer<typeof appearanceSchema>;
type NotificationsFormData = z.infer<typeof notificationsSchema>;
type PrivacyFormData = z.infer<typeof privacySchema>;
type LocalizationFormData = z.infer<typeof localizationSchema>;

const SUPPORTED_LOCALES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'az', name: 'Azerbaijani', nativeName: 'Azərbaycan dili' },
  { code: 'ku', name: 'Kurdish', nativeName: 'Kurdî' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
];

const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Rome',
  'Europe/Moscow',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Asia/Singapore',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Pacific/Auckland',
];

export function Settings() {
  const { t, i18n } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const { theme: uiTheme, setTheme } = useUIStore();
  const [activeTab, setActiveTab] = React.useState('appearance');
  const [isSaving, setIsSaving] = React.useState(false);

  // Appearance form
  const appearanceForm = useForm<AppearanceFormData>({
    resolver: zodResolver(appearanceSchema),
    defaultValues: {
      theme: uiTheme,
      density: 'comfortable',
      reducedMotion: false,
    },
  });

  // Notifications form
  const notificationsForm = useForm<NotificationsFormData>({
    resolver: zodResolver(notificationsSchema),
    defaultValues: {
      emailNotifications: true,
      pushNotifications: true,
      securityAlerts: true,
      marketingEmails: false,
      weeklyDigest: false,
    },
  });

  // Privacy form
  const privacyForm = useForm<PrivacyFormData>({
    resolver: zodResolver(privacySchema),
    defaultValues: {
      profileVisibility: 'private',
      showEmail: false,
      showPhone: false,
      showOnlineStatus: true,
      allowIndexing: false,
    },
  });

  // Localization form
  const localizationForm = useForm<LocalizationFormData>({
    resolver: zodResolver(localizationSchema),
    defaultValues: {
      language: user?.locale || 'en',
      timezone: user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: '24h',
      firstDayOfWeek: '1',
    },
  });

  React.useEffect(() => {
    if (user) {
      localizationForm.reset({
        language: user.locale || 'en',
        timezone: user.timezone || 'UTC',
        dateFormat: 'YYYY-MM-DD',
        timeFormat: '24h',
        firstDayOfWeek: '1',
      });
    }
  }, [user, localizationForm]);

  const handleAppearanceSave = async (data: AppearanceFormData) => {
    setIsSaving(true);
    try {
      setTheme(data.theme);
      // Save to backend
      // await authService.updatePreferences({ theme: data.theme, density: data.density, reducedMotion: data.reducedMotion });
      toast.success(t('settings.changesSaved'));
    } catch (error) {
      toast.error(t('errors.error'), { description: t('settings.saveFailed') });
    } finally {
      setIsSaving(false);
    }
  };

  const handleNotificationsSave = async (data: NotificationsFormData) => {
    setIsSaving(true);
    try {
      // await authService.updateNotificationPreferences(data);
      toast.success(t('settings.changesSaved'));
    } catch (error) {
      toast.error(t('errors.error'), { description: t('settings.saveFailed') });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrivacySave = async (data: PrivacyFormData) => {
    setIsSaving(true);
    try {
      // await authService.updatePrivacySettings(data);
      toast.success(t('settings.changesSaved'));
    } catch (error) {
      toast.error(t('errors.error'), { description: t('settings.saveFailed') });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLocalizationSave = async (data: LocalizationFormData) => {
    setIsSaving(true);
    try {
      await authService.updateProfile({ locale: data.language, timezone: data.timezone });
      updateUser({ locale: data.language, timezone: data.timezone } as any);
      i18n.changeLanguage(data.language);
      toast.success(t('settings.changesSaved'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('settings.saveFailed') });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const getThemeLabel = (theme: string) => {
    switch (theme) {
      case 'light': return t('settings.light');
      case 'dark': return t('settings.dark');
      case 'system': return t('settings.system');
      default: return theme;
    }
  };

  const getThemeIcon = (theme: string) => {
    switch (theme) {
      case 'light': return <Sun className="h-4 w-4" />;
      case 'dark': return <Moon className="h-4 w-4" />;
      case 'system': return <Monitor className="h-4 w-4" />;
      default: return <Layers className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('navigation.settings')}</h1>
          <p className="text-muted-foreground mt-1">{t('settings.settingsDescription')}</p>
        </div>
      </div>

      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="appearance">{t('settings.appearance')}</TabsTrigger>
          <TabsTrigger value="notifications">{t('settings.notifications')}</TabsTrigger>
          <TabsTrigger value="privacy">{t('settings.privacy')}</TabsTrigger>
          <TabsTrigger value="localization">{t('settings.localization')}</TabsTrigger>
        </TabsList>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                {t('settings.theme')}
              </CardTitle>
              <CardDescription>{t('settings.themeDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={appearanceForm.handleSubmit(handleAppearanceSave)} className="space-y-6">
                <div className="space-y-2">
                  <Label>{t('settings.colorTheme')}</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['light', 'dark', 'system'] as const).map((theme) => (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => appearanceForm.setValue('theme', theme, { shouldValidate: true })}
                        className={cn(
                          'relative p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2',
                          appearanceForm.watch('theme') === theme
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                      >
                        <div className={cn(
                          'w-12 h-12 rounded-lg flex items-center justify-center',
                          theme === 'light' && 'bg-white border',
                          theme === 'dark' && 'bg-gray-900',
                          theme === 'system' && 'bg-gradient-to-br from-white to-gray-900'
                        )}>
                          {getThemeIcon(theme)}
                        </div>
                        <span className="text-sm font-medium">{getThemeLabel(theme)}</span>
                        {appearanceForm.watch('theme') === theme && (
                          <Check className="absolute top-2 right-2 h-5 w-5 text-primary" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>{t('settings.density')}</Label>
                  <Select
                    value={appearanceForm.watch('density')}
                    onValueChange={(value) => appearanceForm.setValue('density', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="comfortable">{t('settings.comfortable')}</SelectItem>
                      <SelectItem value="compact">{t('settings.compact')}</SelectItem>
                      <SelectItem value="spacious">{t('settings.spacious')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>{t('settings.reducedMotion')}</Label>
                    <p className="text-sm text-muted-foreground">{t('settings.reducedMotionDescription')}</p>
                  </div>
                  <Switch
                    checked={appearanceForm.watch('reducedMotion')}
                    onCheckedChange={(checked) => appearanceForm.setValue('reducedMotion', checked)}
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto" loading={isSaving}>
                  <Save className="mr-2 h-4 w-4" />
                  {t('common.saveChanges')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                {t('settings.notifications')}
              </CardTitle>
              <CardDescription>{t('settings.notificationsDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={notificationsForm.handleSubmit(handleNotificationsSave)} className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.emailNotifications')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.emailNotificationsDescription')}</p>
                    </div>
                    <Switch
                      checked={notificationsForm.watch('emailNotifications')}
                      onCheckedChange={(checked) => notificationsForm.setValue('emailNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.pushNotifications')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.pushNotificationsDescription')}</p>
                    </div>
                    <Switch
                      checked={notificationsForm.watch('pushNotifications')}
                      onCheckedChange={(checked) => notificationsForm.setValue('pushNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.securityAlerts')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.securityAlertsDescription')}</p>
                    </div>
                    <Switch
                      checked={notificationsForm.watch('securityAlerts')}
                      onCheckedChange={(checked) => notificationsForm.setValue('securityAlerts', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.marketingEmails')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.marketingEmailsDescription')}</p>
                    </div>
                    <Switch
                      checked={notificationsForm.watch('marketingEmails')}
                      onCheckedChange={(checked) => notificationsForm.setValue('marketingEmails', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.weeklyDigest')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.weeklyDigestDescription')}</p>
                    </div>
                    <Switch
                      checked={notificationsForm.watch('weeklyDigest')}
                      onCheckedChange={(checked) => notificationsForm.setValue('weeklyDigest', checked)}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full sm:w-auto" loading={isSaving}>
                  <Save className="mr-2 h-4 w-4" />
                  {t('common.saveChanges')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Tab */}
        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                {t('settings.privacy')}
              </CardTitle>
              <CardDescription>{t('settings.privacyDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={privacyForm.handleSubmit(handlePrivacySave)} className="space-y-6">
                <div className="space-y-2">
                  <Label>{t('settings.profileVisibility')}</Label>
                  <Select
                    value={privacyForm.watch('profileVisibility')}
                    onValueChange={(value) => privacyForm.setValue('profileVisibility', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">{t('settings.public')}</SelectItem>
                      <SelectItem value="private">{t('settings.private')}</SelectItem>
                      <SelectItem value="contacts">{t('settings.contactsOnly')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">{t('settings.profileVisibilityDescription')}</p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.showEmail')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.showEmailDescription')}</p>
                    </div>
                    <Switch
                      checked={privacyForm.watch('showEmail')}
                      onCheckedChange={(checked) => privacyForm.setValue('showEmail', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.showPhone')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.showPhoneDescription')}</p>
                    </div>
                    <Switch
                      checked={privacyForm.watch('showPhone')}
                      onCheckedChange={(checked) => privacyForm.setValue('showPhone', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.showOnlineStatus')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.showOnlineStatusDescription')}</p>
                    </div>
                    <Switch
                      checked={privacyForm.watch('showOnlineStatus')}
                      onCheckedChange={(checked) => privacyForm.setValue('showOnlineStatus', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>{t('settings.allowIndexing')}</Label>
                      <p className="text-sm text-muted-foreground">{t('settings.allowIndexingDescription')}</p>
                    </div>
                    <Switch
                      checked={privacyForm.watch('allowIndexing')}
                      onCheckedChange={(checked) => privacyForm.setValue('allowIndexing', checked)}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full sm:w-auto" loading={isSaving}>
                  <Save className="mr-2 h-4 w-4" />
                  {t('common.saveChanges')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Localization Tab */}
        <TabsContent value="localization" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                {t('settings.language')}
              </CardTitle>
              <CardDescription>{t('settings.languageDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={localizationForm.handleSubmit(handleLocalizationSave)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="language">{t('settings.preferredLanguage')}</Label>
                  <Select
                    value={localizationForm.watch('language')}
                    onValueChange={(value) => localizationForm.setValue('language', value)}
                  >
                    <SelectTrigger>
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">{t('settings.timezone')}</Label>
                  <Select
                    value={localizationForm.watch('timezone')}
                    onValueChange={(value) => localizationForm.setValue('timezone', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz.replace(/_/g, ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.currentTimezone')}: {Intl.DateTimeFormat().resolvedOptions().timeZone}
                  </p>
                </div>

                <Separator />

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>{t('settings.dateFormat')}</Label>
                    <Select
                      value={localizationForm.watch('dateFormat')}
                      onValueChange={(value) => localizationForm.setValue('dateFormat', value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>{t('settings.timeFormat')}</Label>
                    <Select
                      value={localizationForm.watch('timeFormat')}
                      onValueChange={(value) => localizationForm.setValue('timeFormat', value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12h">{t('settings.twelveHour')}</SelectItem>
                        <SelectItem value="24h">{t('settings.twentyFourHour')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>{t('settings.firstDayOfWeek')}</Label>
                    <Select
                      value={localizationForm.watch('firstDayOfWeek')}
                      onValueChange={(value) => localizationForm.setValue('firstDayOfWeek', value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">{t('settings.sunday')}</SelectItem>
                        <SelectItem value="1">{t('settings.monday')}</SelectItem>
                        <SelectItem value="6">{t('settings.saturday')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button type="submit" className="w-full sm:w-auto" loading={isSaving}>
                  <Save className="mr-2 h-4 w-4" />
                  {t('common.saveChanges')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Sun({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function Moon({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function Monitor({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function Layers({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function Mail({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

function Smartphone({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  );
}

function Clock({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}