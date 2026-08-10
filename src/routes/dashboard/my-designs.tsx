import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/dashboard/my-designs')({
  component: MyDesigns,
});

function MyDesigns() {
  return <main>my designs</main>;
}
