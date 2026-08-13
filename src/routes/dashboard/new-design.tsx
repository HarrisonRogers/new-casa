import { useEffect, useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation } from 'convex/react';
import { LoaderCircle } from 'lucide-react';
import { nanoid } from 'nanoid';

import { api } from '../../../convex/_generated/api';

export const Route = createFileRoute('/dashboard/new-design')({
  component: NewDesign,
});

function NewDesign() {
  const navigate = useNavigate();
  const createDesignChat = useMutation(
    api.designChats.mutations.createDesignChat.create,
  );
  const [creationKey] = useState(() => nanoid());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    void createDesignChat({ creationKey })
      .then((designChatId) => {
        if (!isCurrent) return;
        return navigate({
          to: '/dashboard/designs/$designChatId',
          params: { designChatId },
          replace: true,
        });
      })
      .catch((caughtError: unknown) => {
        if (!isCurrent) return;
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'The design chat could not be created.',
        );
      });

    return () => {
      isCurrent = false;
    };
  }, [createDesignChat, creationKey, navigate]);

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center gap-2 text-sm text-muted-foreground">
      {error ? (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      ) : (
        <>
          <LoaderCircle className="size-4 animate-spin" />
          Creating design chat…
        </>
      )}
    </div>
  );
}
