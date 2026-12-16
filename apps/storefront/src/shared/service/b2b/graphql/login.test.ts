import { afterEach, describe, expect, it, vi } from 'vitest';

import B3Request from '../../request/b3Fetch';

import { getBCGraphqlToken } from './login';

vi.mock('@/utils/basicConfig', () => ({ platform: 'bigcommerce' }));
vi.mock('../../request/b3Fetch', () => ({ default: { graphqlB2B: vi.fn() } }));

afterEach(() => {
  delete window.B3.setting.storefront_token_url;
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('Storefront token', () => {
  it('uses the same-origin proxy route when configured', async () => {
    window.B3.setting.storefront_token_url = '/api/b2b/storefront-token';
    const fetchToken = vi.fn().mockResolvedValue(Response.json({ token: 'storefront-token' }));
    vi.stubGlobal('fetch', fetchToken);

    await expect(getBCGraphqlToken({})).resolves.toBe('storefront-token');
    expect(fetchToken).toHaveBeenCalledWith(
      new URL(window.B3.setting.storefront_token_url, window.location.origin),
      { method: 'POST', mode: 'same-origin', redirect: 'error' },
    );
    expect(B3Request.graphqlB2B).not.toHaveBeenCalled();
  });

  it('rejects a token endpoint on another origin', async () => {
    window.B3.setting.storefront_token_url = 'https://other.example/api/b2b/storefront-token';
    const fetchToken = vi.fn();
    vi.stubGlobal('fetch', fetchToken);

    await expect(getBCGraphqlToken({})).rejects.toThrow('same-origin');
    expect(fetchToken).not.toHaveBeenCalled();
  });

  it('uses the BigCommerce request when the store does not configure a proxy route', async () => {
    vi.mocked(B3Request.graphqlB2B).mockResolvedValue({ storeFrontToken: { token: 'storefront-token' } });

    await expect(getBCGraphqlToken({})).resolves.toBe('storefront-token');
    expect(B3Request.graphqlB2B).toHaveBeenCalledOnce();
  });
});
