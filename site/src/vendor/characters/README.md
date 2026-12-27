# Vendored character library (generated: never hand-edit)

Everything in this folder is copied from the scratch lab (`../scratch-explore-characters`) by
`site/scripts/sync-characters.mjs`. `lib/` holds the lab's `lib/*.js` and `icons/`
its `icons/*.svg`, byte for byte. `cast.json` holds the roster characters that
`site/src/lib/stage/cast.ts` names; resync after changing one there. `SOURCE.json` records the lab commit, the copy date
and a sha256 for each file. The site build warns when a file no longer matches its
fingerprint (`site/src/lib/picture-lessons.ts`).

**Resync** (from `site/`): `npm run sync-characters`, or
`node scripts/sync-characters.mjs [labDir] [--allow-dirty]`. The lab path defaults to
`../scratch-explore-characters` from the rickety-yack root; `CHARACTERS_DIR` (relative
to that root) or a path argument (relative to the current directory) overrides it. The
script refuses to copy while the lab's `lib/` or `icons/` have uncommitted changes,
unless `--allow-dirty` is given. `--cast-only` rewrites just `cast.json` from this copy. Files that no longer exist upstream are removed.

**Need a change?** Write a request in the lab; don't patch the copy here. The lab knows
nothing about grammar: the frame → face mapping lives in `site/src/lib/frame-faces.ts`.
The contract is the lab's `lib/README.md`; the plan is `planning/lessons-plan.md` §15.
