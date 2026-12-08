'use client';

import * as React from 'react';
import Image from 'next/image';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { useForm, type Resolver } from 'react-hook-form';
import { AppIcon } from '@/core/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/core/ui/alert-dialog';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { normalizeDigits } from '@/lib/persian-digits';
import { toast } from '@/lib/toast';
import { useAuthStore } from '@/store';
import { useMfaActions } from '../hooks/use-security';
import {
  createMfaSetupCodeSchema,
  type MfaSetupCodeFormData,
} from '../types/security.types';

export function MfaManagementCard() {
  const t = useTranslations();
  const mfaEnabled = useAuthStore((state) => Boolean(state.user?.mfaEnabled));
  const { setupMutation, verifyMutation, disableMutation } = useMfaActions();
  const [setupData, setSetupData] = React.useState<{
    secret: string;
    qrCodeUrl: string;
    backupCodes: string[];
  } | null>(null);
  const [showBackupDialog, setShowBackupDialog] = React.useState(false);

  const schema = React.useMemo(
    () => createMfaSetupCodeSchema((key, values) => t(key, values)),
    [t]
  );

  const form = useForm<MfaSetupCodeFormData>({
    resolver: yupResolver(schema) as unknown as Resolver<MfaSetupCodeFormData>,
    defaultValues: { code: '' },
  });

  const handleCopy = (value: string) => {
    void navigator.clipboard.writeText(value);
    toast.success(t('common.copied'));
  };

  const handleStartSetup = () => {
    setupMutation.mutate(undefined, {
      onSuccess: (result) => {
        setSetupData(result);
      },
    });
  };

  const handleVerify = (data: MfaSetupCodeFormData) => {
    verifyMutation.mutate(normalizeDigits(data.code), {
      onSuccess: (res) => {
        if (res.backupCodes?.length) {
          setSetupData((prev) =>
            prev ? { ...prev, backupCodes: res.backupCodes ?? prev.backupCodes } : null
          );
          setShowBackupDialog(true);
        } else {
          setSetupData(null);
        }
        form.reset();
      },
    });
  };

  if (mfaEnabled) {
    return (
      <>
        <Card className="border-emerald-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <AppIcon name="shieldCheck" className="h-5 w-5" />
              {t('security.mfaEnabled')}
            </CardTitle>
            <CardDescription>{t('security.mfaEnabledDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <Badge variant="secondary" className="gap-1.5">
              <AppIcon name="check" className="h-3.5 w-3.5" />
              {t('security.authenticatorApp')}
            </Badge>

            <div className="flex flex-wrap items-center gap-2">
              {setupData?.backupCodes?.length ? (
                <Button type="button" variant="outline" onClick={() => setShowBackupDialog(true)}>
                  <AppIcon name="key" className="me-2 h-4 w-4" />
                  {t('security.viewBackupCodes')}
                </Button>
              ) : null}

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="destructive">
                    <AppIcon name="shield" className="me-2 h-4 w-4" />
                    {t('security.disableMfa')}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('security.confirmDisableMfa')}</AlertDialogTitle>
                    <AlertDialogDescription>{t('security.disableMfaWarning')}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() => disableMutation.mutate()}
                      loading={disableMutation.isPending}
                    >
                      {t('security.disableMfa')}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>

        <AlertDialog open={showBackupDialog} onOpenChange={setShowBackupDialog}>
          <AlertDialogContent className="max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle>{t('security.backupCodes')}</AlertDialogTitle>
              <AlertDialogDescription>{t('security.backupCodesDescription')}</AlertDialogDescription>
            </AlertDialogHeader>
            <div className="grid grid-cols-2 gap-2">
              {(setupData?.backupCodes ?? []).map((code) => (
                <div
                  key={code}
                  className="break-all rounded bg-muted p-2 text-center font-mono text-sm"
                >
                  {code}
                </div>
              ))}
            </div>
            <AlertDialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleCopy((setupData?.backupCodes ?? []).join('\n'))}
              >
                <AppIcon name="copy" className="me-2 h-4 w-4" />
                {t('common.copyAll')}
              </Button>
              <AlertDialogCancel>{t('common.done')}</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="shield" className="h-5 w-5" />
          {t('security.enableMfa')}
        </CardTitle>
        <CardDescription>{t('security.enableMfaDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!setupData ? (
          <Button
            type="button"
            onClick={handleStartSetup}
            loading={setupMutation.isPending}
            className="w-full sm:w-auto"
          >
            <AppIcon name="shield" className="me-2 h-4 w-4" />
            {t('security.setupAuthenticatorApp')}
          </Button>
        ) : (
          <div className="space-y-6">
            <div className="space-y-3 text-center">
              <p className="text-sm text-muted-foreground">{t('security.scanQrCode')}</p>
              <div className="inline-block rounded-lg border bg-white p-4">
                <Image
                  src={setupData.qrCodeUrl}
                  alt={t('security.scanQrCode')}
                  width={224}
                  height={224}
                  referrerPolicy="no-referrer"
                  className="h-56 w-56"
                />
              </div>
              <p className="text-xs text-muted-foreground">{t('security.enterCodeFromApp')}</p>
            </div>

            <div className="space-y-2 rounded-lg bg-muted p-4">
              <p className="text-sm font-medium">{t('security.manualEntryKey')}</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 break-all rounded bg-background px-2.5 py-1.5 font-mono text-sm">
                  {setupData.secret}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(setupData.secret)}
                  aria-label={t('common.copy')}
                >
                  <AppIcon name="copy" className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <form onSubmit={form.handleSubmit(handleVerify)} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="security-mfa-code">{t('security.verificationCode')}</Label>
                <Input
                  id="security-mfa-code"
                  type="text"
                  inputMode="numeric"
                  placeholder="000000"
                  maxLength={6}
                  error={form.formState.errors.code?.message}
                  {...form.register('code')}
                  disabled={verifyMutation.isPending}
                  autoComplete="one-time-code"
                  className="text-center font-mono text-2xl tracking-widest"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" loading={verifyMutation.isPending}>
                  {t('security.verifyAndEnable')}
                </Button>
                <Button type="button" variant="outline" onClick={() => setSetupData(null)}>
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
