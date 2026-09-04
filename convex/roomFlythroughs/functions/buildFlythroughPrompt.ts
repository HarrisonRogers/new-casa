import type { Infer } from 'convex/values';

import type { flythroughCameraPathValidator } from '../../schema/roomFlythroughs';

type FlythroughCameraPath = Infer<typeof flythroughCameraPathValidator>;

/** Translates the selected camera path into motion instructions for the model. */
function getCameraDirection(cameraPath: FlythroughCameraPath) {
  switch (cameraPath) {
    case 'glideForward':
      return 'The camera makes a slow, stabilized dolly forward into the center of the room at natural eye level.';
    case 'revealLeft':
      return 'The camera glides slowly forward while gently tracking left, creating restrained, realistic parallax and revealing slightly more of the left side of the room.';
    case 'revealRight':
      return 'The camera glides slowly forward while gently tracking right, creating restrained, realistic parallax and revealing slightly more of the right side of the room.';
  }
}

/** Builds video instructions that preserve the room design during the camera move. */
export function buildFlythroughPrompt(input: {
  cameraPath: FlythroughCameraPath;
  duration: number;
}) {
  return `Create one continuous, photorealistic interior-design flythrough from the supplied room image.

Camera move:
${getCameraDirection(input.cameraPath)}

The supplied image is the exact first frame and the immutable source of truth. Reconstruct only the small amount of depth needed for convincing camera parallax.

Hard continuity requirements:
- Preserve the exact room geometry, dimensions, walls, ceiling, floor, doors, windows, built-ins, lighting direction, and exposure.
- Preserve every visible furniture and decor item exactly: same identity, shape, material, color, scale, and placement for the full shot.
- Do not add, remove, replace, restyle, morph, or animate any object.
- Keep straight architectural lines stable. Avoid warping, stretching, shimmering, texture drift, and sudden perspective changes.
- No people, pets, text, captions, logos, cuts, transitions, or audio.
- Use a stabilized gimbal feel, subtle natural parallax, a slow pace, and a single take suitable for an interior-design showcase.

Duration: ${input.duration} seconds. Landscape 16:9 composition.`;
}
