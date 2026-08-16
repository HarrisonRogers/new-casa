import { httpRouter } from 'convex/server';

import {
  finalize,
  storeOriginalImage,
} from './designs/actions/finalizeDesignResult';

const http = httpRouter();

http.route({
  path: '/designs/finalize',
  method: 'POST',
  handler: finalize,
});

http.route({
  path: '/designs/original-image',
  method: 'POST',
  handler: storeOriginalImage,
});

export default http;
