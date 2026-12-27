# The lesson stage: who is on it

| File | What it holds |
|---|---|
| `cast.ts` | The cast: which lab animal plays whom, and how each is customised. Also lesson poses → lab poses. |
| `customise.ts` | Merges a cast entry's changes over its lab character. |
| `sets.ts` | The sets, cones and ingredients, and `GEOM` (where people stand, the menu board, the tubs). |
| `stage.ts` | Draws and animates it all. |

## Add an animal

1. **Switch it on** in the lab's `cast.html` (`../scratch-explore-characters`), so it is in `lib/roster.js`.
2. **Add an entry** to `CAST` in `cast.ts`, and its id to `CastId`:

   ```ts
   hare: { name: 'the hare', character: 'rabbits-belgian-hare', presets: ['kid'], tweaks: shirt('hsl(20 80% 62%)'), gait: 'Brisk', tall: KID, lift: 1.75 },
   ```

3. **Run `npm run sync-characters`** in `site/`. It copies the lab's library and picks the animals `cast.ts` names into `vendor/characters/cast.json`. If the animal was already switched on at the last sync, `npm run sync-characters -- --cast-only` is enough and touches nothing else.

Lesson files can then use the id in `who:`. For a voice, add the id to `audio/lessons/casting.json`.

## Customise one

Never edit the files in `vendor/`. A cast entry lays changes over the lab's character, each layer over the one before:

**lab character → `presets`, in order → `tweaks`**

- `presets` are named layers in `PRESETS` that any animal can wear. `kid` is a big head on a short body.
- `tweaks` is this one animal's own layer: a shirt, a coat colour, a longer ear.

Both have the same parts, all optional:

| Part | What it does |
|---|---|
| `head` | Sets exact values: `shirt`, `hue`, `sat`, `light`, `earLen`, `patterns`, `parts`, … (`eyes`, `body` and `build` merge key by key; `parts` replaces the whole list.) |
| `params` | Sets exact body values: `legLen`, `torso`, `headR`, `girth`, … (`PARAMS` in the lab's `lib/gait.js`) |
| `times` | Multiplies the numbers there so far: `times: { params: { legLen: 0.7 } }`. Prefer it in presets, since it fits any animal. |
| `ranges` | How far individuals vary. Lessons use the middle. |

Two settings are about the stage, not the animal:

- `tall`: standing height in set units (the picture is 900 high), floor to crown, without ears or antlers. The animal is scaled to it whatever its proportions, so changing `kid` never changes anyone's height.
- `lift`: where speech bubbles point, in head radii above the middle of the head. About 1.75 for upright ears, 1.3 for flat ones.

Keep shirts and coats at 36% lightness or more, or the pencil shades them as graphite.

## Check by eye

With the dev server running, open a still scene (quote the JSON as a URL parameter):

```
/ref_grammar/lessons/stage-cover/?id=c1-l2&q=normal&scene={"set":"counter","actors":[{"who":"moose","at":400,"look":"left"},{"who":"bun","at":82,"look":"right","pose":"hold","holds":"cone:mint"}]}
```

`at` runs 0–800. Look at the animal standing, holding a cone (`hold`, `up`), and doing `wave` and `after-you`, facing both ways, on `street` and `counter`. The cone should clear the eyes, and the shirt should differ from everyone else's. Then play a lesson to see it walk. The first scene takes several seconds to paint.

Changed the cast or a set? The lesson covers are pictures made in advance: re-render them with `scripts/stage-covers.mjs`.
