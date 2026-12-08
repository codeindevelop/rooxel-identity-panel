import { ErrorPage } from '@/core/pages/ErrorPage';

export default function Error503Page() {
  return <ErrorPage statusCode={503} />;
}
