import type {
  ComponentProps,
  HTMLAttributes,
  ReactNode,
  SVGProps,
} from 'react';
import {
  Children,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { Variants } from 'motion/react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type StepperButtonProps = Omit<
  ComponentProps<typeof Button>,
  'children' | 'onClick'
>;

type StepperProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  initialStep?: number;
  onStepChange?: (step: number) => void;
  onStepContinue?: (step: number) => boolean | void | Promise<boolean | void>;
  onFinalStepCompleted?: () => boolean | void | Promise<boolean | void>;
  canContinue?: (step: number) => boolean;
  stepCircleContainerClassName?: string;
  stepContainerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;
  footerActionsClassName?: string;
  backButtonProps?: StepperButtonProps;
  nextButtonProps?: StepperButtonProps;
  backButtonText?: string;
  nextButtonText?: string;
  completeButtonText?: string;
  disableStepIndicators?: boolean;
  renderStepIndicator?: (props: {
    step: number;
    currentStep: number;
    onStepClick: (clicked: number) => void;
  }) => ReactNode;
};

export default function Stepper({
  children,
  initialStep = 1,
  onStepChange = () => {},
  onStepContinue = () => true,
  onFinalStepCompleted = () => {},
  canContinue = () => true,
  stepCircleContainerClassName,
  stepContainerClassName,
  contentClassName,
  footerClassName,
  footerActionsClassName,
  backButtonProps = {},
  nextButtonProps = {},
  backButtonText = 'Back',
  nextButtonText = 'Continue',
  completeButtonText = 'Complete',
  disableStepIndicators = false,
  renderStepIndicator,
  className,
  ...rest
}: StepperProps) {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [direction, setDirection] = useState(0);
  const [isContinuing, setIsContinuing] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const isContinuingRef = useRef(false);
  const steps = Children.toArray(children);
  const totalSteps = steps.length;
  const isCompleted = currentStep > totalSteps;
  const isLastStep = currentStep === totalSteps;
  const {
    className: backButtonClassName,
    disabled: isBackButtonDisabled,
    ...backButtonRest
  } = backButtonProps;
  const {
    className: nextButtonClassName,
    disabled: isNextButtonDisabled,
    ...nextButtonRest
  } = nextButtonProps;

  const updateStep = (newStep: number) => {
    setCurrentStep(newStep);

    if (newStep <= totalSteps) {
      onStepChange(newStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setDirection(-1);
      updateStep(currentStep - 1);
    }
  };

  const handleNext = async () => {
    if (isLastStep || !canContinue(currentStep) || isContinuingRef.current) {
      return;
    }

    isContinuingRef.current = true;
    setIsContinuing(true);

    try {
      const shouldContinue = await onStepContinue(currentStep);

      if (shouldContinue === false) {
        return;
      }

      setDirection(1);
      updateStep(currentStep + 1);
    } finally {
      isContinuingRef.current = false;
      setIsContinuing(false);
    }
  };

  const handleComplete = async () => {
    if (!canContinue(currentStep)) {
      return;
    }

    setIsCompleting(true);

    try {
      const shouldComplete = await onFinalStepCompleted();

      if (shouldComplete === false) {
        return;
      }

      setDirection(1);
      setCurrentStep(totalSteps + 1);
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div
      className={cn(
        'flex w-full flex-1 flex-col items-center justify-center',
        className,
      )}
      {...rest}
    >
      <div
        className={cn(
          'mx-auto w-full max-w-2xl rounded-2xl border border-border bg-card shadow-sm',
          stepCircleContainerClassName,
        )}
      >
        <div
          className={cn(
            'flex w-full items-center p-5 sm:p-6',
            stepContainerClassName,
          )}
        >
          {steps.map((_, index) => {
            const stepNumber = index + 1;
            const isNotLastStep = index < totalSteps - 1;

            return (
              <div className="contents" key={stepNumber}>
                {renderStepIndicator ? (
                  renderStepIndicator({
                    step: stepNumber,
                    currentStep,
                    onStepClick: (clicked) => {
                      if (disableStepIndicators) {
                        return;
                      }

                      setDirection(clicked > currentStep ? 1 : -1);
                      updateStep(clicked);
                    },
                  })
                ) : (
                  <StepIndicator
                    step={stepNumber}
                    disableStepIndicators={disableStepIndicators}
                    currentStep={currentStep}
                    onClickStep={(clicked) => {
                      setDirection(clicked > currentStep ? 1 : -1);
                      updateStep(clicked);
                    }}
                  />
                )}
                {isNotLastStep ? (
                  <StepConnector isComplete={currentStep > stepNumber} />
                ) : null}
              </div>
            );
          })}
        </div>

        <StepContentWrapper
          isCompleted={isCompleted}
          currentStep={currentStep}
          direction={direction}
          className={contentClassName}
        >
          {steps[currentStep - 1]}
        </StepContentWrapper>

        {!isCompleted ? (
          <div className={cn('px-5 pb-5 sm:px-8 sm:pb-8', footerClassName)}>
            <div
              className={cn(
                'mt-8 flex gap-3',
                currentStep === 1 ? 'justify-end' : 'justify-between',
                footerActionsClassName,
              )}
            >
              {currentStep !== 1 ? (
                <Button
                  {...backButtonRest}
                  className={backButtonClassName}
                  disabled={
                    isBackButtonDisabled || isContinuing || isCompleting
                  }
                  onClick={handleBack}
                  size="lg"
                  type="button"
                  variant="ghost"
                >
                  <ArrowLeft />
                  {backButtonText}
                </Button>
              ) : null}
              <Button
                {...nextButtonRest}
                className={cn('min-w-32', nextButtonClassName)}
                disabled={
                  isNextButtonDisabled ||
                  isContinuing ||
                  isCompleting ||
                  !canContinue(currentStep)
                }
                onClick={() =>
                  void (isLastStep ? handleComplete() : handleNext())
                }
                size="lg"
                type="button"
              >
                {isContinuing || isCompleting ? (
                  <LoaderCircle className="animate-spin" />
                ) : isLastStep ? (
                  <Check />
                ) : (
                  <ArrowRight />
                )}
                {isLastStep ? completeButtonText : nextButtonText}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

type StepContentWrapperProps = {
  isCompleted: boolean;
  currentStep: number;
  direction: number;
  children: ReactNode;
  className?: string;
};

function StepContentWrapper({
  isCompleted,
  currentStep,
  direction,
  children,
  className,
}: StepContentWrapperProps) {
  const [parentHeight, setParentHeight] = useState(0);
  const [hasCompletedInitialMeasure, setHasCompletedInitialMeasure] =
    useState(false);
  const hasMeasuredRef = useRef(false);
  const frameRef = useRef<number | null>(null);

  const handleHeightReady = useCallback((height: number) => {
    setParentHeight(height);

    if (hasMeasuredRef.current) return;

    hasMeasuredRef.current = true;
    frameRef.current = window.requestAnimationFrame(() => {
      setHasCompletedInitialMeasure(true);
      frameRef.current = null;
    });
  }, []);

  useLayoutEffect(
    () => () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    },
    [],
  );

  return (
    <motion.div
      animate={{ height: isCompleted ? 0 : parentHeight }}
      className={className}
      style={{ position: 'relative', overflow: 'hidden' }}
      transition={
        hasCompletedInitialMeasure
          ? { type: 'spring', duration: 0.4 }
          : { duration: 0 }
      }
    >
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        {!isCompleted ? (
          <SlideTransition
            key={currentStep}
            direction={direction}
            onHeightReady={handleHeightReady}
          >
            {children}
          </SlideTransition>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

type SlideTransitionProps = {
  children: ReactNode;
  direction: number;
  onHeightReady: (height: number) => void;
};

function SlideTransition({
  children,
  direction,
  onHeightReady,
}: SlideTransitionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const updateHeight = () => onHeightReady(container.offsetHeight);
    updateHeight();

    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, [onHeightReady]);

  return (
    <motion.div
      ref={containerRef}
      animate="center"
      custom={direction}
      exit="exit"
      initial="enter"
      style={{ position: 'absolute', inset: '0 0 auto' }}
      transition={{ duration: 0.35 }}
      variants={stepVariants}
    >
      {children}
    </motion.div>
  );
}

const stepVariants: Variants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? '-100%' : '100%',
    opacity: 0,
  }),
  center: {
    x: '0%',
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? '50%' : '-50%',
    opacity: 0,
  }),
};

export function Step({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('px-5 pb-2 sm:px-6', className)}>{children}</div>;
}

type StepIndicatorProps = {
  step: number;
  currentStep: number;
  onClickStep: (clicked: number) => void;
  disableStepIndicators?: boolean;
};

function StepIndicator({
  step,
  currentStep,
  onClickStep,
  disableStepIndicators = false,
}: StepIndicatorProps) {
  const status =
    currentStep === step
      ? 'active'
      : currentStep < step
        ? 'inactive'
        : 'complete';

  return (
    <motion.div
      animate={status}
      initial={false}
      variants={{
        inactive: { scale: 1 },
        active: { scale: 1.08 },
        complete: { scale: 1 },
      }}
    >
      <Button
        aria-disabled={disableStepIndicators}
        aria-current={status === 'active' ? 'step' : undefined}
        aria-label={`Step ${step}${status === 'complete' ? ', complete' : ''}`}
        className={cn(
          'rounded-full border',
          status === 'inactive' &&
            'border-border bg-muted text-muted-foreground',
          status === 'active' &&
            'border-primary bg-primary text-primary-foreground',
          status === 'complete' &&
            'border-primary bg-primary text-primary-foreground',
          disableStepIndicators && 'cursor-default',
        )}
        onClick={() => {
          if (!disableStepIndicators) {
            onClickStep(step);
          }
        }}
        size="icon"
        tabIndex={disableStepIndicators ? -1 : 0}
        type="button"
        variant="ghost"
      >
        {status === 'complete' ? (
          <CheckIcon className="size-4" />
        ) : (
          <span className="text-xs">{step}</span>
        )}
      </Button>
    </motion.div>
  );
}

function StepConnector({ isComplete }: { isComplete: boolean }) {
  return (
    <div className="relative mx-2 h-0.5 flex-1 overflow-hidden rounded-full bg-muted">
      <motion.div
        animate={{ scaleX: isComplete ? 1 : 0 }}
        className="absolute inset-0 origin-left bg-primary"
        initial={false}
        transition={{ duration: 0.3 }}
      />
    </div>
  );
}

function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <motion.path
        animate={{ pathLength: 1 }}
        d="M5 13l4 4L19 7"
        initial={{ pathLength: 0 }}
        strokeLinecap="round"
        strokeLinejoin="round"
        transition={{
          delay: 0.1,
          type: 'tween',
          ease: 'easeOut',
          duration: 0.3,
        }}
      />
    </svg>
  );
}
