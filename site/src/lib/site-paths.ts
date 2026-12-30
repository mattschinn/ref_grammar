// Where site/public/ is on disk, for the build-time "does this file exist?" checks
// (author audio, lesson pictures, word photos).
//
// `new URL('../../public/', import.meta.url)` is right while the module runs from
// src/lib/ (astro dev), but at `astro build` the module is bundled into a chunk
// elsewhere, so that path points nowhere and every file looks missing. Fall back
// to the project root, which is the working directory under `npm run build`.

import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const candidates = [
  fileURLToPath(new URL('../../public/', import.meta.url)),
  path.join(process.cwd(), 'public'),
  path.join(process.cwd(), 'site', 'public'),
];

/** Absolute path of site/public/, with a trailing separator. */
export const publicDir =
  (candidates.find((p) => existsSync(path.join(p, 'favicon.svg'))) ?? candidates[0]).replace(/[\\/]?$/, path.sep);

/** Absolute path of site/covers/: the lessons' cover pictures at full size, not published. */
export const coversDir = path.join(path.dirname(publicDir.replace(/[\\/]$/, '')), 'covers') + path.sep;
