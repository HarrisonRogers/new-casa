import { httpRouter } from 'convex/server';

import { finalize } from './designs/actions/finalizeDesignResult';

const http = httpRouter();

http.route({
  path: '/designs/finalize',
  method: 'POST',
  handler: finalize,
});

export default http;
