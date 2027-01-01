import { api } from '../../shared/lib/api';
export interface Notification {
  _id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}
export const notificationsService = {
  mine: (signal?: AbortSignal) => api<Notification[]>('/notifications/my', { signal }),
};
