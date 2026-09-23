import { httpRouter } from 'convex/server';

import { preflight } from './roomPhotoUploads/actions/preflightRoomPhotoUpload';
import { upload } from './roomPhotoUploads/actions/uploadRoomPhoto';
import { resolve as resolvePrivateMedia } from './media/actions/resolvePrivateMedia';

const http = httpRouter();
http.route({
  path: '/private-media/resolve',
  method: 'POST',
  handler: resolvePrivateMedia,
});
http.route({ path: '/room-photo', method: 'POST', handler: upload });
http.route({ path: '/room-photo', method: 'OPTIONS', handler: preflight });
export default http;
