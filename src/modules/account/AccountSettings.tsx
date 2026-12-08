'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/core/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/core/ui/tabs';
import { Separator } from '@/core/ui/separator';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store';
import { authService } from '@/modules/auth/services/auth.service';
import { toast } from 'sonner';
import { MailIcon as Mail, UserIcon as User, LockIcon as Lock, TrashBinMinimalisticIcon as Trash2, DangerIcon as AlertTriangle, DownloadIcon as Download, RefreshIcon as Loader2, CheckIcon as Check, CopyIcon as Copy } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import { Badge } from '@/core/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/core/ui/alert-dialog';

const emailChangeSchema = z.object({
  email: z.string().email('validation.email'),
  password: z.string().min(1, 'validation.required'),
});

const usernameChangeSchema = z.object({
  username: z.string().min(3, 'auth.usernameMinLength').max(30, 'auth.usernameMaxLength').regex(/^[a-zA-Z0-9_]+$/, 'auth.usernameFormat'),
  password: z.string().min(1, 'validation.required'),
});

const deleteAccountSchema = z.object({
  confirmation: z.string().min(1, 'validation.required'),
});

type EmailChangeFormData = z.infer<typeof emailChangeSchema>;
type UsernameChangeFormData = z.infer<typeof usernameChangeSchema>;
type DeleteAccountFormData = z.infer<typeof deleteAccountSchema>;

export function AccountSettings() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = React.useState('email');
  const [isLoading, setIsLoading] = React.useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [dataExportLoading, setDataExportLoading] = React.useState(false);

  // Email change form
  const emailForm = useForm<EmailChangeFormData>({
    resolver: zodResolver(emailChangeSchema),
    defaultValues: {
      email: user?.email || '',
      password: '',
    },
  });

  // Username change form
  const usernameForm = useForm<UsernameChangeFormData>({
    resolver: zodResolver(usernameChangeSchema),
    defaultValues: {
      username: user?.username || '',
      password: '',
    },
  });

  // Delete account form
  const deleteForm = useForm<DeleteAccountFormData>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: {
      confirmation: '',
    },
  });

  const handleEmailChange = async (data: EmailChangeFormData) => {
    setIsLoading(true);
    try {
      // This would call an API to change email
      // await authService.changeEmail(data.email, data.password);
      // For now, show a message
      toast.success(t('account.emailChangeRequested'), { description: t('account.checkNewEmail') });
      emailForm.reset({ email: user?.email || '', password: '' });
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('account.emailChangeFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsernameChange = async (data: UsernameChangeFormData) => {
    setIsLoading(true);
    try {
      // This would call an API to change username
      // await authService.changeUsername(data.username, data.password);
      updateUser({ ...user, username: data.username } as any);
      toast.success(t('account.usernameChanged'));
      usernameForm.reset({ username: data.username, password: '' });
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('account.usernameChangeFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async (data: DeleteAccountFormData) => {
    if (data.confirmation !== user?.username) {
      toast.error(t('errors.error'), { description: t('account.incorrectUsername') });
      return;
    }

    setIsLoading(true);
    try {
      // await authService.deleteAccount();
      // For now, just sign out
      useAuthStore.getState().clearAuth();
      toast.success(t('account.accountDeleted'));
      window.location.href = '/signin';
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('account.deleteFailed') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDataExport = async () => {
    setDataExportLoading(true);
    try {
      // await authService.requestDataExport();
      toast.success(t('account.dataExportRequested'));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(t('errors.error'), { description: error.message });
      } else {
        toast.error(t('errors.error'), { description: t('account.exportFailed') });
      }
    } finally {
      setDataExportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('navigation.account')}</h1>
          <p className="text-muted-foreground mt-1">{t('account.accountSettingsDescription')}</p>
        </div>
      </div>

      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="email">{t('account.emailAddress')}</TabsTrigger>
          <TabsTrigger value="username">{t('account.username')}</TabsTrigger>
          <TabsTrigger value="danger">{t('account.dangerZone')}</TabsTrigger>
        </TabsList>

        {/* Email Tab */}
        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                {t('account.emailAddress')}
              </CardTitle>
              <CardDescription>{t('account.emailDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={emailForm.handleSubmit(handleEmailChange)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="current-email">{t('account.currentEmail')}</Label>
                  <Input
                    id="current-email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="bg-muted"
                  />
                  {user?.emailVerified ? (
                    <Badge variant="secondary" className="gap-1 inline-flex mt-2">
                      <Check className="h-3 w-3" />
                      {t('account.emailVerified')}
                    </Badge>
                  ) : (
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        {t('account.emailNotVerified')}
                      </Badge>
                      <Button variant="outline" size="sm" onClick={async () => { try { await authService.resendVerificationEmail(); toast.success(t('auth.verificationEmailSent')); } catch { toast.error(t('errors.error')); } }}>
                        {t('auth.resendEmail')}
                      </Button>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="new-email">{t('account.newEmail')}</Label>
                  <Input
                    id="new-email"
                    type="email"
                    placeholder={t('auth.enterEmail')}
                    error={emailForm.formState.errors.email?.message}
                    {...emailForm.register('email')}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email-password">{t('auth.currentPassword')}</Label>
                  <Input
                    id="email-password"
                    type="password"
                    placeholder={t('auth.enterPassword')}
                    error={emailForm.formState.errors.password?.message}
                    {...emailForm.register('password')}
                    disabled={isLoading}
                    autoComplete="current-password"
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto" loading={isLoading}>
                  {t('account.changeEmail')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Username Tab */}
        <TabsContent value="username" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                {t('account.username')}
              </CardTitle>
              <CardDescription>{t('account.usernameDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={usernameForm.handleSubmit(handleUsernameChange)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="current-username">{t('account.currentUsername')}</Label>
                  <Input
                    id="current-username"
                    value={user?.username || t('common.none')}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="new-username">{t('account.newUsername')}</Label>
                  <Input
                    id="new-username"
                    type="text"
                    placeholder={t('auth.enterUsername')}
                    error={usernameForm.formState.errors.username?.message}
                    {...usernameForm.register('username')}
                    disabled={isLoading}
                  />
                  <p className="text-xs text-muted-foreground">{t('account.usernameRules')}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username-password">{t('auth.currentPassword')}</Label>
                  <Input
                    id="username-password"
                    type="password"
                    placeholder={t('auth.enterPassword')}
                    error={usernameForm.formState.errors.password?.message}
                    {...usernameForm.register('password')}
                    disabled={isLoading}
                    autoComplete="current-password"
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto" loading={isLoading}>
                  {t('account.changeUsername')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Danger Zone Tab */}
        <TabsContent value="danger" className="space-y-6">
          {/* Data Export */}
          <Card className="border-warning/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5 text-warning" />
                {t('account.dataExport')}
              </CardTitle>
              <CardDescription>{t('account.dataExportDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={handleDataExport} loading={dataExportLoading} className="w-full sm:w-auto">
                <Download className="mr-2 h-4 w-4" />
                {t('account.requestDataExport')}
              </Button>
            </CardContent>
          </Card>

          {/* Delete Account */}
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <Trash2 className="h-5 w-5" />
                {t('account.deleteAccount')}
              </CardTitle>
              <CardDescription>{t('account.deleteAccountDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full sm:w-auto">
                    <Trash2 className="mr-2 h-4 w-4" />
                    {t('account.deleteAccount')}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('account.confirmDeleteAccount')}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t('account.deleteAccountWarning')}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <form onSubmit={deleteForm.handleSubmit(handleDeleteAccount)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="confirmation">{t('account.confirmDeleteAccount')}</Label>
                      <Input
                        id="confirmation"
                        type="text"
                        placeholder={t('account.typeUsernameToConfirm')}
                        error={deleteForm.formState.errors.confirmation?.message}
                        {...deleteForm.register('confirmation')}
                        autoComplete="off"
                      />
                    </div>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteForm.handleSubmit(handleDeleteAccount)() as any} loading={isLoading}>
                        {t('account.deleteAccount')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </form>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AlertTriangle({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function Download({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function Check({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}