import { z } from 'zod';

export const designRequestContextSchema = z.object({
  roomImageUrl: z.string().startsWith('data:image/'),
  roomImageMediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  brief: z.string().trim().min(1).max(4000),
  styleName: z.string().trim().min(1).max(100).nullable(),
});

export const renderedDesignSchema = z.object({
  base64: z.string(),
  mediaType: z.string(),
  alt: z.string(),
  prompt: z.string(),
  warnings: z.array(z.string()),
});

export type DesignRequestContext = z.infer<typeof designRequestContextSchema>;
export type RenderedDesign = z.infer<typeof renderedDesignSchema>;

export interface CompletedDesignResult {
  render: RenderedDesign;
}
