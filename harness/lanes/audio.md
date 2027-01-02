# Audio lane log

## State
Done: voice set, 22 effects, 11 pieces of music, runtime for both builds, CR-13. How it works: `docs/AUDIO.md`, `tools/audio/README.md`.
Results for every clip: `docs/audio/voice-qa.json`.

## Decided
- **Clips live in `src/audio/voice`, not `public/voice`.** One mechanism serves both builds: separate files in the normal build, data
  inside the page in the one-file build, where no request is allowed.
- **Kokoro v1.1-zh, full precision, driven by phonemes** built from the content's `spoken ?? pinyin`. The text front end never guesses a reading.
- **Voices 10 (higher) and 98 (lower).** About 40 voices were screened on 14 syllables, the best on the whole set. Others step in for single
  clips that the main voice cannot pass.
- **Slow speech is the same clip, 1.35 times longer, pitch kept.** At 1.5 fewer words were still recognised.
- **Effects follow the key of the music** and one five-note scale.
- `music.play` also takes `title`, `scholar`, `ending`.

## What failed, and why
| Tried | Result |
|---|---|
| Speaking a lone syllable | The model adds a syllable or flattens the tone: 9 of 20 recognised. Fixed by speaking it inside a sentence and cutting it out |
| Changing the model's style vector to that of a longer text | Worse |
| Syllable at the end of a sentence | Tone 1 sinks and is heard as tone 3 (妈 as 马). Moved to the middle; tone 3 stays at the end, where it dips fully |
| Splitting at silences | Some voices leave no gap after a comma. Cut at the quietest point near the recogniser's time stamps instead |
| Separate slow recordings | About 7 in 10 failed. Extra sounds at the start |
| Short sentences that open on tone 3 (有人吗) | Started too high, heard as 诱人. Spoken after a carrier instead |
| First full voice set | A third of each clip's energy was a thump below 60 Hz that no pass rule looked at. Found while checking the mix. Filtered, and now a rule |
| Committing while the generator was writing clips | Twice a commit had a clip that the manifest did not know. Clips are now staged outside the repo and only `assemble` moves them in |
| Merging shard logs by file date | An older row could replace a current one, and ten words dropped out at a time. The row that matches today's text now wins, and `assemble` refuses to change anything while clips are missing |

## Still without a clip
552 of 558 pass. 艮 gèn has none: the recogniser has no common word for gèn and writes 更 gèng, so it cannot be told apart. It stays out of the manifest.
Only the higher voice speaks 耳/尔 ěr (the lower is heard as ér), 彳 chì (shì), 犭 quǎn (quán) and 大雪 (大学). Each was tried 15 to 25 times.

## Requests
- **Puzzle:** `fuseSfx(id)` instead of `sfx('fuse')`, and `castSfx(id, big)` instead of `sfx('cast', big ? 1 : 0)`. Both pick the element from the
  character, so 火 crackles and 水 pours. The calls in use now still work and sound plain.
- **Shell:** `music.play('title')` on the title screen, `music.play('scholar')` in scenes with Master Bai, `music.play('ending')` after the last
  boss. `preloadVoice(level.glyphs.concat(level.words))` when a level sheet opens removes the wait on the first listen.
- **Coordinator, `THIRD_PARTY.md`:**
  `| Kokoro-82M v1.1-zh (hexgrad), run with sherpa-onnx | made the Mandarin clips; the model is not shipped | Apache-2.0 |`
  SenseVoice (FunASR model licence), sherpa-onnx and pypinyin are used only for checks and are not shipped.
- **Content:** 艮 gèn has no clip. Nothing needed unless it is ever taught.
- **Panel:** a native speaker should listen to the set once, tone 3 and the cut syllables first.
