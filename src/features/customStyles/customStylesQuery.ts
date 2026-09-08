import { convexQuery } from '@convex-dev/react-query';
import { queryOptions } from '@tanstack/react-query';
import { api } from '../../../convex/_generated/api';

export const customStylesQuery = queryOptions(
  convexQuery(api.customStyles.queries.listStyles.list, {}),
);
