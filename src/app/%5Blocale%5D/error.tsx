'use client';

import { ErrorPage } from '@/core/pages/ErrorPage';

interface LocaleErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LocaleError({ reset }: LocaleErrorProps) {
  return <ErrorPage statusCode={500} onRetry={reset} />;
}
