# Audio
Everything you hear is either a measured Mandarin clip or sound computed in the browser. No samples, no downloads from elsewhere.

## Using it
```ts
import { say, sfx, music, castSfx, fuseSfx, preloadVoice, unlockAudio, audioSettings } from '@/audio';
unlockAudio();                       // in the first tap. Safe to repeat
await say('你好');                    // glyph, word or sentence id. Always resolves
await say('w2-s09', { slow: true });
preloadVoice(level.glyphs);          // optional: no wait on the first listen
sfx('cascade', chain); sfx('strokeOk', strokeIndex); sfx('star', i);
fuseSfx('林'); castSfx('水', big);    // picks the element from the character
music.play('w1'); music.stop();      // home, w1 to w6, boss, title, scholar, ending
```
- **Voice.** `say` takes turns between a higher and a lower voice (rule R-19). Slow speech is the same clip made 1.35 times longer
  without changing the pitch, so the tone survives. Separate slow recordings were tried: about 7 in 10 failed the checks.
- **No clip?** The device's own Mandarin voice reads it. A device without one stays silent, because another language's voice would teach
  the wrong sound. `hasVoice(id)` tells which case applies.
- **Nothing throws.** Without audio support, when muted, or when the page is hidden, calls return at once and the game goes on.
- **iPhone.** The output opens in the first gesture, recovers after calls and tab changes, and asks for the "playback" session so that
  speech is heard with the ringer switch off.

## Voice: what "passes" means
Nobody on this project has listened to the clips, so each one is measured after encoding, as shipped. Results: `docs/audio/voice-qa.json`.
| Check | Glyphs | Words and sentences |
|---|---|---|
| Recognised by an independent speech model | right syllable, alone | every syllable right, in order, none added |
| Tone | pitch contour has the shape: 1 high and level, 2 rising, 3 falls to the floor of the voice, 4 falls at least 4 semitones. Tones 2 and 3 must also be recognised as that tone | recognised as the expected words; no syllable of a word, and at most one in four of a sentence, contradicts its tone |
| Loudness, clipping, edges, length | set to one loudness, no clipped samples, 20 ms before and 45 ms after | same |

A clip that fails every attempt is not shipped. Limits: the recogniser guesses from context, so it is strong evidence for the words of a
sentence and weaker evidence for one tone inside it. Naturalness, warmth and child-friendliness are **not** measured and need a listener.

The voice model speaks a lone syllable badly: it adds a sound or flattens the tone. So syllables are spoken inside a carrier sentence
("the teacher said, X, we also say") and cut out at the quietest points.

## Effects
Wood, strings, bells, water and air, tuned to the key of the music that is playing and moving along one five-note scale, so nothing
clashes. Chains climb that scale. `fuse` is the signature: two strings a fifth apart lean into one note, then an element answers
(0 wood, 1 fire, 2 earth, 3 metal, 4 water). `cast` level is family x 2, plus 1 for the 大 version (0 plain, 1 water, 2 fire, 3 earth,
4 light). `wrong` is a low felt note, quieter than `correct`. Strokes are bristles on paper with one plucked note, a step higher each time.

## Music
Eleven original pieces in `src/audio/scores.ts`, written as scale degrees and chords, played by synthesised bowed strings, flutes,
plucked strings, felt piano, pads and drums. One hero motif (a fourth up, two steps, a leap, a fall) opens the title, rests in the home
theme, and turns into the boss theme. Master Bai has the same rhythm low, over bare fifths, never reaching the leap. `ending` gives it
back in major with the leap. Bars are scheduled 0.7 s ahead; the clock stops when the tab is hidden.

## Mix
Measured at default sliders with `node tools/audio/mix-check.mjs OUT` and `mix_report.py`. Speech sits about 10 dB above the music, and
the music dips a further 10 dB while someone speaks.
