// The lessons' icons: small graphite-and-watercolour stickers, pre-rendered to
// public/lessons/icons/ by scripts/lesson-icons.mjs (drawings: lib/icon-art/).
// Kept free of imports: used at build time and in the client.

export type IconName =
  | 'look' | 'drag' | 'letters' | 'cone' | 'keeper' | 'customer' | 'roots' | 'party'
  | 'sound-on' | 'sound-off' | 'ear' | 'bell' | 'thought' | 'replay' | 'skip' | 'mic'
  | 'thumbs-up' | 'next' | 'back' | 'sections' | 'words' | 'notepad' | 'book';

export const ICON_NAMES: IconName[] = [
  'look', 'drag', 'letters', 'cone', 'keeper', 'customer', 'roots', 'party',
  'sound-on', 'sound-off', 'ear', 'bell', 'thought', 'replay', 'skip', 'mic',
  'thumbs-up', 'next', 'back', 'sections', 'words', 'notepad', 'book',
];

/** A decorative icon; its size comes from CSS (.ry-icon, 1.5em by default). */
export function iconHTML(name: IconName, base: string, cls = ''): string {
  const b = base.endsWith('/') ? base : base + '/';
  return `<img class="ry-icon${cls ? ' ' + cls : ''}" src="${b}lessons/icons/${name}.png" alt="" aria-hidden="true" width="192" height="192" draggable="false">`;
}
