// A lesson's cover as a small WebP (about a tenth of the PNG that scripts/stage-covers.mjs
// draws): it is the first thing a lesson page shows, so it has to come quickly.
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { coversDir as DIR } from '../../../lib/site-paths';


export const getStaticPaths = () => (existsSync(DIR) ? readdirSync(DIR) : []).filter((f) => f.endsWith('.png')).map((f) => ({ params: { id: f.slice(0, -4) } }));

export const GET: APIRoute = async ({ params }) => {
  const webp = await sharp(path.join(DIR, `${path.basename(params.id!)}.png`)).webp({ quality: 88 }).toBuffer();
  return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'max-age=3600' } });
};
