# The art loop: shape first, 95 percent to pass
Owner rule: **the picture must fit the shape of the character. A scene behind a character is not enough.** The strokes themselves become the mountain,
the flame, the tree. Target: `docs/art/benchmark/fit.jpg` (rough, but the right principle).

## Three layers in every card
1. **Foreground: the character.** Its strokes are the object (trunk, branch, roots). Solid, complete, in front.
2. **Flourish: what grows out of it.** Leaves, spray, sparks, mist, cloth. May flow freely over the background, and must spring from a stroke. It may pass
   behind strokes, or touch a stroke's tip, but never hides a stroke or adds something that reads as another stroke.
3. **Background.** Quiet painted ground that carries light and mood.

## The card squad
The linguist and the creative director design each card **together**, before drawing: the linguist brings the oldest form and the stroke map, the director
brings the image, and they agree one line per card ("木: trunk, one bough, two roots; the crown of leaves spills past the bough"). They talk to each other
directly and settle disagreements themselves. Truth of the strokes wins over beauty; beauty wins over everything else. The linguist still judges the
result strictly, and the blind panel, who took no part, has the last word.

## Lessons from the first card round
A letter filled with texture is not a picture: fill, outline and glow make a costume. A card works when you would name the thing first and notice the
character second (山, 木, 人 did; 水, 火 did not). So: no contour lines around strokes, no even width where the real thing would vary, a real place under it,
and the object lights and touches that place.

## Roles
| Role | Does | Never does |
|---|---|---|
| Linguist (oracle bone script and learning) | Writes a brief per character: oldest form, what it shows, which stroke becomes which part. Judges truth and shape. | Draws |
| Creative director | Draws, measures, revises | Scores their own work |
| Art panel (P1, P2, P8, P10, fresh each round) | Blind test first, then the style checks | Sees briefs, captions or earlier scores before the blind test |

## Checks per card: each is yes or no, so 95 percent means something
**Measured by a tool, on the foreground layer. The flourish is measured only by M4**
- M1 The figure covers at least 95% of the area of the true strokes.
- M2 At most 30% of the figure lies outside the strokes widened by 24 units, so the shape stays the character.
- M3 Every stroke can be followed; separate strokes that do not touch in the true character do not merge.
- M4 With the flourish added, at least 95% of the stroke area stays uncovered and stands out from what is behind it (contrast at least 2.5:1 along the edges).

**Linguist**
- L1 A learner could copy the correct strokes from it. L2 The object is the right one: oldest attested meaning, or clearly marked as a modern memory picture.
- L3 Echoes the oracle bone form where one is attested. L4 Cannot be mistaken for another character taught here.
**Blind viewers, no caption**
- B1 Names the object or idea (pictographs), or picks the right meaning from four (all others). B2 Picks the right character from four look-alikes.
**Style checks**
- S1 The strokes are the picture. S2 Matte painted finish in the one agreed hand. S3 Beautiful enough to keep. S4 Reads at 64 px. S5 Recalls no specific existing work.

**Anime and painted-film checks** (owner request; cards, cast, worlds, map, board and bosses all take them)
- F1 Backgrounds look painted by hand: soft brush edges, layered depth, tall lit clouds or real atmosphere. F2 Light tells the time of day and the mood.
- F3 People and animals have anime clarity: strong line of action, clean two-tone shading, expressive calm faces, cloth and hair that move.
- F4 Nature feels alive and a little magical. F5 Elements move like ink and breath, with martial flow.
- F6 Shown beside the rest of the game, it belongs to the same film. F7 Warm and quiet, not glossy, not mascot-cute.

## Passing
- A card passes when it passes M1 to M4 and L1, and at least 95% of all its other judgements.
- A set passes when at least 95% of all judgements pass. Failing cards are redrawn even when the set passes.
- Rounds go on until the set passes. If a card fails four rounds, change the idea, not the details.
- Every round is recorded in `harness/cycles/art/round-N.json`: every judgement, failures included. Nobody edits a judgement.

## Limits
Judges are AI agents. A pass is a strong filter, not proof that people will find it beautiful. Real beta users decide that.
