import { useMutation, useQuery } from '@tanstack/react-query';
import { authService } from './services';
export const useLogin = () => useMutation({ mutationFn: authService.login });
export const useRegister = () => useMutation({ mutationFn: authService.register });
export const useSession = (token: string | null) =>
  useQuery({
    queryKey: ['session'],
    queryFn: ({ signal }) => authService.me(signal),
    enabled: !!token,
  });
