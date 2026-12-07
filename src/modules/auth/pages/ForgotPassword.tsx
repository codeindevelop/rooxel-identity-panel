'use client';

import * as React from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/core/ui/card';
import { useTranslation } from 'react-i18next';
import { authService } from '../services/auth.service';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '../types';
import { toast } from 'sonner';
import { MailIcon, ArrowLeftIcon } from "@/core/icons"

export function ForgotPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      await authService.forgotPassword(data);
      setIsSubmitted(true);
      toast.success(t('auth.resetEmailSent'), { description: t('auth.checkYourEmail') });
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
            <MailIcon className="h-12 w-12 text-success mx-auto mb-4" />
            <CardTitle>{t('auth.resetEmailSent')}</CardTitle>
            <CardDescription>{t('auth.checkYourEmailDescription') || 'We\'ve sent a password reset link to your email address.'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" asChild>
              <Link to="/signin">
                <ArrowLeft className="mr-2 h-4 w-4" />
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
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <Link to="/" className="inline-block font-bold text-2xl mb-6">
          ROOXEL
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{t('auth.forgotPassword')}</h1>
        <p className="text-muted-foreground mt-2">{t('auth.forgotPasswordDescription') || 'Enter your email and we\'ll send you a reset link'}</p>
      </div>

      <Card>
        <CardContent className="pt-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                {t('auth.email')}
              </label>
              <Input
                id="email"
                type="email"
                placeholder={t('auth.enterEmail')}
                error={errors.email?.message}
                icon={<MailIcon className="h-4 w-4" />}
                {...register('email')}
                disabled={isLoading}
                autoComplete="email"
                autoFocus
              />
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              {t('auth.sendResetLink')}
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