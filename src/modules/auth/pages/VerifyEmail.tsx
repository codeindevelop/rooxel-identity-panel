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
import { verifyEmailSchema, type VerifyEmailFormData } from '../types';
import { toast } from 'sonner';
import { MailIcon, CheckCircleIcon, DangerIcon, RefreshIcon, ArrowLeftIcon } from "@/core/icons"

export function VerifyEmail() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = React.useState(false);
  const [status, setStatus] = React.useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = React.useState('');
  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyEmailFormData>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      token: token || '',
    },
  });

  const onSubmit = async (data: VerifyEmailFormData) => {
    if (!data.token) {
      setStatus('error');
      setErrorMessage(t('auth.invalidToken'));
      return;
    }
    setStatus('verifying');
    setIsLoading(true);
    try {
      await authService.verifyEmail(data);
      setStatus('success');
      toast.success(t('auth.emailVerified'));
      setTimeout(() => navigate('/signin', { replace: true }), 2000);
    } catch (error) {
      setStatus('error');
      if (error instanceof Error) {
        setErrorMessage(error.message);
        toast.error(t('errors.error'), { description: error.message });
      } else {
        setErrorMessage(t('auth.verificationFailed'));
        toast.error(t('errors.error'), { description: t('auth.verificationFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsLoading(true);
    try {
      await authService.resendVerificationEmail();
      toast.success(t('auth.verificationEmailSent'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('auth.resendFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'success') {
    return (
      <div className="w-full max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CheckCircleIcon className="h-12 w-12 text-success mx-auto mb-4" />
            <CardTitle>{t('auth.emailVerified')}</CardTitle>
            <CardDescription>{t('auth.emailVerifiedDescription') || 'Your email has been verified successfully. You can now sign in to your account.'}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/signin">
                <ArrowLeftIcon className="mr-2 h-4 w-4" />
                {t('auth.signIn')}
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
        <h1 className="text-2xl font-bold tracking-tight">{t('auth.verifyEmail')}</h1>
        <p className="text-muted-foreground mt-2">
          {status === 'verifying' ? t('auth.verifying') : t('auth.verifyEmailDescription') || 'Enter the verification code sent to your email'}
        </p>
      </div>

      <Card>
        <CardContent className="pt-0">
          {status === 'error' && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-destructive text-sm">
              <DangerIcon className="h-4 w-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {token ? (
              <input type="hidden" {...register('token')} />
            ) : (
              <div className="space-y-2">
                <label htmlFor="token" className="block text-sm font-medium text-foreground">
                  {t('auth.verificationCode')}
                </label>
                <Input
                  id="token"
                  type="text"
                  placeholder={t('auth.enterVerificationCode')}
                  error={errors.token?.message}
                  icon={<MailIcon className="h-4 w-4" />}
                  {...register('token')}
                  disabled={isLoading}
                  autoComplete="one-time-code"
                  autoFocus
                  inputMode="numeric"
                  maxLength={6}
                />
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={isLoading || status === 'verifying'}>
              {status === 'verifying' ? (
                <>
                  <RefreshIcon className="mr-2 h-4 w-4 animate-spin" />
                  {t('auth.verifying')}
                </>
              ) : (
                t('auth.verify')
              )}
            </Button>
          </form>

          <div className="text-center mt-6">
            <Button variant="ghost" size="sm" onClick={handleResend} disabled={isLoading}>
              {t('auth.resendEmail')}
            </Button>
          </div>

          <div className="text-center mt-4">
            <Link to="/signin" className="text-sm text-primary hover:underline">
              <ArrowLeftIcon className="inline h-3 w-3 mr-1" />
              {t('auth.backToSignIn')}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}