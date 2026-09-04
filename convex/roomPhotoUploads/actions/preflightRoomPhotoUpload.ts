import { httpAction } from '../../_generated/server';
import { uploadCorsHeaders } from '../functions/uploadCorsHeaders';

/** Allows the browser's upload preflight; the POST handler enforces authentication. */
export const preflight = httpAction(
  async () =>
    new Response(null, {
      status: 204,
      headers: uploadCorsHeaders,
    }),
);
