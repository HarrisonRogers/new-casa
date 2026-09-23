import { useForm } from '@tanstack/react-form-start';
import { useMutation } from 'convex/react';
import { usePostHog } from 'posthog-js/react';
import { Images, WandSparkles } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import type { DesignListItem } from '../../../../convex/designs/validators/design';
import type { CurrentUserFlythroughs } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { ButtonLink } from '@/components/ui/link';
import { toast } from '@/components/ui/toast';
import { createSubmitErrorMap, getSubmitErrorMessage } from '@/lib/formError';
import { FlythroughControls } from './flythroughControls';
import { FlythroughDesignPicker } from './flythroughDesignPicker';
import { DesignFlythroughPreview } from './designFlythroughPreview';
import { RoomFlythroughsHeader } from './roomFlythroughsHeader';
import { roomFlythroughFormSchema } from '../roomFlythroughSchema';
import type { RoomFlythroughFormValues } from '../roomFlythroughSchema';

interface RoomFlythroughsPageProps {
  designs: Array<DesignListItem>;
  flythroughs: CurrentUserFlythroughs;
  initialDesignId?: string;
}

export function RoomFlythroughsPage({
  designs,
  flythroughs,
  initialDesignId,
}: RoomFlythroughsPageProps) {
  const availableDesigns = designs.filter((design) => design.imageUrl);
  const { activeFlythrough, previews } = flythroughs;
  const initialDesign =
    availableDesigns.find((design) => design._id === initialDesignId) ??
    availableDesigns.find(
      (design) => design._id === activeFlythrough?.designId,
    ) ??
    availableDesigns[0];
  const startFlythrough = useMutation(
    api.roomFlythroughs.mutations.startFlythrough.start,
  );
  const posthog = usePostHog();
  const defaultValues: RoomFlythroughFormValues = {
    designId: availableDesigns.length > 0 ? String(initialDesign._id) : '',
    cameraPath: 'glideForward',
  };
  const form = useForm({
    defaultValues,
    validators: {
      onChange: roomFlythroughFormSchema,
      onSubmit: roomFlythroughFormSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      const parsedValues = roomFlythroughFormSchema.parse(value);
      const design = availableDesigns.find(
        (item) => item._id === parsedValues.designId,
      );

      if (!design) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            new Error('Choose an available space design.'),
            'Choose an available space design.',
          ),
        );
        return;
      }

      try {
        const flythroughId = await startFlythrough({
          designId: design._id,
          cameraPath: parsedValues.cameraPath,
        });
        posthog.capture('room_flythrough_requested', {
          camera_path: parsedValues.cameraPath,
        });
        toast.add({
          id: `flythrough-started-${flythroughId}`,
          title: 'Flythrough started',
          description:
            'Your video will be saved with this design in My Designs. You can leave this page while it generates.',
          type: 'info',
        });
      } catch (caughtError) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            caughtError,
            'We could not start this flythrough. Please try again.',
          ),
        );
        throw caughtError;
      }
    },
  });

  if (availableDesigns.length === 0) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <RoomFlythroughsHeader />
          <Empty className="min-h-112 rounded-3xl border border-border bg-card shadow-sm">
            <EmptyHeader>
              <EmptyMedia
                className="size-12 rounded-2xl bg-primary/10 text-primary-text"
                variant="icon"
              >
                <Images className="size-5" />
              </EmptyMedia>
              <EmptyTitle className="font-heading text-xl">
                Create a space design first
              </EmptyTitle>
              <EmptyDescription className="max-w-md text-sm leading-6">
                A flythrough starts from one of your finished space designs.
                Once a design is ready, it will appear here automatically.
              </EmptyDescription>
            </EmptyHeader>
            <ButtonLink className="rounded-full" to="/dashboard/new-design">
              <WandSparkles />
              Create a design
            </ButtonLink>
          </Empty>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <form
        className="mx-auto flex w-full max-w-[104rem] flex-col gap-8 px-4 py-7 sm:px-6 sm:py-9 lg:px-8"
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <RoomFlythroughsHeader />

        <form.Field name="designId">
          {(field) => (
            <FlythroughDesignPicker
              designs={availableDesigns}
              onSelect={field.handleChange}
              selectedDesignId={field.state.value}
            />
          )}
        </form.Field>

        <form.Subscribe
          selector={(state) =>
            [
              state.values.designId,
              state.isSubmitting,
              getSubmitErrorMessage(state.errorMap.onSubmit),
            ] as const
          }
        >
          {([designId, isSubmitting, submitError]) => {
            const selectedDesign =
              availableDesigns.find((design) => design._id === designId) ??
              availableDesigns[0];
            return (
              <section
                className="w-full max-w-5xl space-y-4"
                aria-labelledby="flythrough-movement-heading"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-text">
                    Step 2
                  </p>
                  <h2
                    className="mt-1 font-heading text-xl font-semibold"
                    id="flythrough-movement-heading"
                  >
                    Choose your camera movement
                  </h2>
                </div>
                <form.Field name="cameraPath">
                  {(field) => (
                    <DesignFlythroughPreview
                      cameraPath={field.state.value}
                      onCameraPathChange={field.handleChange}
                      design={selectedDesign}
                      preview={previews.find(
                        (preview) => preview.designId === selectedDesign._id,
                      )}
                      isFlythroughRunning={Boolean(activeFlythrough)}
                    />
                  )}
                </form.Field>
                <FlythroughControls
                  isGenerating={Boolean(activeFlythrough)}
                  isSubmitting={isSubmitting}
                  submitError={submitError ?? undefined}
                />
              </section>
            );
          }}
        </form.Subscribe>
      </form>
    </main>
  );
}
