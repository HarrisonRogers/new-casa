import { createServerFn } from '@tanstack/react-start';
import { auth } from '@clerk/tanstack-react-start/server';

export const getClerkAuth = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { getToken, userId } = await auth();

    return {
      token: await getToken(),
      userId,
    };
  },
);
