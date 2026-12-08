import { Suspense } from 'react';
import { VerifyEmailView } from '@/modules/auth';
import { SessionLoadingScreen } from '@/routes/guards';

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<SessionLoadingScreen />}>
      <VerifyEmailView />
    </Suspense>
  );
}
