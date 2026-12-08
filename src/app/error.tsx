'use client';

import { ErrorPage } from '@/core/pages/ErrorPage';

interface RootErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootError({ reset }: RootErrorProps) {
  return <ErrorPage statusCode={500} onRetry={reset} />;
}
