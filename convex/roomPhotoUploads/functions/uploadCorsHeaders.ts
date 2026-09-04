// This endpoint uses explicit bearer tokens, never ambient cookies. Allowing
// browser origins does not grant upload access; Convex validates the JWT.
export const uploadCorsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Max-Age': '600',
  'Cache-Control': 'no-store',
};
