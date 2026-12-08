import { Suspense } from 'react';
import { SignInView } from '@/modules/auth';
import { SessionLoadingScreen } from '@/routes/guards';

export default function SignInPage() {
  return (
    <Suspense fallback={<SessionLoadingScreen />}>
      <SignInView />
    </Suspense>
  );
}
