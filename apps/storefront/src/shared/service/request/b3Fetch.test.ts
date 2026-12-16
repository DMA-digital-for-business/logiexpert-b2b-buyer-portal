import { afterEach, expect, it, vi } from 'vitest';

import request from './b3Fetch';

vi.mock('@/store', () => ({ store: { getState: () => ({ company: { tokens: {} } }) } }));
vi.mock('@/utils/b3Tip', () => ({}));
vi.mock('@/utils/logoutSession', () => ({}));
vi.mock('@/utils/basicConfig', () => ({ BigCommerceStorefrontAPIBaseURL: '' }));

afterEach(() => {
  vi.unstubAllGlobals();
});

it('propagates network errors while the page is open', async () => {
  const error = new TypeError('Failed to fetch');
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));
  await expect(request.graphqlBC({ query: 'query getCart { site { cart { id } } }' })).rejects.toBe(
    error,
  );
});

it('cancels reads only on final page exit and leaves mutations alone', async () => {
  const fetchMock = vi
    .fn<(url: string, init: RequestInit) => Promise<Response>>()
    .mockImplementation(async () => new Response('{}'));
  vi.stubGlobal('fetch', fetchMock);
  await request.graphqlBC({ query: '\n query getCart { site { cart { id } } }' });
  await request.graphqlBC({ query: 'mutation save { save }' });
  const read = fetchMock.mock.calls[0][1].signal;
  const write = fetchMock.mock.calls[1][1].signal;
  window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
  expect(read?.aborted).toBe(false);
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  const interrupted = request.graphqlBC({ query: 'query getCart { site { cart { id } } }' });
  await Promise.resolve();
  window.dispatchEvent(new PageTransitionEvent('pagehide'));
  await expect(interrupted).rejects.toMatchObject({ name: 'AbortError' });
  expect(read?.aborted).toBe(true);
  expect(write).toBeUndefined();
});
