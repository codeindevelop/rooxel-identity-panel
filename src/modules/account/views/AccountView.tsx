'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { DangerZoneCard } from '../components/DangerZoneCard';
import { EmailManagementCard } from '../components/EmailManagementCard';
import { UsernameManagementCard } from '../components/UsernameManagementCard';
import type { AccountTab } from '../types/account.types';

export function AccountView() {
  const t = useTranslations();
  const [activeTab, setActiveTab] = React.useState<AccountTab>('email');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('navigation.account')}</h1>
        <p className="mt-1 text-muted-foreground">{t('account.accountSettingsDescription')}</p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as AccountTab)}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="email">{t('account.emailAddress')}</TabsTrigger>
          <TabsTrigger value="username">{t('account.username')}</TabsTrigger>
          <TabsTrigger value="danger">{t('account.dangerZone')}</TabsTrigger>
        </TabsList>

        <TabsContent value="email" className="space-y-6">
          <EmailManagementCard />
        </TabsContent>

        <TabsContent value="username" className="space-y-6">
          <UsernameManagementCard />
        </TabsContent>

        <TabsContent value="danger" className="space-y-6">
          <DangerZoneCard />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
