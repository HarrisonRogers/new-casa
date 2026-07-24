import { useEffect } from 'react';
import { useMutation } from 'convex/react';

import { api } from '../../../../convex/_generated/api';

export function UserSync() {
  const syncCurrentUser = useMutation(api.users.mutations.syncCurrentUser.sync);

  useEffect(() => {
    void syncCurrentUser({}).catch((error: unknown) => {
      console.error('Unable to sync the authenticated user with Convex', error);
    });
  }, [syncCurrentUser]);

  return null;
}
