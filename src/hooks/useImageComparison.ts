import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import type { KeyboardEvent, PointerEvent } from 'react';

const clampPosition = (value: number) => Math.min(100, Math.max(0, value));

export function useImageComparison() {
  const containerRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [position, setPosition] = useState(50);
  const reduceMotion = useReducedMotion();
  const isInView = useInView(containerRef, { once: true, amount: 0.5 });
  const target = useMotionValue(50);
  const spring = useSpring(target, { stiffness: 400, damping: 32, mass: 0.6 });
  const progress = reduceMotion ? target : spring;
  const dividerPosition = useTransform(
    progress,
    (value) => `${clampPosition(value)}%`,
  );
  const clipPath = useTransform(
    progress,
    (value) => `inset(0 ${100 - clampPosition(value)}% 0 0)`,
  );

  useMotionValueEvent(target, 'change', (value) => {
    setPosition(Math.round(clampPosition(value)));
  });

  const returnToCenter = useCallback(() => {
    target.stop();
    animate(target, 50, {
      delay: 5,
      duration: reduceMotion ? 0 : 1.4,
      ease: 'easeInOut',
    });
  }, [reduceMotion, target]);

  useEffect(() => {
    if (!isInView || reduceMotion || hasInteracted) return;

    const animation = animate(target, [50, 68, 38, 50], {
      duration: 1.8,
      delay: 0.3,
      ease: 'easeInOut',
    });

    return () => animation.stop();
  }, [hasInteracted, isInView, reduceMotion, target]);

  useEffect(() => {
    if (!hasInteracted) return;

    function onOutsidePointerDown(event: globalThis.PointerEvent) {
      const container = containerRef.current;
      if (
        !container ||
        !event.isPrimary ||
        event.button !== 0 ||
        activePointer.current !== null ||
        event.composedPath().includes(container)
      )
        return;

      returnToCenter();
    }

    document.addEventListener('pointerdown', onOutsidePointerDown, true);
    return () => {
      document.removeEventListener('pointerdown', onOutsidePointerDown, true);
      target.stop();
    };
  }, [hasInteracted, returnToCenter, target]);

  function stopIntro() {
    target.stop();
    setHasInteracted(true);
  }

  function updateFromPointer(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width === 0) return;
    target.set(
      clampPosition(((event.clientX - bounds.left) / bounds.width) * 100),
    );
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      activePointer.current !== null
    )
      return;
    stopIntro();
    activePointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
    setIsDragging(true);
    updateFromPointer(event);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (activePointer.current === event.pointerId) updateFromPointer(event);
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    returnToCenter();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 2;
    const positions: Partial<Record<string, number>> = {
      ArrowLeft: target.get() - step,
      ArrowDown: target.get() - step,
      ArrowRight: target.get() + step,
      ArrowUp: target.get() + step,
      Home: 0,
      End: 100,
      PageDown: target.get() - 10,
      PageUp: target.get() + 10,
    };
    const nextPosition = positions[event.key];
    if (nextPosition === undefined) return;
    event.preventDefault();
    stopIntro();
    target.set(clampPosition(nextPosition));
  }

  return {
    containerRef,
    clipPath,
    dividerPosition,
    hasInteracted,
    isDragging,
    position,
    reduceMotion,
    handlers: {
      onFocus: stopIntro,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onLostPointerCapture: onPointerEnd,
    },
  };
}
