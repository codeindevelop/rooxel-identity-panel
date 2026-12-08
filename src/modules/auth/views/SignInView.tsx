'use client';

import * as React from 'react';
import { useRouter as useNextRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLocale, useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Alert, AlertDescription, AlertTitle } from '@/core/ui/alert';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Checkbox } from '@/core/ui/checkbox';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { Link } from '@/i18n/navigation';
import { resolveLocalizedCallbackUrl } from '@/lib/navigation/redirect';
import { normalizeDigits } from '@/lib/persian-digits';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { useConnectivity } from '@/providers';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useOAuth } from '../hooks/use-oauth';
import { useOtpLogin } from '../hooks/use-otp-login';
import { usePasswordLogin } from '../hooks/use-password-login';
import { useAuthFlowStore } from '../store/auth-flow.store';
import {
  createOtpLoginRequestSchema,
  createSignInSchema,
  type OAuthProvider,
  type OtpLoginRequestFormData,
  type SignInFormData,
} from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';
import { OAuthButtons } from '../components/OAuthButtons';
import { OtpVerificationStep } from '../components/OtpVerificationStep';
import { PasswordField } from '../components/PasswordField';

export function SignInView() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useNextRouter();
  const searchParams = useSearchParams();
  const { apiConfigured, apiReachable } = useConnectivity();

  const rawCallback = searchParams?.get('callbackUrl');
  const safeCallbackUrl = React.useMemo(
    () => resolveLocalizedCallbackUrl(rawCallback, locale, '/dashboard'),
    [rawCallback, locale]
  );

  const signInMode = useAuthFlowStore((s) => s.signInMode);
  const setSignInMode = useAuthFlowStore((s) => s.setSignInMode);
  const otpChallengeIdentifier = useAuthFlowStore((s) => s.otpChallengeIdentifier);
  const setOtpChallengeIdentifier = useAuthFlowStore((s) => s.setOtpChallengeIdentifier);
  const otpCooldownUntil = useAuthFlowStore((s) => s.otpCooldownUntil);

  const [otpCode, setOtpCode] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = React.useState<number | undefined>();

  const passwordLogin = usePasswordLogin();
  const { requestOtp, verifyOtp } = useOtpLogin();
  const { beginOAuth } = useOAuth();

  const passwordSchema = React.useMemo(
    () => createSignInSchema((key, values) => t(key, values)),
    [t]
  );
  const otpSchema = React.useMemo(
    () => createOtpLoginRequestSchema((key, values) => t(key, values)),
    [t]
  );

  const passwordForm = useForm<SignInFormData>({
    resolver: yupResolver(passwordSchema),
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: false,
    },
  });

  const otpRequestForm = useForm<OtpLoginRequestFormData>({
    resolver: yupResolver(otpSchema),
    defaultValues: {
      identifier: '',
    },
  });

  const resolveErrorMessage = (error: unknown, fallbackKey: string): string => {
    if (isClientActionError(error)) {
      if (error.isUnconfigured) return t('auth.apiUnconfiguredNotice');
      if (error.isUnreachable) return t('auth.apiUnavailableNotice');
      if (error.status === 404 || error.status === 501) {
        return t('auth.otpLoginUnavailable');
      }
      if (error.isRateLimited) {
        setRetryAfterSeconds(error.retryAfterSeconds);
      }
      return error.message;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return t(fallbackKey);
  };

  const handlePasswordSubmit = async (data: SignInFormData) => {
    if (!apiConfigured) return;
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await passwordLogin.mutateAsync({
        ...data,
        identifier: normalizeDigits(data.identifier),
      });
      toast.success(t('auth.signIn'), { description: t('common.welcome') });
      router.replace(safeCallbackUrl);
      router.refresh();
      router.refresh();
    } catch (error) {
      const msg = resolveErrorMessage(error, 'auth.invalidCredentials');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOtpRequest = async (data: OtpLoginRequestFormData) => {
    if (!apiConfigured) return;
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await requestOtp.mutateAsync({
        identifier: normalizeDigits(data.identifier),
      });
      setOtpCode('');
      toast.success(t('auth.otpSentTitle'));
    } catch (error) {
      const msg = resolveErrorMessage(error, 'errors.serverError');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOtpVerify = async () => {
    if (!apiConfigured || !otpChallengeIdentifier || otpCode.length !== AUTH_POLICY.otpLength) {
      return;
    }
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await verifyOtp.mutateAsync({ identifier: otpChallengeIdentifier, code: otpCode });
      toast.success(t('auth.signIn'), { description: t('common.welcome') });
      router.replace(safeCallbackUrl);
    } catch (error) {
      const msg = resolveErrorMessage(error, 'auth.verificationFailed');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleResendOtp = async () => {
    if (!apiConfigured || !otpChallengeIdentifier) return;
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await requestOtp.mutateAsync({ identifier: otpChallengeIdentifier });
      toast.success(t('auth.otpSentTitle'));
    } catch (error) {
      const msg = resolveErrorMessage(error, 'auth.resendFailed');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOAuth = (provider: OAuthProvider) => {
    if (!apiConfigured) return;
    beginOAuth(provider, safeCallbackUrl);
  };

  const isBusy =
    !apiConfigured || passwordLogin.isPending || requestOtp.isPending || verifyOtp.isPending;

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.signIn')}
        description={t('auth.signInDescription')}
      />

      {!apiConfigured ? (
        <Alert data-tone="warning" className="mb-4">
          <AppIcon name="shieldWarning" className="size-4" />
          <AlertTitle>{t('connectivity.apiUnconfiguredTitle')}</AlertTitle>
          <AlertDescription>{t('auth.apiUnconfiguredNotice')}</AlertDescription>
        </Alert>
      ) : !apiReachable ? (
        <Alert data-tone="warning" className="mb-4">
          <AppIcon name="cloudOff" className="size-4" />
          <AlertTitle>{t('connectivity.apiUnavailableTitle')}</AlertTitle>
          <AlertDescription>{t('auth.apiUnavailableNotice')}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={signInMode === 'password'}
              onClick={() => {
                setSignInMode('password');
                setFormError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                signInMode === 'password'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <AppIcon name="lock" className="size-3.5" />
              <span>{t('auth.passwordLoginTab')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={signInMode === 'otp'}
              onClick={() => {
                setSignInMode('otp');
                setFormError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                signInMode === 'otp'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <AppIcon name="key" className="size-3.5" />
              <span>{t('auth.loginWithOtp')}</span>
            </button>
          </div>

          {formError && !(signInMode === 'otp' && otpChallengeIdentifier) ? (
            <Alert data-tone="error" role="alert">
              <AppIcon name="dangerCircle" className="size-4" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          {signInMode === 'password' ? (
            <form
              onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="signin-identifier">{t('auth.identifierLabel')}</Label>
                <Input
                  id="signin-identifier"
                  type="text"
                  placeholder={t('auth.enterIdentifier')}
                  error={passwordForm.formState.errors.identifier?.message}
                  icon={<AppIcon name="userId" className="size-4" />}
                  {...passwordForm.register('identifier')}
                  disabled={isBusy}
                  autoComplete="username"
                  autoFocus
                />
              </div>

              <PasswordField
                id="signin-password"
                label={t('auth.password')}
                placeholder={t('auth.enterPassword')}
                error={passwordForm.formState.errors.password?.message}
                disabled={isBusy}
                autoComplete="current-password"
                rightLabelSlot={
                  <Link
                    href="/forgot-password"
                    className="text-xs text-primary hover:underline"
                  >
                    {t('auth.forgotPassword')}
                  </Link>
                }
                {...passwordForm.register('password')}
              />

              <div className="flex items-center justify-between">
                <Controller
                  control={passwordForm.control}
                  name="rememberMe"
                  render={({ field }) => (
                    <Label className="flex cursor-pointer items-center gap-2">
                      <Checkbox
                        checked={Boolean(field.value)}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        disabled={isBusy}
                      />
                      <span className="text-sm font-normal">{t('auth.rememberMe')}</span>
                    </Label>
                  )}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isBusy}
                loading={passwordLogin.isPending}
              >
                {t('auth.signIn')}
              </Button>
            </form>
          ) : otpChallengeIdentifier ? (
            <OtpVerificationStep
              target={otpChallengeIdentifier}
              value={otpCode}
              onChange={setOtpCode}
              onSubmit={handleOtpVerify}
              onResend={handleResendOtp}
              onBack={() => {
                setOtpChallengeIdentifier(null);
                setOtpCode('');
                setFormError(null);
              }}
              cooldownUntil={otpCooldownUntil}
              isSubmitting={verifyOtp.isPending}
              isResending={requestOtp.isPending}
              errorMessage={formError}
              retryAfterSeconds={retryAfterSeconds}
              submitLabel={t('auth.verifyAndSignIn')}
              disabled={!apiConfigured}
            />
          ) : (
            <form
              onSubmit={otpRequestForm.handleSubmit(handleOtpRequest)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="otp-identifier">{t('auth.identifierLabel')}</Label>
                <Input
                  id="otp-identifier"
                  type="text"
                  placeholder={t('auth.enterIdentifier')}
                  error={otpRequestForm.formState.errors.identifier?.message}
                  icon={<AppIcon name="userId" className="size-4" />}
                  {...otpRequestForm.register('identifier')}
                  disabled={isBusy}
                  autoComplete="username"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground">{t('auth.otpLoginHint')}</p>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isBusy}
                loading={requestOtp.isPending}
              >
                {t('auth.sendOneTimeCode')}
              </Button>
            </form>
          )}

          <Separator />

          <OAuthButtons disabled={isBusy} onSelectProvider={handleOAuth} />

          <p className="text-center text-sm text-muted-foreground">
            {t('auth.dontHaveAccount')}{' '}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              {t('auth.signUp')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
