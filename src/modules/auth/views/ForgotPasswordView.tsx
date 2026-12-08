'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Alert, AlertDescription, AlertTitle } from '@/core/ui/alert';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Link } from '@/i18n/navigation';
import { normalizeDigits } from '@/lib/persian-digits';
import { isClientActionError } from '@/lib/server-api/action-result';
import { toast } from '@/lib/toast';
import { useConnectivity } from '@/providers';
import { usePasswordRecovery } from '../hooks/use-password-recovery';
import {
  createForgotPasswordSchema,
  type ForgotPasswordFormData,
} from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';

export function ForgotPasswordView() {
  const t = useTranslations();
  const { apiConfigured } = useConnectivity();
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const { requestResetMutation } = usePasswordRecovery();

  const schema = React.useMemo(
    () => createForgotPasswordSchema((key, values) => t(key, values)),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: yupResolver(schema),
    defaultValues: { identifier: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    if (!apiConfigured) return;
    try {
      await requestResetMutation.mutateAsync({
        identifier: normalizeDigits(data.identifier),
      });
      setIsSubmitted(true);
      toast.success(t('auth.resetEmailSent'), { description: t('auth.checkYourEmail') });
    } catch (error) {
      const msg = isClientActionError(error)
        ? error.isUnconfigured
          ? t('auth.apiUnconfiguredNotice')
          : error.message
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
            <AppIcon name="mail" className="mx-auto mb-4 size-12 text-teal-600 dark:text-teal-400" />
            <CardTitle>{t('auth.resetEmailSent')}</CardTitle>
            <CardDescription>{t('auth.checkYourEmailDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/signin">
                <AppIcon name="arrowLeft" className="me-2 size-4 rtl:rotate-180" />
                {t('auth.backToSignIn')}
              </Link>
            </Button>
            <Button className="w-full" onClick={() => setIsSubmitted(false)}>
              {t('auth.resendEmail')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.forgotPassword')}
        description={t('auth.forgotPasswordDescription')}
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
            <div className="space-y-2">
              <Label htmlFor="forgot-identifier">{t('auth.identifierLabel')}</Label>
              <Input
                id="forgot-identifier"
                type="text"
                placeholder={t('auth.enterIdentifier')}
                error={errors.identifier?.message}
                icon={<AppIcon name="userId" className="size-4" />}
                {...register('identifier')}
                disabled={!apiConfigured || requestResetMutation.isPending}
                autoComplete="username"
                autoFocus
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!apiConfigured}
              loading={requestResetMutation.isPending}
            >
              {t('auth.sendResetLink')}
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
