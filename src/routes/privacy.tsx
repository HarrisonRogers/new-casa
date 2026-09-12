import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/features/legal/components/legalPage';
import { privacyPolicy } from '@/features/legal/privacyPolicy';

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy Policy | NewCasa AI' },
      { name: 'description', content: privacyPolicy.description },
    ],
  }),
  component: () => <LegalPage policy={privacyPolicy} />,
});
