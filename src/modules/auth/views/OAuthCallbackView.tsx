'use client';

import * as React from 'react';
import { useRouter as useNextRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Link } from '@/i18n/navigation';
import { resolveLocalizedCallbackUrl } from '@/lib/navigation/redirect';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { readAndClearStoredOAuthState, useOAuth } from '../hooks/use-oauth';
import type { OAuthProvider } from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';

export function OAuthCallbackView() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useNextRouter();
  const searchParams = useSearchParams();
  const { completeOAuthMutation } = useOAuth();

  const [storedOAuth] = React.useState(() => readAndClearStoredOAuthState());

  const providerError = searchParams?.get('error') ?? null;
  const providerErrorDescription = searchParams?.get('error_description') ?? null;
  const code = searchParams?.get('code') ?? null;
  const returnedState = searchParams?.get('state') ?? null;
  const providerParam = (searchParams?.get('provider') ?? null) as OAuthProvider | null;

  const validationError = React.useMemo(() => {
    if (providerError) {
      return providerErrorDescription || providerError;
    }
    if (storedOAuth?.state && returnedState && storedOAuth.state !== returnedState) {
      return t('auth.oauthStateMismatch');
    }
    if (!code) {
      return t('auth.oauthMissingCode');
    }
    return null;
  }, [providerError, providerErrorDescription, storedOAuth, returnedState, code, t]);

  const [asyncStatus, setAsyncStatus] = React.useState<{
    state: 'processing' | 'success' | 'error';
    message: string;
  }>({
    state: 'processing',
    message: '',
  });
  const processedRef = React.useRef(false);

  React.useEffect(() => {
    if (validationError || !code || processedRef.current) return;
    processedRef.current = true;

    const targetUrl = resolveLocalizedCallbackUrl(storedOAuth?.callbackUrl, locale, '/dashboard');

    completeOAuthMutation
      .mutateAsync({
        provider: providerParam ?? storedOAuth?.provider ?? null,
        code,
        state: returnedState,
      })
      .then(() => {
        setAsyncStatus({ state: 'success', message: '' });
        toast.success(t('auth.signIn'), { description: t('common.welcome') });
        router.replace(targetUrl);
        router.refresh();
      })
      .catch((error) => {
        const msg = isClientActionError(error)
          ? error.status === 404 || error.status === 501
            ? t('auth.oauthProviderUnavailable')
            : error.message
          : error instanceof Error
            ? error.message
            : t('auth.oauthFailed');
        setAsyncStatus({ state: 'error', message: msg });
      });
  }, [
    validationError,
    code,
    providerParam,
    returnedState,
    storedOAuth,
    completeOAuthMutation,
    locale,
    router,
    t,
  ]);

  const status = validationError ? 'error' : asyncStatus.state;
  const errorMessage = validationError ?? asyncStatus.message;

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.oauthCallbackTitle')}
        description={t('auth.oauthCallbackDescription')}
      />

      <Card>
        <CardHeader className="text-center">
          {status === 'processing' ? (
            <>
              <AppIcon name="refresh" className="mx-auto mb-4 size-12 animate-spin text-primary" />
              <CardTitle>{t('auth.completingSignIn')}</CardTitle>
              <CardDescription>{t('auth.pleaseWait')}</CardDescription>
            </>
          ) : null}

          {status === 'success' ? (
            <>
              <AppIcon
                name="checkCircle"
                className="mx-auto mb-4 size-12 text-teal-600 dark:text-teal-400"
              />
              <CardTitle>{t('auth.signIn')}</CardTitle>
              <CardDescription>{t('auth.redirectingToDashboard')}</CardDescription>
            </>
          ) : null}

          {status === 'error' ? (
            <>
              <AppIcon name="dangerCircle" className="mx-auto mb-4 size-12 text-destructive" />
              <CardTitle>{t('auth.oauthFailedTitle')}</CardTitle>
              <CardDescription className="text-destructive">{errorMessage}</CardDescription>
            </>
          ) : null}
        </CardHeader>

        {status === 'error' ? (
          <CardContent className="space-y-3">
            <Button asChild className="w-full">
              <Link href="/signin">
                <AppIcon name="arrowLeft" className="me-2 size-4 rtl:rotate-180" />
                <span>{t('auth.backToSignIn')}</span>
              </Link>
            </Button>
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
}
