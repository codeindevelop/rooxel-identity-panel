import { Suspense } from 'react';
import { SignUpView } from '@/modules/auth';
import { SessionLoadingScreen } from '@/routes/guards';

export default function SignUpPage() {
  return (
    <Suspense fallback={<SessionLoadingScreen />}>
      <SignUpView />
    </Suspense>
  );
}
