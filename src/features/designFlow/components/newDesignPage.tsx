import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQuery } from 'convex/react';

import { api } from '../../../../convex/_generated/api';
import { Spinner } from '@/components/ui/spinner';
import { DesignJobView } from './designJobView';
import { DesignWizard } from './designWizard';

export function NewDesignPage() {
  const navigate = useNavigate();
  const activeDesignJobId = useQuery(
    api.designJobs.queries.getActiveDesignJob.get,
  );

  useEffect(() => {
    if (!activeDesignJobId) return;

    void navigate({
      to: '/dashboard/new-design/$designJobId',
      params: { designJobId: activeDesignJobId },
      replace: true,
    });
  }, [activeDesignJobId, navigate]);

  if (activeDesignJobId === undefined) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center bg-background">
        <div
          aria-live="polite"
          className="flex items-center gap-3 text-sm text-muted-foreground"
          role="status"
        >
          <Spinner className="size-5" />
          Checking for an active design…
        </div>
      </main>
    );
  }

  if (activeDesignJobId) {
    return <DesignJobView designJobId={activeDesignJobId} />;
  }

  return <DesignWizard />;
}
