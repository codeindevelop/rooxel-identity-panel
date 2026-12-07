'use client';

import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/core/ui/card';
import { Checkbox } from '@/core/ui/checkbox';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { useTranslation } from 'react-i18next';
import { authService } from '../services/auth.service';
import { signInSchema, type SignInFormData } from '../types';
import { useAuthStore } from '@/store';
import { toast } from 'sonner';
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon, GithubIcon, ChromeIcon } from "@/core/icons"

export function SignIn() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit = async (data: SignInFormData) => {
    setIsLoading(true);
    try {
      const result = await authService.signIn(data);
      setAuth(result.tokens, result.user);
      toast.success(t('auth.signIn'), { description: t('common.welcome') });
      navigate(callbackUrl, { replace: true });
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('auth.invalidCredentials') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSignIn = (provider: 'google' | 'github') => {
    window.location.href = `/api/auth/oauth/${provider}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  };

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <Link to="/" className="inline-block font-bold text-2xl mb-6">
          ROOXEL
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{t('auth.signIn')}</h1>
        <p className="text-muted-foreground mt-2">{t('auth.signInDescription') || 'Enter your credentials to access your account'}</p>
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                  {t('auth.forgotPassword')}
                </Link>
              </div>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={t('auth.enterPassword')}
                error={errors.password?.message}
                icon={<LockIcon className="h-4 w-4" />}
                {...register('password')}
                disabled={isLoading}
                autoComplete="current-password"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 cursor-pointer">
                <Checkbox {...register('rememberMe')} />
                <span className="text-sm">{t('auth.rememberMe')}</span>
              </Label>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              {t('auth.signIn')}
            </Button>
          </form>

          <Separator className="my-6" />

          <div className="space-y-3">
            <Button variant="outline" className="w-full" onClick={() => handleOAuthSignIn('google')} disabled={isLoading}>
              <ChromeIcon className="mr-2 h-4 w-4" />
              {t('auth.signInWithGoogle')}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => handleOAuthSignIn('github')} disabled={isLoading}>
              <GithubIcon className="mr-2 h-4 w-4" />
              {t('auth.signInWithGitHub')}
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {t('auth.dontHaveAccount')}{' '}
            <Link to="/signup" className="text-primary font-medium hover:underline">
              {t('auth.signUp')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}