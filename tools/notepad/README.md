# Notepad

A Markdown notepad for writing with diacritics and IPA: translation exercises, Claude prompts, notes. It is a single page (`index.html`) plus its fonts and has no install or build step. It is separate from `tools/workbench/`, which stays the grammar and dictionary editor.

**Open it:** double-click `index.html` in Chrome or Edge. Those are the only browsers that let a local page save files in place. In other browsers, Save downloads a copy instead.

## Files

- **Open** (Ctrl+O) opens one or more `.md` or `.txt` files in tabs. **Save** (Ctrl+S) writes back to the same file. **Save as** is Ctrl+Shift+S.
- **Folder** opens a folder as a vault. Its Markdown and text files show in the left pane, `[[wiki links]]` and relative links open the linked note, and **+ Note** creates a new note.
- **Untitled** notes are kept in the browser until you save them. Open tabs, and any unsaved edits, come back when you reopen the page. After a restart the browser asks for one click before it will touch your files again.
- Files keep their line endings (Windows CRLF or LF) and any byte-order mark.

## Typing marks

Hold **Alt** and press a yellow key to put that mark on the letter before the cursor. Press the same key again to take it off. Marks stack (`e` Alt+6 Alt+. gives `ệ`). If you select some text first, the mark goes on every letter in the selection. Pressing **Backspace** straight after a mark undoes it.

| Alt + | Mark | | Alt + | Mark |
|---|---|---|---|---|
| `'` | acute á | | `.` | dot below ạ |
| `` ` `` | grave à | | `,` | comma below ș |
| `6` | circumflex â | | `c` | cedilla ç |
| `v` | caron š | | `q` | ogonek ą |
| `n` | tilde ñ | | `h` | hook above ả |
| `-` | macron ā | | `r` | horn ơ |
| `;` | diaeresis ä | | `2` | double acute ő |
| `b` | breve ă | | `0` | voiceless n̥ |
| `i` | dot above ż | | `1` | syllabic n̩ |
| `o` | ring å | | `=` | cycle IPA letters |

To move a mark to another key, use **Change keys** at the bottom of the Marks panel. Any other mark can be given a key the same way.

**IPA:** Alt+`=` after a letter steps through its IPA look-alikes (e → ɛ → ə → ɜ …, n → ŋ → ɲ …, ? → ʔ → ʕ). Inside `/slashes/`, plain `'` `,` `:` type ˈ ˌ ː and plain `=` cycles. You can turn that off under **Aa**.

The **Characters** panel holds every mark, the IPA and other symbols, with search by name (schwa, esh, retroflex…). The status bar names the character before the cursor and its code points.

**The IPA tab** follows the charts on Wikipedia's *International Phonetic Alphabet* page. Consonants sit in a grid with places of articulation across and manners down, voiceless on the left of each cell and voiced on the right. Affricates and non-pulmonic consonants share the same columns. Vowels sit on the trapezoid, unrounded left of each point and rounded right. The switch at the top shows **English** (General American phonemes and common allophones), **Dialect** (the conlang's inventory from `phonology.md` §2) or **All**. Columns and rows a set doesn't use are hidden. **Edit set** lets you click symbols in or out of English or Dialect, and **Reset** restores the default. The newest extIPA letters (𝼅 𝼆 𝼄 𝼈 𝼊) are left out because the bundled fonts can't draw them.

## Look

**Aa** sets the font, size, line spacing, page width and theme. Brill, EB Garamond and Inter ship in `fonts/`. Gentium, Charis SIL, Andika and the Noto fonts load from Google Fonts. Every font falls back to Brill for any character it lacks. **Write / Split / Read** (Ctrl+E) switches between the editor and the Markdown preview.
