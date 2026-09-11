import { useAuth } from '@clerk/tanstack-react-start';
import { useForm } from '@tanstack/react-form-start';
import { useMutation, useQuery } from 'convex/react';
import { LoaderCircle, WandSparkles } from 'lucide-react';
import { api } from '../../../../convex/_generated/api';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/features/dashboard/components/pageHeading';
import { uploadRoomPhoto } from '@/features/designFlow/uploadRoomPhoto';
import { createSubmitErrorMap, getSubmitErrorMessage } from '@/lib/formError';
import {
  sketchRenderDefaultValues,
  sketchRenderSchema,
} from '../sketchRenderSchema';
import { RoomPhotoStep } from '@/features/designFlow/components/roomPhotoStep';
import { ViewpointPicker } from './viewpointPicker';
import { SketchRenderCard } from './sketchRenderCard';

export function SketchRendersPage() {
  const { getToken, sessionClaims } = useAuth();
  const data = useQuery(
    api.sketchRenders.queries.listCurrentUserSketchRenders.list,
    {},
  );
  const { uploadUrl, renders } = data ?? {};
  const start = useMutation(
    api.sketchRenders.mutations.startSketchRender.start,
  );
  const hasActiveRender =
    renders?.some(
      (render) =>
        render.status === 'validating' || render.status === 'rendering',
    ) ?? false;
  const form = useForm({
    defaultValues: sketchRenderDefaultValues,
    validators: { onSubmit: sketchRenderSchema },
    onSubmit: async ({ value, formApi }) => {
      const request = sketchRenderSchema.parse(value);
      try {
        if (!uploadUrl)
          throw new Error('Your account is still loading. Please try again.');
        const token = await getToken(
          sessionClaims?.aud === 'convex' ? {} : { template: 'convex' },
        );
        if (!token) throw new Error('Sign in again to upload your sketch.');
        const originalImageStorageId = await uploadRoomPhoto(
          uploadUrl,
          request.photo,
          token,
        );
        await start({
          request: {
            kind: 'new',
            originalImageStorageId,
            viewpoint: request.viewpoint,
          },
        });
        formApi.reset({ photo: null, viewpoint: request.viewpoint });
      } catch (error) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            error,
            'We could not start your sketch render. Please try again.',
          ),
        );
      }
    },
  });

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <header>
          <PageHeading
            eyebrow="From plan to perspective"
            title="Sketch to render"
          />
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Upload a room sketch or house floor plan and see the space come to
            life. Choose a 3D view from above or step inside at eye level.
          </p>
        </header>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
          className="rounded-3xl border bg-card p-5 shadow-sm sm:p-7"
        >
          <form.Subscribe
            selector={(state) =>
              [
                state.isSubmitting,
                state.values.photo,
                getSubmitErrorMessage(state.errorMap.onSubmit),
              ] as const
            }
          >
            {([isSubmitting, photo, submitError]) => (
              <>
                <fieldset
                  disabled={isSubmitting || hasActiveRender || !renders}
                  className="grid gap-7 lg:grid-cols-[1.15fr_1fr]"
                >
                  <form.Field name="photo">
                    {(field) => (
                      <RoomPhotoStep
                        purpose="sketch"
                        validationStatus="idle"
                        disabled={isSubmitting || hasActiveRender || !renders}
                        photo={field.state.value}
                        onChange={field.handleChange}
                        validationError={
                          field.state.meta.errors
                            .map((error) => error?.message)
                            .filter(Boolean)
                            .join(' ') || undefined
                        }
                      />
                    )}
                  </form.Field>
                  <div className="flex flex-col gap-6 lg:pt-0">
                    <form.Field name="viewpoint">
                      {(field) => (
                        <ViewpointPicker
                          value={field.state.value}
                          onChange={field.handleChange}
                        />
                      )}
                    </form.Field>
                    <div className="rounded-2xl bg-muted/40 p-4 text-sm leading-6 text-muted-foreground">
                      <p className="font-medium text-foreground">
                        Your layout, brought into view
                      </p>
                      <p className="mt-1">
                        An unfurnished architectural render focused on walls,
                        openings and room proportions. For a whole-house
                        interior view, we use the main living space.
                      </p>
                      <p className="mt-2 text-xs">
                        Missing heights and finishes are interpreted by AI.
                      </p>
                    </div>
                    <Button
                      type="submit"
                      className="h-11 rounded-full"
                      disabled={
                        !photo || isSubmitting || hasActiveRender || !uploadUrl
                      }
                    >
                      {isSubmitting ? (
                        <LoaderCircle className="animate-spin" />
                      ) : (
                        <WandSparkles />
                      )}
                      {isSubmitting
                        ? 'Uploading your sketch…'
                        : hasActiveRender
                          ? 'Render in progress…'
                          : 'Create render'}
                    </Button>
                  </div>
                </fieldset>
                {submitError && (
                  <p role="alert" className="mt-4 text-sm text-destructive">
                    {submitError}
                  </p>
                )}
              </>
            )}
          </form.Subscribe>
        </form>
        <section aria-label="Saved sketch renders">
          <h2 className="mb-4 font-heading text-xl font-semibold">
            Your sketch renders
          </h2>
          {!renders ? (
            <p role="status" className="text-sm text-muted-foreground">
              Loading your renders…
            </p>
          ) : renders.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Your renders will appear here. Start with a sketch above.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {renders.map((render) => (
                <SketchRenderCard
                  key={render._id}
                  render={render}
                  hasActiveRender={hasActiveRender}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
