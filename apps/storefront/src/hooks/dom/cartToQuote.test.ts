import { beforeEach, expect, it, vi } from 'vitest';

import { globalSnackbar } from '@/utils/b3Tip';

import { addProductsFromCartToQuote } from './utils';

const { cart, insert, valid } = vi.hoisted(() => ({
  cart: vi.fn(),
  insert: vi.fn(),
  valid: vi.fn(),
}));

vi.mock('@/shared/service/bc/graphql/cart', () => ({ getCart: cart }));
vi.mock('@/shared/service/b2b', async (original) => ({
  ...(await original<typeof import('@/shared/service/b2b')>()),
  searchProducts: async () => ({ productsSearch: [] }),
}));
vi.mock('@/utils/b3Product/b3Product', async (original) => ({
  ...(await original<typeof import('@/utils/b3Product/b3Product')>()),
  calculateProductsPrice: async (items: unknown[]) => items,
  validProductQty: valid,
  addQuoteDraftProducts: insert,
}));
vi.mock('@/utils/b3Product/shared/config', async (original) => ({
  ...(await original<typeof import('@/utils/b3Product/shared/config')>()),
  conversionProductsList: () => [],
}));
vi.mock('@/utils/b3Tip', async (original) => ({
  ...(await original<typeof import('@/utils/b3Tip')>()),
  globalSnackbar: { success: vi.fn(), warning: vi.fn(), error: vi.fn() },
}));
vi.mock('@/utils/b3Logger', () => ({ default: { error: vi.fn() } }));

const { addToQuoteFromCookie } = addProductsFromCartToQuote((key) => key);
const mockCart = (...skus: string[]) => {
  const physicalItems = skus.map((sku) => ({ sku, productEntityId: 12, quantity: 1 }));
  cart.mockResolvedValue({ data: { site: { cart: { lineItems: { physicalItems } } } } });
};

beforeEach(() => {
  document.body.innerHTML = '';
  vi.clearAllMocks();
  valid.mockReturnValue(true);
});

it('confirms the addition with a draft action after inserting the products', async () => {
  mockCart('A');
  await addToQuoteFromCookie();
  expect(insert).toHaveBeenCalledOnce();
  expect(globalSnackbar.success).toHaveBeenCalledWith('pdp.cartToQuote.success', {
    action: { label: 'global.customStyles.floatingAction', onClick: expect.any(Function) },
  });
});

it('adds an eligible line and warns when another line has no SKU', async () => {
  mockCart('A', '');
  await addToQuoteFromCookie();
  expect(insert).toHaveBeenCalledOnce();
  expect(globalSnackbar.warning).toHaveBeenCalledOnce();
  expect(globalSnackbar.success).not.toHaveBeenCalled();
});

it('does not confirm a rejected quantity', async () => {
  mockCart('A');
  valid.mockReturnValue(false);
  await addToQuoteFromCookie();
  expect(insert).not.toHaveBeenCalled();
  expect(globalSnackbar.success).not.toHaveBeenCalled();
  expect(globalSnackbar.error).toHaveBeenCalledWith('global.notification.maximumPurchaseExceed');
});

it('removes the loader and reports a failed cart fetch', async () => {
  document.body.innerHTML = '<div id="b2b-div-loading"></div>';
  cart.mockRejectedValueOnce(new Error('offline'));
  await addToQuoteFromCookie();
  expect(document.querySelector('#b2b-div-loading')).toBeNull();
  expect(globalSnackbar.error).toHaveBeenCalledWith('pdp.cartToQuote.error.failed');
  expect(globalSnackbar.success).not.toHaveBeenCalled();
});

it('lets the Stencil modal replace the notification on the cart page', async () => {
  document.body.innerHTML = '<main data-cart></main>';
  const show = vi.fn((event: Event) => event.preventDefault());
  document.querySelector('[data-cart]')?.addEventListener('b2b:cart-quote-added', show);
  mockCart('A');
  await addToQuoteFromCookie();
  expect(show).toHaveBeenCalledOnce();
  expect(show.mock.calls[0][0]).toMatchObject({
    detail: {
      message: 'pdp.cartToQuote.success',
      finishLabel: 'global.customStyles.floatingAction',
    },
  });
  expect(globalSnackbar.success).not.toHaveBeenCalled();
});
