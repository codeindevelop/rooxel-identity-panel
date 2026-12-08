import { ErrorPage } from '@/core/pages/ErrorPage';

export default function LocaleNotFoundPage() {
  return <ErrorPage statusCode={404} />;
}
