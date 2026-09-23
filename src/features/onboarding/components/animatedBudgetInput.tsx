import { useLayoutEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import { Button } from '@/components/ui/button';
import {
  maximumAverageRoomBudget,
  minimumAverageRoomBudget,
} from '@/features/onboarding/onboardingOptions';
import {
  formatWholeNumber,
  parseWholeNumberInput,
} from '@/lib/formatNumber';
import { cn } from '@/lib/utils';

const budgetPresets = [500, 1_000, 2_500, 5_000];
const maximumBudgetDigits = String(maximumAverageRoomBudget).length;

type AnimatedBudgetInputProps = {
  currencyCode?: string;
  currencySymbol?: string;
  describedBy: string;
  id: string;
  value: number | null;
  onChange: (value: number | null) => void;
};

function cursorAfterDigits(text: string, digitCount: number) {
  if (digitCount === 0) return 0;

  let digitsSeen = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (/\d/.test(text[index]) && ++digitsSeen === digitCount) {
      return index + 1;
    }
  }

  return text.length;
}

export function AnimatedBudgetInput({
  currencyCode = 'USD',
  currencySymbol = '$',
  describedBy,
  id,
  value,
  onChange,
}: AnimatedBudgetInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCursor = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const formattedValue = value === null ? '' : formatWholeNumber(value);
  const displayValue = formattedValue || '0';
  const isInvalid =
    value !== null &&
    (value < minimumAverageRoomBudget || value > maximumAverageRoomBudget);

  useLayoutEffect(() => {
    if (pendingCursor.current === null) return;

    inputRef.current?.setSelectionRange(
      pendingCursor.current,
      pendingCursor.current,
    );
    pendingCursor.current = null;
  }, [formattedValue]);

  return (
    <div>
      <div className="group mx-auto flex w-fit max-w-full flex-col items-center pt-5 pb-2">
        <div className="flex max-w-full items-baseline justify-center gap-1.5 font-sans text-[clamp(2rem,9vw,4.75rem)] leading-[1.2] font-medium tracking-[-0.055em] tabular-nums [font-kerning:none]">
          <span aria-hidden="true" className="font-normal tracking-normal text-primary-text">
            {currencySymbol}
          </span>
          <div className="relative inline-grid min-w-[0.7em] pr-[3px]">
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none flex min-h-[1.2em] whitespace-pre',
                value === null && 'text-muted-foreground/40',
              )}
            >
              {Array.from(displayValue, (character, index) => (
                <span
                  // Keep each place stable so only changed digits animate.
                  key={displayValue.length - index - 1}
                  className="relative inline-block"
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={character}
                      className="inline-block"
                      initial={
                        reduceMotion
                          ? false
                          : { y: '40%', opacity: 0, filter: 'blur(3px)' }
                      }
                      animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { y: '-35%', opacity: 0, filter: 'blur(2px)' }
                      }
                      transition={{
                        duration: reduceMotion ? 0 : 0.24,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {character}
                    </motion.span>
                  </AnimatePresence>
                </span>
              ))}
            </span>
            <input
              ref={inputRef}
              aria-describedby={describedBy}
              aria-invalid={isInvalid}
              autoComplete="off"
              className="absolute inset-0 m-0 h-full w-full min-w-0 appearance-none rounded-none border-0 bg-transparent p-0 pr-[3px] tracking-[inherit] text-transparent [font:inherit] caret-primary outline-none selection:bg-primary/15 selection:text-foreground placeholder:text-transparent"
              id={id}
              inputMode="numeric"
              onChange={(event) => {
                const input = event.currentTarget;
                const raw = input.value;
                const position = input.selectionStart ?? raw.length;
                const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');

                // Whole dollars only; never silently turn pasted cents into dollars.
                if (/[.\-]/.test(raw) || digits.length > maximumBudgetDigits) {
                  input.value = formattedValue;
                  pendingCursor.current = null;
                  return;
                }

                const nextValue = parseWholeNumberInput(digits);
                const nextText =
                  nextValue === null ? '' : formatWholeNumber(nextValue);
                const leftDigits = raw
                  .slice(0, position)
                  .replace(/\D/g, '')
                  .replace(/^0+(?=\d)/, '');
                const cursor = cursorAfterDigits(nextText, leftDigits.length);

                input.value = nextText;
                input.setSelectionRange(cursor, cursor);
                pendingCursor.current = nextValue === value ? null : cursor;
                onChange(nextValue);
              }}
              onKeyDown={(event) => {
                const input = event.currentTarget;
                const start = input.selectionStart;
                if (start === null || start !== input.selectionEnd) return;

                // Delete a digit together with its grouping comma.
                if (
                  event.key === 'Backspace' &&
                  input.value[start - 1] === ','
                ) {
                  input.setSelectionRange(start - 2, start);
                }
                if (event.key === 'Delete' && input.value[start] === ',') {
                  input.setSelectionRange(start, start + 2);
                }
              }}
              placeholder="0"
              spellCheck={false}
              type="text"
              value={formattedValue}
            />
          </div>
        </div>
        <span
          aria-hidden="true"
          className="mt-3 h-0.5 w-12 rounded-full bg-border transition-[width,background-color] duration-300 group-focus-within:w-24 group-focus-within:bg-primary motion-reduce:transition-none"
        />
      </div>

      <div
        aria-label="Suggested room budgets"
        className="mt-5 flex flex-wrap justify-center gap-2"
        role="group"
      >
        {budgetPresets.map((budget) => (
          <Button
            key={budget}
            aria-label={`Set budget to ${currencyCode} ${currencySymbol}${formatWholeNumber(budget)}`}
            aria-pressed={value === budget}
            className={cn(
              'h-9 rounded-full px-3.5 tabular-nums motion-reduce:transition-none',
              value === budget &&
                'border-primary bg-primary/10 text-foreground',
            )}
            onClick={() => {
              pendingCursor.current = null;
              onChange(budget);
            }}
            type="button"
            variant="outline"
          >
            {currencySymbol}{formatWholeNumber(budget)}
          </Button>
        ))}
      </div>
    </div>
  );
}
