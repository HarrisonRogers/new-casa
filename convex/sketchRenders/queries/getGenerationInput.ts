import { v } from 'convex/values';
import { internalQuery } from '../../_generated/server';
import schema from '../../schema';

export const get = internalQuery({
  args: { sketchRenderId: v.id('sketchRenders') },
  returns: v.union(schema.doc('sketchRenders'), v.null()),
  handler: (ctx, args) => ctx.db.get('sketchRenders', args.sketchRenderId),
});
