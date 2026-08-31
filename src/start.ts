import {
  clerkFrontendApiProxy,
  matchProxyPath,
} from '@clerk/backend/proxy';
import { clerkMiddleware } from '@clerk/tanstack-react-start/server';
import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from '@tanstack/react-start';

const clerkProxyPath = '/__clerk';
const clerkProxyEnabled = process.env.NODE_ENV === 'production';

const clerkProxyMiddleware = createMiddleware().server(
  async ({ request, next }) => {
    if (
      !clerkProxyEnabled ||
      !matchProxyPath(request, { proxyPath: clerkProxyPath })
    ) {
      return next();
    }

    return clerkFrontendApiProxy(request, {
      proxyPath: clerkProxyPath,
      publishableKey: process.env.VITE_CLERK_PUBLISHABLE_KEY,
      secretKey: process.env.CLERK_SECRET_KEY,
    });
  },
);

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
});

export const startInstance = createStart(() => ({
  requestMiddleware: [
    clerkProxyMiddleware,
    csrfMiddleware,
    clerkMiddleware({
      proxyUrl: clerkProxyEnabled ? clerkProxyPath : undefined,
    }),
  ],
}));
