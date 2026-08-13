import { defineSchema } from 'convex/server';

import { designs } from './schema/designs';
import { designChats } from './schema/designChats';
import { designJobs } from './schema/designJobs';
import { notifications } from './schema/notifications';
import { products } from './schema/products';
import { roomImages } from './schema/roomImages';
import { users } from './schema/users';

export default defineSchema({
  designChats,
  designJobs,
  designs,
  notifications,
  products,
  roomImages,
  users,
});
