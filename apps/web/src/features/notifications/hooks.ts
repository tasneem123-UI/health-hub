import { useQuery } from '@tanstack/react-query';
import { notificationsService } from './services';
export const useNotifications = () =>
  useQuery({
    queryKey: ['notifications', 'my'],
    queryFn: ({ signal }) => notificationsService.mine(signal),
    refetchInterval: 60_000,
  });
