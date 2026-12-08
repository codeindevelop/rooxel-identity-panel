import { Suspense } from 'react';
import { OAuthCallbackView } from '@/modules/auth';
import { SessionLoadingScreen } from '@/routes/guards';

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={<SessionLoadingScreen />}>
      <OAuthCallbackView />
    </Suspense>
  );
}
