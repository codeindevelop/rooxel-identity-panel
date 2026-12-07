'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/core/ui/card';
import { Button } from '@/core/ui/button';
import { Badge } from '@/core/ui/badge';
import { Skeleton } from '@/core/ui/skeleton';
import { useAuthStore } from '@/store';
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar';
import { Separator } from '@/core/ui/separator';
import { ScrollArea } from '@/core/ui/scroll-area';
import { formatDistanceToNow, format } from 'date-fns';
import {
  LayoutDashboard,
  User,
  Shield,
  Activity,
  Sessions,
  DeviceDesktop,
  Layers,
  Key,
  Webhook,
  CreditCard,
  Users,
  Settings,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  Mail,
  Lock,
  Bell,
  CheckCircle,
  AlertCircle,
  Clock,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/core/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconColor: string;
  href?: string;
  loading?: boolean;
}

function StatCard({ title, value, change, changeLabel, icon, iconColor, href, loading }: StatCardProps) {
  const { t } = useTranslation();
  const isPositive = change && change > 0;
  const isNegative = change && change < 0;

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {change !== undefined && (
              <div className="flex items-center gap-1 mt-2">
                {isPositive ? (
                  <ArrowUpRight className="h-4 w-4 text-success" />
                ) : isNegative ? (
                  <ArrowDownRight className="h-4 w-4 text-destructive" />
                ) : (
                  <span className="h-4 w-4" />
                )}
                <span className={cn('text-sm font-medium', isPositive ? 'text-success' : isNegative ? 'text-destructive' : 'text-muted-foreground')}>
                  {change > 0 ? '+' : ''}{change}% {changeLabel || t('dashboard.vsLastMonth')}
                </span>
              </div>
            )}
          </div>
          <div className={cn('p-3 rounded-xl', iconColor)}>
            {icon}
          </div>
        </div>
        {href && (
          <Button variant="ghost" size="sm" asChild className="mt-4 w-full justify-start">
            <Link to={href}>
              {t('common.viewAll')} <ArrowUpRight className="ml-1 h-3 w-3" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  ip?: string;
  location?: string;
  device?: string;
}

interface SessionItem {
  id: string;
  device: string;
  browser: string;
  os: string;
  location: string;
  ip: string;
  current: boolean;
  lastActive: string;
}

function ActivityFeed({ activities, loading }: { activities: ActivityItem[]; loading?: boolean }) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            {t('dashboard.recentActivity')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'login':
        return <Lock className="h-4 w-4 text-success" />;
      case 'logout':
        return <Lock className="h-4 w-4 text-muted-foreground" />;
      case 'passwordChange':
        return <Key className="h-4 w-4 text-warning" />;
      case 'emailChange':
        return <Mail className="h-4 w-4 text-primary" />;
      case 'mfaEnabled':
        return <Shield className="h-4 w-4 text-success" />;
      case 'mfaDisabled':
        return <Shield className="h-4 w-4 text-destructive" />;
      case 'deviceAdded':
        return <DeviceDesktop className="h-4 w-4 text-primary" />;
      case 'deviceRemoved':
        return <DeviceDesktop className="h-4 w-4 text-destructive" />;
      case 'sessionRevoked':
        return <Sessions className="h-4 w-4 text-warning" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getActivityLabel = (type: string) => {
    const labels: Record<string, string> = {
      login: t('activity.login'),
      logout: t('activity.logout'),
      passwordChange: t('activity.passwordChange'),
      emailChange: t('activity.emailChange'),
      mfaEnabled: t('activity.mfaEnabled'),
      mfaDisabled: t('activity.mfaDisabled'),
      deviceAdded: t('activity.deviceAdded'),
      deviceRemoved: t('activity.deviceRemoved'),
      sessionRevoked: t('activity.sessionRevoked'),
    };
    return labels[type] || type;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-4 w-4" />
          {t('dashboard.recentActivity')}
        </CardTitle>
        <CardDescription>{t('dashboard.recentActivityDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          <div className="space-y-4">
            {activities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t('activity.noActivity')}</p>
              </div>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-muted">{getActivityIcon(activity.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{getActivityLabel(activity.type)}</p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                    {(activity.ip || activity.location || activity.device) && (
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        {activity.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {activity.location}
                          </span>
                        )}
                        {activity.device && (
                          <span className="flex items-center gap-1">
                            <DeviceDesktop className="h-3 w-3" /> {activity.device}
                          </span>
                        )}
                        {activity.ip && <span>{activity.ip}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
        <div className="mt-4 text-center">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/activity">{t('common.viewAll')} <ArrowUpRight className="ml-1 h-3 w-3" /></Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ActiveSessions({ sessions, loading }: { sessions: SessionItem[]; loading?: boolean }) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sessions className="h-4 w-4" />
            {t('dashboard.activeSessions')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sessions className="h-4 w-4" />
          {t('dashboard.activeSessions')}
        </CardTitle>
        <CardDescription>{t('dashboard.activeSessionsDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Sessions className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t('dashboard.noActiveSessions')}</p>
            </div>
          ) : (
            sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <DeviceDesktop className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      {session.device}
                      {session.current && (
                        <Badge variant="secondary" className="text-xs">
                          <CheckCircle className="h-2.5 w-2.5 mr-1" />
                          {t('security.currentSession')}
                        </Badge>
                      )}
                    </p>
                    <p className="text-sm text-muted-foreground">{session.browser} on {session.os}</p>
                  </div>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <p>{session.location}</p>
                  <p>{session.ip}</p>
                  <p>{formatDistanceToNow(new Date(session.lastActive), { addSuffix: true })}</p>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="mt-4 text-center">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/sessions">{t('common.viewAll')} <ArrowUpRight className="ml-1 h-3 w-3" /></Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActions() {
  const { t } = useTranslation();

  const actions = [
    { label: t('navigation.profile'), href: '/profile', icon: User, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
    { label: t('navigation.security'), href: '/security', icon: Shield, color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' },
    { label: t('navigation.account'), href: '/account', icon: Settings, color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
    { label: t('navigation.sessions'), href: '/sessions', icon: Sessions, color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' },
    { label: t('navigation.devices'), href: '/devices', icon: DeviceDesktop, color: 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400' },
    { label: t('navigation.apiKeys'), href: '/api-keys', icon: Key, color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          {t('dashboard.quickActions')}
        </CardTitle>
        <CardDescription>{t('dashboard.quickActionsDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              asChild
              className="h-20 flex-col gap-2 justify-center"
            >
              <Link to={action.href}>
                <div className={cn('p-3 rounded-xl', action.color)}>
                  <action.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-center">{action.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function AccountStatus({ user }: { user: any }) {
  const { t } = useTranslation();

  const getSecurityScore = () => {
    let score = 50;
    if (user?.emailVerified) score += 15;
    if (user?.mfaEnabled) score += 25;
    if (user?.phoneVerified) score += 10;
    return Math.min(score, 100);
  };

  const score = getSecurityScore();
  const scoreColor = score >= 80 ? 'text-success' : score >= 60 ? 'text-warning' : 'text-destructive';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          {t('dashboard.securityScore')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">{t('dashboard.securityScore')}</span>
              <span className={cn('text-2xl font-bold', scoreColor)}>{score}/100</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden mt-2">
              <div
                className={cn('h-full transition-all duration-500', scoreColor.replace('text-', 'bg-'))}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className={cn('p-2 rounded-lg', user?.emailVerified ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                {user?.emailVerified ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              </div>
              <div>
                <p className="font-medium text-sm">{t('account.emailVerified')}</p>
                <p className="text-xs text-muted-foreground">{user?.emailVerified ? t('common.enabled') : t('common.disabled')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className={cn('p-2 rounded-lg', user?.mfaEnabled ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                {user?.mfaEnabled ? <Shield className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              </div>
              <div>
                <p className="font-medium text-sm">{t('security.mfa')}</p>
                <p className="text-xs text-muted-foreground">{user?.mfaEnabled ? t('common.enabled') : t('common.disabled')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className={cn('p-2 rounded-lg', user?.phoneVerified ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground')}>
                {user?.phoneVerified ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              </div>
              <div>
                <p className="font-medium text-sm">{t('account.phoneVerified')}</p>
                <p className="text-xs text-muted-foreground">{user?.phoneVerified ? t('common.enabled') : t('common.disabled')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium text-sm">{t('dashboard.accountAge')}</p>
                <p className="text-xs text-muted-foreground">{user?.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '-'}</p>
              </div>
            </div>
          </div>

          <Button variant="outline" asChild className="w-full">
            <Link to="/security">{t('dashboard.improveSecurity')} <ArrowUpRight className="ml-1 h-3 w-3" /></Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [loading, setLoading] = React.useState(true);
  const [stats, setStats] = React.useState({
    activeSessions: 0,
    apiCalls: 0,
    teamMembers: 0,
    storageUsed: '0 MB',
  });
  const [activities, setActivities] = React.useState<ActivityItem[]>([]);
  const [sessions, setSessions] = React.useState<SessionItem[]>([]);

  React.useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Simulate API calls - replace with actual API calls
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setStats({
          activeSessions: 3,
          apiCalls: 12450,
          teamMembers: 5,
          storageUsed: '2.4 GB',
        });

        setActivities([
          { id: '1', type: 'login', description: 'Signed in from Chrome on macOS', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), location: 'San Francisco, US', device: 'MacBook Pro', ip: '192.168.1.1' },
          { id: '2', type: 'passwordChange', description: 'Password changed successfully', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), location: 'San Francisco, US', device: 'MacBook Pro', ip: '192.168.1.1' },
          { id: '3', type: 'mfaEnabled', description: 'Two-factor authentication enabled', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), location: 'San Francisco, US', device: 'MacBook Pro', ip: '192.168.1.1' },
          { id: '4', type: 'deviceAdded', description: 'New device added: iPhone 15', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), location: 'San Francisco, US', device: 'iPhone 15', ip: '192.168.1.2' },
          { id: '5', type: 'login', description: 'Signed in from Safari on iOS', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), location: 'San Francisco, US', device: 'iPhone 15', ip: '192.168.1.2' },
        ]);

        setSessions([
          { id: '1', device: 'MacBook Pro', browser: 'Chrome 120', os: 'macOS Sonoma', location: 'San Francisco, US', ip: '192.168.1.1', current: true, lastActive: new Date().toISOString() },
          { id: '2', device: 'iPhone 15', browser: 'Safari', os: 'iOS 17', location: 'San Francisco, US', ip: '192.168.1.2', current: false, lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
          { id: '3', device: 'Windows PC', browser: 'Firefox 121', os: 'Windows 11', location: 'New York, US', ip: '10.0.0.1', current: false, lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString() },
        ]);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {user?.displayName || user?.username || user?.email?.split('@')[0] || t('common.user')}
          </h1>
          <p className="text-muted-foreground mt-1">{t('dashboard.welcomeDescription')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/profile">
              <User className="mr-2 h-4 w-4" />
              {t('navigation.profile')}
            </Link>
          </Button>
          <Button asChild>
            <Link to="/settings">
              <Settings className="mr-2 h-4 w-4" />
              {t('navigation.settings')}
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={t('dashboard.activeSessions')}
          value={stats.activeSessions}
          change={12}
          icon={<Sessions className="h-5 w-5" />}
          iconColor="bg-primary/10 text-primary"
          href="/sessions"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.apiCalls')}
          value={stats.apiCalls.toLocaleString()}
          change={8}
          icon={<Activity className="h-5 w-5" />}
          iconColor="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.teamMembers')}
          value={stats.teamMembers}
          change={-2}
          icon={<Users className="h-5 w-5" />}
          iconColor="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
          href="/team"
          loading={loading}
        />
        <StatCard
          title={t('dashboard.storageUsed')}
          value={stats.storageUsed}
          change={5}
          icon={<Database className="h-5 w-5" />}
          iconColor="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
          loading={loading}
        />
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <ActivityFeed activities={activities} loading={loading} />
          <ActiveSessions sessions={sessions} loading={loading} />
        </div>
        <div className="space-y-6">
          <AccountStatus user={user} />
          <QuickActions />
        </div>
      </div>
    </div>
  );
}

function Database({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

function MapPin({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function CheckCircle({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function AlertCircle({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}