import { useState } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { useMutation } from 'convex/react';
import { Clapperboard, Images, WandSparkles } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import type { DesignListItem } from '../../../../convex/designs/validators/design';
import type { RoomFlythroughListItem } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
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
import { FlythroughPreview } from './flythroughPreview';
import { RoomFlythroughsHeader } from './roomFlythroughsHeader';
import { roomFlythroughFormSchema } from '../roomFlythroughSchema';
import type { RoomFlythroughFormValues } from '../roomFlythroughSchema';

interface RoomFlythroughsPageProps {
  designs: Array<DesignListItem>;
  flythroughs: Array<RoomFlythroughListItem>;
  initialDesignId?: string;
}

export function RoomFlythroughsPage({
  designs,
  flythroughs,
  initialDesignId,
}: RoomFlythroughsPageProps) {
  const availableDesigns = designs.filter((design) => design.imageUrl);
  const activeFlythrough = flythroughs.find(
    (flythrough) => flythrough.status === 'running',
  );
  const initialDesign =
    availableDesigns.find((design) => design._id === initialDesignId) ??
    availableDesigns.find(
      (design) => design._id === activeFlythrough?.designId,
    ) ??
    availableDesigns[0];
  const startFlythrough = useMutation(
    api.roomFlythroughs.mutations.startFlythrough.start,
  );
  const [startedFlythroughId, setStartedFlythroughId] = useState<string>();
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
            new Error('Choose an available room design.'),
            'Choose an available room design.',
          ),
        );
        return;
      }

      try {
        const flythroughId = await startFlythrough({
          designId: design._id,
          cameraPath: parsedValues.cameraPath,
        });
        setStartedFlythroughId(flythroughId);
        toast.add({
          id: `flythrough-started-${flythroughId}`,
          title: 'Flythrough started',
          description:
            'You can keep this page open while the new viewpoint is generated.',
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
                className="size-12 rounded-2xl bg-primary/10 text-primary"
                variant="icon"
              >
                <Images className="size-5" />
              </EmptyMedia>
              <EmptyTitle className="font-heading text-xl">
                Create a room design first
              </EmptyTitle>
              <EmptyDescription className="max-w-md text-sm leading-6">
                A flythrough starts from one of your finished room designs. Once
                a design is ready, it will appear here automatically.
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
              state.values.cameraPath,
              state.isSubmitting,
              getSubmitErrorMessage(state.errorMap.onSubmit),
            ] as const
          }
        >
          {([designId, cameraPath, isSubmitting, submitError]) => {
            const selectedDesign =
              availableDesigns.find((design) => design._id === designId) ??
              availableDesigns[0];
            const relevantFlythrough =
              flythroughs.find(
                (flythrough) =>
                  flythrough._id === startedFlythroughId &&
                  flythrough.designId === selectedDesign._id,
              ) ??
              flythroughs.find(
                (flythrough) => flythrough.designId === selectedDesign._id,
              );

            return (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.7fr)]">
                <FlythroughPreview
                  cameraPath={cameraPath}
                  designTitle={selectedDesign.title}
                  flythrough={relevantFlythrough}
                  imageAlt={selectedDesign.imageAlt}
                  imageUrl={selectedDesign.imageUrl!}
                />

                <form.Field name="cameraPath">
                  {(field) => (
                    <FlythroughControls
                      cameraPath={field.state.value}
                      isGenerating={Boolean(activeFlythrough)}
                      isSubmitting={isSubmitting}
                      onCameraPathChange={field.handleChange}
                      submitError={submitError ?? undefined}
                    />
                  )}
                </form.Field>
              </div>
            );
          }}
        </form.Subscribe>

        <section className="rounded-2xl border border-border bg-card px-4 py-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Clapperboard className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Designed for realism</h2>
              <p className="mt-1 max-w-3xl text-xs leading-5 text-muted-foreground">
                The generator is told to preserve the exact architecture,
                furniture, materials, colours, lighting, and placement from your
                saved design, adding only the depth needed for the camera move.
              </p>
            </div>
          </div>
        </section>
      </form>
    </main>
  );
}
