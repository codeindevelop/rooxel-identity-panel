import { Suspense } from 'react';
import { ResetPasswordView } from '@/modules/auth';
import { SessionLoadingScreen } from '@/routes/guards';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<SessionLoadingScreen />}>
      <ResetPasswordView />
    </Suspense>
  );
}
