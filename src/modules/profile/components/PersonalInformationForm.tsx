'use client';

import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Textarea } from '@/core/ui/textarea';
import type { ProfileFormData } from '../types/profile.types';

interface PersonalInformationFormProps {
  register: UseFormRegister<ProfileFormData>;
  errors: FieldErrors<ProfileFormData>;
  username?: string | null;
  disabled?: boolean;
}

export function PersonalInformationForm({
  register,
  errors,
  username,
  disabled,
}: PersonalInformationFormProps) {
  const t = useTranslations();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="user" className="h-5 w-5" />
          {t('profile.personalInfo')}
        </CardTitle>
        <CardDescription>{t('profile.personalInfoDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-displayName">{t('profile.displayName')}</Label>
            <Input
              id="profile-displayName"
              placeholder={t('profile.enterDisplayName')}
              error={errors.displayName?.message}
              {...register('displayName')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-username">{t('auth.username')}</Label>
            <Input
              id="profile-username"
              value={username || ''}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">{t('profile.usernameCannotChange')}</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="profile-firstName">{t('profile.firstName')}</Label>
            <Input
              id="profile-firstName"
              placeholder={t('profile.enterFirstName')}
              error={errors.firstName?.message}
              {...register('firstName')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-middleName">{t('profile.middleName')}</Label>
            <Input
              id="profile-middleName"
              placeholder={t('profile.enterMiddleName')}
              error={errors.middleName?.message}
              {...register('middleName')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-lastName">{t('profile.lastName')}</Label>
            <Input
              id="profile-lastName"
              placeholder={t('profile.enterLastName')}
              error={errors.lastName?.message}
              {...register('lastName')}
              disabled={disabled}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-company">{t('profile.company')}</Label>
            <Input
              id="profile-company"
              placeholder={t('profile.enterCompany')}
              error={errors.company?.message}
              {...register('company')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-jobTitle">{t('profile.jobTitle')}</Label>
            <Input
              id="profile-jobTitle"
              placeholder={t('profile.enterJobTitle')}
              error={errors.jobTitle?.message}
              {...register('jobTitle')}
              disabled={disabled}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-bio">{t('profile.bio')}</Label>
          <Textarea
            id="profile-bio"
            placeholder={t('profile.enterBio')}
            error={errors.bio?.message}
            hint={t('profile.bioDescription')}
            {...register('bio')}
            disabled={disabled}
            rows={4}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-website">{t('profile.website')}</Label>
            <Input
              id="profile-website"
              type="url"
              placeholder="https://example.com"
              error={errors.website?.message}
              icon={<AppIcon name="link" className="h-4 w-4" />}
              {...register('website')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-location">{t('profile.location')}</Label>
            <Input
              id="profile-location"
              placeholder={t('profile.enterLocation')}
              error={errors.location?.message}
              icon={<AppIcon name="mapPin" className="h-4 w-4" />}
              {...register('location')}
              disabled={disabled}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="profile-dateOfBirth">{t('profile.dateOfBirth')}</Label>
            <Input
              id="profile-dateOfBirth"
              type="date"
              {...register('dateOfBirth')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-gender">{t('profile.gender')}</Label>
            <Input
              id="profile-gender"
              placeholder={t('profile.enterGender')}
              {...register('gender')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-pronouns">{t('profile.pronouns')}</Label>
            <Input
              id="profile-pronouns"
              placeholder={t('profile.enterPronouns')}
              {...register('pronouns')}
              disabled={disabled}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
