// Frame faces: which face a verb frame wears (planning/lessons-plan.md §15).
//
// The character art comes from the scratch lab, copied into src/vendor/characters/
// by scripts/sync-characters.mjs (never hand-edited). The lab names faces by how
// they look and knows nothing about grammar, so the mapping from a frame to a
// face lives here, on the site's side.
//
// Two separate effects of a framed line:
// - The speech bubble shows the frame's generic face icon, whoever the subject is.
// - The speaker's own face (and saturation) changes only when the speaker is the
//   frame's subject. That waits for the canvas stage; speakerFace() records it.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import { faceIconSVG } from '../vendor/characters/lib/icons.js';

export type Frame = 'go-ahead' | 'get-oneself' | 'end-up';
export const FRAMES: readonly Frame[] = ['go-ahead', 'get-oneself', 'end-up'];
/** A line's `frame:` override: a frame, or 'none' to drop its word's frame. */
export type FrameOverride = Frame | 'none';
/** Who the frame's subject is: the line's speaker (the default) or someone else. */
export type Subject = 'speaker' | 'other';

/** A lab face name (lib/face.js EXPRESSIONS). */
export type FaceName = 'neutral' | 'content' | 'resolute' | 'resigned';
export type FrameFace = { face: FaceName; saturation: number };

/** Frame → face, and the speaker's saturation multiplier while it shows. */
export const FRAME_FACES: Record<Frame, FrameFace> = {
  'go-ahead': { face: 'resolute', saturation: 1.35 },
  'get-oneself': { face: 'content', saturation: 1 },
  'end-up': { face: 'resigned', saturation: 0.5 },
};

/** The look the lessons use for the resolute face (the lab's DEFAULT_LOOK, set here so the site owns it). */
export const LESSON_LOOK = { twinkle: 'one', smile: 'closed' } as const;

/** The generic face icon for a frame's speech bubbles, as an SVG string (drawn by the lab's code). */
export function frameIconSVG(frame: Frame, size = 64): string {
  return faceIconSVG(FRAME_FACES[frame].face, { size, look: LESSON_LOOK });
}

/** The speaker's face for a framed line, or null when their face stays as it is. */
export function speakerFace(frame: Frame | null, subject: Subject = 'speaker'): FrameFace | null {
  return frame && subject === 'speaker' ? FRAME_FACES[frame] : null;
}
