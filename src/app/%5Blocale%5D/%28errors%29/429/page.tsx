import { ErrorPage } from '@/core/pages/ErrorPage';

export default function Error429Page() {
  return <ErrorPage statusCode={429} />;
}
