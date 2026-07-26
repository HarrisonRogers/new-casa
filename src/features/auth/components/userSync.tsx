import { useUser } from '@clerk/tanstack-react-start';
import { useEffect } from 'react';
import { useMutation } from 'convex/react';

import { api } from '../../../../convex/_generated/api';

export function UserSync() {
  const { isLoaded, user } = useUser();
  const syncCurrentUser = useMutation(api.users.mutations.syncCurrentUser.sync);
  const email = user?.primaryEmailAddress?.emailAddress;
  const name = user?.fullName ?? user?.username ?? undefined;
  const imageUrl = user?.imageUrl;

  useEffect(() => {
    if (!isLoaded || !user) {
      return;
    }

    void syncCurrentUser({
      email,
      imageUrl,
      name,
    }).catch((error: unknown) => {
      console.error('Unable to sync the authenticated user with Convex', error);
    });
  }, [email, imageUrl, isLoaded, name, syncCurrentUser, user]);

  return null;
}
