export const maxRoomImageBytes = 12 * 1024 * 1024;

export const allowedRoomImageMediaTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type RoomImageMediaType = (typeof allowedRoomImageMediaTypes)[number];
