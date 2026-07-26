import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export type CodeBlockProps = ComponentProps<'pre'> & {
  code: string;
  language?: string;
};

export function CodeBlock({
  code,
  language,
  className,
  ...props
}: CodeBlockProps) {
  return (
    <pre
      className={cn(
        'max-h-80 overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-xs',
        className,
      )}
      {...props}
    >
      <code data-language={language}>{code}</code>
    </pre>
  );
}
