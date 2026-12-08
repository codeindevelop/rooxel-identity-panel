'use client';

import * as React from 'react';
import { useRouter as useNextRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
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
import { Link, useRouter } from '@/i18n/navigation';
import { resolveLocalizedCallbackUrl } from '@/lib/navigation/redirect';
import { normalizeDigits } from '@/lib/persian-digits';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { AnimatedFieldError } from '@/lib/yup-validate';
import { useConnectivity } from '@/providers';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useOAuth } from '../hooks/use-oauth';
import { usePasswordLogin } from '../hooks/use-password-login';
import { useRegistration } from '../hooks/use-registration';
import { buildSignUpPayload, detectIdentifierKind } from '../lib/identifier';
import { useAuthFlowStore } from '../store/auth-flow.store';
import {
  createSignUpStep1Schema,
  createSignUpStep2Schema,
  type OAuthProvider,
  type SignUpStep1Data,
  type SignUpStep2Data,
} from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';
import { OAuthButtons } from '../components/OAuthButtons';
import { OtpVerificationStep } from '../components/OtpVerificationStep';
import { PasswordField } from '../components/PasswordField';
import { RegistrationStepper } from '../components/RegistrationStepper';

export function SignUpView() {
  const t = useTranslations();
  const locale = useLocale();
  const intlRouter = useRouter();
  const nextRouter = useNextRouter();
  const searchParams = useSearchParams();
  const { apiConfigured, apiReachable } = useConnectivity();

  const rawCallback = searchParams?.get('callbackUrl');
  const safeCallbackUrl = React.useMemo(
    () => resolveLocalizedCallbackUrl(rawCallback, locale, '/dashboard'),
    [rawCallback, locale]
  );

  const signUpStep = useAuthFlowStore((s) => s.signUpStep);
  const setSignUpStep = useAuthFlowStore((s) => s.setSignUpStep);
  const signUpDraft = useAuthFlowStore((s) => s.signUpDraft);
  const setSignUpDraft = useAuthFlowStore((s) => s.setSignUpDraft);
  const pendingVerificationTarget = useAuthFlowStore((s) => s.pendingVerificationTarget);
  const otpCooldownUntil = useAuthFlowStore((s) => s.otpCooldownUntil);
  const resetSignUpFlow = useAuthFlowStore((s) => s.resetSignUpFlow);

  const [otpCode, setOtpCode] = React.useState('');
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = React.useState<number | undefined>();

  const { registerMutation, verifyOtpMutation, resendOtpMutation } = useRegistration();
  const passwordLogin = usePasswordLogin();
  const { beginOAuth } = useOAuth();

  const step1Schema = React.useMemo(
    () => createSignUpStep1Schema((key, values) => t(key, values)),
    [t]
  );
  const step2Schema = React.useMemo(
    () => createSignUpStep2Schema((key, values) => t(key, values)),
    [t]
  );

  const step1Form = useForm<SignUpStep1Data>({
    resolver: yupResolver(step1Schema),
    defaultValues: signUpDraft ?? {
      firstName: '',
      lastName: '',
      identifier: '',
      contactEmail: '',
      username: '',
      termsAccepted: false,
    },
  });

  const step2Form = useForm<SignUpStep2Data>({
    resolver: yupResolver(step2Schema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const watchedIdentifier = useWatch({
    control: step1Form.control,
    name: 'identifier',
  });
  const watchedPassword = useWatch({
    control: step2Form.control,
    name: 'password',
  });

  const identifierKind = detectIdentifierKind(normalizeDigits(watchedIdentifier || ''));
  const needsContactInput = Boolean(watchedIdentifier?.trim()) && identifierKind === 'username';

  const handleStep1Submit = (data: SignUpStep1Data) => {
    setSignUpDraft({
      ...data,
      identifier: normalizeDigits(data.identifier),
      contactEmail: data.contactEmail ? normalizeDigits(data.contactEmail) : data.contactEmail,
    });
    setSignUpStep(2);
  };

  const handleStep2Submit = async (data: SignUpStep2Data) => {
    if (!apiConfigured) return;
    if (!signUpDraft) {
      setSignUpStep(1);
      return;
    }

    const payload = buildSignUpPayload(signUpDraft, data.password);
    try {
      const { response } = await registerMutation.mutateAsync(payload);
      if (!response.requiresVerification) {
        if (!response.authenticated && payload.email) {
          await passwordLogin.mutateAsync({
            identifier: payload.email,
            password: data.password,
          });
        }
        toast.success(t('auth.registrationSuccess'), { description: t('common.welcome') });
        resetSignUpFlow();
        nextRouter.replace(safeCallbackUrl);
        nextRouter.refresh();
      } else {
        toast.success(t('auth.registrationSuccess'), {
          description: t('auth.verificationEmailSent'),
        });
      }
    } catch (error) {
      const msg = isClientActionError(error)
        ? error.isUnconfigured
          ? t('auth.apiUnconfiguredNotice')
          : error.isUnreachable
            ? t('auth.apiUnavailableNotice')
            : error.message
        : error instanceof Error
          ? error.message
          : t('auth.registrationFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleVerifyOtp = async () => {
    if (!apiConfigured || otpCode.length !== AUTH_POLICY.otpLength) return;
    setOtpError(null);
    setRetryAfterSeconds(undefined);
    try {
      await verifyOtpMutation.mutateAsync({ token: otpCode });
      toast.success(t('auth.emailVerified'));
      resetSignUpFlow();
      intlRouter.replace('/signin');
    } catch (error) {
      if (isClientActionError(error) && error.isRateLimited) {
        setRetryAfterSeconds(error.retryAfterSeconds);
      }
      const msg = isClientActionError(error)
        ? error.message
        : error instanceof Error
          ? error.message
          : t('auth.verificationFailed');
      setOtpError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleResendOtp = async () => {
    if (!apiConfigured) return;
    setOtpError(null);
    setRetryAfterSeconds(undefined);
    try {
      await resendOtpMutation.mutateAsync(pendingVerificationTarget ?? undefined);
      toast.success(t('auth.verificationEmailSent'));
    } catch (error) {
      if (isClientActionError(error) && error.isRateLimited) {
        setRetryAfterSeconds(error.retryAfterSeconds);
      }
      const msg = isClientActionError(error)
        ? error.message
        : error instanceof Error
          ? error.message
          : t('auth.resendFailed');
      setOtpError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOAuth = (provider: OAuthProvider) => {
    if (!apiConfigured) return;
    beginOAuth(provider, safeCallbackUrl);
  };

  const isBusy =
    !apiConfigured ||
    registerMutation.isPending ||
    passwordLogin.isPending ||
    verifyOtpMutation.isPending ||
    resendOtpMutation.isPending;

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.signUp')}
        description={t('auth.signUpDescription')}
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
          <RegistrationStepper currentStep={signUpStep} />

          {signUpStep === 1 ? (
            <>
              <form
                onSubmit={step1Form.handleSubmit(handleStep1Submit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstName">{t('profile.firstName')}</Label>
                    <Input
                      id="signup-firstName"
                      type="text"
                      placeholder={t('auth.enterFirstName')}
                      error={step1Form.formState.errors.firstName?.message}
                      icon={<AppIcon name="user" className="size-4" />}
                      {...step1Form.register('firstName')}
                      autoComplete="given-name"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-lastName">{t('profile.lastName')}</Label>
                    <Input
                      id="signup-lastName"
                      type="text"
                      placeholder={t('auth.enterLastName')}
                      error={step1Form.formState.errors.lastName?.message}
                      icon={<AppIcon name="user" className="size-4" />}
                      {...step1Form.register('lastName')}
                      autoComplete="family-name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-identifier">{t('auth.identifierLabel')}</Label>
                  <Input
                    id="signup-identifier"
                    type="text"
                    placeholder={t('auth.enterIdentifier')}
                    error={step1Form.formState.errors.identifier?.message}
                    icon={<AppIcon name="userId" className="size-4" />}
                    {...step1Form.register('identifier')}
                    autoComplete="username"
                  />
                </div>

                {needsContactInput ? (
                  <div className="space-y-2">
                    <Label htmlFor="signup-contactEmail">
                      {t('auth.verificationContactLabel')}
                    </Label>
                    <Input
                      id="signup-contactEmail"
                      type="text"
                      placeholder={t('auth.enterEmailOrMobile')}
                      error={step1Form.formState.errors.contactEmail?.message}
                      icon={<AppIcon name="mail" className="size-4" />}
                      {...step1Form.register('contactEmail')}
                      autoComplete="email"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="signup-username">{t('auth.usernameOptional')}</Label>
                    <Input
                      id="signup-username"
                      type="text"
                      placeholder={t('auth.enterUsername')}
                      error={step1Form.formState.errors.username?.message}
                      icon={<AppIcon name="user" className="size-4" />}
                      {...step1Form.register('username')}
                      autoComplete="username"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Controller
                    control={step1Form.control}
                    name="termsAccepted"
                    render={({ field }) => (
                      <Label className="flex cursor-pointer items-start gap-2">
                        <Checkbox
                          checked={Boolean(field.value)}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                        <span className="text-sm font-normal leading-snug text-muted-foreground">
                          {t('auth.iAgreeTo')}{' '}
                          <span className="font-medium text-primary">
                            {t('auth.termsOfService')}
                          </span>{' '}
                          {t('auth.and')}{' '}
                          <span className="font-medium text-primary">
                            {t('auth.privacyPolicy')}
                          </span>
                        </span>
                      </Label>
                    )}
                  />
                  <AnimatedFieldError
                    message={step1Form.formState.errors.termsAccepted?.message}
                  />
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={!apiConfigured}>
                  <span>{t('auth.nextStep')}</span>
                  <AppIcon name="arrowRight" className="ms-2 size-4 rtl:rotate-180" />
                </Button>
              </form>

              <Separator />

              <OAuthButtons disabled={isBusy} onSelectProvider={handleOAuth} />
            </>
          ) : null}

          {signUpStep === 2 ? (
            <form
              onSubmit={step2Form.handleSubmit(handleStep2Submit)}
              className="space-y-4"
            >
              {registerMutation.isError ? (
                <Alert data-tone="error" role="alert">
                  <AppIcon name="dangerCircle" className="size-4" />
                  <AlertDescription>
                    {isClientActionError(registerMutation.error)
                      ? registerMutation.error.message
                      : t('auth.registrationFailed')}
                  </AlertDescription>
                </Alert>
              ) : null}

              <PasswordField
                id="signup-password"
                label={t('auth.password')}
                placeholder={t('auth.enterPassword')}
                currentValue={watchedPassword || ''}
                showStrength
                showGenerator
                onGeneratePassword={(generated) => {
                  step2Form.setValue('password', generated, { shouldValidate: true });
                  step2Form.setValue('confirmPassword', generated, { shouldValidate: true });
                }}
                error={step2Form.formState.errors.password?.message}
                disabled={isBusy}
                autoComplete="new-password"
                {...step2Form.register('password')}
              />

              <PasswordField
                id="signup-confirmPassword"
                label={t('auth.confirmPassword')}
                placeholder={t('auth.enterPassword')}
                error={step2Form.formState.errors.confirmPassword?.message}
                disabled={isBusy}
                autoComplete="new-password"
                {...step2Form.register('confirmPassword')}
              />

              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSignUpStep(1)}
                  disabled={registerMutation.isPending}
                >
                  <AppIcon name="arrowLeft" className="me-2 size-4 rtl:rotate-180" />
                  <span>{t('common.back')}</span>
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  size="lg"
                  disabled={isBusy}
                  loading={registerMutation.isPending || passwordLogin.isPending}
                >
                  {t('auth.createAccount')}
                </Button>
              </div>
            </form>
          ) : null}

          {signUpStep === 3 ? (
            <OtpVerificationStep
              target={
                pendingVerificationTarget ||
                signUpDraft?.contactEmail ||
                signUpDraft?.identifier ||
                ''
              }
              value={otpCode}
              onChange={setOtpCode}
              onSubmit={handleVerifyOtp}
              onResend={handleResendOtp}
              onBack={() => setSignUpStep(2)}
              cooldownUntil={otpCooldownUntil}
              isSubmitting={verifyOtpMutation.isPending}
              isResending={resendOtpMutation.isPending}
              errorMessage={otpError}
              retryAfterSeconds={retryAfterSeconds}
              submitLabel={t('auth.verifyAndComplete')}
              disabled={!apiConfigured}
            />
          ) : null}

          <p className="text-center text-sm text-muted-foreground">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link href="/signin" className="font-medium text-primary hover:underline">
              {t('auth.signIn')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
