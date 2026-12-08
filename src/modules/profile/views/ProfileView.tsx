'use client';

import * as React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useForm, type Resolver } from 'react-hook-form';
import { AppIcon } from '@/core/icons';
import { ProfileSkeleton } from '@/core/loading/Skeletons';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { isClientActionError } from '@/lib/server-api/action-result';
import type { CurrentUser } from '@/store';
import { ContactInformationCard } from '../components/ContactInformationCard';
import { LanguagePreferenceCard } from '../components/LanguagePreferenceCard';
import { PersonalInformationForm } from '../components/PersonalInformationForm';
import { ProfileHeader } from '../components/ProfileHeader';
import { SocialLinksForm } from '../components/SocialLinksForm';
import { useAvatarActions } from '../hooks/use-avatar';
import { useProfile } from '../hooks/use-profile';
import { useResendVerificationEmail, useUpdateProfile } from '../hooks/use-update-profile';
import { mapProfileFormToPayload, mapUserToProfileFormValues } from '../lib/profile.utils';
import { useProfileStore } from '../store/profile.store';
import {
  createProfileSchema,
  type ProfileFormData,
  type ProfileTab,
} from '../types/profile.types';

interface ProfileViewProps {
  initialUser?: CurrentUser;
}

export function ProfileView({ initialUser }: ProfileViewProps) {
  const t = useTranslations();
  const { user, isLoading, isError, error, refetch } = useProfile(initialUser);
  const updateProfile = useUpdateProfile();
  const resendVerification = useResendVerificationEmail();
  const avatarActions = useAvatarActions();
  const activeTab = useProfileStore((state) => state.activeTab);
  const setActiveTab = useProfileStore((state) => state.setActiveTab);

  const schema = React.useMemo(
    () => createProfileSchema((key, values) => t(key, values)),
    [t]
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm<ProfileFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<ProfileFormData>,
    mode: 'onChange',
    defaultValues: mapUserToProfileFormValues(user),
  });

  React.useEffect(() => {
    if (user) {
      reset(mapUserToProfileFormValues(user));
    }
  }, [user, reset]);

  const onSubmit = (data: ProfileFormData) => {
    updateProfile.mutate(mapProfileFormToPayload(data));
  };

  if (isLoading && !user) {
    return (
      <div data-testid="profile-loading">
        <ProfileSkeleton />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('navigation.profile')}</h1>
          <p className="mt-1 text-muted-foreground">{t('profile.profileDescription')}</p>
        </div>
      </div>

      {isError && (
        <Card className="border-destructive/50">
          <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AppIcon name="alertTriangle" className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <p className="font-medium">{t('profile.loadFailed')}</p>
                <p className="text-sm text-muted-foreground">
                  {isClientActionError(error) ? error.message : t('errors.unknownError')}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              <AppIcon name="refresh" className="me-2 h-4 w-4" />
              {t('common.retry')}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <ProfileHeader
            user={user}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onUploadAvatar={avatarActions.validateAndUpload}
            onRemoveAvatar={avatarActions.removeAvatar}
            isUploading={avatarActions.isUploading}
            isRemoving={avatarActions.isRemoving}
          />
        </div>

        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as ProfileTab)}
              className="space-y-6"
            >
              <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
                <TabsTrigger value="personal">{t('profile.personalInfo')}</TabsTrigger>
                <TabsTrigger value="contact">{t('profile.contactInfo')}</TabsTrigger>
                <TabsTrigger value="social">{t('profile.socialLinks')}</TabsTrigger>
                <TabsTrigger value="preferences">{t('profile.languagePreference')}</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-6">
                <PersonalInformationForm
                  register={register}
                  errors={errors}
                  username={user?.username}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>

              <TabsContent value="contact" className="space-y-6">
                <ContactInformationCard
                  register={register}
                  errors={errors}
                  email={user?.email}
                  emailVerified={user?.emailVerified}
                  phoneVerified={user?.phoneVerified}
                  onResendVerification={() => resendVerification.mutate()}
                  isResending={resendVerification.isPending}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>

              <TabsContent value="social" className="space-y-6">
                <SocialLinksForm
                  register={register}
                  errors={errors}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>

              <TabsContent value="preferences" className="space-y-6">
                <LanguagePreferenceCard
                  control={control}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>
            </Tabs>

            <div className="flex items-center justify-end gap-4 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => reset(mapUserToProfileFormValues(user))}
                disabled={updateProfile.isPending || !isDirty}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                loading={updateProfile.isPending}
                disabled={!isDirty || !isValid}
              >
                <AppIcon name="save" className="me-2 h-4 w-4" />
                {updateProfile.isPending ? t('common.saving') : t('profile.saveChanges')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
