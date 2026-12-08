'use client';

import { useTranslations } from 'next-intl';
import { GithubIcon, GoogleIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import type { OAuthProvider } from '../types/auth.types';

interface OAuthButtonsProps {
  disabled?: boolean;
  onSelectProvider: (provider: OAuthProvider) => void;
}

export function OAuthButtons({ disabled, onSelectProvider }: OAuthButtonsProps) {
  const t = useTranslations('auth');

  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => onSelectProvider('google')}
        disabled={disabled}
      >
        <GoogleIcon className="me-2 size-4" />
        <span>{t('signInWithGoogle')}</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => onSelectProvider('github')}
        disabled={disabled}
      >
        <GithubIcon className="me-2 size-4" />
        <span>{t('signInWithGitHub')}</span>
      </Button>
    </div>
  );
}
