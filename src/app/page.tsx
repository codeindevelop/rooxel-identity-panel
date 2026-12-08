import { auth } from '@/auth';
import { DEFAULT_LOCALE } from '@/i18n';
import { redirect } from '@/i18n/navigation';

export default async function RootPage() {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user && session.error !== 'RefreshTokenExpired');

  redirect({
    href: isAuthenticated ? '/dashboard' : '/signin',
    locale: DEFAULT_LOCALE,
  });
}
