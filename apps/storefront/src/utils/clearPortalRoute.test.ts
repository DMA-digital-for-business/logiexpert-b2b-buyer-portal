import { clearPortalRoute } from './clearPortalRoute';

describe('clearPortalRoute', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    [
      '/readers/GD4290-BK/?variantFilter=sanitizable#/quoteDraft',
      '/readers/GD4290-BK/?variantFilter=sanitizable',
    ],
    [
      '/product/?variantFilter=rfid&variantFilter=sanitizable&action=view#/quoteDraft',
      '/product/?variantFilter=rfid&variantFilter=sanitizable',
    ],
    ['/account.php?action=order_status#/orders', '/account.php'],
  ])('keeps only storefront filters from %s', (path, expected) => {
    vi.stubGlobal('location', new URL(path, 'https://store.example'));
    const replace = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});

    clearPortalRoute();

    expect(replace).toHaveBeenCalledWith(null, '', expected);
  });
});
