// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import remarkConlang from './src/plugins/remark-conlang.mjs';
import devSearch from './src/plugins/dev-search.mjs';

// Inline client scripts so they ship on every page without a separate request or
// base-path juggling. Order matters: diacritics.js defines window.Diacritics,
// which search-diacritics.js consumes, so it must come first.
const inlineScript = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const headJS = [
  inlineScript('./src/scripts/diacritics.js'),
  inlineScript('./src/scripts/hovercard.js'),
  inlineScript('./src/scripts/search-diacritics.js'),
  inlineScript('./src/scripts/hear.js'),
].join('\n;\n');

// Project Pages deploy at https://mattschinn.github.io/ref_grammar/.
// base must match the repo name; site is the user/org Pages origin.
export default defineConfig({
	site: 'https://mattschinn.github.io',
	base: '/ref_grammar',
	// the toolbar floats over the lessons' tiles and takes their clicks
	devToolbar: { enabled: false },
	markdown: {
		remarkPlugins: [remarkConlang],
	},
	integrations: [
		devSearch(), // the search box under `astro dev`; does nothing in a build
		starlight({
			title: 'Conlang Reference Grammar',
			// fonts.css (webfont @import + Brill @font-face) and tokens.css (the design
			// SSOT) load first so faces are declared and tokens defined before consumers.
			customCss: [
				'./src/styles/fonts.css',
				'./src/styles/tokens.css',
				'./src/styles/site-theme.css',
				'./src/styles/hovercard.css',
				'./src/styles/entry-audio.css',
				'./src/styles/diacritic-typer.css',
				'./src/styles/diacritic-popup.css',
				'./src/styles/lessons.css',
				'./src/styles/picture-lessons.css',
				'./src/styles/explore.css',
			],
			// the button that folds the sidebar away (its state is set before first paint, below)
			components: { SiteTitle: './src/components/SiteTitle.astro' },
			head: [
				{ tag: 'script', content: "{let o;try{o=localStorage.getItem('ry-nav')==='open'}catch{}document.documentElement.dataset.nav=o?'open':'closed'}" },
				{ tag: 'script', content: headJS },
			],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/mattschinn/ref_grammar' },
			],
			sidebar: [
				{ label: 'Wander', items: [{ label: 'A word at a time', link: '/explore/' }] },
				{ label: 'Learn', items: [{ label: 'Lessons', link: '/lessons/' }, { label: 'Ch. 1: The ice cream shop', link: '/lessons/chapter-1/' }] },
				{ label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
				{ label: 'Dictionary', items: [{ autogenerate: { directory: 'dictionary' } }] },
				{ label: 'Quick reference', items: [{ autogenerate: { directory: 'quickref' } }] },
				{ label: 'Tools', items: [{ autogenerate: { directory: 'tools' } }] },
			],
		}),
	],
});
