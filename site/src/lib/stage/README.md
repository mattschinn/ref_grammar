# The lesson stage: who is on it

| File | What it holds |
|---|---|
| `cast.ts` | The cast: which lab animal plays whom, and how each is customised. Also lesson poses → lab poses. |
| `lab-extras.ts` | What the stage adds to the lab's tables without editing them: faces, ways of walking, the ice cream smear. |
| `treat-art.ts` | The ice creams as small pictures in the same pencil and watercolour (thought bubbles, mini-game). |
| `customise.ts` | Merges a cast entry's changes over its lab character. |
| `sets.ts` | The sets, cones and ingredients, `GEOM` (where people stand, the menu board, the tubs) and `WORLD` (which part of a painting a set shows). |
| `stage.ts` | Draws and animates it all. |

## Add an animal

1. **Switch it on** in the lab's `cast.html` (`../scratch-explore-characters`), so it is in `lib/roster.js`.
2. **Add an entry** to `CAST` in `cast.ts`, and its id to `CastId`:

   ```ts
   hare: { name: 'the hare', character: 'rabbits-belgian-hare', presets: ['kid'], tweaks: shirt('…'), gait: 'site-bouncy', tall: KID, lift: 1.75 },
   ```

3. **Run `npm run sync-characters`** in `site/`. It copies the lab's library and picks the animals `cast.ts` names into `vendor/characters/cast.json`. If the animal was already switched on at the last sync, `npm run sync-characters -- --cast-only` is enough and touches nothing else.

Lesson files can then use the id in `who:`. For a voice, add the id to `audio/lessons/casting.json`: a voice from the lab, or `"own"` for a character with a voice actor.

## Customise one

Never edit the files in `vendor/`. A cast entry lays changes over the lab's character, each layer over the one before:

**lab character → `presets`, in order → `tweaks`**

- `presets` are named layers in `PRESETS` that any animal can wear. `kid` is a big head on a short body.
- `tweaks` is this one animal's own layer: a shirt, a coat colour, a longer ear.

Both have the same parts, all optional:

| Part | What it does |
|---|---|
| `head` | Sets exact values: `shirt`, `hue`, `sat`, `light`, `earLen`, `patterns`, `parts`, … (`eyes`, `body` and `build` merge key by key; `parts` replaces the whole list, `extraParts` adds to it.) |
| `params` | Sets exact body values: `legLen`, `torso`, `headR`, `girth`, … (`PARAMS` in the lab's `lib/gait.js`) |
| `times` | Multiplies the numbers there so far: `times: { params: { legLen: 0.7 } }`. Prefer it in presets, since it fits any animal. |
| `ranges` | How far individuals vary. Lessons use the middle. |

These settings are about the stage, not the animal:

- `tall`: standing height in set units (the picture is 900 high), floor to crown, without ears or antlers. The animal is scaled to it whatever its proportions, so changing `kid` never changes anyone's height.
- `lift`: where speech bubbles point, in head radii above the middle of the head. About 1.75 for upright ears, 1.3 for flat ones.

- `gait`: its way of walking, one of the `site-…` gaits in `lab-extras.ts`. Give each animal its own, so a line never moves in step. They all cover close to 200 set units a second, times `WALK_SPEED` in `stage.ts`, the one dial for how fast everybody walks; the line keeps its order because nobody may close up on the one ahead.
- `glide`: a multiplier for legs too short to keep up (the puffin).

## Families

A mother has her children's coat, stands a head taller and wears a flowered sundress and a shoulder bag (`sundress()` in `cast.ts`: a ring of extra tail pieces makes the skirt).

- Red hares: `mama`, `hare`, `hare2`, `hare3`
- Dutch rabbits: `mama2`, `dutch`, `dutch2`

`grown` marks a mother. `sibling` marks a child who only comes with the family: lesson files can use them wherever a child can stand (`CHILD_IDS`), but they are never mini-game customers (`KID_IDS`). `voice` is whose recordings they borrow.

Keep shirts and coats at 36% lightness or more, or the pencil shades them as graphite.

## Faces

Everybody smiles gently unless told otherwise. A scene can ask for `face:` `big-smile`, `accepting`, `surprised`, `glum`, `pondering` or `shy` (for saying no: a smile under drooped brows). `pondering` reads as cross to the author, so nobody wears it now: someone choosing looks up and smiles. Only `surprised` has ring eyes; `accepting` blinks once, then smiles under sad brows. A framed line gets its own face (go-ahead resolute, get-oneself content, end-up resigned) and eases back to the smile; the moose only smiles.

## Things people do

All are methods of the stage, described in full at `interface Stage` in `stage.ts`; all resolve when they are over, and `settle()` ends them at once.

| Call | What happens |
|---|---|
| `enter(whos)` | From the street through the shop's door. |
| `stroll(who, to, look)` | One person walks to another place, say up to the counter and back. |
| `handOver(from, to)` | An ice cream passes from one to the other. |
| `swap(a, b, by?)` | Two people change ice creams; `by` reaches out to help. |
| `rain(on)` | Sprinkles fall over the whole picture. |
| `mouth(who, m)` | A talking mouth, over whatever face they have; `null` eases it shut. |

After one of these, `states()` says how everyone now stands: pass that on to the next `show()`, or they jump back. `preload()` paints coming sets while nothing moves.

## Sets

- `counter` and `aisle` are **one painting**, 2840 units wide: `aisle` is the view 1240 units (`PAN`) further right. That is what lets `follow()` slide the camera. Paint a change once, in `shopBack`/`shopFront`.
- `plain` (bare wash; with `flavor`, in that flavour's colours, `TINTS` in `sets.ts`) and `boardwalk` (quiet, outdoors) take actors anywhere. `card` is for a treat alone.
- Stand people with `GEOM.counter.gapFor(n)` and `GEOM.aisle.spotsFor(n)`, in set units (halve them for `at`).

## Big pictures

`size` enlarges an actor, `centre: 'cone'` puts the cone in the middle and holds it out, `smear: 'mint'` puts ice cream on the face. Use `smear` at size 1.5 or more, or it doesn't read.

## Check by eye

With the dev server running, open a still scene (quote the JSON as a URL parameter):

```
/ref_grammar/lessons/stage-cover/?id=c1-l2&q=normal&scene={"set":"counter","actors":[{"who":"moose","at":555,"look":"left"},{"who":"bun","at":305,"look":"right","pose":"hold","holds":"cone:mint"}]}
```

The same page plays ready-made shows with `&show=`: `cast` (`&n=0|1|2`), `faces` (`&who=`), `smear` (`&flavors=`, `&size=`), `plop` (`&treat=`), `cheer`, `walk` (`&who=`), `follow`, `icons`. `&do=[["cheer","bun"]]` runs any stage calls, and `&log=1` prints drawing times. Sets alone: `/lessons/stage-sets/?set=boardwalk`, `&geom=1` for the measurements, `?set=counter&room=1` for the whole shop.

`at` runs 0–800. Look at the animal standing, holding a cone (`hold`, `up`), and doing `wave` and `after-you`, facing both ways, on `street`, `counter` and `aisle`. The cone should clear the eyes, and the shirt should differ from everyone else's. Then play a lesson to see it walk. The first scene takes several seconds to paint.

Changed the cast or a set? The lesson covers are pictures made in advance: re-render them with `scripts/stage-covers.mjs`.
