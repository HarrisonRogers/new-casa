import type { DesignCategory } from '../../../shared/designCategory';
import type { Infer } from 'convex/values';

import type { flythroughCameraPathValidator } from '../../schema/roomFlythroughs';

type FlythroughCameraPath = Infer<typeof flythroughCameraPathValidator>;

/** Translates the selected camera path into motion instructions for the model. */
function getCameraDirection(cameraPath: FlythroughCameraPath) {
  switch (cameraPath) {
    case 'glideForward':
      return 'The camera makes a slow, stabilized dolly forward into the center of the space at natural eye level.';
    case 'revealLeft':
      return 'The camera glides slowly forward while gently tracking left, creating restrained, realistic parallax and revealing slightly more of the left side of the space.';
    case 'revealRight':
      return 'The camera glides slowly forward while gently tracking right, creating restrained, realistic parallax and revealing slightly more of the right side of the space.';
  }
}

/** Builds video instructions that preserve the room design during the camera move. */
export function buildFlythroughPrompt(input: {
  category?: DesignCategory;
  cameraPath: FlythroughCameraPath;
  duration: number;
}) {
  const category = input.category ?? 'interior';
  return `Create one continuous, photorealistic ${category}-design flythrough from the supplied space image.
${category === 'exterior' ? 'Keep the camera within the visible outdoor area and on a clear, plausible route. Preserve terrain, boundaries, roads, paving, planting, buildings, vehicles and weather exposure. Keep plants and vehicles still; do not invent hidden areas or change the weather.' : 'Keep the camera inside the visible room. Preserve walls, ceiling, floor, doors, windows and built-ins.'}

Camera move:
${getCameraDirection(input.cameraPath)}

The supplied image is the exact first frame and the immutable source of truth. Reconstruct only the small amount of depth needed for convincing camera parallax.

Hard continuity requirements:
- Preserve the exact space geometry, dimensions, surfaces, existing structures, lighting direction and exposure.
- Preserve every visible object exactly: same identity, shape, material, color, scale, and placement for the full shot.
- Do not add, remove, replace, restyle, morph, or animate any object.
- Keep straight architectural lines stable. Avoid warping, stretching, shimmering, texture drift, and sudden perspective changes.
- No people, pets, text, captions, logos, cuts, transitions, or audio.
- Use a stabilized gimbal feel, subtle natural parallax, a slow pace, and a single take suitable for an design showcase.

Duration: ${input.duration} seconds. Landscape 16:9 composition.`;
}
