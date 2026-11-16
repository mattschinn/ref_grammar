# Plan: Workspace sync + phone capture pipeline

**Status:** exploration captured, nothing built · **Opened:** 2026-07-31 · **Owner:** author (Matt) + Claude

A design for working on Rickety Yak across four workspaces — this laptop (Claude Code), the public GitHub repo, Claude on the web/phone, and Google Drive — without letting any two of them become competing copies of the truth. Part 2 extends it to the case that breaks the text-only assumption: **recording example sentences on the phone**, with notes, transcript, and gloss drafted in the same session, landing as one bundle in the draft inbox.

How to use: tasks are `- [ ]` (todo) / `- [x]` (done). **Nothing here has been author-ratified** — §"Design proposed" is Claude's reasoning, §"Open decisions" is what needs your ruling before building. Move items from the former to a "Decisions locked" section as you rule on them.

---

## Verified facts (checked 2026-07-31)

- `mattschinn/ref_grammar` is **public** (anonymous HEAD → 200). Rendered site live at `https://mattschinn.github.io/ref_grammar` (`site/astro.config.mjs`: site + base `/ref_grammar`).
- Branch `interactive-grammar-site` is pushed and in sync with `origin`; `main` exists at `05664ac`.
- **54 files uncommitted** in the working tree at time of writing — public ground truth is materially behind this laptop. See §"The precondition".
- **The Google Drive connector is wired but unauthorized in Claude Code**: `list_recent_files` → `"Request had insufficient authentication scopes."` A `download_file_content` tool exists (needed for pulling audio), but scopes must be fixed first.
- **`gh` CLI is not installed** on this laptop. Relevant only if GitHub Issues wins as the inbox transport.
- **`site/src/styles/diacritic-typer.css` has no `@media` rules** — the typer is not responsive, so composing load-bearing diacritics on a phone is currently painful.
- `planning/lessons-plan.md` §10 already specifies audio: one file per corpus sentence, **named by example id** (`site/public/audio/examples/E061.mp3`), author recordings *are* the reference pronunciation, missing audio warns at build and never blocks.
- `planning/examples-system-roadmap.md` **H1** ("Add an `audio:` field + asset pipeline; renderers opt in") is **open/unbuilt** — the destination for captured audio does not exist yet.

---

## Design proposed (not yet ruled)

### The core move: three roles, never blurred

Don't make four peers. Every workspace is classified as exactly one of:

| Role | Rule | Who |
|---|---|---|
| **Truth** | Only ever written by a Claude Code session, always via commit | GitHub `main` |
| **View** | Read-only, may be stale, must self-declare its staleness | Pages site, `raw.githubusercontent.com`, Claude web chat |
| **Inbox** | Append-only, never authoritative; losing it loses ideas, never canon | Drive folder *or* GitHub Issues |

The failure this prevents is two writable copies of the same content diverging. Structurally impossible here: the inbox physically cannot hold a document, only a *proposal about* a document.

### This is already your `drafts/` workflow

`drafts/` → `drafts/integrated/` **is** the inbox protocol, already specified in CLAUDE.md with a defined integration procedure. The phone lane should be a new *transport into* `drafts/`, not a new concept. Rigor comes for free because the digest step is already written down.

### The three lanes

**Lane 1 — READ from phone** (available today, zero setup)
- Browsing/recall: the Pages site.
- Precision: `raw.githubusercontent.com/mattschinn/ref_grammar/main/docs/reference/<doc>.md`.
- Orientation: a new **`STATE.md`** at repo root — one fetch giving per-doc versions, in-flight work, open questions, queue status, generation timestamp, **and commit SHA**.
- *Rigor rule:* `STATE.md` carries its SHA, so phone-authored proposals cite the SHA they reasoned against. On drain, a SHA mismatch becomes an explicit "re-check against current canon" flag instead of a silent conflict. This is what makes async write safe.

**Lane 2 — WRITE, high road: Claude Code on web** (`claude.ai/code`)
- Real commits and PRs against the repo from a mobile browser. No invented sync protocol.
- *Rigor rule:* phone sessions branch (`phone/YYYY-MM-DD-slug`) and open a PR; never touch `main`. Laptop merges after review.
- If this works on your plan, it collapses most of the problem and Drive becomes nice-to-have capture rather than infrastructure.

**Lane 3 — WRITE, low road: async queue** (for plain chat, no sandbox)
- Output is a fixed-format proposal (target docs in front matter, body, SHA cited), landing in the inbox.
- Drain: inbox item → `drafts/YYYY-MM-DD-slug.md` → existing integration procedure → archive.

### The precondition

**No Claude Code session ends without commit + push**, WIP commits on a branch included. With 54 files uncommitted, every read lane would show the phone a repo that doesn't reflect what Rickety Yak is, and every proposal generated would be against superseded text. No protocol design fixes this; it is a hard prerequisite for Lanes 1 and 3 being anything but misleading.

---

## Part 2 — Phone capture pipeline (audio + notes + transcript + gloss)

### The one hard constraint

**Claude cannot carry a binary.** Audio and text ride different transports and always will. Therefore: *the blob travels the dumbest possible path, the text travels the Claude path, and a **capture ID** created before either one marries them.* Everything below follows from this.

### Capture ID

`YYYY-MM-DD-NN` — date plus sequence within the day. Collision-free with no coordination between phone and laptop, sortable, short enough to say out loud. Deliberately **not** an `EXXX`: corpus IDs stay serialized in `examples.md` and are minted by the laptop at ingest.

### Slate discipline

Say the capture ID at the head of the recording, then the sentence (2–3 takes), then the English source. Buys two things: the file self-identifies even if a share sheet renames, re-encodes, or strips metadata; and **the recording alone is a complete artifact** — if the text half is lost, a slated take reconstructs it. Ingest trims to the clean take for shipping; raws stay in the inbox and never enter git.

### Audio is authoritative for the form; the transcript is a pointer

Since the author *is* the reference speaker (per `lessons-plan.md` §10), the phone types an approximate/ASCII form marked `[form unverified]`, and the laptop restores real orthography by listening. This routes around the non-responsive diacritic typer, which would otherwise kill the habit by week two.

### Bundle format

Batch per session — N audio files, one text file:

```
2026-07-31-03.m4a          (inbox)
2026-07-31.md              (all of that day's records)
```

Each record mirrors the `examples.md` 9-field schema so ingest is paste-shaped, not a re-authoring:

```markdown
---
capture: 2026-07-31-03
audio: 2026-07-31-03.m4a
against: 79d1e3e          # SHA the phone read canon at
status: provisional
---

- **Conlang:** ...                     [form unverified — audio is authority]
- **IPA:** ...
- **Etymological:** ...
- **Leipzig:** ...
- **Translation:** "..."
- **Tags:** #...
- **Cited from:**
- **Added:** 2026-07-31
- **Notes:** Phone capture. Flags: (a) ... (b) ...

## Capture notes
Why this sentence, what construction it tests, what I was unsure of saying it.
```

Two defenses. The **`Notes:` lettered flags** copy E001's existing convention (first-pass IPA/Leipzig with flagged uncertainty), so provisional phone output looks exactly like provisional laptop output. **`## Capture notes` is separate on purpose** — it's about the session, not the example; it feels too obvious to write down in the moment and is the first thing gone in three weeks. Stripped at ingest.

### Gloss kit (what phone-Claude fetches)

Three small fetches, tractable on mobile:
- `docs/quickref/dictionary-index.md` — exists
- `docs/quickref/gloss-conventions.md` — **does not exist yet**; small (Leipzig abbreviations in use, `|`-chunk alignment rule, 5-layer line format). New quickref-updater output.
- `STATE.md` for the SHA

### Session shape, end to end

1. Record, slated → share sheet → inbox folder. *(The only step that can never be automated.)*
2. Open Claude, paste the canned opener with today's capture IDs.
3. Talk through each sentence — Claude drafts IPA/Etymological/Leipzig, author supplies notes.
4. Claude emits the day's file into the inbox (connector write, or manual paste).
5. Laptop ingest: pull → `drafts/captures/2026-07-31.md` + audio → listen, fix forms, reconcile against `phonology.md`/`orthography.md` → `example-adder` mints `EXXX`, `dictionary-updater` stubs missing words → trim audio to `site/public/audio/examples/EXXX.mp3` → archive to `drafts/integrated/`.

Step 5 is an **ingest orchestrator** — already a named component in `planning/skills-consolidation-plan.md`. Treat this as its first concrete customer rather than a competing new skill.

---

## Open decisions (author ruling wanted)

1. **Is `claude.ai/code` usable from your phone?** If yes, Lane 2 is the design and Lane 3 becomes optional capture. Materially changes everything below it.
2. **Drive vs. GitHub Issues as the inbox.** Hinges on one testable question: *can Claude on the web actually create a file in your Drive?* If yes → Drive (no human copy-paste; note the connector has `create_file` but no update tool, so one immutable file per item — which suits an append-only queue anyway). If no → **Issues is probably better regardless**: same system as truth, threaded, has open/closed state, seconds to file from a phone, machine-readable on drain. Cost: install `gh`.
3. **Scope of `STATE.md`** — whole spec, or lessons/Rickety-Yak-specific? Changes what the one-pager contains.
4. **Do raw takes belong in git?** Proposed: no — raws live in the inbox only; only the trimmed best take enters `site/public/audio/examples/`. Keeps the repo lean but discards alternate takes.
5. **Audio format + naming** for the shipped file. `lessons-plan.md` §10 says `.mp3`; phone recorders typically emit `.m4a`. Implies a convert step at ingest.

## Dependency / sequencing

➡ **Build H1 first.** Until `examples.md` has an `audio:` field and asset pipeline (`examples-system-roadmap.md` H1), captures pile up in `drafts/` with no outlet and get reconciled against a schema that shifts underneath them. H1 is small and already specified ("open-schema record … `audio:` slots in later with zero migration"). Then the inbox drains the day it fills.

Secondary: the Drive connector needs re-auth before the laptop can pull binaries. And `diacritic-typer.css` needs breakpoints only if real phone transcription is ever wanted — the audio-is-authority move makes that optional, not blocking.

---

## Milestones

### W0 — Precondition
- [ ] **W0a.** Adopt commit+push-at-session-end discipline; land the current 54-file working tree.

### W1 — Read lane
- [ ] **W1a.** Define `STATE.md` contents (scope per Open decision 3) and generate the first one.
- [ ] **W1b.** Confirm phone reading works end to end: Pages site, a raw URL, `STATE.md`.

### W2 — Write lanes
- [ ] **W2a.** Test `claude.ai/code` from the phone; rule Open decision 1.
- [ ] **W2b.** Test Drive `create_file` from claude.ai chat; rule Open decision 2.
- [ ] **W2c.** Re-auth the Google Drive connector in Claude Code (`/mcp`) so the laptop can drain, including `download_file_content` for binaries.
- [ ] **W2d.** Write the fixed proposal format for Lane 3 items (front matter: target docs, SHA, capture/proposal id).

### C — Capture pipeline
- [ ] **C0.** Build **H1** (`audio:` field + asset pipeline) in the examples roadmap. *Blocks everything below.*
- [ ] **C1.** Author `docs/quickref/gloss-conventions.md` via quickref-updater.
- [ ] **C2.** Draft the canned phone-session opener (capture IDs, fetch list, output contract) as a keepable file.
- [ ] **C3.** Rule the audio format/convert step and raw-take retention (Open decisions 4–5).
- [ ] **C4.** Pilot: one real recording session, 3–5 sentences, end to end through ingest. Validate before volume.
- [ ] **C5.** Fold ingest into the skills-consolidation **ingest orchestrator**; consider an `example-adder` capture mode.

### S — Automation (after the manual path works)
- [ ] **S1.** `workspace-sync` skill, verb "seal the session": commit, push, regenerate `STATE.md`.
- [ ] **S2.** Same skill, verb "drain the inbox": pull items → `drafts/`, flag SHA mismatches, hand off to integration.

---

## Versioning Notes

- **2026-07-31 — opened.** Captured two linked explorations: (1) four-workspace topology as truth/view/inbox with three lanes and a SHA-citing read discipline; (2) a phone capture pipeline for recorded example sentences, built on the constraint that Claude cannot carry a binary. Verified repo visibility, push state, Drive connector scopes, `gh` absence, typer responsiveness, and the existing audio specs in `lessons-plan.md` §10 / `examples-system-roadmap.md` H1. Nothing author-ratified; five open decisions recorded and H1 identified as the hard prerequisite.
