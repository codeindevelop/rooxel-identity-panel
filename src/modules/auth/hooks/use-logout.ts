'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { performLogout } from '../actions/auth.actions';

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => performLogout(queryClient),
    onSettled: () => {
      router.replace('/signin');
    },
  });
}
