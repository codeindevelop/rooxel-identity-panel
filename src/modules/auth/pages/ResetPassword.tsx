'use client';

import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/core/ui/card';
import { useTranslation } from 'react-i18next';
import { authService } from '../services/auth.service';
import { resetPasswordSchema, type ResetPasswordFormData } from '../types';
import { toast } from 'sonner';
import { Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: token || '',
    },
  });

  const password = watch('password');
  const strength = password.length >= 8 ? 1 : 0;
  const strengthLabels = ['', t('security.weak'), t('security.fair'), t('security.good'), t('security.strong'), t('security.veryStrong')];

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!data.token) {
      toast.error(t('errors.error'), { description: t('auth.invalidToken') });
      return;
    }
    setIsLoading(true);
    try {
      await authService.resetPassword(data);
      setIsSubmitted(true);
      toast.success(t('auth.passwordResetSuccess'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('auth.resetFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="w-full max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 text-success mx-auto mb-4" />
            <CardTitle>{t('auth.passwordResetSuccess')}</CardTitle>
            <CardDescription>{t('auth.passwordChangedDescription') || 'Your password has been reset successfully. You can now sign in with your new password.'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild>
              <Link to="/signin">
                <ArrowLeft className="mr-2 h-4 w-4" />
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
      <div className="w-full max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 text-destructive mx-auto mb-4" />
            <CardTitle>{t('auth.invalidToken')}</CardTitle>
            <CardDescription>{t('auth.invalidTokenDescription') || 'This password reset link is invalid or has expired. Please request a new one.'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild>
              <Link to="/forgot-password">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t('auth.requestNewLink')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <Link to="/" className="inline-block font-bold text-2xl mb-6">
          ROOXEL
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{t('auth.resetPassword')}</h1>
        <p className="text-muted-foreground mt-2">{t('auth.resetPasswordDescription') || 'Enter your new password below'}</p>
      </div>

      <Card>
        <CardContent className="pt-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                {t('auth.newPassword')}
              </label>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={t('auth.enterPassword')}
                error={errors.password?.message}
                icon={<Lock className="h-4 w-4" />}
                {...register('password')}
                disabled={isLoading}
                autoComplete="new-password"
                autoFocus
              />
              {password && (
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${Math.min((password.length / 12) * 100, 100)}%` }}
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground">
                {t('auth.confirmNewPassword')}
              </label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder={t('auth.enterPassword')}
                error={errors.confirmPassword?.message}
                icon={<Lock className="h-4 w-4" />}
                {...register('confirmPassword')}
                disabled={isLoading}
                autoComplete="new-password"
              />
            </div>

            <input type="hidden" {...register('token')} />

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              {t('auth.resetPassword')}
            </Button>
          </form>

          <div className="text-center mt-6">
            <Link to="/signin" className="text-sm text-primary hover:underline">
              <ArrowLeft className="inline h-3 w-3 mr-1" />
              {t('auth.backToSignIn')}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}