import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQuery } from 'convex/react';

import { api } from '../../../../convex/_generated/api';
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
    return null;
  }

  if (activeDesignJobId) {
    return <DesignJobView designJobId={activeDesignJobId} />;
  }

  return <DesignWizard />;
}
