'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { AppIcon, type SolarIconName } from '@/core/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Separator } from '@/core/ui/separator';
import { cn } from '@/core/utils/cn';
import { formatDate } from '@/lib/jalali-datetime';
import type { CurrentUser } from '@/store';
import { getProfileInitials } from '../lib/profile.utils';
import type { ProfileTab } from '../types/profile.types';

interface ProfileHeaderProps {
  user: CurrentUser | null | undefined;
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
  onUploadAvatar: (file: File | undefined) => void;
  onRemoveAvatar: () => void;
  isUploading: boolean;
  isRemoving: boolean;
}

export function ProfileHeader({
  user,
  activeTab,
  onTabChange,
  onUploadAvatar,
  onRemoveAvatar,
  isUploading,
  isRemoving,
}: ProfileHeaderProps) {
  const t = useTranslations();
  const locale = useLocale();

  const navTabs: Array<{ id: ProfileTab; label: string; icon: SolarIconName }> = [
    { id: 'personal', label: t('profile.personalInfo'), icon: 'user' },
    { id: 'contact', label: t('profile.contactInfo'), icon: 'mail' },
    { id: 'social', label: t('profile.socialLinks'), icon: 'link' },
    { id: 'preferences', label: t('profile.languagePreference'), icon: 'globe' },
  ];

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    onUploadAvatar(file);
    event.target.value = '';
  };

  return (
    <Card className="sticky top-24">
      <CardContent className="pt-6">
        <div className="space-y-6">
          <div className="flex flex-col items-center space-y-4 text-center">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.avatarUrl || undefined} alt={user?.displayName || ''} />
                <AvatarFallback className="text-2xl font-bold">
                  {getProfileInitials(user?.displayName || user?.username || user?.email)}
                </AvatarFallback>
              </Avatar>
              <label
                htmlFor="profile-avatar-upload"
                aria-label={t('profile.uploadAvatar')}
                className={cn(
                  'absolute bottom-0 end-0 cursor-pointer rounded-full bg-primary p-2 text-primary-foreground shadow-sm transition-colors hover:bg-primary/90',
                  isUploading && 'pointer-events-none opacity-50'
                )}
              >
                <AppIcon name="camera" className="h-4 w-4" />
                <input
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                  disabled={isUploading}
                />
              </label>
            </div>

            {user?.avatarUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRemoveAvatar}
                loading={isRemoving}
                className="text-muted-foreground hover:text-destructive"
              >
                <AppIcon name="trash" className="me-1.5 h-3.5 w-3.5" />
                {t('profile.removeAvatar')}
              </Button>
            )}

            <div className="space-y-1">
              <p className="font-semibold">
                {user?.displayName || user?.username || user?.email}
              </p>
              <p className="break-all text-sm text-muted-foreground">{user?.email}</p>
              {user?.username && (
                <p className="text-xs text-muted-foreground">@{user.username}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {user?.emailVerified && (
                <Badge variant="secondary" className="gap-1">
                  <AppIcon name="check" className="h-3 w-3" />
                  {t('account.emailVerified')}
                </Badge>
              )}
              {user?.mfaEnabled && (
                <Badge variant="secondary" className="gap-1">
                  <AppIcon name="shield" className="h-3 w-3" />
                  {t('security.mfaEnabled')}
                </Badge>
              )}
            </div>
          </div>

          <Separator />

          <nav className="space-y-1" role="tablist" aria-label={t('profile.sectionsAria')}>
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <AppIcon name={tab.icon} className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          <Separator />

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">{t('common.memberSince')}</span>
              <span>
                {user?.createdAt ? formatDate(user.createdAt, { locale }) : '-'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">{t('common.lastUpdated')}</span>
              <span>
                {user?.updatedAt ? formatDate(user.updatedAt, { locale }) : '-'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">{t('common.timezone')}</span>
              <span className="truncate">{user?.timezone || 'UTC'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">{t('common.language')}</span>
              <span>{user?.locale?.toUpperCase() || locale.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
