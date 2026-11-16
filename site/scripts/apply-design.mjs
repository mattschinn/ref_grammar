// apply-design.mjs — regenerate the site's design stylesheets from a preset.
//
//   node site/scripts/apply-design.mjs site/design/presets/<name>.json
//
// Emits (both GENERATED — never hand-edit):
//   site/src/styles/tokens.css   every --cl-* design token + the Starlight bridge
//   site/src/styles/fonts.css    @import for google fonts, @font-face for self-hosted
//
// Zero dependencies. Validates the preset against the schema in site/design/README.md
// and fails loudly on any unknown or missing key, so a typo can't half-style the site.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, basename } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = resolve(HERE, '..');
const STYLES = resolve(SITE, 'src/styles');
const PUBLIC_FONTS = resolve(SITE, 'public/fonts');
const BASE = '/ref_grammar'; // public assets are served under the repo-name base path

const RED = s => `\x1b[31m${s}\x1b[0m`;
const GREEN = s => `\x1b[32m${s}\x1b[0m`;
function die(msg) { console.error(RED('apply-design: ' + msg)); process.exit(1); }

// ---- schema (exact key sets; unknown or missing → fail) ----
const FONT_ROLES = ['body', 'heading', 'ui', 'code', 'conlang', 'etym', 'ipa', 'leipzig', 'translation'];
const TYPE_KEYS = ['sizeBody', 'leadingBody', 'measure', 'scaleConlang', 'scaleEtym', 'scaleIpa',
  'scaleLeipzig', 'scaleTranslation', 'headingWeight', 'headingTracking', 'headingVariant',
  'headingScale', 'headingTransform', 'headingSpaceAbove', 'headingSpaceBelow', 'headingRule'];
const EXAMPLE_KEYS = ['pad', 'radius', 'rule', 'chunkGap'];
const COLS_KEYS = ['count', 'gap', 'rule'];
const THEME_KEYS = ['bg', 'bgNav', 'bgSidebar', 'accent', 'accentHigh', 'accentLow', 'conlangColor',
  'badgeSettled', 'badgeProvisional', 'badgeOpen'];
const FEATURE_KEYS = ['exampleIsland', 'interlinearGrid', 'hoverHighlight', 'colsIslands', 'badges', 'headingRules'];
const TOP_KEYS = ['name', 'description', 'fonts', 'type', 'example', 'cols', 'themes', 'features'];

function checkKeys(obj, allowed, required, where) {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) die(`${where} must be an object`);
  for (const k of Object.keys(obj)) if (!allowed.includes(k)) die(`unknown key "${k}" in ${where}`);
  for (const k of required) if (!(k in obj)) die(`missing key "${k}" in ${where}`);
}

function validate(p) {
  checkKeys(p, TOP_KEYS, TOP_KEYS, 'preset');
  // fonts
  checkKeys(p.fonts, FONT_ROLES, FONT_ROLES, 'fonts');
  for (const role of FONT_ROLES) {
    const f = p.fonts[role];
    if (f === null || typeof f !== 'object' || Array.isArray(f)) die(`fonts.${role} must be an object`);
    if (Object.keys(f).length === 0) continue; // {} = inherit body
    checkKeys(f, ['family', 'source', 'fallbacks'], ['family', 'source'], `fonts.${role}`);
    if (!['google', 'self', 'system'].includes(f.source)) die(`fonts.${role}.source must be google|self|system`);
    if ('fallbacks' in f && !Array.isArray(f.fallbacks)) die(`fonts.${role}.fallbacks must be an array`);
  }
  checkKeys(p.type, TYPE_KEYS, TYPE_KEYS, 'type');
  checkKeys(p.example, EXAMPLE_KEYS, EXAMPLE_KEYS, 'example');
  checkKeys(p.cols, COLS_KEYS, COLS_KEYS, 'cols');
  checkKeys(p.themes, ['dark', 'light'], ['dark', 'light'], 'themes');
  checkKeys(p.themes.dark, THEME_KEYS, THEME_KEYS, 'themes.dark');
  checkKeys(p.themes.light, THEME_KEYS, THEME_KEYS, 'themes.light');
  checkKeys(p.features, FEATURE_KEYS, FEATURE_KEYS, 'features');
}

// ---- font helpers ----
const slug = fam => fam.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// CSS generic keywords must stay UNQUOTED; named families with spaces get quoted.
const GENERICS = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
  'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong']);
const fontName = name => {
  if (/^var\(/.test(name)) return name;
  if (GENERICS.has(name.toLowerCase())) return name;
  return /\s/.test(name) ? `'${name}'` : name;
};

function fontStack(role, fonts) {
  const f = fonts[role];
  if (!f || !f.family) return 'var(--cl-font-body)';
  return [f.family, ...(f.fallbacks || [])].map(fontName).join(', ');
}

// Collect unique families by source across all roles.
function collectFonts(fonts) {
  const google = new Set(), self = new Set();
  for (const role of FONT_ROLES) {
    const f = fonts[role];
    if (!f || !f.family) continue;
    if (f.source === 'google') google.add(f.family);
    else if (f.source === 'self') self.add(f.family);
  }
  return { google: [...google].sort(), self: [...self].sort() };
}

// Google css2 rejects the whole request if any family/variant pair doesn't exist,
// so families whose weight/italic coverage differs from the default axis need
// their own string here. Keep in sync with the sandbox's FONT_AXES.
const DEFAULT_AXIS = 'ital,wght@0,400;0,600;0,700;1,400;1,600';
const FONT_AXES = {
  'DM Sans': 'ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,700',
  'Work Sans': 'ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,600',
  'Public Sans': 'ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,600',
  'Archivo': 'ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,600',
  'Manrope': 'wght@400;600;700;800',
  'Space Grotesk': 'wght@400;600;700',
  'Outfit': 'wght@400;600;700;800;900',
  'Sora': 'wght@400;600;700;800',
  'Archivo Black': 'wght@400',
};
const axisFor = f => FONT_AXES[f] || DEFAULT_AXIS;

const FONT_EXT = { '.woff2': 'woff2', '.woff': 'woff', '.ttf': 'truetype', '.otf': 'opentype' };
function faceBlocksFor(family) {
  const dir = resolve(PUBLIC_FONTS, slug(family));
  if (!existsSync(dir)) {
    die(`self-hosted font "${family}" has no folder.\n` +
      `  expected: ${dir}\n` +
      `  Download the OFL files (e.g. from google-webfonts-helper or the foundry) into that\n` +
      `  folder, or set this role's "source" to "google" while exploring.`);
  }
  const files = readdirSync(dir).filter(f => FONT_EXT[f.slice(f.lastIndexOf('.')).toLowerCase()]).sort();
  if (!files.length) die(`self-hosted font "${family}" folder ${dir} has no font files`);
  return files.map(file => {
    const lower = file.toLowerCase();
    const weight = /bold/.test(lower) ? 'bold' : 'normal';
    const style = /italic|oblique/.test(lower) ? 'italic' : 'normal';
    const fmt = FONT_EXT[file.slice(file.lastIndexOf('.')).toLowerCase()];
    return `@font-face {\n` +
      `  font-family: '${family}';\n` +
      `  src: url('${BASE}/fonts/${slug(family)}/${file}') format('${fmt}');\n` +
      `  font-weight: ${weight};\n  font-style: ${style};\n  font-display: swap;\n}`;
  }).join('\n');
}

function fontsCss(preset, sourceFile) {
  const { google, self } = collectFonts(preset.fonts);
  const lines = [
    `/* GENERATED from ${sourceFile} on ${new Date().toISOString().slice(0, 10)} — do not edit by hand.`,
    `   Edit the preset + re-run site/scripts/apply-design.mjs. */`,
    ``,
  ];
  if (google.length) {
    const fams = google.map(f => `family=${f.replace(/ /g, '+')}:${axisFor(f)}`).join('&');
    lines.push(`@import url('https://fonts.googleapis.com/css2?${fams}&display=swap');`, ``);
  }
  for (const fam of self) lines.push(faceBlocksFor(fam), ``);
  return lines.join('\n').replace(/\n+$/, '\n');
}

// ---- tokens.css ----
function tokensCss(p, sourceFile) {
  const f = p.fonts, t = p.type, ex = p.example, cols = p.cols;
  const mix = (v, pct) => `color-mix(in srgb, var(--cl-accent) ${pct}%, transparent)`;
  const theme = (c, kind) => {
    const isLight = kind === 'light';
    const exPct = isLight ? 5 : 8, hiPct = isLight ? 14 : 22;
    const sel = isLight ? `:root[data-theme='light']` : `:root`;
    const trig = isLight ? '#b14d86' : '#d96bb0';
    const recv = isLight ? '#6aa5d9' : '#8cc0ea';
    let s = `${sel} {\n`;
    s += `  --cl-bg: ${c.bg};          --cl-bg-nav: ${c.bgNav};      --cl-bg-sidebar: ${c.bgSidebar};\n`;
    s += `  --cl-accent: ${c.accent};      --cl-accent-high: ${c.accentHigh};  --cl-accent-low: ${c.accentLow};\n`;
    s += `  --cl-conlang-color: ${c.conlangColor};\n`;
    s += `  --cl-example-bg: ${mix(c.accent, exPct)};\n`;
    s += `  --cl-highlight-bg: ${mix(c.accent, hiPct)};\n`;
    s += `  --cl-badge-settled: ${c.badgeSettled}; --cl-badge-provisional: ${c.badgeProvisional}; --cl-badge-open: ${c.badgeOpen};\n`;
    s += `  --cl-card-bg: var(--cl-bg-nav); --cl-card-border: var(--sl-color-gray-5);\n`;
    s += `  --cl-typer-trigger: ${trig}; --cl-typer-receiver: ${recv};\n`;
    if (!isLight) {
      // Starlight-derived consumer tokens (theme-agnostic; defined once on :root).
      s += `\n  /* consumed by hovercard.css / diacritic-typer.css (Starlight-derived) */\n`;
      s += `  --cl-card-title: var(--sl-color-white);\n`;
      s += `  --cl-card-body: var(--sl-color-gray-2);\n`;
      s += `  --cl-ref-section-border: var(--sl-color-gray-4);\n`;
      s += `  --cl-ui-text: var(--sl-color-text);\n`;
      s += `  --cl-ui-text-accent: var(--sl-color-text-accent, var(--cl-accent));\n`;
      s += `  --cl-ui-muted: var(--sl-color-gray-3);\n`;
      s += `  --cl-code-bg: var(--sl-color-gray-6);\n`;
    }
    s += `}`;
    return s;
  };

  return `/* GENERATED from ${sourceFile} on ${new Date().toISOString().slice(0, 10)} — do not edit by hand.
   Single source of truth for site design. Edit the preset + re-run site/scripts/apply-design.mjs.
   Other stylesheets consume these --cl-* tokens; the bridge at the bottom maps Starlight's
   --sl-* variables onto them. */

:root {
  /* — fonts — */
  --cl-font-body: ${fontStack('body', f)};
  --cl-font-heading: ${fontStack('heading', f)};
  --cl-font-ui: ${fontStack('ui', f)};
  --cl-font-code: ${fontStack('code', f)};
  --cl-font-conlang: ${fontStack('conlang', f)};
  --cl-font-etym: ${fontStack('etym', f)};
  --cl-font-ipa: ${fontStack('ipa', f)};
  --cl-font-leipzig: ${fontStack('leipzig', f)};
  --cl-font-translation: ${fontStack('translation', f)};

  /* — type scale & rhythm — */
  --cl-size-body: ${t.sizeBody};
  --cl-leading-body: ${t.leadingBody};
  --cl-measure: ${t.measure};
  --cl-scale-conlang: ${t.scaleConlang};
  --cl-scale-etym: ${t.scaleEtym};
  --cl-scale-ipa: ${t.scaleIpa};
  --cl-scale-leipzig: ${t.scaleLeipzig};
  --cl-scale-translation: ${t.scaleTranslation};
  --cl-heading-weight: ${t.headingWeight};
  --cl-heading-tracking: ${t.headingTracking};
  --cl-heading-variant: ${t.headingVariant};
  --cl-heading-scale: ${t.headingScale};
  --cl-heading-transform: ${t.headingTransform};
  --cl-heading-space-above: ${t.headingSpaceAbove};
  --cl-heading-space-below: ${t.headingSpaceBelow};
  --cl-heading-rule: ${t.headingRule};

  /* — example block ("island") — */
  --cl-example-pad: ${ex.pad};
  --cl-example-radius: ${ex.radius};
  --cl-example-rule: ${ex.rule};
  --cl-chunk-gap: ${ex.chunkGap};

  /* — columned prose islands — */
  --cl-cols-count: ${cols.count};
  --cl-cols-gap: ${cols.gap};
  --cl-cols-rule: ${cols.rule};

  /* — reserved for figures (D6, gated) — */
  --cl-figure-border: 1px solid var(--cl-accent-low);
  --cl-figure-caption-scale: 0.85;
}

/* — per-theme colors (dark = default, matching Starlight) — */
${theme(p.themes.dark, 'dark')}
${theme(p.themes.light, 'light')}

/* — bridge: Starlight consumes the tokens — */
:root {
  --sl-font: var(--cl-font-body);
  --sl-font-mono: var(--cl-font-code);
  --sl-color-bg: var(--cl-bg); --sl-color-bg-nav: var(--cl-bg-nav); --sl-color-bg-sidebar: var(--cl-bg-sidebar);
  --sl-color-accent: var(--cl-accent); --sl-color-accent-high: var(--cl-accent-high); --sl-color-accent-low: var(--cl-accent-low);
}
`;
}

// ---- main ----
const arg = process.argv[2];
if (!arg) die('usage: node site/scripts/apply-design.mjs <preset.json>');
const presetPath = resolve(process.cwd(), arg);
if (!existsSync(presetPath)) die(`preset not found: ${presetPath}`);

let preset;
try { preset = JSON.parse(readFileSync(presetPath, 'utf8')); }
catch (e) { die(`could not parse ${arg}: ${e.message}`); }

validate(preset);

const relSource = 'site/design/presets/' + basename(presetPath);
writeFileSync(resolve(STYLES, 'tokens.css'), tokensCss(preset, relSource));
writeFileSync(resolve(STYLES, 'fonts.css'), fontsCss(preset, relSource));

console.log(GREEN(`apply-design: wrote tokens.css + fonts.css from ${preset.name} (${relSource}).`));
const { google, self } = collectFonts(preset.fonts);
if (google.length) console.log(`  google (CDN): ${google.join(', ')}`);
if (self.length) console.log(`  self-hosted:  ${self.join(', ')}`);
