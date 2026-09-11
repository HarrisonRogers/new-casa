import { defineSchema } from 'convex/server';

import { customStyles } from './schema/customStyles';
import { designJobs } from './schema/designJobs';
import { designs } from './schema/designs';
import { products } from './schema/products';
import { roomFlythroughs } from './schema/roomFlythroughs';
import { roomPhotoUploads } from './schema/roomPhotoUploads';
import { sketchRenders } from './schema/sketchRenders';
import { users } from './schema/users';

export default defineSchema({
  customStyles,
  designJobs,
  designs,
  products,
  roomFlythroughs,
  roomPhotoUploads,
  sketchRenders,
  users,
});
