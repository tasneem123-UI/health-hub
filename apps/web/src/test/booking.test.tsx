import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BookingDialog } from '../features/appointments/BookingDialog';
import { sessionToken } from '../shared/lib/session';
import { LocaleProvider } from '../shared/i18n/LocaleProvider';
const doctor = { _id: 'doctor', organizationId: 'org', name: 'أحمد', specialty: 'قلب' };
const slot = { _id: 'slot', startAt: '2030-01-01T09:00:00Z', endAt: '2030-01-01T09:30:00Z' };
function renderBooking() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <LocaleProvider>
      <QueryClientProvider client={client}>
        <BookingDialog doctor={doctor} onClose={vi.fn()} />
      </QueryClientProvider>
    </LocaleProvider>,
  );
  return client;
}
describe('patient booking through UI → hook → service', () => {
  it('uses the available-slot endpoint, sends the selected scheduleId and refreshes appointment data', async () => {
    sessionToken.set('patient-token');
    let booked = false;
    const fetcher = vi.fn(async (_url: string, options?: RequestInit) => {
      if (options?.method === 'POST') {
        booked = true;
        return Response.json({ _id: 'appointment', status: 'REQUESTED' });
      }
      return Response.json(booked ? [] : [slot]);
    });
    vi.stubGlobal('fetch', fetcher);
    const client = renderBooking();
    client.setQueryData(['appointments', 'my'], []);
    const submit = await screen.findByRole('button', { name: 'Request appointment' });
    // The button arrives only after the available slots load.
    await waitFor(() => expect(screen.getByRole('radio')).toBeInTheDocument());
    expect(submit).toBeDisabled();
    fireEvent.click(screen.getByRole('radio'));
    fireEvent.click(submit);
    expect(await screen.findByText('Booking request sent')).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledWith(
      '/api/organizations/org/doctors/doctor/available',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(fetcher).toHaveBeenCalledWith(
      '/api/appointments',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ scheduleId: 'slot' }),
        headers: expect.objectContaining({ Authorization: 'Bearer patient-token' }),
      }),
    );
    expect(client.getQueryState(['appointments', 'my'])?.isInvalidated).toBe(true);
  });
  it('shows slot conflicts and refreshes availability without a false success state', async () => {
    let conflicted = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, options?: RequestInit) => {
        if (options?.method === 'POST') {
          conflicted = true;
          return Response.json({ message: 'Slot unavailable or already booked' }, { status: 400 });
        }
        return Response.json(conflicted ? [] : [slot]);
      }),
    );
    renderBooking();
    fireEvent.click(await screen.findByRole('radio'));
    fireEvent.click(screen.getByRole('button', { name: 'Request appointment' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This slot is no longer available. Please choose another time.',
    );
    expect(screen.queryByText('Booking request sent')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('radio')).not.toBeInTheDocument());
  });
});
