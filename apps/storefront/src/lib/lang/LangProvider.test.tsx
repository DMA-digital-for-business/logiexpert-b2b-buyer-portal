import { FormattedMessage } from 'react-intl';
import { buildGlobalStateWith, renderWithProviders, screen, waitFor } from 'tests/test-utils';

import { clearLocaleBundleCache } from './useLocaleBundle';

const TEST_KEY = 'orders.invoice.title';
const SERVICE_VALUE = 'service-translated-text';

function Msg() {
  return <FormattedMessage id={TEST_KEY} />;
}

const withServiceTranslations = {
  translations: { [TEST_KEY]: SERVICE_VALUE },
  fetchedPages: ['global'],
  translationVersion: 1,
  _persist: { version: -1, rehydrated: true },
};

const setHref = (href: string) => {
  Object.defineProperty(window, 'location', { value: { href }, writable: true });
};

describe('LangProvider — service translation inclusion by locale type', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    clearLocaleBundleCache();
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', { value: originalLocation, writable: true });
  });

  it('includes service translations for the default locale', async () => {
    setHref('http://localhost/');
    renderWithProviders(<Msg />, {
      useStoreLocale: true,
      preloadedState: {
        global: buildGlobalStateWith({
          featureFlags: { 'LOCAL-3191.B2B_multi_language': true },
          locales: [{ code: 'en', isDefault: true, fullPath: 'http://localhost/' }],
        }),
        lang: withServiceTranslations,
      },
    });

    await waitFor(() => expect(screen.getByText(SERVICE_VALUE)).toBeVisible());
  });

  it('excludes service translations for a non-default locale that has a static bundle (fr)', async () => {
    setHref('http://localhost/fr');
    renderWithProviders(<Msg />, {
      useStoreLocale: true,
      preloadedState: {
        global: buildGlobalStateWith({
          featureFlags: { 'LOCAL-3191.B2B_multi_language': true },
          locales: [
            { code: 'en', isDefault: true, fullPath: 'http://localhost/' },
            { code: 'fr', isDefault: false, fullPath: 'http://localhost/fr' },
          ],
        }),
        lang: withServiceTranslations,
      },
    });

    await waitFor(() => expect(screen.getByText('Facture')).toBeVisible());
  });

  it('excludes service translations for a regional variant whose base language has a static bundle (fr-CA)', async () => {
    setHref('http://localhost/fr-CA');
    renderWithProviders(<Msg />, {
      useStoreLocale: true,
      preloadedState: {
        global: buildGlobalStateWith({
          featureFlags: { 'LOCAL-3191.B2B_multi_language': true },
          locales: [
            { code: 'en', isDefault: true, fullPath: 'http://localhost/' },
            { code: 'fr-CA', isDefault: false, fullPath: 'http://localhost/fr-CA' },
          ],
        }),
        lang: withServiceTranslations,
      },
    });

    await waitFor(() => expect(screen.getByText('Facture')).toBeVisible());
  });

  it('excludes service translations when en is a non-default locale (fr-default store)', async () => {
    setHref('http://localhost/en');
    renderWithProviders(<Msg />, {
      useStoreLocale: true,
      preloadedState: {
        global: buildGlobalStateWith({
          featureFlags: { 'LOCAL-3191.B2B_multi_language': true },
          locales: [
            { code: 'fr', isDefault: true, fullPath: 'http://localhost/' },
            { code: 'en', isDefault: false, fullPath: 'http://localhost/en' },
          ],
        }),
        lang: withServiceTranslations,
      },
    });

    await waitFor(() => expect(screen.getByText('Invoice')).toBeVisible());
  });

  it('includes service translations for a non-default locale without a static bundle (ro)', async () => {
    setHref('http://localhost/ro');
    renderWithProviders(<Msg />, {
      useStoreLocale: true,
      preloadedState: {
        global: buildGlobalStateWith({
          featureFlags: { 'LOCAL-3191.B2B_multi_language': true },
          locales: [
            { code: 'en', isDefault: true, fullPath: 'http://localhost/' },
            { code: 'ro', isDefault: false, fullPath: 'http://localhost/ro' },
          ],
        }),
        lang: withServiceTranslations,
      },
    });

    await waitFor(() => expect(screen.getByText(SERVICE_VALUE)).toBeVisible());
  });
});
