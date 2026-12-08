import { ErrorPage } from '@/core/pages/ErrorPage';

export default function NotFound() {
  return <ErrorPage statusCode={404} />;
}
