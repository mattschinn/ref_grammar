// /dictionary/entries/index.json — every slug, headword and listed form → its entry's slug.
import type { APIRoute } from 'astro';
import data from '../../../generated/entry-cards.json';

export const GET: APIRoute = () => Response.json(data.forms);
