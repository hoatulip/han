# The art loop: shape first, 95 percent to pass
Owner rule: **the picture must fit the shape of the character. A scene behind a character is not enough.** The strokes themselves become the mountain,
the flame, the tree. Target: `docs/art/benchmark/fit.jpg` (rough, but the right principle).

## Roles
| Role | Does | Never does |
|---|---|---|
| Linguist (oracle bone script and learning) | Writes a brief per character: oldest form, what it shows, which stroke becomes which part. Judges truth and shape. | Draws |
| Creative director | Draws, measures, revises | Scores their own work |
| Art panel (P1, P2, P8, P10, fresh each round) | Blind test first, then the style checks | Sees briefs, captions or earlier scores before the blind test |

## Checks per card: each is yes or no, so 95 percent means something
**Measured by a tool, on the figure layer without its background**
- M1 The figure covers at least 95% of the area of the true strokes.
- M2 At most 30% of the figure lies outside the strokes widened by 24 units, so the shape stays the character.
- M3 Every stroke can be followed; separate strokes that do not touch in the true character do not merge.
**Linguist**
- L1 A learner could copy the correct strokes from it. L2 The object is the right one: oldest attested meaning, or clearly marked as a modern memory picture.
- L3 Echoes the oracle bone form where one is attested. L4 Cannot be mistaken for another character taught here.
**Blind viewers, no caption**
- B1 Names the object or idea (pictographs), or picks the right meaning from four (all others). B2 Picks the right character from four look-alikes.
**Style checks**
- S1 The strokes are the picture. S2 Matte painted finish in the one agreed hand. S3 Beautiful enough to keep. S4 Reads at 64 px. S5 Recalls no specific existing work.

## Passing
- A card passes when it passes M1 to M3 and L1, and at least 95% of all its other judgements.
- A set passes when at least 95% of all judgements pass. Failing cards are redrawn even when the set passes.
- Rounds go on until the set passes. If a card fails four rounds, change the idea, not the details.
- Every round is recorded in `harness/cycles/art/round-N.json`: every judgement, failures included. Nobody edits a judgement.

## Limits
Judges are AI agents. A pass is a strong filter, not proof that people will find it beautiful. Real beta users decide that.
