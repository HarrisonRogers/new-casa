import { z } from 'zod';
import { createFileRoute } from '@tanstack/react-router';

import { NewDesignPage } from '@/features/designFlow/components/newDesignPage';

function NewDesign() {
  return <NewDesignPage />;
}

export const Route = createFileRoute('/_authenticated/dashboard/new-design')({
  validateSearch: z.object({ customStyle: z.string().optional() }),
  component: NewDesign,
});
