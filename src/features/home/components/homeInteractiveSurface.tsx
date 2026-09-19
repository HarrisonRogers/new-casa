import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';

import { cn } from '@/lib/utils';

// Inspired by React Bits' Spotlight Card and Tilted Card. Motion values keep
// pointer effects out of React's render cycle; touch and reduced motion stay still.
export function HomeInteractiveSurface({
  children,
  className,
  tilt = false,
}: {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(0, { stiffness: 180, damping: 25 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 25 });
  const opacity = useSpring(0, { stiffness: 180, damping: 25 });
  const background = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, rgba(134, 239, 194, 0.12), transparent 75%)`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = event.clientX - bounds.left;
    const offsetY = event.clientY - bounds.top;
    x.set(offsetX);
    y.set(offsetY);
    opacity.set(1);
    if (tilt) {
      rotateX.set((0.5 - offsetY / bounds.height) * 5);
      rotateY.set((offsetX / bounds.width - 0.5) * 5);
    }
  }

  function reset() {
    opacity.set(0);
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      style={{
        rotateX: reducedMotion ? 0 : rotateX,
        rotateY: reducedMotion ? 0 : rotateY,
        transformPerspective: 1000,
      }}
      className={cn('relative isolate overflow-hidden', className)}
    >
      {children}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{ background, opacity: reducedMotion ? 0 : opacity }}
      />
    </motion.div>
  );
}
