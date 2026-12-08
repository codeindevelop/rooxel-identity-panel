'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Alert, AlertDescription, AlertTitle } from '@/core/ui/alert';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/core/ui/input-otp';
import { Link, useRouter } from '@/i18n/navigation';
import { normalizeDigits } from '@/lib/persian-digits';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { useConnectivity } from '@/providers';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useEmailVerification } from '../hooks/use-email-verification';
import { useAuthFlowStore } from '../store/auth-flow.store';
import { AuthBrandHeader } from '../components/AuthBrandHeader';

export function VerifyEmailView() {
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { apiConfigured } = useConnectivity();
  const queryToken = searchParams?.get('token') ?? null;

  const [code, setCode] = React.useState(queryToken || '');
  const [status, setStatus] = React.useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = React.useState('');
  const [now, setNow] = React.useState(() => Date.now());
  const otpCooldownUntil = useAuthFlowStore((s) => s.otpCooldownUntil);

  const { verifyMutation, resendMutation } = useEmailVerification();

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const resendSecondsLeft = otpCooldownUntil
    ? Math.max(0, Math.ceil((otpCooldownUntil - now) / 1000))
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiConfigured) return;
    const tokenValue = normalizeDigits(queryToken ?? code).trim();
    if (!tokenValue) {
      setStatus('error');
      setErrorMessage(t('auth.invalidToken'));
      return;
    }

    try {
      await verifyMutation.mutateAsync({ token: tokenValue });
      setStatus('success');
      toast.success(t('auth.emailVerified'));
      window.setTimeout(() => router.replace('/signin'), 1500);
    } catch (error) {
      const msg = isClientActionError(error)
        ? error.message
        : error instanceof Error
          ? error.message
          : t('auth.verificationFailed');
      setStatus('error');
      setErrorMessage(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleResend = async () => {
    if (!apiConfigured) return;
    try {
      await resendMutation.mutateAsync(undefined);
      toast.success(t('auth.verificationEmailSent'));
    } catch (error) {
      const msg = isClientActionError(error)
        ? error.message
        : error instanceof Error
          ? error.message
          : t('auth.resendFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  if (status === 'success') {
    return (
      <div className="w-full">
        <Card>
          <CardHeader className="text-center">
            <AppIcon
              name="checkCircle"
              className="mx-auto mb-4 size-12 text-teal-600 dark:text-teal-400"
            />
            <CardTitle>{t('auth.emailVerified')}</CardTitle>
            <CardDescription>{t('auth.emailVerifiedDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/signin">
                <AppIcon name="arrowLeft" className="me-2 size-4 rtl:rotate-180" />
                {t('auth.signIn')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.verifyEmail')}
        description={
          verifyMutation.isPending ? t('auth.verifying') : t('auth.verifyEmailDescription')
        }
      />

      {!apiConfigured ? (
        <Alert data-tone="warning" className="mb-4">
          <AppIcon name="shieldWarning" className="size-4" />
          <AlertTitle>{t('connectivity.apiUnconfiguredTitle')}</AlertTitle>
          <AlertDescription>{t('auth.apiUnconfiguredNotice')}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardContent className="space-y-4 pt-6">
          {status === 'error' ? (
            <Alert data-tone="error" role="alert">
              <AppIcon name="dangerCircle" className="size-4" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!queryToken ? (
              <div className="flex flex-col items-center space-y-2">
                <InputOTP
                  maxLength={AUTH_POLICY.otpLength}
                  value={code}
                  onChange={(raw) =>
                    setCode(
                      normalizeDigits(raw)
                        .replace(/\D+/g, '')
                        .slice(0, AUTH_POLICY.otpLength)
                    )
                  }
                  disabled={!apiConfigured || verifyMutation.isPending}
                  aria-label={t('auth.verificationCode')}
                >
                  <InputOTPGroup dir="ltr">
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!apiConfigured}
              loading={verifyMutation.isPending}
            >
              {verifyMutation.isPending ? t('auth.verifying') : t('auth.verify')}
            </Button>
          </form>

          <div className="text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResend}
              disabled={!apiConfigured || resendMutation.isPending || resendSecondsLeft > 0}
            >
              <AppIcon
                name="refresh"
                className={`me-1.5 size-3.5 ${resendMutation.isPending ? 'animate-spin' : ''}`}
              />
              {resendSecondsLeft > 0
                ? t('auth.resendInSeconds', { seconds: resendSecondsLeft })
                : t('auth.resendEmail')}
            </Button>
          </div>

          <div className="text-center">
            <Link
              href="/signin"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <AppIcon name="arrowLeft" className="size-3.5 rtl:rotate-180" />
              <span>{t('auth.backToSignIn')}</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
