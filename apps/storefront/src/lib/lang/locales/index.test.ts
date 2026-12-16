import { createIntl } from 'react-intl';
import { describe, expect, it } from 'vitest';

import { isSupportedLocale, it as italianMessages } from '.';

describe('locales registry', () => {
  it('registers the italian locale bundle', () => {
    expect(italianMessages['orders.invoice.title']).toBe('Fattura');
    expect(isSupportedLocale('it')).toBe(true);
  });

  it('formats the Italian invoice totals with their amounts', () => {
    const intl = createIntl({ locale: 'it', messages: italianMessages });

    expect(intl.formatMessage({ id: 'invoice.openUnpaid' }, { unpaid: '15 €' })).toBe(
      'Aperto: 15 €',
    );
    expect(intl.formatMessage({ id: 'invoice.overdueAmount' }, { overdue: '5 €' })).toBe(
      'In ritardo: 5 €',
    );
  });

  it('supports italian regional variants through bare-language fallback', () => {
    expect(isSupportedLocale('it-IT')).toBe(true);
  });
});
