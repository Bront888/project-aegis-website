import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import { App } from '../App';

// Regression (16 Nov): newer browsers return a Promise from window.scrollTo.
// An effect written as `() => window.scrollTo(0, 0)` handed that Promise to
// React as a clean-up function and blanked the page on the next navigation.
it('renders the home page when scrollTo returns a Promise', async () => {
  vi.spyOn(window, 'scrollTo').mockImplementation((() => Promise.resolve()) as never);
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response('{"detail":"x"}', { status: 401, headers: { 'content-type': 'application/json' } }));
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  const { unmount } = render(
    <MemoryRouter initialEntries={['/']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(/checked by a pharmacist/i);
  unmount();
  expect(errors.mock.calls.flat().join(' ')).not.toMatch(/must not return anything besides a function/);
});
