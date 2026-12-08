'use client';

import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import type { ProfileFormData } from '../types/profile.types';

interface SocialLinksFormProps {
  register: UseFormRegister<ProfileFormData>;
  errors: FieldErrors<ProfileFormData>;
  disabled?: boolean;
}

export function SocialLinksForm({ register, errors, disabled }: SocialLinksFormProps) {
  const t = useTranslations();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="link" className="h-5 w-5" />
          {t('profile.socialLinks')}
        </CardTitle>
        <CardDescription>{t('profile.socialLinksDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-twitter">{t('profile.twitter')}</Label>
            <Input
              id="profile-twitter"
              placeholder="@username"
              error={errors.twitter?.message}
              icon={<AppIcon name="twitter" className="h-4 w-4" />}
              {...register('twitter')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-linkedin">{t('profile.linkedin')}</Label>
            <Input
              id="profile-linkedin"
              placeholder="username"
              error={errors.linkedin?.message}
              icon={<AppIcon name="linkedin" className="h-4 w-4" />}
              {...register('linkedin')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-github">{t('profile.github')}</Label>
            <Input
              id="profile-github"
              placeholder="username"
              error={errors.github?.message}
              icon={<AppIcon name="github" className="h-4 w-4" />}
              {...register('github')}
              disabled={disabled}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
