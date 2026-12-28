// What a lesson file's `holds:` / `has:` text means: an ice cream, in a cone or a cup.
//
//   cone:mint                 one scoop in a cone
//   cup:mint+mint             two scoops in a cup (flavours bottom-up, up to 3)
//   cone:chocolate*           with sprinkles (they only ever sit on the top scoop)
//   cup:   cone:              empty (the "cup" and "cone" word pictures)
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

export interface Treat { vessel: 'cone' | 'cup'; flavors: string[]; sprinkles: boolean }

/** null when the text isn't a treat. */
export function parseTreat(s: string | undefined | null): Treat | null {
  const m = /^(cone|cup):([a-z+]*)(\*?)$/.exec(s ?? '');
  return m && { vessel: m[1] as Treat['vessel'], flavors: m[2] ? m[2].split('+') : [], sprinkles: !!m[3] };
}
export const treatText = (t: Treat) => `${t.vessel}:${t.flavors.join('+')}${t.sprinkles ? '*' : ''}`;
/** Sprinkles on a scoop: [x, y, turn (deg), colour index], in scoop radii. Shared by the canvas and SVG drawings. */
export const SPRINKLES: [number, number, number, number][] = [
  [-0.55, -0.42, 40, 0], [-0.12, -0.72, -15, 1], [0.38, -0.6, 60, 2], [0.02, -0.28, 100, 3], [-0.36, -0.02, -40, 2], [0.5, -0.12, 10, 0], [0.7, 0.2, 80, 1], [-0.7, 0.16, 20, 3], [0.18, 0.12, -30, 1],
];
export const SPRINKLE_COLOURS = ['#D8545A', '#4E86C4', '#F0B73C', '#58A26A'];
