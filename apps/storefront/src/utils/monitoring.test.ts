import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('sends only portal diagnostics, without the payload, query string or cancellation', async () => {
  vi.stubEnv('VITE_SENTRY_DSN', 'https://public@example.invalid/1');
  const send = vi
    .fn<(url: string, options: RequestInit) => Promise<Response>>()
    .mockResolvedValue(new Response('{}'));
  vi.stubGlobal('fetch', send);
  const { reportFailure } = await import('./monitoring');
  reportFailure(Object.assign(new Error('cancelled'), { name: 'AbortError' }));
  const error = new TypeError('private-payload');
  error.stack =
    'TypeError: private-payload\n    at render (https://merchant.invalid/assets/app.js?token=private-token:4:8)';
  reportFailure(error, 'render');
  reportFailure(error, 'render');
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1));
  const body = String(send.mock.calls[0][1].body);
  expect(body).toContain('Buyer portal exception');
  expect(body).toContain('render');
  expect(body).not.toMatch(/private-payload|private-token|merchant.invalid|cancelled/);
});

it('leaves local builds without a DSN operational', async () => {
  vi.stubEnv('VITE_SENTRY_DSN', '');
  const { loadPortal, reportFailure } = await import('./monitoring');
  reportFailure(new Error('disabled'));
  await expect(loadPortal(async () => 42)).resolves.toBe(42);
});
