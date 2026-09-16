import { z } from 'zod';

const flythroughCameraPathSchema = z.enum([
  'glideForward',
  'revealLeft',
  'revealRight',
]);

export const roomFlythroughFormSchema = z.object({
  designId: z.string().min(1, 'Choose a space design.'),
  cameraPath: flythroughCameraPathSchema,
});

export type FlythroughCameraPath = z.infer<typeof flythroughCameraPathSchema>;

export type RoomFlythroughFormValues = z.infer<typeof roomFlythroughFormSchema>;
