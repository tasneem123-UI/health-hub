import { it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ServicesPage } from '../features/services/ServicesPage';
import { LocaleProvider } from '../shared/i18n/LocaleProvider';
vi.mock('../features/organizations/Workspace', () => ({
  useWorkspace: () => ({ organizationId: 'org', role: 'ADMIN' }),
}));
it('an empty service list still allows the admin to add a service, then refreshes the list', async () => {
  const items: { _id: string; name: string }[] = [];
  const fetcher = vi.fn(async (_url: string, options?: RequestInit) => {
    if (options?.method === 'POST') {
      items.push({ _id: 'service', name: JSON.parse(String(options.body)).name });
      return Response.json(items[0], { status: 201 });
    }
    return Response.json(items);
  });
  vi.stubGlobal('fetch', fetcher);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <LocaleProvider>
      <QueryClientProvider client={client}>
        <ServicesPage />
      </QueryClientProvider>
    </LocaleProvider>,
  );
  fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'أشعة' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  expect(await screen.findByText('أشعة')).toBeInTheDocument();
  expect(fetcher).toHaveBeenCalledWith(
    '/api/organizations/org/services',
    expect.objectContaining({ method: 'POST', body: JSON.stringify({ name: 'أشعة' }) }),
  );
});
