'use client';

import * as React from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/core/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/core/ui/tabs';
import { useTranslation } from 'react-i18next';
import { authService } from '../services/auth.service';
import { mfaSetupSchema, type MFASetupFormData } from '../types';
import { toast } from 'sonner';
import { QrCode, Smartphone, Shield, Check, Copy, Loader2, AlertTriangle } from 'lucide-react';

export function MFASetup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);
  const [step, setStep] = React.useState<'setup' | 'verify' | 'complete'>('setup');
  const [mfaData, setMfaData] = React.useState<{ secret: string; qrCodeUrl: string; backupCodes: string[] } | null>(null);
  const [copiedCodes, setCopiedCodes] = React.useState<Set<number>>(new Set());

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MFASetupFormData>({
    resolver: zodResolver(mfaSetupSchema),
  });

  const handleSetup = async () => {
    setIsLoading(true);
    try {
      const data = await authService.setupMFA();
      setMfaData(data);
      setStep('verify');
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('auth.mfaSetupFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: MFASetupFormData) => {
    if (!mfaData) return;
    setIsLoading(true);
    try {
      const result = await authService.enableMFA(data);
      // Update backup codes
      setMfaData((prev) => prev ? { ...prev, backupCodes: result.backupCodes } : null);
      setStep('complete');
      toast.success(t('auth.mfaEnabled'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('auth.mfaEnableFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const copyCode = (index: number) => {
    if (mfaData?.backupCodes[index]) {
      navigator.clipboard.writeText(mfaData.backupCodes[index]);
      setCopiedCodes((prev) => new Set([...prev, index]));
      setTimeout(() => {
        setCopiedCodes((prev) => {
          const next = new Set(prev);
          next.delete(index);
          return next;
        });
      }, 2000);
    }
  };

  const copyAllCodes = () => {
    if (mfaData?.backupCodes) {
      navigator.clipboard.writeText(mfaData.backupCodes.join('\n'));
      toast.success(t('auth.copiedToClipboard'));
    }
  };

  if (step === 'setup') {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block font-bold text-2xl mb-6">
            ROOXEL
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{t('auth.setupMfa')}</h1>
          <p className="text-muted-foreground mt-2">{t('auth.setupMfaDescription') || 'Add an extra layer of security to your account'}</p>
        </div>

        <Card>
          <CardContent className="pt-0">
            <div className="space-y-6">
              <div className="text-center">
                <Shield className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold">{t('auth.mfaStep1Title') || 'Download an authenticator app'}</h3>
                <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                  {t('auth.mfaStep1Description') || 'We recommend Google Authenticator, Authy, or 1Password'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-lg border">
                  <Smartphone className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <span className="text-sm font-medium">Google Authenticator</span>
                </div>
                <div className="p-4 rounded-lg border">
                  <Smartphone className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <span className="text-sm font-medium">Authy</span>
                </div>
                <div className="p-4 rounded-lg border">
                  <Smartphone className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <span className="text-sm font-medium">1Password</span>
                </div>
              </div>

              <Button className="w-full" size="lg" onClick={handleSetup} loading={isLoading}>
                {t('auth.nextStep') || 'Next'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'verify' && mfaData) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block font-bold text-2xl mb-6">
            ROOXEL
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{t('auth.verifyMfa')}</h1>
          <p className="text-muted-foreground mt-2">{t('auth.verifyMfaDescription') || 'Scan the QR code or enter the setup key in your authenticator app'}</p>
        </div>

        <Card>
          <CardContent className="pt-0">
            <Tabs defaultValue="qr" className="space-y-6">
              <TabsList>
                <TabsTrigger value="qr">{t('auth.qrCode')}</TabsTrigger>
                <TabsTrigger value="manual">{t('auth.manualEntry')}</TabsTrigger>
              </TabsList>

              <TabsContent value="qr" className="space-y-4">
                <div className="text-center">
                  <div className="inline-block p-4 bg-background rounded-lg border">
                    <img
                      src={mfaData.qrCodeUrl}
                      alt="MFA QR Code"
                      className="w-64 h-64"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{t('auth.scanWithApp')}</p>
                </div>
              </TabsContent>

              <TabsContent value="manual" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('auth.setupKey')}</label>
                    <div className="flex gap-2">
                      <Input
                        value={mfaData.secret}
                        readOnly
                        className="flex-1 font-mono text-center"
                      />
                      <Button variant="outline" onClick={() => navigator.clipboard.writeText(mfaData.secret)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {t('auth.enterKeyManually')}
                  </p>
                </div>
              </TabsContent>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="code" className="block text-sm font-medium text-foreground">
                    {t('auth.enterMfaCode')}
                  </label>
                  <Input
                    id="code"
                    type="text"
                    placeholder="000000"
                    error={errors.code?.message}
                    icon={<Shield className="h-4 w-4" />}
                    {...register('code')}
                    disabled={isLoading}
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    maxLength={6}
                    className="text-center text-2xl tracking-widest font-mono"
                    autoFocus
                  />
                </div>

                <Button type="submit" className="w-full" size="lg" loading={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t('auth.verifying')}
                    </>
                  ) : (
                    t('auth.verifyAndEnable')
                  )}
                </Button>
              </form>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'complete' && mfaData) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block font-bold text-2xl mb-6">
            ROOXEL
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{t('auth.mfaEnabled')}</h1>
          <p className="text-muted-foreground mt-2">{t('auth.mfaEnabledDescription') || 'Two-factor authentication is now enabled for your account'}</p>
        </div>

        <Card>
          <CardContent className="pt-0">
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="h-16 w-16 text-success mx-auto mb-4" />
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-lg border bg-destructive/5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-warning" />
                      {t('auth.backupCodesTitle')}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t('auth.backupCodesDescription') || 'Save these codes in a safe place. Each code can be used once to access your account if you lose your authenticator device.'}
                  </p>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {mfaData.backupCodes.map((code, index) => (
                      <div
                        key={index}
                        className={cn(
                          'flex items-center justify-between p-2 rounded bg-background border font-mono text-sm',
                          copiedCodes.has(index) && 'bg-success/10 border-success'
                        )}
                      >
                        <span>{code}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => copyCode(index)}
                          className="h-6 w-6"
                        >
                          {copiedCodes.has(index) ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" onClick={copyAllCodes} className="w-full">
                    <Copy className="mr-2 h-4 w-4" />
                    {t('auth.copyAllCodes')}
                  </Button>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button asChild className="w-full" size="lg">
                  <Link to="/dashboard">{t('auth.continueToDashboard')}</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}

function CheckCircle({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}