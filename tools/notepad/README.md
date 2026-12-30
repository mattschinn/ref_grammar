# Notepad

A Markdown notepad for writing with diacritics and IPA: translation exercises, Claude prompts, notes. It is a single page (`index.html`) plus its fonts and has no install or build step. It is separate from `tools/workbench/`, which stays the grammar and dictionary editor.

**Open it:** double-click `index.html` in Chrome or Edge. Those are the only browsers that let a local page save files in place. In other browsers, Save downloads a copy instead.

## Files

- **Open** (Ctrl+O) opens one or more `.md` or `.txt` files in tabs. **Save** (Ctrl+S) writes back to the same file. **Save as** is Ctrl+Shift+S.
- **Folder** opens a folder as a vault. Its Markdown and text files show in the left pane, `[[wiki links]]` and relative links open the linked note, and **+ Note** creates a new note.
- The left pane has two views, picked by the two icons at its top (hover one for its name). **Folder** is the vault. **Outline** lists the current note's headings. Click one to go there. The heading whose section is on screen is highlighted as you scroll.
- **Untitled** notes are kept in the browser until you save them. Open tabs, and any unsaved edits, come back when you reopen the page. After a restart the browser asks for one click before it will touch your files again.
- Files keep their line endings (Windows CRLF or LF) and any byte-order mark.

## Typing marks

The notepad has two keyboard layouts, switched the way an operating system switches input languages. In **English** every key types what is printed on it. In **Dialect** the mark keys below put marks on the letter before. **Tap Right Alt** (or press Ctrl+;) to switch. The status bar shows the current layout; click it to switch too. In Dialect the cursor takes the accent colour.

The mark keys work as in the workbench: type the letter, then a bare key. The keys are letters the conlang never writes, so there is no Alt and no Shift.

| Key | Mark | |
|---|---|---|
| `f` | acute, the tune (pitch accent or stress); also a syllabic n, and an r with the pitch on it | é ẃ ǫ́ ń ŕ |
| `j` | ogonek, the nose (nasal vowel or glide) | ǫ ę į w̨ |
| `v` | diaeresis on o, dot on r | oö ṙ |
| `.` | between two letters, the interpunct | s·h r·r |

A different key on the same side replaces the mark there (ṙ then `f` gives ŕ), and the two sides stack (ą then `f` gives ą́). The same key twice takes the mark off and types the letter and the key (`a f f` gives *af*). Pressing **Backspace** straight after gives back the keys you typed. The spelling no longer uses ä, so no key makes it; one already in a text stays as it is, and the Symbols view still has the diaeresis.

**IPA keys.** In the Dialect layout, inside `/slashes/`, `'` `,` `:` type ˈ ˌ ː; `~` `0` `_` put the nasal, voiceless and syllabic marks on the letter before; and `=` after a letter steps through its IPA look-alikes (e → ɛ → ə → ɜ …, n → ŋ → ɲ …, ? → ʔ → ʕ).

## The dock

Every character tool sits in the dock under the editor. The switch at its bottom left picks one of three views; the search box beside the layout switch finds any character by name (schwa, esh, retroflex…), and Enter puts in the first match. Hovering a character names it at the bottom of the dock, and the status bar names the character before the cursor and its code points.

The dock is set in the writing font (Iosevka unless you pick another in **Aa**), so a key shows a character exactly as it will look in the text. Iosevka draws every character the dock offers. Key names are capitals, as on real keycaps, because a lone capital reads more easily than a small lowercase letter. What a key makes (é, ǫ, öṙ) stays lowercase, since that is what lands in the text.

**Keyboard** shows the letter rows with the mark keys in yellow, and the IPA keys beside them. The keys that would act on the letter before the cursor light up and show what they'd make. Clicking a key types it. Next to them, as keys of the same size, are the four marks the dialect spells with (acute, ogonek, diaeresis, dot above) and the interpunct, to click onto the letter before the cursor, and **Recent**, the last twelve characters you clicked.

**IPA** follows the charts on Wikipedia's *International Phonetic Alphabet* page: vowels on the left, consonants on the right, and between them stress and length, tone, superscripts and the IPA diacritics. Consonants sit in a grid with places of articulation across and manners down, voiceless on the left of each cell and voiced on the right. Affricates and non-pulmonic consonants share the same columns. Vowels sit on the trapezoid, unrounded left of each point and rounded right. The switch beside the view switch shows **English** (General American phonemes and common allophones), **Dialect** (the conlang's inventory from `phonology.md` §2) or **All**. Columns and rows a set doesn't use are hidden. **Edit set** lets you click symbols in or out of English or Dialect, and **Reset** restores the default. The newest extIPA letters (𝼅 𝼆 𝼄 𝼈 𝼊) are left out because the bundled fonts can't draw them.

**Symbols** holds every accent and tone mark, extra letters, quotes and dashes, linguistics signs and Greek.

A clicked mark goes onto the letter before the cursor, or onto every letter you selected; clicking it again takes it off. Each mark is drawn on a real letter. Where the conlang uses a mark, that letter is its most frequent host in `dictionary.md` and `examples.md` (é, ǫ, ö, ṙ, ɾ̥, w̩).

## Look

**Write** and **Read** look different on purpose. Writing is in Iosevka, a monospace, on a blue-grey page; in the dark theme the text is pale yellow. Reading is Write's dark theme inverted: an orange page in blue letters, with little blue light, in the reading font and with the dock put away (it comes back in Write). **Aa → Read page → Neutral** reads on a plain page that follows the theme instead. The pencil and book icons at the top right switch between Write and Read, and so does Ctrl+E.

**Brackets are tinted.** Text in `{braces}`, `<angle brackets>` (or ⟨these⟩) and `/slashes/` gets a background of its own hue, green, rose and gold, in Write and Read alike. Code, link targets, HTML tags like `<br>`, comments and paths such as `tools/notepad` are left alone. A box in **Aa** turns the tints off.

**Switching keeps your place.** The line at the top of the view you leave is at the top of the view you arrive at. Text you select in Read is selected in Write when you switch, ready to edit, and a click in Read puts the cursor at that spot.

**Aa** sets both fonts, the size, line spacing, page width and theme. The writing font can be Iosevka, Noto Sans Mono, IBM Plex Mono, Cascadia Mono or the same as the reading font. Iosevka and Noto Sans Mono draw the whole IPA chart. Iosevka also sets stacked marks properly (y̨ w̨ ą́ ɾ̥), which Noto and Plex do not on *y* and *w*. Brill, EB Garamond, Inter and Iosevka ship in `fonts/` and work offline. Iosevka is under the SIL Open Font License (`fonts/Iosevka-LICENSE.txt`). Plex, Gentium, Charis SIL, Andika and the Noto fonts load from Google Fonts. Every font falls back to Brill for any character it lacks.
