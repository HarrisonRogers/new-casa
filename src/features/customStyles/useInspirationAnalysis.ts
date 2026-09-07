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
  userId,
  styleId,
}: {
  userId: Id<'users'>;
  styleId?: Id<'customStyles'>;
}) {
  const analyze = useAction(
    api.customStyles.actions.analyzeInspiration.analyze,
  );
  const [sessionImage, setSessionImage] = useState<SessionImage | null>(null);
  const [phase, setPhase] = useState<'idle' | 'preparing' | 'analysing'>(
    'idle',
  );
  const [error, setError] = useState<string>();
  const [hasSuggestion, setHasSuggestion] = useState(Boolean(styleId));
  const request = useRef(0);
  const busy = useRef(false);
  const localId = styleId ?? 'draft';

  useBlocker({
    shouldBlockFn: () => busy.current,
    enableBeforeUnload: true,
    disabled: phase === 'idle',
  });

  useEffect(() => {
    try {
      setSessionImage(readSessionImage(userId, localId));
    } catch (caught) {
      setError(
        styleErrorMessage(caught, 'Choose your inspiration image again.'),
      );
    }
    return () => {
      request.current++;
      busy.current = false;
    };
  }, [userId, localId]);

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
        image,
        saveKey: sessionImage?.saveKey ?? crypto.randomUUID(),
      };
      writeSessionImage(userId, localId, next);
      setSessionImage(next);
      setHasSuggestion(false);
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
    onSuggestion: (style: CustomStyleContent) => void,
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
        analyze({ imageDataUrl: sessionImage.image, styleId }),
        inspirationAnalysisTimeoutMs + 10_000,
        'Analysis timed out. Your image is still here; try again.',
      );
      if (current !== request.current) return;
      if (result.kind === 'invalid') {
        setError(result.message);
        return;
      }
      onSuggestion(result.style);
      setHasSuggestion(true);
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
    hasSuggestion,
    chooseImage,
    analyzeImage,
  };
}
