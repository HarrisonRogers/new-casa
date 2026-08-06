import { useQuery } from 'convex/react';
import { LoaderCircle } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { DesignPreferencesForm } from './designPreferencesForm';

export function DesignPreferencesSettings() {
  const currentUser = useQuery(api.users.queries.getCurrentUser.get);

  if (currentUser === undefined) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle
          aria-label="Loading design preferences"
          className="size-5 animate-spin text-muted-foreground"
        />
      </div>
    );
  }

  if (currentUser === null) {
    return (
      <div className="p-6 sm:p-8">
        <p className="text-sm text-destructive" role="alert">
          We couldn&apos;t load your design preferences. Please try again.
        </p>
      </div>
    );
  }

  return (
    <DesignPreferencesForm
      key={currentUser._id}
      defaultValues={{
        country: currentUser.country ?? null,
        averageRoomBudget: currentUser.averageRoomBudget ?? null,
        changeFlexibility: currentUser.changeFlexibility ?? null,
      }}
    />
  );
}
