// /dictionary/entries/<slug>.json — one dictionary entry, short form (scripts/entry-cards.mjs).
import type { APIRoute } from 'astro';
import data from '../../../generated/entry-cards.json';

export const getStaticPaths = () => (data.cards as { slug: string }[]).map((card) => ({ params: { slug: card.slug }, props: { card } }));
export const GET: APIRoute = ({ props }) => Response.json(props.card);
