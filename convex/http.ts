import { httpRouter } from 'convex/server';

import { preflight } from './roomPhotoUploads/actions/preflightRoomPhotoUpload';
import { upload } from './roomPhotoUploads/actions/uploadRoomPhoto';

const http = httpRouter();
http.route({ path: '/room-photo', method: 'POST', handler: upload });
http.route({ path: '/room-photo', method: 'OPTIONS', handler: preflight });
export default http;
