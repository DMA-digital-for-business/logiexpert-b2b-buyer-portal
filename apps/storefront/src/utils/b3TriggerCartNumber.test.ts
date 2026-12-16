import { expect, it, vi } from 'vitest';

import { getCart } from '@/shared/service/bc/graphql/cart';
import { store } from '@/store';

import b3TriggerCartNumber from './b3TriggerCartNumber';

vi.mock('@/shared/service/bc/graphql/cart', () => ({ getCart: vi.fn() }));
vi.mock('@/store', () => ({ store: { dispatch: vi.fn() }, setCartNumber: vi.fn() }));
vi.mock('./b3Logger', () => ({ default: { error: vi.fn() } }));

it('keeps the previous count when the cart cannot be read', async () => {
  vi.mocked(getCart).mockRejectedValue(new TypeError('Failed to fetch'));
  await b3TriggerCartNumber();
  expect(store.dispatch).not.toHaveBeenCalled();
});
