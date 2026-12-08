'use client';

import { useTranslations } from 'next-intl';
import { AppIcon } from '@/core/icons';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { useAuthStore } from '@/store';
import { useAccountVerificationEmail } from '../hooks/use-account';

export function EmailManagementCard() {
  const t = useTranslations();
  const user = useAuthStore((state) => state.user);
  const resendEmail = useAccountVerificationEmail();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AppIcon name="mail" className="h-5 w-5" />
          {t('account.emailAddress')}
        </CardTitle>
        <CardDescription>{t('account.emailDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="account-current-email">{t('account.currentEmail')}</Label>
          <Input
            id="account-current-email"
            type="email"
            value={user?.email || ''}
            disabled
            className="bg-muted"
          />
          {user?.emailVerified ? (
            <Badge variant="secondary" className="mt-2 inline-flex gap-1">
              <AppIcon name="check" className="h-3 w-3" />
              {t('account.emailVerified')}
            </Badge>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <AppIcon name="danger" className="h-3 w-3" />
                {t('account.emailNotVerified')}
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => resendEmail.mutate()}
                loading={resendEmail.isPending}
              >
                {t('auth.resendEmail')}
              </Button>
            </div>
          )}
        </div>

        <Separator />

        <div className="flex items-start gap-3 rounded-lg border border-dashed bg-muted/40 p-4">
          <AppIcon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
          <div className="space-y-1 text-sm">
            <p className="font-medium">{t('account.changeEmail')}</p>
            <p className="text-muted-foreground">{t('account.backendPendingNotice')}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
