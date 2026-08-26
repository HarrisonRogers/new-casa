import { defineSchema } from 'convex/server';

import { designJobs } from './schema/designJobs';
import { designVotes } from './schema/designVotes';
import { designs } from './schema/designs';
import { products } from './schema/products';
import { users } from './schema/users';

export default defineSchema({
  designJobs,
  designVotes,
  designs,
  products,
  users,
});
