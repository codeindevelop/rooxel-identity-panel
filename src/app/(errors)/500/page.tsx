import { ErrorPage } from '@/core/pages/ErrorPage';

export default function Error500Page() {
  return <ErrorPage statusCode={500} />;
}
