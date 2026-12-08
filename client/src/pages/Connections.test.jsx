import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Connections from './Connections';
import { request } from '../api';

vi.mock('../api', () => ({ request: vi.fn() }));

describe('Connections', () => {
  it('shows an incoming request and accepts it', async () => {
    request.mockResolvedValueOnce({ connections: [{ id: 4, direction: 'received', status: 'pending', from_name: 'Aarav Mehta', to_name: 'Maya Iyer' }] })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ connections: [{ id: 4, direction: 'received', status: 'accepted', from_name: 'Aarav Mehta', to_name: 'Maya Iyer' }] });
    render(<MemoryRouter><Connections /></MemoryRouter>);
    expect(await screen.findByText('Aarav Mehta')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /accept/i }));
    await waitFor(() => expect(request).toHaveBeenCalledWith('/connections/4', { method: 'PATCH', body: JSON.stringify({ action: 'accept' }) }));
    expect(await screen.findByText('You are connected')).toBeTruthy();
  });
});
