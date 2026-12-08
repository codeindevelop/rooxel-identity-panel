import { MFASetupView } from '@/modules/auth';
import { ProtectedRoute } from '@/routes/guards';

export default function MFASetupPage() {
  return (
    <ProtectedRoute>
      <MFASetupView />
    </ProtectedRoute>
  );
}
