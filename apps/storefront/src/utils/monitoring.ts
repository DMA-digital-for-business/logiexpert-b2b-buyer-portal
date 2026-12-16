import {
  BrowserClient,
  defaultStackParser,
  makeFetchTransport,
  Scope,
  startSpan,
} from '@sentry/react';

// This bundle shares a page with the merchant and other apps. Never install
// global error handlers, intercept requests or replace the host's Sentry client.
const dsn =
  import.meta.env.VITE_SENTRY_DSN ??
  (import.meta.env.PROD && import.meta.env.VITE_SENTRY_ENVIRONMENT
    ? 'https://a4da4fb38cb3072c09c7898d84412454@o4512610641444864.ingest.de.sentry.io/4512610642886736'
    : '');
const scope = new Scope();
if (dsn) {
  const client = new BrowserClient({
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE,
    transport: makeFetchTransport,
    stackParser: defaultStackParser,
    integrations: [],
    tracesSampleRate: 0.05,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    beforeSend(event) {
      // Allow only technical fields. Never forward provider payloads or page URLs.
      return {
        type: event.type,
        event_id: event.event_id,
        timestamp: event.timestamp,
        platform: event.platform,
        environment: event.environment,
        release: event.release,
        level: event.level,
        sdk: event.sdk,
        tags: { operation: event.tags?.operation },
        exception: {
          values: event.exception?.values?.map(({ stacktrace, type }) => ({
            type: ['TypeError', 'SyntaxError', 'RangeError', 'ReferenceError'].includes(type ?? '')
              ? type
              : 'Error',
            value: 'Buyer portal exception',
            stacktrace: {
              frames: stacktrace?.frames?.map(({ filename, lineno, colno, function: fn }) => ({
                filename: filename?.split(/[?#]/)[0].split('/').pop(),
                lineno,
                colno,
                function: fn,
              })),
            },
          })),
        },
      };
    },
  });
  scope.setClient(client);
  client.init();
}

export function reportFailure(reason: unknown, operation = 'storefront') {
  if (!dsn || (reason instanceof Error && reason.name === 'AbortError')) return;
  const local = scope.clone();
  local.setTag('operation', operation);
  local.captureException(reason instanceof Error ? reason : new Error('Buyer portal failure'));
}

export function loadPortal<T>(load: () => Promise<T>) {
  return dsn ? startSpan({ name: 'Buyer portal startup', op: 'ui.load', scope }, load) : load();
}
