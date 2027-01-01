# Localisation and content rules

Owner: content lane. Data: `src/content/data/*.json`. Tools: `tools/content/`.
The method (first pass, self-score, post-edit, score again, read in context, an honest gate) was inspired by the way melon-eight documents its
Vietnamese games. Only the idea was used: no code and no text was copied.

## Honest status
**Everything in Vietnamese was written and scored by a language model. No native speaker has reviewed it yet.** The gate below says that the
work was done with care. It does not say that the text is right. The same is true for the Chinese, which was also checked against pypinyin,
stroke data and the research lane's etymology audit. Before a public release: one native Vietnamese reader and one Chinese teacher.

## The pipeline for a language
| Step | Command | What it does |
|---|---|---|
| 1. First pass | edit the JSON, then `npx tsx tools/content/l10n.ts sync` | Every string enters `tools/content/l10n/vi.json` with a stable key. The first version is never overwritten |
| 2. Score | `l10n.ts score FILE` | 0 to 100 for the first pass, with a reason when something is wrong |
| 3. Post-edit | edit the JSON, `sync` again | The older version moves to `revisions`. The score is cleared, so it has to be given again |
| 4. Score the edit | `score` again | |
| 5. Read in context | `l10n.ts compose w3-l2`, then `judge FILE` | Prints a whole lesson, chapter or world as one learner meets it. Lines that are fine alone can clash here: pronouns, repeated words, one gloss for two words |
| 6. Gate | `l10n.ts gate`, also part of `npm test` | Every line 85 or more, mean 92; every screen 88 or more, mean 91. A screen that changed after it was read fails until it is read again |

Scores are bands, not measurements: 96 a native could have written it, 93 natural, 90 right but stiff or a little lossy, 88 a known weak spot with its reason,
under 85 rewrite. Most lines without a remark carry the band of their kind. The lines under 92 were marked one by one and are where a native reader should start:
`l10n.ts gate` prints the lowest twelve.

## Vietnamese is not a translation of the English
- **Grammar cards contrast Chinese with Vietnamese.** English learners hear that there is no "do"; Vietnamese learners hear that 不 is simply "không" but that the question does
  not end in it. Word order of adjective and noun is a whole card in Vietnamese and one line in English.
- **Sino-Vietnamese (Hán Việt)** is the learner's head start. `hanViet` on a glyph is its reading, on a word only a cognate that is really used. Origins name a familiar word with the sound.
  Left out when it misleads: 大雨 is not given "đại vũ", which is a king's name.
- **False friends** we handle: 小心 is not "tiểu tâm" (petty), 很 is not "rất" in a plain description, 有 is not the "có" of a yes or no question.
- **很.** 我家很小 is "Nhà tôi nhỏ", not "rất nhỏ". "Lắm" is allowed where the bare adjective sounds cut off. The card says why.
- **Pronouns.** 我 and 你 are "tôi" and "bạn" in neutral sentences. Inside a family the Vietnamese uses mẹ, con, bố as people do, and the 是 card explains it.
- **Voices in the story** never change their pair: Mo and Dot "mình, cậu"; Mo and Jing "tớ, cậu"; Bai "ta" with Mo "cháu, ông" and with Jing "con, thầy"; Ember "dì", Ladle "ta" and called "bác",
  Crane "bác", the Weaver "bà". Granny Tabby says "ta" while her heart is gone and "bà" once it is back.
- Tone marks follow the older placement (hóa, hòa, lóe, tòe), everywhere.

## Chinese conventions
- `pinyin` has dictionary tones, syllables separated by spaces. `spoken` is filled by rule (`tools/content/spoken.ts`) only when speech differs: 不 and 一 change, two third tones, 不 neutral in 大不大.
  一 keeps its tone in dates: 二月一日. Audio should speak `spoken ?? pinyin`.
- Neutral second syllables are written in both fields: mā ma, xué sheng. But dà xué shēng.
- **Tiles** may carry a comma ("大，"). Use `tokenGlyphs(tile)` before looking anything up, `sentenceText(s)` to print. A tile is a word, one character, or a counted chunk such as 两只.
- **Discovery (D-010):** a character may be fused before its lesson when both parts are already taught and it is taught later in the same world. The lesson then names something the player has made.
- `origin` is what scholarship says, with its confidence. `story` is the picture for memory and must never sound like history. `joinNote(id)` tells the truth at the moment of fusion; `soundClue(id)` says
  whether the sound part still helps. Play a part's sound as a hint only when it is clear or rough.

## Checks
| Check | Run | Stops |
|---|---|---|
| Validator | `npx tsx tools/content/validate.ts`, in `npm test` | wrong stroke counts, tones and tone marks, characters used before they are taught (also inside story lines and grammar cards), known wrong Chinese (二个, 吃米, 我猫), unfair boards, helpers with nothing to work on, missing beats, finishing characters never practised |
| Second opinion on pinyin | `tools/content/check_pypinyin.py` (setup inside) | any reading that differs from pypinyin without a written reason |
| Vietnamese gate | `l10n.ts gate`, in `npm test` | see above |

## Adding
- **A sentence or word:** JSON, then `spoken.ts`, `validate.ts`, `l10n.ts sync`, score, compose the lesson, judge, gate.
- **A language:** add it to `Locale` in the contract and every missing string becomes a type or validator error. Write the grammar cards from that language's own surprises, do not translate them. Copy
  `l10n/vi.json`'s method with its own file; `l10n.ts` is written for Vietnamese and needs the locale as a parameter first.
- **A target language (Japanese, Korean):** see `docs/research` for the plan. Glyph data, tone logic and the rules marked K in the validator are specific to Mandarin.
