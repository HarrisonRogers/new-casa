import * as Sentry from '@sentry/tanstackstart-react';

Sentry.init({
  dsn: 'https://1144831f58dd08286475b188b5cec1ea@o4512089898745856.ingest.us.sentry.io/4512095579144192',
  integrations: [Sentry.replayIntegration()],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});
