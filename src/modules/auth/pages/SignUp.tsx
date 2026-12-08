'use client';

import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Card, CardContent } from '@/core/ui/card';
import { Checkbox } from '@/core/ui/checkbox';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { useTranslation } from 'react-i18next';
import { authService } from '../services/auth.service';
import { signUpSchema, type SignUpFormData } from '../types';
import { useAuthStore } from '@/store';
import { toast } from 'sonner';
import { MailIcon, LockIcon, UserIcon, GithubIcon, ChromeIcon, UserCheckIcon } from '@/core/icons'

export function SignUp() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setSession } = useAuthStore();
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      termsAccepted: false,
    },
  });

  const password = watch('password');

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    try {
      const result = await authService.signUp(data);
      if (result.requiresVerification) {
        toast.success(t('auth.registrationSuccess'), { description: t('auth.verificationEmailSent') });
        navigate('/verify-email', { replace: true });
      } else {
        // If no verification needed, we need to sign in
        const signInResult = await authService.signIn({ email: data.email, password: data.password });
        setSession(signInResult.tokens, signInResult.user);
        toast.success(t('auth.signIn'), { description: t('common.welcome') });
        navigate(callbackUrl, { replace: true });
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('auth.registrationFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSignUp = (provider: 'google' | 'github') => {
    window.location.href = `/api/auth/oauth/${provider}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  };

  const getPasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[a-z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return strength;
  };

  const strength = getPasswordStrength(password);
  const strengthLabels = ['', t('security.weak'), t('security.fair'), t('security.good'), t('security.strong'), t('security.veryStrong')];
  const strengthColors = ['', 'bg-destructive', 'bg-warning', 'bg-yellow-500', 'bg-lime-500', 'bg-success'];

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <Link to="/" className="inline-block font-bold text-2xl mb-6">
          ROOXEL
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{t('auth.signUp')}</h1>
        <p className="text-muted-foreground mt-2">{t('auth.signUpDescription') || 'Create your account to get started'}</p>
      </div>

      <Card>
        <CardContent className="pt-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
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

            <div className="space-y-2">
              <Label htmlFor="username">{t('auth.username')}</Label>
              <Input
                id="username"
                type="text"
                placeholder={t('auth.enterUsername')}
                error={errors.username?.message}
                icon={<UserIcon className="h-4 w-4" />}
                {...register('username')}
                disabled={isLoading}
                autoComplete="username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="displayName">{t('auth.displayName')}</Label>
              <Input
                id="displayName"
                type="text"
                placeholder={t('auth.enterDisplayName')}
                error={errors.displayName?.message}
                icon={<UserCheckIcon className="h-4 w-4" />}
                {...register('displayName')}
                disabled={isLoading}
                autoComplete="name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={t('auth.enterPassword')}
                error={errors.password?.message}
                icon={<LockIcon className="h-4 w-4" />}
                {...register('password')}
                disabled={isLoading}
                autoComplete="new-password"
              />
              {password && (
                <div className="space-y-1">
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${(strength / 5) * 100}%`,
                        backgroundColor: strengthColors[strength] || 'transparent',
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{strengthLabels[strength] || ''}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder={t('auth.enterPassword')}
                error={errors.confirmPassword?.message}
                icon={<LockIcon className="h-4 w-4" />}
                {...register('confirmPassword')}
                disabled={isLoading}
                autoComplete="new-password"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-start gap-2 cursor-pointer">
                <Checkbox {...register('termsAccepted')} />
                <span className="text-sm text-muted-foreground pt-1">
                  {t('auth.iAgreeTo')} {' '}
                  <Link to="/terms" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                    {t('auth.termsOfService')}
                  </Link>{' '}
                  {t('auth.and')} {' '}
                  <Link to="/privacy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                    {t('auth.privacyPolicy')}
                  </Link>
                </span>
              </Label>
              {errors.termsAccepted && (
                <p className="text-sm text-destructive" role="alert">{errors.termsAccepted.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              {t('auth.signUp')}
            </Button>
          </form>

          <Separator className="my-6" />

          <div className="space-y-3">
            <Button variant="outline" className="w-full" onClick={() => handleOAuthSignUp('google')} disabled={isLoading}>
              <ChromeIcon className="mr-2 h-4 w-4" />
              {t('auth.signInWithGoogle')}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => handleOAuthSignUp('github')} disabled={isLoading}>
              <GithubIcon className="mr-2 h-4 w-4" />
              {t('auth.signInWithGitHub')}
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link to="/signin" className="text-primary font-medium hover:underline">
              {t('auth.signIn')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}