import { z } from 'zod';

export const flythroughCameraPathSchema = z.enum([
  'glideForward',
  'revealLeft',
  'revealRight',
]);

export const roomFlythroughFormSchema = z.object({
  designId: z.string().min(1, 'Choose a room design.'),
  cameraPath: flythroughCameraPathSchema,
});

export type FlythroughCameraPath = z.infer<typeof flythroughCameraPathSchema>;

export type RoomFlythroughFormValues = z.infer<typeof roomFlythroughFormSchema>;
