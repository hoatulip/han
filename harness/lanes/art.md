# Art lane log

## Done
- Tokens and classes, contrast tested. Contact sheets and camera.
- 95 matte charms without faces, tested: every character in the content has one, and no two share shape and colour. 19 brush-cut icons.
- Cast: Mo, Dot, Jing, Bai, the Moon Weaver, six guardians. Baked poses, portraits and `Traveller`.
- Round 2 (answers to panel round 1): Mo drawn from gesture with six heads, Dot as a true otter with eight moods, title lit only by the stroke, fire, river, waterfall and `PowerFx` from one brush stroke, Bai redrawn, Jing and the Moon Weaver with their own faces, clouds in masses, no grain anywhere, half-closed eyes for the mountain.
- Round 3 (answers to panel round 2): backgrounds painted stroke by stroke, clouds as single silhouettes, pines in needle clumps, ledges and gullies on peaks. Guardians 2 to 5 redrawn from one action line. Bai bends with his whole body and has real hands. Jing, the Moon Weaver and sleeping Dot redrawn, Dot has front, upward and backward heads. Water, light, rain and mountain rewritten. House from its corner, title with Bai far off on a ledge.
- Round 4 (answers to panel round 3): every figure painted by the brush at bake time, Mo's sleeve as an open sheet, Dot curled, portraits redrawn for each mood, Bai aged, guardians as one family with a word each, water and rain as wet ink.
- Round 5 (answers to panel round 4): casts built from the strokes of the written character, Dot's head as one skull in space, mountain with a river for a beard, a new forest cat, tapered feathers, the lantern woman's neck and two hands, scrape marks in place of blank patches, a home scene with one horizon and the brushes under the eave, Bai's robe on a body with both shoulders, hair clear of the eyes in sad portraits.
- All eight scenes, six maps and the landmarks of every world, each with its own hour and light.
- Scenes title, home, w1. Map w1 with its road, three landmarks in open and done. Checked inside the running game at 390 x 844.

## Not done
- Round 4 points 6 and 7: props on the ground plane (paddies, forest plank, market stalls, cloud bridges) and a path shape, crossing and landmark of its own for each map. Path shapes need `src/shell/levels.ts`, so they must change together with the shell lane.
- Logo and app icons. Jing and the Moon Weaver exist only as portraits. Only w1 has an `asleep` guardian.
- `PowerFx` has not been timed on a phone. In headless Chromium on this machine, without a graphics card, a frame takes 7 to 13 ms.

## Decided
- Figures are baked to WebP: filters are too slow on phones, and a picture costs 10 to 45 KB.
- The Blank is the same picture at low opacity over paper, so colour can flood back with one transition.
- `Companion` stays the otter alone, not an alias for `Traveller`: the shell places Mo and Dot side by side, and an alias would draw Mo twice.
- Load only latin and vietnamese font subsets. Pinyin uses the device font.

- Mo's odd feature is the sleeve. Reason: an ink maker's apprentice would wear the ink, and the sleeve moves like a brush, so it carries the line of action in every pose.
- Bai's scraper mirrors Mo's brush: same pole, same height. It says what he is against, and a push blade cannot be taken for a weapon.

## Failed, and why
- Water as ink let loose on wet paper (stacked see-through shapes): a curtain or a jellyfish to all four reviewers. Opaque strokes of the character itself solved it.
- First casts of 明 and 喝 sent strokes out to every tile as crumbs. A cast needs one picture in the middle and the tiles joined to it.
- River out of the mountain's open mouth: looked as if he was sick. It now falls from under the moss of his chin.
- Blank patches on guardians: looked unfinished. Scrape marks with a ghost of the drawing tell what happened.
- Figures as clean vector fills on painted ground read as stickers, to all four reviewers in round 3. Baking them through the same stroke painter solved it; colours must first be bled outward past the edge, or the strokes drag in the empty background.
- The first light on painted figures covered a broad plane: in the title picture it made Mo's face a pale mask and her hair blond. Narrow rim, weak wash.
- Mo's square open sleeve read as a cut pipe. A sheet with a turned edge and tatters replaces it.
- A sleeping otter as a dome is a loaf whatever the texture. Hip, dip, shoulder, tail over the nose, one ear up.
- Falling water with a cap of foam and drips looked like a jellyfish; round drops on thin necks like pins. Torn top, tapering gouts.
- Eyes in a rounded leafy lump recalled a known forest creature. They now look out of a gap between roots.
- Crest lines of hills and pale bands on the map read as footpaths. Keep them faint.
- A displacement filter on every edge: reviewers saw a filter, not a brush. Real strokes laid in a canvas at bake time solved it, and cost no more bytes.
- Mo's sleeve hanging to an ink point came too close to an ink-dipped tail. It then became square and open, which read as a pipe (above).
- The Moon Weaver's big bun and drop earring recalled other characters. Check every silhouette for what it reminds people of, not only for what we meant.
- Water in even light and dark ribs, with curled ends, recalled a known series. It is now a wash, with no ribs at all.
- Big water as an arch over the board read as a hoop. Now a curtain of wet ink that runs down and breaks.
- Cloth grain on figures: it was static at phone size and split figures from the world. Removed.
- One head with the face swapped for each mood: every pose looked pasted. Mo has six head drawings now.
- The gold stroke as an even arc of parallel lines still read as a rainbow. Uneven pressure and an S-shaped path fixed it.
- Clouds as stacked discs looked like scales. Each mass is now one shape in three tones, lost at the lower edge.
- `PowerFx` with a flame per row, or a fall per column, looked like strips and braids. One large gesture per cast.
- Jing's first new face was an adult in make-up. Shorter chin, bigger eyes, no lash wing.
- Kawaii character spirits: glossy, the same face on everything, rejected by the owner. Deleted. Faces on objects were the root of it.
- Streaky wash over figures: read as dirt. Wash is now for backgrounds only.
- Paper scroll drawn as a fat ribbon: read as a cut tube. It is now a strip that turns, showing face, edge and back, and tapers.
- Bai's scraper took three tries: a long blade read as a knife, a round one as a light bulb, a flared one as a funnel. A square blade on a short handle works.
- Ink dashes on Mo's cheek read as whiskers. One thumb smudge instead.
- I wrote in commit 09824cf that 5 failing content and learn tests also failed on main. I had not run main. Current main passes them; my branch was behind. Compare against a clean copy before saying so.
- Soft glows baked into transparent pictures doubled their size. Glows are CSS now.
- Pinyin in Nunito or Baloo 2: missing ǐ and ǒ, misplaced macrons. Numeric style values: Preact 11 does not append `px`.

## Requests to other lanes
- Shell: in the entry card of a boss level the guardian, with its ground shadow, floats in the sky of w4 and w5. Stand it lower, just above the card, or on the ground line of the scene (about 72% down).
- Shell: the cloud between two lands covers the head of the sleeping guardian at the last landmark. Put `.gate-cloud` behind `.place`, or lower it.
- Shell: the arrival card has cream text on pale Blank paper, which is hard to read. Use ink there, as the first screen already does.
- Shell: each scene is pale until its characters are kept, so passing all eight levels still shows a partly faded valley. Is that intended?
- Shell: the home scene has Dot asleep by the fire. Recall also shows a large awake Dot in front of it, so there are two. Use another scene there, or leave `Companion` out.
- Shell: a warm pool of light under Mo on the map would carry the eye there even while a land is drained of colour. The maps have such patches painted in, but they cannot follow Mo.
- Shell: on the map Mo may use `pose="walk"` while moving. `Companion` has `sly` and `cross` for moments when Dot should not simply be glad.
- Everyone: use `.hl-pinyin` for pinyin, and strings with `px` in `style`.
