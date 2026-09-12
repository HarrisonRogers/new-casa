import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/features/legal/components/legalPage';
import { termsConditions } from '@/features/legal/termsConditions';

export const Route = createFileRoute('/terms')({
  head: () => ({
    meta: [
      { title: 'Terms & Conditions | NewCasa AI' },
      { name: 'description', content: termsConditions.description },
    ],
  }),
  component: () => <LegalPage policy={termsConditions} />,
});
