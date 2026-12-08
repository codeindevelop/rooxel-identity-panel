'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Alert, AlertDescription, AlertTitle } from '@/core/ui/alert';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Link } from '@/i18n/navigation';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { useConnectivity } from '@/providers';
import { usePasswordRecovery } from '../hooks/use-password-recovery';
import {
  createResetPasswordSchema,
  type ResetPasswordFormData,
} from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';
import { PasswordField } from '../components/PasswordField';

export function ResetPasswordView() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const { apiConfigured } = useConnectivity();
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const token = searchParams?.get('token') ?? null;
  const { confirmResetMutation } = usePasswordRecovery();

  const schema = React.useMemo(
    () => createResetPasswordSchema((key, values) => t(key, values)),
    [t]
  );

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      token: token || '',
      password: '',
      confirmPassword: '',
    },
  });

  const watchedPassword = useWatch({ control, name: 'password' });

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!apiConfigured) return;
    if (!data.token) {
      toast.error(t('errors.error'), { description: t('auth.invalidToken') });
      return;
    }
    try {
      await confirmResetMutation.mutateAsync(data);
      setIsSubmitted(true);
      toast.success(t('auth.passwordResetSuccess'));
    } catch (error) {
      const msg = isClientActionError(error)
        ? error.message
        : error instanceof Error
          ? error.message
          : t('auth.resetFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  if (isSubmitted) {
    return (
      <div className="w-full">
        <Card>
          <CardHeader className="text-center">
            <AppIcon name="lock" className="mx-auto mb-4 size-12 text-teal-600 dark:text-teal-400" />
            <CardTitle>{t('auth.passwordResetSuccess')}</CardTitle>
            <CardDescription>{t('auth.passwordChangedDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" asChild>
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

  if (!token) {
    return (
      <div className="w-full">
        <Card>
          <CardHeader className="text-center">
            <AppIcon name="lock" className="mx-auto mb-4 size-12 text-destructive" />
            <CardTitle>{t('auth.invalidToken')}</CardTitle>
            <CardDescription>{t('auth.invalidTokenDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" asChild>
              <Link href="/forgot-password">
                <AppIcon name="arrowLeft" className="me-2 size-4 rtl:rotate-180" />
                {t('auth.requestNewLink')}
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
        title={t('auth.resetPassword')}
        description={t('auth.resetPasswordDescription')}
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
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <PasswordField
              id="reset-password"
              label={t('auth.newPassword')}
              placeholder={t('auth.enterPassword')}
              currentValue={watchedPassword || ''}
              showStrength
              showGenerator
              onGeneratePassword={(generated) => {
                setValue('password', generated, { shouldValidate: true });
                setValue('confirmPassword', generated, { shouldValidate: true });
              }}
              error={errors.password?.message}
              disabled={!apiConfigured || confirmResetMutation.isPending}
              autoComplete="new-password"
              {...register('password')}
            />

            <PasswordField
              id="reset-confirmPassword"
              label={t('auth.confirmNewPassword')}
              placeholder={t('auth.enterPassword')}
              error={errors.confirmPassword?.message}
              disabled={!apiConfigured || confirmResetMutation.isPending}
              autoComplete="new-password"
              {...register('confirmPassword')}
            />

            <input type="hidden" {...register('token')} />

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!apiConfigured}
              loading={confirmResetMutation.isPending}
            >
              {t('auth.resetPassword')}
            </Button>
          </form>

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
