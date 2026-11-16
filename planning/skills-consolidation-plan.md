# Plan: Skills Consolidation & Ingestion Front Door

**Status:** active · **Opened:** 2026-07-02 · **Owner:** author (Matt) + Claude

A multi-session plan to de-tangle the skill suite: the specialist skills (`dictionary-updater`, `example-adder`, `quickref-updater`, `ref-grammar-section-draft-and-integrate`, `writing-style`, `spell2ipa`) are individually sound but under-linked — missing propagation edges, stale against the centralized-examples system, duplicated facts that will drift, and no shared answer to "what did this session leave pending?" This plan fixes the edges and adds two new pieces: a **pending-work ledger** and a thin **ingestion orchestrator** (the front door for new data).

The orchestrator milestone here **executes E1 of `planning/examples-system-roadmap.md`** — that roadmap's E1 row points at this plan; task detail lives only here.

How to use: tasks are `- [ ]` (todo) / `- [x]` (done). Keep **Decisions locked** authoritative so later sessions don't relitigate. When a milestone closes, note the date next to its heading.

---

## The diagnosis (why this plan exists)

Surveyed 2026-07-02. What's strong: consistent skeleton (trigger / required reading / ordered steps / "does NOT do"), the flag-don't-edit deferral discipline, one well-specified cross-skill contract (example-adder → dictionary-updater stub mode). The tangle is in the **edges**, not the skills:

1. **Stale against the examples system.** `example-adder` handles dictionary transclusion tokens but not grammar-doc tokens, `§EXXX` mentions, layer-select syntax, or preview regen. The ref-grammar skill's §1.6 still describes the pre-corpus inline four-line example convention.
2. **Missing propagation edges.** No skill flags quickref staleness; `example-adder` has no route to the grammar skill when a sentence exposes an undescribed construction; close-out bookkeeping differs per skill.
3. **No single home for pending work.** WIP items (pending phonology rules, orthography conventions, deferred reconciliations) scatter across changelog lines, versioning notes, and assistant memory. They get lost, re-litigated, or — worse — new ingestion writes canon on top of a topic that's mid-flight.
4. **Duplication that will drift.** Collation order restated in `dictionary-updater`; spell2ipa's divergence list copied into `dictionary-updater` Step 4.0; the Anaconda interpreter path in two skills.
5. **Interactivity doesn't scale.** Per-item approval checkpoints fit the single-entry era; current work is batch-shaped (translation-exercise imports), and both entry skills list "batch mode" as an unbuilt improvement.

---

## Decisions locked

- **Front-door orchestrator, thin.** A new skill (working name: `ingest`) that classifies incoming data, guard-checks it against the pending ledger, dispatches to the specialist skills in order, and runs one unified close-out. **No mega-merge**: the specialists keep their focused SKILL.md files and stay independently invocable. ✔ 2026-07-02
- **Pending-work ledger as SSOT for WIP.** A repo file (`planning/pending-ledger.md`) is the single gathering point for pending/WIP items. Distributed `[Open]` tags **stay in the docs** — the ledger doesn't replace them; it tracks *work in progress* and points at the doc locations. Dual role: **outbox** (skills append flags at close-out) and **guard** (ingestion checks new material against WIP items before writing grammar/entries on a pending topic). Dedicated sessions (phonology, orthography, quickref) consume and check off their buckets. ✔ 2026-07-02
- **Quickref policy: offer, don't auto-run.** The orchestrator's close-out detects when `dictionary.md`, `phonology.md §4`, or `orthography.md §2–4` changed and offers to run `quickref-updater`; if declined, appends a staleness flag to the ledger. ✔ 2026-07-02
- **Batch mode is first-class.** Single-entry is now the rare case. Batch contract: one up-front plan approval (what's coming, how conflicts will be handled), mechanical per-item processing with conflicts *parked* rather than stopped-on, one final review of everything written + everything parked. Modeled on the B2 draft-import bar (examples roadmap, Decisions locked). ✔ 2026-07-02
- **De-dup policy: point, don't restate.** Where a fact's canonical home is a doc section, skill text carries a pointer (`dictionary.md §2` for collation, spell2ipa's own SKILL.md for divergences) — the required-reading step already loads the doc, so restating buys nothing and drifts. Facts with no doc home get exactly **one** home: machine facts (interpreter path) go in `CLAUDE.md` (loaded every session); procedural facts (stub template) stay in exactly one skill, referenced by name from others. This is judged sufficient — no shared-constants file needed. ✔ 2026-07-02
- **Skills stay version-free** and carry the "if project files changed since this skill was written, the files win" hedge (added where missing). Exception: `spell2ipa` keeps its `orthography.md v3` pin — appropriate for a deterministic converter that must be re-validated on orthography changes. ✔ 2026-07-02

---

## Current focus

➡ **Nothing started.** Recommended order: **L1** (ledger — everything else appends to it) → **R** (refresh stale skills) → **B** (batch mode) → **O** (orchestrator) → **V** (validation run). D (de-dup) can ride along with whichever skill is being edited anyway.

---

## Milestone L — Pending-work ledger

The highest-leverage single change: one place where pending items live.

- [ ] **L1. Create `planning/pending-ledger.md`.** Sections (buckets) per consuming session type: *Phonology*, *Orthography*, *Dictionary reconciliation*, *Grammar/reference*, *Quickref staleness*, *Other*. Each item: one line — date raised, what, where it surfaced (doc §), what unblocks it. Header states the dual outbox/guard role and the rule that `[Open]` tags in docs are the distributed markers while this file is the WIP gathering point.
- [ ] **L2. Migrate scattered pending items.** Seed the ledger from: the pending-phonology bucket (5 data-gathering items + 4 deferred, per phonology v2.4 era notes), the 3 pending orthography conventions (dotless ı, stress-grave on iiy, circumflex-in-headwords), B12 concord follow-ups (phonology rule + 6 dictionary corrections), spell2ipa's open decisions 2–3 (ŕ/ę values, `oe` sequence), the sound-changes label task pointer, and a sweep of `dictionary.md §5` changelog + versioning notes for live `[Open: …]` flags not yet gathered. Each ledger line points back at its doc location; nothing is moved out of the docs.
- [ ] **L3. Wire the outbox.** Add a short close-out step to `dictionary-updater`, `example-adder`, and the ref-grammar skill: flags raised this session are appended to the ledger (replacing/augmenting the current changelog-only convention — changelog lines stay, the ledger line is additional). `quickref-updater` gets the inverse: on rebuild, clear the quickref-staleness bucket.
- [ ] **L4. Wire the guard.** Add to `example-adder` and the ref-grammar skill's required reading: check the ledger; if incoming material touches a WIP item (e.g., a sentence leaning on the unsettled negation system), surface the collision and default to parking rather than writing canon. (The orchestrator formalizes this in O1; this task gives the specialists the same protection when invoked directly.)

## Milestone R — Refresh stale skills (deferred maintenance from examples-roadmap Milestone A)

- [ ] **R1. `example-adder` → corpus reality.** Add: grammar-doc transclusion targets (a new example may be linked into `verbal-system.md`/`ideophones.md`/`language_reference.md` sections, not just dictionary entries), the `§EXXX` inline-mention convention, layer-select syntax (`| dictionary`, `| -gesture`, whitelist), preview regeneration (`node site/scripts/sync-previews.mjs` after token insertion), and the current corpus state (E-IDs now well past the E019 the skill era assumed — read §5 for the high-water mark, which the skill already says; verify no other stale counts). Add a step: if the example illustrates a grammar point with no home section, flag to the ledger (grammar bucket) rather than drafting prose.
- [ ] **R2. Ref-grammar skill §1.6 → corpus-first examples.** Rewrite the example convention: grammatical claims are exampled via E-IDs — cite an existing corpus example (token + preview) or create one through `example-adder`; the four-line inline format survives only as the *rendering* the token produces. `[Lexicon: …]` flags route to the ledger. Update §B.7's propagation checklist to emit ledger lines.
- [ ] **R3. Hedge sweep.** Confirm every skill carries the "project files win over skill text" line (`quickref-updater` and `writing-style` currently lack it); add where missing.

## Milestone D — De-duplication (apply the point-don't-restate policy)

Ride-along tasks — do each while its skill is open for R/B edits.

- [ ] **D1. Collation order:** `dictionary-updater` Step 7.1 keeps the *warning* that collation is non-vanilla but replaces the letter-list restatement with a pointer to `dictionary.md §2`.
- [ ] **D2. spell2ipa divergences:** `dictionary-updater` Step 4.0 keeps the *instruction* (discount documented divergences before flagging) but points to the spell2ipa SKILL.md divergence list instead of restating it.
- [ ] **D3. Interpreter path:** add the Anaconda path fact to `CLAUDE.md` (one line, e.g. under Conventions or a small Tooling note); reduce the two skill mentions to "run with the interpreter noted in CLAUDE.md."

## Milestone B — Batch mode (needs nothing; feeds O)

- [ ] **B1. `example-adder` batch mode.** New invocation mode alongside the interactive default: accept a set of sentences; up-front plan (count, sources, conflict policy) approved once; per-item processing runs without checkpoints — collisions, missing words, and guard hits are **parked** into a session worklist instead of blocking; single end-of-batch review presents everything written, everything parked, and proposed stub creations as one batch decision. Encode the B2 draft-import bar (provisional tagging, source pointers, never overwrite canon) as the batch default for draft-sourced material.
- [ ] **B2. `dictionary-updater` batch stub mode.** Stub mode already exists per-word; extend to accept a *list* of stubs in one call (one collation-ordered insertion pass, one changelog block), so an example batch doesn't produce N sequential stub invocations.

## Milestone O — Ingestion orchestrator (executes examples-roadmap E1; needs L, B; R strongly preferred first)

- [ ] **O1. Draft the `ingest` skill.** Thin by design — it owns routing and close-out, zero specialist procedure. Steps: (1) **Classify** the incoming data: example sentence(s) / bare word(s) / grammar observation / sound-change or spelling pressure / mixed. (2) **Guard**: check against `planning/pending-ledger.md`; collisions with WIP items are surfaced and parked by default. (3) **Dispatch** in dependency order — examples → `example-adder` (batch mode when >1); new words → `dictionary-updater` (stub or full per user intent); grammar gaps → *flag* to ledger (drafting stays a deliberate `ref-grammar-…` session, per the existing deferral discipline); phonology/orthography pressure → ledger flags. (4) **Close out**: one unified summary (written / parked / flagged), ledger appended, quickref-staleness check with an offer to run `quickref-updater`. Frontmatter triggers: "let's enter data," "ingest this," "here's new material," and similar.
- [ ] **O2. Register.** Add `ingest` to the CLAUDE.md skills table; check off examples-roadmap E1 with a pointer here; note in `example-adder`/`dictionary-updater` that they are dispatch targets (their solo triggers unchanged).

## Milestone V — Validation run (needs O; = examples-roadmap F1 material)

- [ ] **V1. Run a real batch through the front door.** Candidate inputs: the un-surveyed B2 sources (`translation_exercise_1/`, `poetics.md`) or the author's next offline-written set. Success criteria: no per-item checkpoint stalls; every conflict parked not lost; ledger and changelogs consistent at the end; quickref offer fired. Fold lessons back into the skill texts before calling the plan done.

---

## Dependency map

```
L1 ─ L2 ─┬─ L3, L4          (ledger first; everything appends to it)
         ├─ R1, R2, R3      (refresh; D1–D3 ride along)
         ├─ B1 ─ B2         (batch)
         └────────── O1 ─ O2 ─ V1
```

## Session log

- 2026-07-02 — Plan opened after a full survey of the six skills. Diagnosis and seven high-level decisions ratified by the author (orchestrator shape, ledger, quickref offer, batch-first, point-don't-restate de-dup, skill refresh scope, version-free + hedge). No implementation yet.
