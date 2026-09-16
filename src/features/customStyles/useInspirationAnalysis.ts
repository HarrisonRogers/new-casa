import type { DesignCategory } from '../../../shared/designCategory';
import { getDesignCategory } from '../../../shared/designCategory';
import { withTimeout } from '@/lib/withTimeout';
import { useEffect, useRef, useState } from 'react';
import { useBlocker } from '@tanstack/react-router';
import { useAction } from 'convex/react';
import { ConvexError } from 'convex/values';
import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';
import { inspirationAnalysisTimeoutMs } from '../../../shared/customStyle';
import type { CustomStyleContent } from '../../../shared/customStyle';
import {
  prepareInspirationImage,
  readSessionImage,
  writeSessionImage,
} from './sessionImage';
import type { SessionImage } from './sessionImage';

export function styleErrorMessage(error: unknown, fallback: string) {
  return error instanceof ConvexError && typeof error.data === 'string'
    ? error.data
    : error instanceof Error
      ? error.message
      : fallback;
}

export function useInspirationAnalysis({
  category,
  userId,
}: {
  category?: DesignCategory;
  userId: Id<'users'>;
}) {
  const analyze = useAction(
    api.customStyles.actions.analyzeInspiration.analyze,
  );
  const [sessionImage, setSessionImage] = useState<SessionImage | null>(null);
  const [phase, setPhase] = useState<'idle' | 'preparing' | 'analysing'>(
    'idle',
  );
  const [error, setError] = useState<string>();
  const request = useRef(0);
  const busy = useRef(false);

  useBlocker({
    shouldBlockFn: () => busy.current,
    enableBeforeUnload: true,
    disabled: phase === 'idle',
  });

  useEffect(() => {
    try {
      const draft = readSessionImage(userId, 'draft');
      setSessionImage(
        draft &&
          getDesignCategory(
            draft.completedStyle?.category ?? draft.category,
          ) === getDesignCategory(category)
          ? draft
          : null,
      );
    } catch (caught) {
      setError(
        styleErrorMessage(caught, 'Choose your inspiration image again.'),
      );
    }
    return () => {
      request.current++;
      busy.current = false;
    };
  }, [userId, category]);

  async function chooseImage(file: File) {
    if (busy.current) return;
    busy.current = true;
    const current = ++request.current;
    setPhase('preparing');
    setError(undefined);
    try {
      const image = await withTimeout(
        prepareInspirationImage(file),
        15_000,
        'Preparing this image took too long. Choose a smaller image and try again.',
      );
      if (current !== request.current) return;
      const next = {
        category,
        image,
        saveKey: crypto.randomUUID(),
      };
      writeSessionImage(userId, 'draft', next);
      setSessionImage(next);
    } catch (caught) {
      if (current === request.current)
        setError(styleErrorMessage(caught, 'Choose another image.'));
    } finally {
      if (current === request.current) {
        busy.current = false;
        setPhase('idle');
      }
    }
  }

  async function analyzeImage(
    onSuggestion: (style: CustomStyleContent) => void | Promise<void>,
  ) {
    if (busy.current || !sessionImage) return;
    busy.current = true;
    const current = ++request.current;
    setPhase('analysing');
    setError(undefined);
    try {
      // A local deadline also covers connection loss before the server starts.
      // Late results are never applied or saved after timeout/unmount.
      const result = await withTimeout(
        analyze({ imageDataUrl: sessionImage.image, category }),
        inspirationAnalysisTimeoutMs + 10_000,
        'Analysis timed out. Your image is still here; try again.',
      );
      if (current !== request.current) return;
      if (result.kind === 'invalid') {
        setError(result.message);
        return;
      }
      await onSuggestion(result.style);
    } catch (caught) {
      if (current === request.current)
        setError(styleErrorMessage(caught, 'Analysis failed. Try again.'));
    } finally {
      if (current === request.current) {
        busy.current = false;
        setPhase('idle');
      }
    }
  }

  return {
    sessionImage,
    phase,
    error,
    chooseImage,
    analyzeImage,
  };
}
