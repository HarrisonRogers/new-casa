import { createFileRoute } from '@tanstack/react-router';
import { servePrivateMedia } from '@/features/media/server/servePrivateMedia.server';

export const Route = createFileRoute(
  '/api/media/$resource/$resourceId/$variant',
)({
  server: {
    handlers: {
      GET: ({ request, params }) => servePrivateMedia(request, params),
      HEAD: ({ request, params }) => servePrivateMedia(request, params),
    },
  },
});
