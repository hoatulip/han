# Art lane log

## Done
- Tokens and classes, contrast tested. Contact sheets and camera.
- 95 matte charms without faces, tested: every character in the content has one, and no two share shape and colour. 19 brush-cut icons.
- Cast: Mo, Dot, Jing, Bai, the Moon Weaver, six guardians. Baked poses, portraits and `Traveller`.
- Scenes title, home, w1. Map w1 with its road, three landmarks in open and done. Checked inside the running game at 390 x 844.

## Not done
- w2 to w6 have no scene, map or landmark of their own. They borrow w1 or home under a colour wash. This is a stand-in, not finished art.
- `PowerFx`, logo, app icons. Jing and the Moon Weaver exist only as portraits. Only w1 has an `asleep` guardian.

## Decided
- Figures are baked to WebP: filters are too slow on phones, and a picture costs 10 to 45 KB.
- The Blank is the same picture at low opacity over paper, so colour can flood back with one transition.
- `Companion` stays the otter alone, not an alias for `Traveller`: the shell places Mo and Dot side by side, and an alias would draw Mo twice.
- Load only latin and vietnamese font subsets. Pinyin uses the device font.

## Failed, and why
- Kawaii character spirits: glossy, the same face on everything, rejected by the owner. Deleted. Faces on objects were the root of it.
- Streaky wash over figures: read as dirt. Wash is now for backgrounds only.
- Paper scroll drawn as a fat ribbon: read as a cut tube. It is now a strip that turns, showing face, edge and back, and tapers.
- Bai's scraper took three tries: a long blade read as a knife, a round one as a light bulb, a flared one as a funnel. A square blade on a short handle works.
- Ink dashes on Mo's cheek read as whiskers. One thumb smudge instead.
- I wrote in commit 09824cf that 5 failing content and learn tests also failed on main. I had not run main. Current main passes them; my branch was behind. Compare against a clean copy before saying so.
- Soft glows baked into transparent pictures doubled their size. Glows are CSS now.
- Pinyin in Nunito or Baloo 2: missing ǐ and ǒ, misplaced macrons. Numeric style values: Preact 11 does not append `px`.

## Requests to other lanes
- Shell: the cloud between two lands covers the head of the sleeping guardian at the last landmark. Put `.gate-cloud` behind `.place`, or lower it.
- Shell: the arrival card has cream text on pale Blank paper, which is hard to read. Use ink there, as the first screen already does.
- Shell: each scene is pale until its characters are kept, so passing all eight levels still shows a partly faded valley. Is that intended?
- Everyone: use `.hl-pinyin` for pinyin, and strings with `px` in `style`.
