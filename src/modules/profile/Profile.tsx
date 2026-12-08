'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/core/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/core/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar';
import { Separator } from '@/core/ui/separator';
import { useTranslation } from 'react-i18next';
import { useAuthStore, type CurrentUser } from '@/store';
import { authService } from '@/modules/auth/services/auth.service';
import { toast } from 'sonner';
import { UserIcon, MailIcon, MapPinIcon, LinkIcon, CameraIcon, CheckIcon, SaveIcon, ShieldIcon, DangerIcon } from '@/core/icons';
import { Badge } from '@/core/ui/badge';
import { cn } from '@/core/utils/cn';

const profileSchema = z.object({
  displayName: z.string().min(1, 'validation.required').max(100, 'validation.maxLength'),
  givenName: z.string().max(50, 'validation.maxLength').optional(),
  familyName: z.string().max(50, 'validation.maxLength').optional(),
  middleName: z.string().max(50, 'validation.maxLength').optional(),
  bio: z.string().max(500, 'validation.maxLength').optional(),
  website: z.string().url('validation.url').optional().or(z.literal('')),
  location: z.string().max(100, 'validation.maxLength').optional(),
  phoneNumber: z.string().max(30, 'validation.maxLength').optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  pronouns: z.string().max(50, 'validation.maxLength').optional(),
  twitter: z.string().max(50, 'validation.maxLength').optional(),
  linkedin: z.string().max(50, 'validation.maxLength').optional(),
  github: z.string().max(50, 'validation.maxLength').optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export function Profile() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [avatarUploading, setAvatarUploading] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: '',
      givenName: '',
      familyName: '',
      middleName: '',
      bio: '',
      website: '',
      location: '',
      phoneNumber: '',
      dateOfBirth: '',
      gender: '',
      pronouns: '',
      twitter: '',
      linkedin: '',
      github: '',
    },
  });

  React.useEffect(() => {
    if (user) {
      reset({
        displayName: user.displayName || '',
        givenName: user.givenName || '',
        familyName: user.familyName || '',
        middleName: user.middleName || '',
        bio: user.bio || '',
        website: user.website || '',
        location: user.location || '',
        phoneNumber: user.phoneNumber || '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        gender: user.gender || '',
        pronouns: user.pronouns || '',
        twitter: user.twitter || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsSaving(true);
    try {
      // Map form fields (givenName/familyName) to API format (firstName/lastName)
      const apiData = {
        ...data,
        firstName: data.givenName,
        lastName: data.familyName,
      };
      const updatedUser = await authService.updateProfile(apiData);
      // Map API response (firstName/lastName) to store format (givenName/familyName)
      const mappedUser = {
        ...updatedUser,
        givenName: updatedUser.firstName ?? updatedUser.givenName ?? '',
        familyName: updatedUser.lastName ?? updatedUser.familyName ?? '',
      } as CurrentUser;
      updateUser(mappedUser);
      toast.success(t('profile.changesSaved'), { description: t('profile.profileUpdated') });
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('profile.saveFailed') });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(t('errors.error'), { description: t('profile.invalidFileType') });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('errors.error'), { description: t('profile.fileTooLarge') });
      return;
    }

    setAvatarUploading(true);
    try {
      const result = await authService.uploadAvatar(file);
      updateUser({ ...user, avatarUrl: result.avatarUrl } as any);
      toast.success(t('profile.avatarUpdated'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('profile.uploadFailed') });
      }
    } finally {
      setAvatarUploading(false);
      event.target.value = '';
    }
  };

  const handleAvatarRemove = async () => {
    setAvatarUploading(true);
    try {
      await authService.deleteAvatar();
      updateUser({ ...user, avatarUrl: undefined } as any);
      toast.success(t('profile.avatarRemoved'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('profile.removeFailed') });
      }
    } finally {
      setAvatarUploading(false);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('navigation.profile')}</h1>
          <p className="text-muted-foreground mt-1">{t('profile.profileDescription')}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="pt-6">
              <div className="space-y-6">
                {/* Avatar */}
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={user?.avatarUrl || undefined} alt={user?.displayName || ''} />
                      <AvatarFallback className="text-2xl font-bold">
                        {getInitials(user?.displayName || user?.username || user?.email)}
                      </AvatarFallback>
                    </Avatar>
                    <label
                      htmlFor="avatar-upload"
                      className={cn(
                        'absolute bottom-0 right-0 p-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer',
                        avatarUploading && 'opacity-50 pointer-events-none'
                      )}
                    >
                      <CameraIcon className="h-4 w-4" />
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="sr-only"
                        disabled={avatarUploading}
                      />
                    </label>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold">{user?.displayName || user?.username || user?.email}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                    {user?.username && (
                      <p className="text-xs text-muted-foreground">@{user.username}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    {user?.emailVerified && (
                      <Badge variant="secondary" className="gap-1">
                        <Check className="h-3 w-3" />
                        {t('account.emailVerified')}
                      </Badge>
                    )}
                    {user?.mfaEnabled && (
                      <Badge variant="secondary" className="gap-1">
                        <ShieldIcon className="h-3 w-3" />
                        {t('security.mfaEnabled')}
                      </Badge>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Navigation tabs */}
                <nav className="space-y-1" role="tablist" aria-label="Profile sections">
                  {[
                    { id: 'personal', label: t('profile.personalInfo'), icon: UserIcon },
                    { id: 'contact', label: t('profile.contactInfo'), icon: MailIcon },
                    { id: 'social', label: t('profile.socialLinks'), icon: LinkIcon },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      aria-controls={`${tab.id}-panel`}
                      id={`${tab.id}-tab`}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                        activeTab === tab.id
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )}
                    >
                      <tab.icon className="h-4 w-4" aria-hidden="true" />
                      {tab.label}
                    </button>
                  ))}
                </nav>

                <Separator />

                {/* Account info */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('common.memberSince')}</span>
                    <span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('common.lastUpdated')}</span>
                    <span>{user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('common.timezone')}</span>
                    <span>{user?.timezone || 'UTC'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('common.language')}</span>
                    <span>{user?.locale?.toUpperCase() || 'EN'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main content */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="personal">{t('profile.personalInfo')}</TabsTrigger>
                <TabsTrigger value="contact">{t('profile.contactInfo')}</TabsTrigger>
                <TabsTrigger value="social">{t('profile.socialLinks')}</TabsTrigger>
              </TabsList>

              {/* Personal Info Tab */}
              <TabsContent value="personal" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserIcon className="h-5 w-5" />
                      {t('profile.personalInfo')}
                    </CardTitle>
                    <CardDescription>{t('profile.personalInfoDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="displayName">{t('profile.displayName')}</Label>
                        <Input
                          id="displayName"
                          placeholder={t('profile.enterDisplayName')}
                          error={errors.displayName?.message}
                          {...register('displayName')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="username">{t('auth.username')}</Label>
                        <Input
                          id="username"
                          value={user?.username || ''}
                          disabled
                          className="bg-muted"
                        />
                        <p className="text-xs text-muted-foreground">{t('profile.usernameCannotChange')}</p>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="givenName">{t('profile.firstName')}</Label>
                        <Input
                          id="givenName"
                          placeholder={t('profile.enterFirstName')}
                          {...register('givenName')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="middleName">{t('profile.middleName')}</Label>
                        <Input
                          id="middleName"
                          placeholder={t('profile.enterMiddleName')}
                          {...register('middleName')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="familyName">{t('profile.lastName')}</Label>
                        <Input
                          id="familyName"
                          placeholder={t('profile.enterLastName')}
                          {...register('familyName')}
                          disabled={isSaving}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">{t('profile.bio')}</Label>
                      <textarea
                        id="bio"
                        className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder={t('profile.enterBio')}
                        {...register('bio')}
                        disabled={isSaving}
                        rows={4}
                      />
                      <p className="text-xs text-muted-foreground">{t('profile.bioDescription')}</p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="website">{t('profile.website')}</Label>
                        <Input
                          id="website"
                          type="url"
                          placeholder="https://example.com"
                          error={errors.website?.message}
                          icon={<LinkIcon className="h-4 w-4" />}
                          {...register('website')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">{t('profile.location')}</Label>
                        <Input
                          id="location"
                          placeholder={t('profile.enterLocation')}
                          icon={<MapPinIcon className="h-4 w-4" />}
                          {...register('location')}
                          disabled={isSaving}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="dateOfBirth">{t('profile.dateOfBirth')}</Label>
                        <Input
                          id="dateOfBirth"
                          type="date"
                          {...register('dateOfBirth')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">{t('profile.gender')}</Label>
                        <Input
                          id="gender"
                          placeholder={t('profile.enterGender')}
                          {...register('gender')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pronouns">{t('profile.pronouns')}</Label>
                        <Input
                          id="pronouns"
                          placeholder={t('profile.enterPronouns')}
                          {...register('pronouns')}
                          disabled={isSaving}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Contact Info Tab */}
              <TabsContent value="contact" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MailIcon className="h-5 w-5" />
                      {t('profile.contactInfo')}
                    </CardTitle>
                    <CardDescription>{t('profile.contactInfoDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="email">{t('auth.email')}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">{t('profile.emailCannotChange')}</p>
                      {user?.emailVerified ? (
                        <Badge variant="secondary" className="gap-1 inline-flex">
                          <CheckIcon className="h-3 w-3" />
                          {t('account.emailVerified')}
                        </Badge>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="gap-1">
                            <DangerIcon className="h-3 w-3" />
                            {t('account.emailNotVerified')}
                          </Badge>
                          <Button variant="outline" size="sm" onClick={async () => { try { await authService.resendVerificationEmail(); toast.success(t('auth.verificationEmailSent')); } catch { toast.error(t('errors.error')); } }}>
                            {t('auth.resendEmail')}
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">{t('profile.phoneNumber')}</Label>
                      <Input
                        id="phoneNumber"
                        type="tel"
                        placeholder={t('profile.enterPhoneNumber')}
                        error={errors.phoneNumber?.message}
                        {...register('phoneNumber')}
                        disabled={isSaving}
                      />
                      {user?.phoneVerified ? (
                        <Badge variant="secondary" className="gap-1 inline-flex">
                          <CheckIcon className="h-3 w-3" />
                          {t('account.phoneVerified')}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1">
                          <DangerIcon className="h-3 w-3" />
                          {t('account.phoneNotVerified')}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Social Links Tab */}
              <TabsContent value="social" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <LinkIcon className="h-5 w-5" />
                      {t('profile.socialLinks')}
                    </CardTitle>
                    <CardDescription>{t('profile.socialLinksDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="twitter">{t('profile.twitter')}</Label>
                        <Input
                          id="twitter"
                          placeholder="@username"
                          icon={<Twitter className="h-4 w-4" />}
                          {...register('twitter')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="linkedin">{t('profile.linkedin')}</Label>
                        <Input
                          id="linkedin"
                          placeholder="username"
                          icon={<Linkedin className="h-4 w-4" />}
                          {...register('linkedin')}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="github">{t('profile.github')}</Label>
                        <Input
                          id="github"
                          placeholder="username"
                          icon={<Github className="h-4 w-4" />}
                          {...register('github')}
                          disabled={isSaving}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Save button */}
            <div className="flex items-center justify-end gap-4 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => reset()} disabled={isSaving || !isDirty}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" loading={isSaving} disabled={!isDirty || !isValid}>
                <SaveIcon className="mr-2 h-4 w-4" />
                {isSaving ? t('common.saving') : t('common.saveChanges')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
/**
 * Brand logos are the only inline SVGs permitted by the Solar Icons policy:
 * Solar Icons V2 ships no third-party brand marks.
 * Every application/UI icon must come from @solar-icons/react/line-duotone/*.
 */
function Twitter({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
    </svg>
  );
}

function Linkedin({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function Github({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}
