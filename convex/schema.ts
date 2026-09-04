import { defineSchema } from 'convex/server';

import { designJobs } from './schema/designJobs';
import { designs } from './schema/designs';
import { products } from './schema/products';
import { roomFlythroughs } from './schema/roomFlythroughs';
import { roomPhotoUploads } from './schema/roomPhotoUploads';
import { users } from './schema/users';

export default defineSchema({
  designJobs,
  designs,
  products,
  roomFlythroughs,
  roomPhotoUploads,
  users,
});
