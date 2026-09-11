import { createFileRoute } from '@tanstack/react-router';
import { SketchRendersPage } from '@/features/sketchRenders/components/sketchRendersPage';

export const Route = createFileRoute(
  '/_authenticated/dashboard/sketch-renders',
)({
  component: SketchRendersPage,
});
