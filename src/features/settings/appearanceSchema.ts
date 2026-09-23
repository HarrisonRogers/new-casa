import { z } from 'zod';

export const appearanceSchema = z.object({
  theme: z.enum(['system', 'dark', 'light']),
});

export function getAppearanceDefaultValues(
  theme: z.infer<typeof appearanceSchema>['theme'] = 'system',
) {
  return { theme };
}
