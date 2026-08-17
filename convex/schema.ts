import { defineSchema } from 'convex/server';

import { designJobs } from './schema/designJobs';
import { designs } from './schema/designs';
import { products } from './schema/products';
import { users } from './schema/users';

export default defineSchema({
  designJobs,
  designs,
  products,
  users,
});
