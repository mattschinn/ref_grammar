# Phonology Quick Reference

*Extracted from `phonology.md` v4.21. Tables only — no prose. Rebuild via `skills/quickref-updater.md` after any §4 revision. §4.4 is a named-rule **registry** organized by family; legacy IDs (E1–E5, M1, C-Coal, R-Assim, S1–S3) are valid aliases. The present-day stress rule is in `phonology.md` §3.3.*

## 4.3 The cascade (CVCVC)

Notation: **C₀ V₁ C₁ V₂ C₂**.

| Step | Rule | Condition | Output |
|---|---|---|---|
| 1a | soft-six hollowing (E1): elide C₁ | C₁ ∈ {ɾ, dʒ, n, j, g, v} | C₀ V₁ V₂ C₂ → step 2 |
| 1b | the wandering r (M1): relocate C₁ if /ɻ/ | C₁ = /ɻ/ AND C₀ ∈ {/h/, ∅} | rhotic → onset; /h/ → devoicing → /ɾ̥/; hiatus → step 2 |
| 1c | wandering r blocked / no rule | C₁ = /ɻ/ but C₀ other; or C₁ in no set | unchanged → step 4 |
| 2 | smoothing | (a) one V is /ə/, or (b) Vs articulatorily close | C₀ V₁ː C₂ |
| 2 | hiatus retention | neither smoothing condition | hiatus kept; stress in the final vowel run (§3.3) |
| 3 | stranded schwa (Emma landing) | V₂ = /ə/ in open syllable | ə → ɐ |
| 4 | schwa crush (E3): elide V₂ | V₂ ∈ elision set, locus not vacated | C₀ V₁ C₁ C₂ → step 5 |
| 4 | schwa crush: skip | otherwise | → step 6 |
| 5 | syllabic promotion | C₁/C₂ syllabic-eligible | C₀ V₁ C₁ C̩₂ (foot + appendix) |
| 6 | the coda purge (E2a–d) | C₂ subject to coda rules | varies (§4.4.11) |
| 7 | final-V: Emma landing / final-glide settling | V₂ ∈ {e, a, ə} / {i, o} | ə → ɐ / reduce to /j̩, w̩/ |
| 8 | alveolar-wins (R-Assim) | word has both /ɻ/ and /ɾ/ | /ɻ/ → /ɾ/ throughout |

Dactyl (CVCVCVC) enters the same cascade; where elision fails, the three-vowel shape is retained and stress falls on V₃.

## 4.4 Sound-change registry

Status: **S** Settled · **P** Provisional · **O** Open.

### 4.4.1 The rough-breathing family
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| s-breathing | /s/ → /h/ in most positions (blocked by the cluster shield; outranked by pass-out gemination) | 1 | S |
| k-breathing | onset /k/ → /h/ before a vowel; synchronically /h/ is [h] before a vowel, [k] elsewhere (§2.1) | 1 | S |
| the cluster shield | debuccalization blocked inside a cluster: /s/ as first member of an onset cluster (/sp, sk/); /k/ wherever it clusters | 1 | S |

### 4.4.2 The soft six
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| soft-six tapping | /d, dʒ, n, j, g, v/ → /ɾ/ (tap) in onset | 1 | S-core |
| soft-six hollowing (E1) | /ɾ, dʒ, n, j, g, v/ delete intervocalically (rider: nasal ghosting) | 2 | S |

### 4.4.3 The whispered r / rhotic instability
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| kr-whispering | word-initial /kr/ → /ɾ̥/ (medial /kr/ kept; /θr-/ unattested, O) | 1 | S |
| the wandering r (M1) | intervocalic /ɻ/ → onset; with /h/-onset → /ɾ̥/, empty onset → /ɻ/; else blocked (stays /ɻ/) | 2 | S-core / O-edges |
| today coalescence (C-Coal) | /h/ + /ɾ, ɻ/ adjacent in onset → /ɾ̥/ | 2 | S |
| tap–rhotic dissimilation | /ɻ/ elides when the preceding syllable's onset is a tap | 2 | P |
| linking r | stem-final vocalized rhotic resurfaces as ⟨ṙ⟩ (/ɻ/) before a V-initial suffix (rhotic special case of the fossil resurrection, §4.4.14) | morphophon. | S |
| alveolar-wins (R-Assim) | word with both /ɾ/ and /ɻ/ → /ɻ/ assimilates to /ɾ/ | 8 | S |

### 4.4.4 Glide hardening
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| w-hardening | /w/ → /ɻ/ | 1 | S |
| the reluctant yod | /j/ → /ɻ/ in restricted contexts (conditioning uncommitted) | 1 | O |
| dark-l vocalization | /ɫ/ → /j/ adjacent to a front vowel; → /ɻ/ (→ /ɾ/) elsewhere | 1 | S-core (/j/ P) |

### 4.4.5 The labial funnel
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| bat-mat merger | /m/ → /b/ in onset (unconditional) | 1 | S-core |
| pass-out voicing | singleton onset /p/ → /b/ (a) before /ɛ, ɛː/ anywhere, (b) in morpheme-internal medial onsets; blocked in clusters, geminates, compound second members | 1 | P |
| prep-breaking | word-initial /pr/ → /bɐˈɾ̥/ ⟨barh⟩ (epenthetic /ɐ/, /p/ → /b/, rhotic → /ɾ̥/); /br/ = voiced sibling, rhotic stays /ɻ/ (*bridge* → *baaṙits*) | 1 | S-core (cross-cluster O) |

### 4.4.6 Ambisyllabic gemination
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| pass-out gemination | /s/ (and /st/) → /sː/ at a syllable boundary preceding stress | 1 | S |
| labial gemination | ambisyllabic /pp/ → /pː/ (currently unattested; *epplii* reanalyzed as *eplii*) | 1 | P |

### 4.4.7 Other consonantal changes
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| fin-thin merger | /f/ → /θ/ | 1 | S |
| the fates of /st/ | medial pre-stress → /sː/; stressed word-initial → /tʰ/; before syllabic rhotic → kept ⟨stw⟩; word-final → /sː/ | 1 | P |
| the prince–prints stop | intrusive /t/ between /n/ and /s/ (/ns/ → /nts/) | 1 | P |
| cherish tapping | /tʃ/ → /ɾ̥/ in a stressed-syllable onset | 1 | P |
| ch-funnelling | /tʃ/ → /ts/ outside stressed onsets | 1 | P |
| stand-out leveling | coda /nd/ → /nː/ (regressive assimilation, then geminate) | 1 | S |
| the really glide | dark [ɫ] → /j/ between high front vowels (feeds /ɪji/ → /iː/) | 1 | S |
| the -er tail | word-final /ɚ/ (*-er*) → syllabic /w̩/ in appendix | 6 | P |
| though-elision | /ð/ → ∅ in all positions | 1 | S |
| the dishes clip | recognitional *the* procliticizes; stranded /ð/ → /θ/ ⟨th⟩ before an obstruent, /i/ ⟨y⟩ before a vowel | 1 | P |

### 4.4.8 Vocalic mergers
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| goose-foot-strut merger | /u, ʊ, ʌ/ → /ɨ/ (~ /ɪ/); long /u/ → /ɨː/; exception: the money vowel | 1 | S |
| the money vowel | STRUT /ʌ/ → /ɐ/ after /b/ | 1 | P |
| the price splinter | /ai/ → /eː/ ~ /i/ ~ /ɛ/ (conditioning undetermined) | 1 | O |
| mouth-north merger | /au/ → /o(ː)/ (NORTH half superseded by report gliding) | 1 | S |
| report gliding | /ɔr/ → /oe/ (coda de-rhotacization) | 1 | S |
| trap-square merger | raised /æ/ and /er/ → /ɛː/ (also written /eː/; persistent) | 1 | S (which /æ/ raises: O) |
| the patter vowel | unraised /æ/ → /ɐ/ | 1 | P |
| the stand-out vowel | tensed /æ/ before a nasal → /ɛː/ | 1 | S-core |
| choice smoothing | /ɔɪ/ → /oe/ | 1 | S |

### 4.4.9 The three fates of schwa
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| schwa swallowing (E4) | schwa adjacent to a vowel is absorbed by smoothing | 3 | S |
| schwa crush (E3) | unstressed schwa elides where its locus is not vacated | 4 | S |
| schwa strengthening (E5) | final stranded /ə/ → /ɐ/ (Emma landing; **P**); initial unstressed /ə/ → /ɛ/ (apply onset) | 6 | S |

### 4.4.10 Vowel resolution and residues
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| squeaky prothesis | prothetic /o/ before an /s/+stop onset (*spyi* does not trigger it) | 1 | P |
| smile prothesis | prothetic /ɛ/ before a word-initial voiceless nasal (*emhiiy*) | O | P |
| smoothing | hiatus vowels merge to a long vowel when (a) one is /ə/ or (b) close; else hiatus kept, stress in the final vowel run | 3 | S |
| syllabic promotion | consonant stranded by crush → syllabic nucleus (post-stress = appendix) | 4 | P |
| final-glide settling | final unstressed /i, o/ (and goose-/u/) → syllabic /j̩, w̩/ | 6 | S-core |

### 4.4.11 The coda purge
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| coda glottaling (E2a) | singleton coda /t/ → /ʔ/, without exception | 5 | S |
| need-clipping (E2b) | coda /d/ → ∅ (no compensatory lengthening) | 5 | S |
| total l-loss (E2c) | singleton coda /l/ → ∅ (multi-path) | 5 | O |
| coda k-loss | coda /k/ → ∅ (blocked by labial rescue; coda /g/ → ∅ O) | 5 | S |
| labial rescue | coda /k/ + adjacent /w/ → onset /kʷ/ (ambisyllabic → /kʷː/) | 5 | S (morphophon. ext. S — §4.4.14) |
| the glottal anchor (E2d) | coda /ʔ/ doesn't elide; exception: out-drop in grammaticalized particles | 5 | S (junction O) |

### 4.4.12 Suprasegmental residues and prosody
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| nasal ghosting (S1) | /n/-elision transfers nasality to adjacent vowels (V₂ marked) | rider/2 | S |
| breath ghosting (S2) | breathy voice from elided coda /h/ or weakened obstruents | rider | P |
| pitch stranding (S3) | pitch lands on the GA-primary-stress syllable | 7 | S (contrastiveness O) |
| final landing | stress in the final vowel run: on its last vowel, or on the GA-primary vowel where it survives in the run | 7 | S |

### 4.4.13 Junction phonology — [Open stubs]
junction welding (/ʔk/ → /kʷː/ at seams; /h/ does not weld) · **and-went gemination** (/nw/ → /mː/ ⟨mm⟩ at *and+went*; **P**, best-attested) · the junction drop (coda /ʔ/ loss at junctions) · the linker question (*-e-* combining form) · compound prominence.

### 4.4.14 Inflectional morphophonology — the fossil resurrection
| Rule | Statement | Stratum | Status |
|---|---|---|---|
| the fossil resurrection | under inflection a suppressed GA coda resurfaces, re-syllabifies as onset, re-runs the stratum-1 onset lenitions (*click* → *kli* but PROG *klihiį*); inflected form keyed to GA coda | morphophon. | S |
| PROG exponent | progressive-shaped concord = suffix /‑ıĩ/ ⟨iį⟩ (< GA *-ing*) | morphophon. | S |
| PRET exponent | preterite/perfect = coronal /‑ɾi ~ ‑t/; strong-verb class keeps GA morphology | morphophon. | S |
| concord infix | in phrasal/object stems the increment infixes at the root–particle seam (PROG ‑n‑, PRET ‑t‑) | morphophon. | S |

Special cases registered elsewhere: **linking r** (§4.4.3, rhotic reflex), **labial-rescue extension** (§4.4.11, /k/ → /kʷ/). Full coda-class paradigm: `verbal-system.md` §4.2.2.

### 4.4.15 Pending
**the sodium coloring** [O]: labial /m/ colors a preceding schwa to /o/, then /m/ elides (*sodium* → *hóiiǫ*); proposed for all *-ium*.

### 4.4.16 Retired
clack-to-tlack (/kl/ → /tl/) — removed v4 (no attestations) · the Rochester flip (/st/ → /ts/) — retired v4.12 · cute-and-quick fortition (/h/ → [k] before a glide) — retired v4.12, now /h/ allophony (§2.1) · the coffee shield — retired v4.12.
