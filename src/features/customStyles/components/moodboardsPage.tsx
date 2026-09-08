import { useNavigate } from '@tanstack/react-router';
import { PageHeading } from '@/features/dashboard/components/pageHeading';
import { CustomStyleLibrary } from './customStyleLibrary';

export function MoodboardsPage() {
  const navigate = useNavigate();
  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background p-4 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <PageHeading eyebrow="Your inspiration library" title="Moodboards" />
        <CustomStyleLibrary
          onUse={(style) =>
            void navigate({
              to: '/dashboard/new-design',
              search: { customStyle: style._id },
            })
          }
        />
      </div>
    </main>
  );
}
