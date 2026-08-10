import { defineSchema } from 'convex/server';

import { designs } from './schema/designs';
import { products } from './schema/products';
import { users } from './schema/users';

export default defineSchema({
  designs,
  products,
  users,
});
