import { createFileRoute } from '@tanstack/react-router';
import { MoodboardsPage } from '@/features/customStyles/components/moodboardsPage';

export const Route = createFileRoute('/_authenticated/dashboard/moodboards')({
  component: MoodboardsPage,
});
