import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { useMutation, useQuery } from 'convex/react';
import { usePostHog } from 'posthog-js/react';
import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';
import type { DesignDetail } from '../../../convex/designs/validators/design';
import { createSubmitErrorMap } from '@/lib/formError';
import {
  refinementFormDefaultValues,
  refinementFormSchema,
} from './refinementFormSchema';

export function useDesignRefinement(
  design: DesignDetail,
  onComplete: () => void,
  isSelectingVersion: boolean,
) {
  const [isOpen, setIsOpen] = useState(false);
  const [submittedJobId, setSubmittedJobId] = useState<Id<'designJobs'>>();
  const posthog = usePostHog();
  const start = useMutation(
    api.designJobs.mutations.startDesignRefinement.start,
  );
  const latest = useQuery(api.designJobs.queries.getLatestRefinement.get, {
    rootDesignId: design.rootDesignId ?? design._id,
  });
  const isRunning =
    latest?.status === 'running' ||
    (submittedJobId !== undefined && latest?._id !== submittedJobId);
  const form = useForm({
    defaultValues: refinementFormDefaultValues,
    validators: {
      onChange: refinementFormSchema,
      onSubmit: refinementFormSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const request = refinementFormSchema.parse(value);
        const jobId = await start({ designId: design._id, ...request });
        posthog.capture('design_refinement_requested');
        setSubmittedJobId(jobId);
      } catch (error) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            error,
            'We could not start this edit. Please try again.',
          ),
        );
      }
    },
  });

  useEffect(() => {
    if (
      latest?._id !== submittedJobId ||
      !latest ||
      latest.status === 'running'
    )
      return;
    setSubmittedJobId(undefined);
    if (latest.status === 'completed') {
      form.reset();
      onComplete();
    }
  }, [latest, submittedJobId, form, onComplete]);

  // Restore a failed request after reopening the conversation, without replacing a draft.
  useEffect(() => {
    if (
      latest?.status === 'failed' &&
      latest.sourceDesignId === design._id &&
      !form.state.isDirty
    ) {
      form.setFieldValue('request', latest.request);
    }
  }, [latest, design._id, form]);

  return { form, isOpen, setIsOpen, isRunning, latest, isSelectingVersion };
}

export type DesignRefinementEditor = ReturnType<typeof useDesignRefinement>;
