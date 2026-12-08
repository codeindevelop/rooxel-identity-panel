'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/core/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/core/ui/tabs';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store';
import { authService } from '@/modules/auth/services/auth.service';
import { toast } from 'sonner';
import { LockIcon as Lock, KeyIcon as Key, ShieldIcon as Shield, SmartphoneIcon as Smartphone, CheckIcon as Check, CopyIcon as Copy, TrashBinMinimalisticIcon as Trash2, EyeIcon as Eye, EyeClosedIcon as EyeOff } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import { Badge } from '@/core/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/core/ui/alert-dialog';

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'validation.required'),
  newPassword: z.string().min(8, 'auth.passwordMinLength').max(128, 'auth.passwordMaxLength'),
  confirmPassword: z.string().min(1, 'validation.required'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'auth.passwordsDoNotMatch',
  path: ['confirmPassword'],
});

const mfaSetupSchema = z.object({
  code: z.string().length(6, 'auth.mfaCodeLength'),
});

type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;
type MfaSetupFormData = z.infer<typeof mfaSetupSchema>;

interface SessionData {
  id: string;
  device: string;
  browser: string;
  os: string;
  ip: string;
  location: string;
  current: boolean;
  lastActive: string;
  createdAt: string;
}

interface DeviceData {
  id: string;
  name: string;
  type: string;
  trusted: boolean;
  lastActive: string;
}

export function SecuritySettings() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = React.useState('password');
  const [isLoading, setIsLoading] = React.useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [mfaSetupStep, setMfaSetupStep] = React.useState<'idle' | 'qrcode' | 'verify'>('idle');
  const [mfaSecret, setMfaSecret] = React.useState('');
  const [mfaQrCode, setMfaQrCode] = React.useState('');
  const [backupCodes, setBackupCodes] = React.useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = React.useState(false);
  const [sessions, setSessions] = React.useState<SessionData[]>([]);
  const [devices, setDevices] = React.useState<DeviceData[]>([]);
  const [revokingSession, setRevokingSession] = React.useState<string | null>(null);

  // Password change form
  const passwordForm = useForm<PasswordChangeFormData>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  // MFA setup form
  const mfaForm = useForm<MfaSetupFormData>({
    resolver: zodResolver(mfaSetupSchema),
    defaultValues: {
      code: '',
    },
  });

  React.useEffect(() => {
    loadSessions();
    loadDevices();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await authService.getSessions();
      setSessions(data);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  };

  const loadDevices = async () => {
    try {
      const data = await authService.getDevices();
      setDevices(data);
    } catch (error) {
      console.error('Failed to load devices:', error);
    }
  };

  const handlePasswordChange = async (data: PasswordChangeFormData) => {
    setIsLoading(true);
    try {
      await authService.changePassword(data.currentPassword, data.newPassword);
      toast.success(t('security.passwordChanged'));
      passwordForm.reset();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('security.passwordChangeFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaSetup = async () => {
    setIsLoading(true);
    try {
      const result = await authService.setupMFA();
      setMfaSecret(result.secret);
      setMfaQrCode(result.qrCodeUrl);
      setBackupCodes(result.backupCodes);
      setMfaSetupStep('qrcode');
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('security.mfaSetupFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaVerify = async (data: MfaSetupFormData) => {
    setIsLoading(true);
    try {
      await authService.verifyMfa({ code: data.code });
      toast.success(t('security.mfaEnabled'));
      setMfaSetupStep('idle');
      mfaForm.reset();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('security.invalidMfaCode') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaDisable = async () => {
    setIsLoading(true);
    try {
      await authService.disableMFA('');
      toast.success(t('security.mfaDisabled'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('security.mfaDisableFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setRevokingSession(sessionId);
    try {
      await authService.revokeSession(sessionId);
      toast.success(t('security.sessionRevoked'));
      loadSessions();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('security.revokeFailed') });
      }
    } finally {
      setRevokingSession(null);
    }
  };

  const handleRevokeAllSessions = async () => {
    setIsLoading(true);
    try {
      await authService.revokeAllSessions();
      toast.success(t('security.allSessionsRevoked'));
      loadSessions();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('security.revokeAllFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveDevice = async (deviceId: string) => {
    try {
      await authService.removeDevice(deviceId);
      toast.success(t('security.deviceRemoved'));
      loadDevices();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('security.removeDeviceFailed') });
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(t('common.copied'));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'mobile':
        return <Smartphone className="h-5 w-5" />;
      case 'desktop':
        return <Monitor className="h-5 w-5" />;
      case 'tablet':
        return <Tablet className="h-5 w-5" />;
      default:
        return <Smartphone className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('navigation.security')}</h1>
          <p className="text-muted-foreground mt-1">{t('security.securitySettingsDescription')}</p>
        </div>
      </div>

      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="password">{t('security.password')}</TabsTrigger>
          <TabsTrigger value="mfa">{t('security.twoFactorAuth')}</TabsTrigger>
          <TabsTrigger value="passkeys">{t('security.passkeys')}</TabsTrigger>
          <TabsTrigger value="sessions">{t('security.activeSessions')}</TabsTrigger>
          <TabsTrigger value="devices">{t('security.trustedDevices')}</TabsTrigger>
        </TabsList>

        {/* Password Tab */}
        <TabsContent value="password" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                {t('security.changePassword')}
              </CardTitle>
              <CardDescription>{t('security.changePasswordDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="current-password">{t('security.currentPassword')}</Label>
                  <div className="relative">
                    <Input
                      id="current-password"
                      type={showCurrentPassword ? 'text' : 'password'}
                      placeholder={t('auth.enterPassword')}
                      error={passwordForm.formState.errors.currentPassword?.message}
                      {...passwordForm.register('currentPassword')}
                      disabled={isLoading}
                      autoComplete="current-password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-password">{t('security.newPassword')}</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder={t('security.enterNewPassword')}
                      error={passwordForm.formState.errors.newPassword?.message}
                      {...passwordForm.register('newPassword')}
                      disabled={isLoading}
                      autoComplete="new-password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">{t('security.passwordRequirements')}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">{t('security.confirmPassword')}</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder={t('security.confirmNewPassword')}
                      error={passwordForm.formState.errors.confirmPassword?.message}
                      {...passwordForm.register('confirmPassword')}
                      disabled={isLoading}
                      autoComplete="new-password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full sm:w-auto" loading={isLoading}>
                  {t('security.updatePassword')}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Password Strength / History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                {t('security.passwordHistory')}
              </CardTitle>
              <CardDescription>{t('security.passwordHistoryDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                {t('security.noPasswordHistory')}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* MFA Tab */}
        <TabsContent value="mfa" className="space-y-6">
          {user?.mfaEnabled ? (
            <> 
              <Card className="border-green-500/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
                    <Shield className="h-5 w-5" />
                    {t('security.mfaEnabled')}
                  </CardTitle>
                  <CardDescription>{t('security.mfaEnabledDescription')}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Badge variant="success" className="gap-1 text-sm">
                      <Check className="h-3 w-3" />
                      {t('security.authenticatorApp')}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setShowBackupCodes(true)}>
                      <Key className="mr-2 h-4 w-4" />
                      {t('security.viewBackupCodes')}
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" onClick={handleMfaDisable}>
                          <Shield className="mr-2 h-4 w-4" />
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
                          <AlertDialogAction onClick={handleMfaDisable} loading={isLoading}>
                            {t('security.disableMfa')}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>

              {/* Backup Codes Dialog */}
              <AlertDialog open={showBackupCodes} onOpenChange={setShowBackupCodes}>
                <AlertDialogContent className="max-w-md">
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('security.backupCodes')}</AlertDialogTitle>
                    <AlertDialogDescription>{t('security.backupCodesDescription')}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      {backupCodes.map((code, index) => (
                        <div key={index} className="font-mono text-sm bg-muted p-2 rounded text-center break-all">
                          {code}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" onClick={() => copyToClipboard(backupCodes.join('\n'))} className="flex-1">
                        <Copy className="mr-2 h-4 w-4" />
                        {t('common.copyAll')}
                      </Button>
                      <Button variant="secondary" onClick={() => setShowBackupCodes(false)} className="flex-1">
                        {t('common.done')}
                      </Button>
                    </div>
                  </div>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    {t('security.enableMfa')}
                  </CardTitle>
                  <CardDescription>{t('security.enableMfaDescription')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {mfaSetupStep === 'idle' ? (
                    <Button onClick={handleMfaSetup} loading={isLoading} className="w-full sm:w-auto">
                      <Shield className="mr-2 h-4 w-4" />
                      {t('security.setupAuthenticatorApp')}
                    </Button>
                  ) : mfaSetupStep === 'qrcode' ? (
                    <div className="space-y-6">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-4">{t('security.scanQrCode')}</p>
                        <div className="inline-block p-4 bg-white rounded-lg">
                          <img src={mfaQrCode} alt="MFA QR Code" className="w-64 h-64" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-4">{t('security.enterCodeFromApp')}</p>
                      </div>
                      
                      <div className="bg-muted p-4 rounded-lg">
                        <p className="font-medium mb-2">{t('security.manualEntryKey')}</p>
                        <div className="flex items-center gap-2">
                          <code className="font-mono text-sm bg-background px-2 py-1 rounded flex-1 break-all">{mfaSecret}</code>
                          <Button variant="outline" size="sm" onClick={() => copyToClipboard(mfaSecret)}>
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <form onSubmit={mfaForm.handleSubmit(handleMfaVerify)} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="mfa-code">{t('security.verificationCode')}</Label>
                          <Input
                            id="mfa-code"
                            type="text"
                            placeholder="000000"
                            maxLength={6}
                            error={mfaForm.formState.errors.code?.message}
                            {...mfaForm.register('code')}
                            disabled={isLoading}
                            autoComplete="one-time-code"
                            className="text-center text-2xl tracking-widest font-mono"
                          />
                        </div>
                        <Button type="submit" className="w-full sm:w-auto" loading={isLoading}>
                          {t('security.verifyAndEnable')}
                        </Button>
                      </form>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Check className="h-12 w-12 text-green-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold">{t('security.mfaEnabledSuccess')}</h3>
                      <p className="text-muted-foreground mt-2">{t('security.saveBackupCodes')}</p>
                      <Button onClick={() => setShowBackupCodes(true)} className="mt-4">
                        <Key className="mr-2 h-4 w-4" />
                        {t('security.viewBackupCodes')}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Backup Codes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    {t('security.backupCodes')}
                  </CardTitle>
                  <CardDescription>{t('security.backupCodesDescription')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    {t('security.enableMfaFirst')}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Passkeys Tab */}
        <TabsContent value="passkeys" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Fingerprint className="h-5 w-5" />
                {t('security.passkeys')}
              </CardTitle>
              <CardDescription>{t('security.passkeysDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button onClick={async () => { try { await authService.registerPasskey(); toast.success(t('security.passkeyRegistered')); } catch { toast.error(t('errors.error')); } }} className="w-full sm:w-auto">
                  <Fingerprint className="mr-2 h-4 w-4" />
                  {t('security.addPasskey')}
                </Button>
                <div className="text-center py-8 text-muted-foreground">
                  {t('security.noPasskeysYet')}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                {t('security.activeSessions')}
              </CardTitle>
              <CardDescription>{t('security.activeSessionsDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {t('security.noActiveSessions')}
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      className={cn(
                        'flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border',
                        session.current && 'bg-primary/5 border-primary/20'
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                          <Monitor className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{session.device}</span>
                            {session.current && (
                              <Badge variant="secondary" className="gap-1">
                                <Check className="h-3 w-3" />
                                {t('common.current')}
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground space-x-4">
                            <span>{session.browser} on {session.os}</span>
                            <span>{session.ip}</span>
                            <span>{session.location}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 sm:ml-auto">
                        <div className="text-sm text-muted-foreground">
                          {t('security.lastActive')} {formatDate(session.lastActive)}
                        </div>
                        {!session.current && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRevokeSession(session.id)}
                            loading={revokingSession === session.id}
                          >
                            <LogOut className="mr-2 h-4 w-4" />
                            {t('security.revoke')}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {sessions.length > 1 && (
                <div className="pt-4 border-t">
                  <Button variant="outline" onClick={handleRevokeAllSessions} loading={isLoading} className="w-full sm:w-auto">
                    <LogOut className="mr-2 h-4 w-4" />
                    {t('security.revokeAllOtherSessions')}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Devices Tab */}
        <TabsContent value="devices" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                {t('security.trustedDevices')}
              </CardTitle>
              <CardDescription>{t('security.trustedDevicesDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              {devices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {t('security.noTrustedDevices')}
                </div>
              ) : (
                <div className="space-y-4">
                  {devices.map((device) => (
                    <div
                      key={device.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                          {getDeviceIcon(device.type)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{device.name}</span>
                            {device.trusted && (
                              <Badge variant="secondary" className="gap-1">
                                <Check className="h-3 w-3" />
                                {t('security.trusted')}
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {t('security.lastActive')} {formatDate(device.lastActive)}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveDevice(device.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        {t('security.remove')}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Monitor({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function Tablet({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  );
}

function Fingerprint({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M22.34 18.88c-2.62-.52-5.69-.38-8.12.45-1.95-.7-4.18-.79-6.08-.43-2.01.38-3.96 1.19-5.48 2.47C1.16 20.87-.39 21.83-.23 24l3.3-3.22c1.11-.26 2.34-.26 3.63 0l4.11 4.11c.98.98 2.57.98 3.54 0l2.45-2.45c2.05-2.05 2.08-5.39.06-7.45z" />
      <path d="M11 16c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4z" />
    </svg>
  );
}

function LogOut({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function Activity({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}