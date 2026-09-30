# Photo privacy and deletion (NEW-11)

## Metadata handling

New original uploads pass through `readRoomPhoto` before Convex storage; generated
images (including refinements) pass through `storeImage`. Both use
`stripImageMetadata`. No new packages are required.

- JPEG: remove comments, XMP, IPTC and other application metadata, including
  embedded thumbnails. Rebuild EXIF with only orientation. Preserve JFIF display
  density, ICC colour profiles, Adobe colour-transform information and image data.
  Process every scan so progressive JPEGs cannot retain metadata between scans.
- PNG: retain known rendering/animation chunks, rebuild orientation-only EXIF with
  a fresh CRC, and remove text, timestamps and unknown ancillary chunks.
- WebP: remove XMP and unknown chunks, rebuild orientation-only EXIF, update VP8X
  flags and RIFF lengths, and clean animation frame subchunks too.
- Remove trailing data. Reject incomplete containers rather than storing the
  original as a fallback. Bound segment/chunk processing to 10,000 per container.

Pixel data is not recompressed. Colour and orientation information is deliberately
retained for correct rendering. This is metadata minimisation, not anonymisation
of visible photo content. Existing stored assets are not retroactively rewritten.

Format references: [JPEG](https://www.w3.org/Graphics/JPEG/itu-t81.pdf),
[PNG](https://www.w3.org/TR/png-3/),
[WebP](https://developers.google.com/speed/webp/docs/riff_container).

## Deletion path review

Source review covers these paths; runtime verification steps follow below.

| Asset or record                   | Cleanup path                                                                                                                                                                                                                 |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root generated image              | `deleteDesign.remove` deletes the file and root atomically.                                                                                                                                                                  |
| Original room photo               | `deleteOwnedRoomPhoto` requires matching upload owner and exclusive job claim. Deletion checks both root and job references, deduplicated. The saved conversation ID provides the job identity if the job record is missing. |
| Refinement images and records     | `deleteDesignHistory.remove` drains jobs, versions and media in durable batches of 10. Shared original/source references are not deleted as though they were new uploads.                                                    |
| Saved and in-progress flythroughs | `deleteDesignFlythroughs` drains each version's videos and records before removing that version. Late video results discard uploads when their job no longer exists.                                                         |
| Late generated images             | `finishDesignJob` deletes results for missing/stale jobs or missing refinement roots instead of recreating designs.                                                                                                          |
| Failed initial generation         | `discardFailedDesignJob` deletes the claimed original. Failed refinements preserve their source design image.                                                                                                                |
| Abandoned upload                  | `recordUpload` schedules `removeAbandonedUpload` after one hour; claimed uploads remain tied to their job.                                                                                                                   |

Legacy photos without a `roomPhotoUploads` ownership record are intentionally not
deleted using an old client-supplied storage ID. Such references are not proof of
ownership. Before approving deletion of a legacy account, the operator must
reconcile those IDs against trusted upload records and references from other
accounts, then remove only verified assets. Do not silently assign ownership from
a design's `userId`, or promise that legacy cleanup has completed without this
review. Backups and provider retention are separate from active application storage.

## Account-deletion requests

The user-facing entry is **profile menu → Settings → Delete your account**. It
opens an email to the existing privacy contact, `harrison@newcasaai.com`, with the
subject “Delete my NewCasa AI account”. The address and instructions are also
shown as text for users without a configured mail app and in the privacy policy.
Opening the link sends nothing and deletes nothing automatically.

Operator checklist when fulfilling a request:

1. Verify the requester using their account email; never request a password or token.
2. Prevent further generation during fulfilment and record the verified app user
   and authentication identity before removing either.
3. Delete all design histories through the existing cleanup flow, discard failed
   initial jobs, and reconcile remaining jobs, uploads, flythroughs and legacy assets.
   Wait for scheduled cleanup and in-flight actions to settle; recheck storage IDs.
4. Remove custom styles, preferences, the Convex user record and the Clerk account
   only after media cleanup. Deleting only the Clerk account is insufficient.
5. Confirm completion and explain any retained legal/security records, backup or
   provider retention. Do not promise immediate erasure from systems not verified.

## Verification record and manual checks

Development checks: TypeScript without emit, targeted ESLint, formatting and diff
checks. No build, deployment, new tests or live account/data deletion is part of
this change. End-to-end checks below remain for the user's development deployment.

1. Upload JPEG (including progressive/rotated phone photos), PNG and WebP samples
   containing GPS, camera, date, comments and XMP metadata. Inspect downloaded
   originals with a metadata inspector: only rendering information should remain.
   Check orientation, colour, dimensions, transparency and animation as applicable.
   Inspect a generated image and a refinement through the same download path.
2. Reject truncated or mismatched image containers without storing an upload.
3. Create a design with over 10 refinements, saved flythroughs and an in-flight
   refinement/video. Record associated storage IDs in the development dashboard.
   Delete via a non-root version, let scheduled cleanup and pending actions finish,
   and confirm all owned original/generated/video IDs and records are gone. Confirm
   former media URLs cannot be fetched again. Repeat with the initial job record
   missing but the saved conversation and upload claim intact.
4. Confirm another account cannot delete the design. Confirm a different design's
   files remain. For legacy unverified uploads, expect retention for operator review.
5. Discard a failed initial job and check its original disappears; discard a failed
   refinement and check its source image remains. Check unused uploads after expiry.
6. Open the Settings email link and verify recipient/subject/body; check the visible
   fallback address and privacy-policy instructions. Do not send a real request
   while verifying the UI.
