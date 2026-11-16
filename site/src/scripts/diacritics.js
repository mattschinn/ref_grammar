// Shared diacritic-conversion engine. Ported from
// tools/diacritic-typer/diacritic_typer.html so the site search bar and the
// in-site typer page share one implementation. Exposes a global rather than ES
// exports so it can be concatenated into the inlined <head> script alongside
// hovercard.js and search-diacritics.js (see astro.config.mjs).
//
// Postfix triggers: type the base letter, then the trigger. See the cheat sheet
// on the typer page. `:` adds a diaeresis to vowels (a: -> ä, o: -> ö, …).
//
// Public API: `convert` and `computeTriggerMask` are whole-buffer batch
// functions (unchanged shape, used by search-diacritics.js and the typer's
// paste handler). `step`/`createComposeState` are the incremental primitives
// behind live in-place composition in the typer UI — `convert()` itself is
// just a thin loop over `step()`, so the two can never drift apart.
// `getVariants` answers "what diacritics can this base letter take" for the
// typer's discovery popup, derived from the same RULES/symbolToNumber the
// engine already uses rather than a second hand-written table.
(function () {
  if (typeof window === 'undefined') return;

  const COMBINING = {
    acute:      '́',
    grave:      '̀',
    ogonek:     '̨',
    tilde:      '̃',
    caron:      '̌',
    circumflex: '̂',
    diaeresis:  '̈',
  };

  const RULES = {};

  function addRule(num, letters, mark, precomposedSet) {
    for (const letter of letters) {
      const hasPrecomposed = precomposedSet ? precomposedSet.has(letter) : true;
      RULES[`${num}:${letter}`] = { mark, precomposed: hasPrecomposed };
    }
  }

  // 1 = acute: á é í ó ú ý ẃ ś ŕ ń ḿ all precomposed; x-acute is not
  addRule(1, 'srnmaeiouyw', COMBINING.acute, new Set('srnmaeiouyw'));
  addRule(1, 'x', COMBINING.acute, new Set());

  // 4 = grave: à è ì ò ù ỳ ẁ all precomposed
  addRule(4, 'aeiouyw', COMBINING.grave, new Set('aeiouyw'));

  // 2 = nasalization
  addRule(2, 'aeou', COMBINING.ogonek, new Set('aeou'));
  addRule(2, 'i', COMBINING.tilde, new Set('i'));
  addRule(2, 'y', COMBINING.tilde, new Set('y'));
  addRule(2, 'w', COMBINING.tilde, new Set());

  // 3 = ligatures
  RULES['3:a'] = { replacement: 'æ', upperReplacement: 'Æ', precomposed: true };
  RULES['3:e'] = { replacement: 'œ', upperReplacement: 'Œ', precomposed: true };
  RULES['3:o'] = { replacement: 'œ', upperReplacement: 'Œ', precomposed: true };

  // 5 = háček on s r n: š ř ň all precomposed
  addRule(5, 'srn', COMBINING.caron, new Set('srn'));

  // 9 = thorn/eth
  RULES['9:t'] = { replacement: 'þ', upperReplacement: 'Þ', precomposed: true };
  RULES['9:d'] = { replacement: 'ð', upperReplacement: 'Ð', precomposed: true };

  // c = circumflex on vowels+w/y: â ê î ô û ŵ ŷ all precomposed
  addRule('c', 'aeiouwy', COMBINING.circumflex, new Set('aeiouwy'));

  // d = diaeresis on vowels: ä ë ï ö ü ÿ all precomposed (Ÿ = U+0178)
  addRule('d', 'aeiouy', COMBINING.diaeresis, new Set('aeiouy'));

  // Ligatures as stacking bases
  RULES['1:æ'] = { mark: COMBINING.acute, precomposed: true };
  RULES['1:œ'] = { mark: COMBINING.acute, precomposed: false };

  // Trigger-symbol -> which base letters it applies to. Used for the input
  // syntax-highlight mask; the actual conversion below resolves triggers via
  // symbolToNumber + RULES existence, which additionally covers stacking
  // bases (æ, œ) that these fixed letter-sets don't list.
  function canTrigger(sym, prevLower) {
    switch (sym) {
      case '`': return 'srnmaeiouywx'.includes(prevLower);
      case '4': return 'aeiouyw'.includes(prevLower);
      case '~': return 'iyw'.includes(prevLower);
      case '^': return 'aeiouwy'.includes(prevLower);
      case ':': return 'aeiouy'.includes(prevLower);
      // V covers both háček (s r n) and thorn/eth (t d) — the two letter
      // sets never overlap, so one trigger key serves both without ambiguity.
      case 'V': return 'srn'.includes(prevLower) || prevLower === 't' || prevLower === 'd';
      case 'J': return 'aeou'.includes(prevLower);
      case '3': return prevLower === 'a' || prevLower === 'e' || prevLower === 'o';
      case '7': return /\p{L}/u.test(prevLower);
      default:  return false;
    }
  }

  // Trigger-symbol -> RULES key prefix, gated to the base letters it's valid
  // for (returns null when not applicable). Digit triggers `3`/`4` map
  // directly onto their own RULES prefix and are resolved inline where used
  // rather than through this function.
  function symbolToNumber(sym, prevLower) {
    switch (sym) {
      case '`': return '1';
      case '~': return 'iyw'.includes(prevLower) ? '2' : null;
      case '^': return 'aeiouwy'.includes(prevLower) ? 'c' : null;
      case ':': return 'aeiouy'.includes(prevLower) ? 'd' : null;
      case 'V':
        if ('srn'.includes(prevLower)) return '5';
        if (prevLower === 't' || prevLower === 'd') return '9';
        return null;
      case 'J': return 'aeou'.includes(prevLower) ? '2' : null;
      default:  return null;
    }
  }

  function computeTriggerMask(text, stack) {
    const chars = Array.from(text);
    const triggers = new Array(chars.length).fill(false);
    const receivers = new Array(chars.length).fill(false);
    let prevLetterIdx = -1;
    let prevLetterChar = '';
    let prevHasDiacritic = false;

    function markReceiver() {
      if (prevLetterIdx >= 0) receivers[prevLetterIdx] = true;
    }

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];

      const isInterpunct = (s) => s === '7' || s === '.';
      const stackBlocked = (sym) => !stack && prevHasDiacritic && !isInterpunct(sym);
      const prevLower = prevLetterChar.toLowerCase();

      if (/[0-9]/.test(ch)) {
        if (prevLetterIdx >= 0 && canTrigger(ch, prevLower) && !stackBlocked(ch)) {
          triggers[i] = true;
          if (!isInterpunct(ch)) {
            markReceiver();
            prevHasDiacritic = true;
          }
        }
      } else if (ch === '`' || ch === '~' || ch === '^' || ch === ':') {
        if (prevLetterIdx >= 0 && canTrigger(ch, prevLower) && !stackBlocked(ch)) {
          triggers[i] = true;
          markReceiver();
          prevHasDiacritic = true;
        }
      } else if (ch === 'V' || ch === 'J') {
        if (prevLetterIdx >= 0 && /\p{L}/u.test(prevLetterChar) && canTrigger(ch, prevLower) && !stackBlocked(ch)) {
          triggers[i] = true;
          markReceiver();
          prevHasDiacritic = true;
        } else {
          prevLetterIdx = i;
          prevLetterChar = ch;
          prevHasDiacritic = false;
        }
      } else if (ch === '.') {
        const nextCh = chars[i + 1];
        if (prevLetterIdx >= 0 && /\p{L}/u.test(prevLetterChar) && nextCh && /\p{L}/u.test(nextCh)) {
          triggers[i] = true;
        }
      } else if (/\p{L}/u.test(ch)) {
        prevLetterIdx = i;
        prevLetterChar = ch;
        prevHasDiacritic = false;
      } else {
        prevLetterIdx = -1;
        prevLetterChar = '';
        prevHasDiacritic = false;
      }
    }
    return { triggers, receivers };
  }

  // — Incremental composition —
  //
  // `state` is `{ result, baseLetters, pendingDotIdx }`: two parallel arrays
  // (composed-so-far output, and the "base letter" each entry derives from,
  // used to test whether a trigger applies) plus a one-slot buffer for the
  // `.` interpunct, which is the one trigger that needs to see the *next*
  // character before it knows whether to convert. A `.` is pushed literally
  // and its index remembered; the following step() call promotes it to `·`
  // if that next character turns out to be a letter, otherwise leaves it as
  // a literal period.
  function createComposeState() {
    return { result: [], baseLetters: [], pendingDotIdx: null };
  }

  // Rebuild a state from text that's already on screen (e.g. after a
  // backspace, paste, or programmatic edit the caller didn't drive through
  // step() itself), treating every character as its own unmodified base
  // letter. Safe default: a further trigger typed at the tail resolves
  // against that literal trailing character, same as if it had just been
  // typed fresh.
  function stateFromText(text) {
    const chars = Array.from(text);
    return { result: chars.slice(), baseLetters: chars.slice(), pendingDotIdx: null };
  }

  function step(state, ch, opts) {
    const strict = !!(opts && opts.strict);
    const stack = !!(opts && opts.stack);
    const result = state.result;
    const baseLetters = state.baseLetters;

    function pushResult(entry, base) {
      result.push(entry);
      baseLetters.push(base !== undefined ? base : entry);
    }
    function replaceLast(entry, base) {
      result[result.length - 1] = entry;
      if (base !== undefined) baseLetters[baseLetters.length - 1] = base;
    }

    if (state.pendingDotIdx !== null) {
      const idx = state.pendingDotIdx;
      state.pendingDotIdx = null;
      if (/\p{L}/u.test(ch)) {
        result[idx] = '·';
        baseLetters[idx] = '·';
      }
    }

    let numericTrigger = null;

    if (result.length > 0) {
      const prevBaseForCheck = baseLetters[baseLetters.length - 1].charAt(0);
      const prevLowerForCheck = prevBaseForCheck.toLowerCase();

      if (/[0-9]/.test(ch)) {
        if (ch === '3' || ch === '4' || ch === '7') {
          numericTrigger = ch;
        } else {
          pushResult(ch);
          return;
        }
      } else if (ch === '`' || ch === '~' || ch === '^' || ch === ':') {
        numericTrigger = symbolToNumber(ch, prevLowerForCheck);
        if (numericTrigger === null) {
          // `:` that isn't a valid trigger is a literal colon.
          if (ch === ':') pushResult(ch);
          return;
        }
      } else if (ch === 'V' || ch === 'J') {
        const lastBase = baseLetters[baseLetters.length - 1].charAt(0);
        if (/\p{L}/u.test(lastBase)) {
          numericTrigger = symbolToNumber(ch, prevLowerForCheck);
          if (numericTrigger === null) { pushResult(ch); return; }
        } else {
          pushResult(ch);
          return;
        }
      } else if (ch === '.') {
        pushResult(ch);
        if (/\p{L}/u.test(prevBaseForCheck)) state.pendingDotIdx = result.length - 1;
        return;
      }
    } else if (/[0-9]/.test(ch)) {
      if (ch === '3' || ch === '4' || ch === '7') { return; }
      pushResult(ch);
      return;
    } else if (ch === '`' || ch === '~' || ch === '^') {
      return;
    } else if (ch === ':') {
      pushResult(ch);
      return;
    }

    if (numericTrigger !== null) {
      const num = numericTrigger;
      const prev = result[result.length - 1];
      const prevBase = baseLetters[baseLetters.length - 1].charAt(0);
      const prevLower = prevBase.toLowerCase();
      const isUpper = prevBase !== prevLower;

      if (!stack && prev !== prevBase) { return; }

      if (num === '7') {
        if (/\p{L}/u.test(prevBase)) { pushResult('·'); }
        return;
      }

      const rule = RULES[`${num}:${prevLower}`];
      if (!rule) return;
      if (strict && !rule.precomposed) return;

      if (rule.replacement) {
        const newVal = isUpper ? rule.upperReplacement : rule.replacement;
        replaceLast(newVal, newVal);
      } else {
        // When any diacritic lands on the second i of an ii digraph,
        // make the first i dotless automatically.
        if (prevLower === 'i' && result.length >= 2) {
          const beforePrevBase = baseLetters[baseLetters.length - 2].charAt(0);
          if (beforePrevBase.toLowerCase() === 'i') {
            const dotless = beforePrevBase !== beforePrevBase.toLowerCase() ? 'I' : 'ı';
            result[result.length - 2] = dotless;
            baseLetters[baseLetters.length - 2] = dotless;
            result[result.length - 1] = (prev + rule.mark).normalize('NFC');
            return;
          }
        }
        const composed = (prev + rule.mark).normalize('NFC');
        if (strict && Array.from(composed).length > 1) { return; }
        result[result.length - 1] = composed;
      }
    } else {
      pushResult(ch);
    }
  }

  function convert(text, strict, stack) {
    const state = createComposeState();
    const opts = { strict, stack };
    for (const ch of Array.from(text)) step(state, ch, opts);

    // Post-process: if a diacritic ended up on the first i of an ii pair
    // (e.g. from pasted text), move it to the second and make first dotless.
    let out = state.result.join('');
    out = out
      .replace(/íi/g, 'ıí').replace(/Íi/g, 'Íı')
      .replace(/ìi/g, 'ıì').replace(/Ìi/g, 'Ìı')
      .replace(/îi/g, 'ıî').replace(/Îi/g, 'Îı')
      .replace(/ïi/g, 'ıï').replace(/Ïi/g, 'Ïı')
      .replace(/ĩi/g, 'ıĩ').replace(/Ĩi/g, 'Iĩ')
      .replace(/ĩI/g, 'ıĨ').replace(/ĨI/g, 'IĨ');
    return out;
  }

  // Accept either positional (text, strict, stack) or an options object as the
  // second argument, so callers can write convert(text, { strict, stack }).
  function convertPublic(text, a, b) {
    if (a && typeof a === 'object') return convert(text, !!a.strict, !!a.stack);
    return convert(text, !!a, !!b);
  }

  // The glyph-modifying triggers (excludes `7`/`.`, the interpunct, which
  // never changes the base letter itself).
  const VARIANT_TRIGGERS = ['`', '4', '~', '^', ':', 'V', 'J', '3'];

  function composeVariant(baseChar, rule) {
    if (rule.replacement) {
      const isUpper = baseChar !== baseChar.toLowerCase();
      return isUpper ? rule.upperReplacement : rule.replacement;
    }
    return (baseChar + rule.mark).normalize('NFC');
  }

  // What diacritic variants can this single base letter take? Resolves
  // triggers the same way convert()/step() do (symbolToNumber + RULES
  // existence) so the popup can never show an option that typing wouldn't
  // actually produce, and vice versa.
  function getVariants(baseChar) {
    const baseLower = baseChar.toLowerCase();
    const variants = [];
    for (const sym of VARIANT_TRIGGERS) {
      let key;
      if (sym === '3' || sym === '4') {
        key = `${sym}:${baseLower}`;
      } else {
        const num = symbolToNumber(sym, baseLower);
        if (num === null) continue;
        key = `${num}:${baseLower}`;
      }
      const rule = RULES[key];
      if (!rule) continue;
      variants.push({ trigger: sym, char: composeVariant(baseChar, rule), precomposed: rule.precomposed });
    }
    return variants;
  }

  window.Diacritics = {
    convert: convertPublic,
    computeTriggerMask,
    getVariants,
    createComposeState,
    stateFromText,
    step,
  };
})();
