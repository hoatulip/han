# Expansion: from six worlds to HSK 1 to 5
The beta (Book One, six worlds) carries on unchanged and stays the next thing we ship. This plan runs beside it in new lanes and new folders. Nothing here may delay or break the beta.

## Size, measured on 2 January 2027
The exam changed on 13 December 2026 (syllabus of 2025). We cover the new lists and the old ones, because books and teachers still use both.
| | New syllabus, levels 1 to 5 | Old HSK 2.0, levels 1 to 5 | Together |
|---|---|---|---|
| Characters | 1,527 (246, 125, 284, 441, 431) | 1,710 | **1,759** |
| Words | 3,557 (300, 197, 491, 990, 1,579) | 2,491 | **3,999** |
| To write by hand | 550 (100, 0, 150, 150, 150) | no list | 550 first |

The game teaches 73 of these characters today. Stroke data exists for all 1,759 (4.6 MB, so it must load by chapter). Parts: about 900 different ones, of which **about 250 occur in five or more characters** and 72 in twenty or more.

## Order. Characters and radicals come first
1. **Parts and radicals** (the 250, most useful first), each with name, meaning, job, variants and a picture.
2. **Characters**, level by level, each built from parts already met.
3. **Words**, then complete sets by theme, then the **syllabus** that puts them into chapters.
4. **Chapters of the story** and **new ways to play**, both designed now and built on top of 1 to 3.

## How one picture serves many characters
We cannot paint 1,759 pictures by hand, and should not: learners need to see that characters are built. Every frequent part gets one picture (氵 is always the same water). A character's card is made from the pictures of its parts
plus one memory line. Only pictographs and the most loved characters get a painting of their own. Parts that only give the sound say so honestly.

## Lanes and folders
| Lane | Owns | Delivers |
|---|---|---|
| hanzi | `src/library/hanzi/`, `tools/library/hanzi/` | Parts, radicals, characters, look-alikes, teaching order |
| radicals | `src/cards/radicals/`, `tools/radicals/` | Pictures of the parts, roughs first (D-033) |
| lexicon | `src/library/words/`, `tools/library/words/`, `docs/SYLLABUS.md` | Words, complete themed sets, syllabus |
| modes | `docs/design/MODES.md` and prototypes in `src/modes/` | New ways to play |
| adventure | `docs/design/ADVENTURE.md`, `src/adventure/` | Third-person action stages, with the puzzles as mini-games inside (F-39) |
| idioms | `src/library/sayings/`, `docs/research/IDIOMS.md` | 成语, 谚语, 歇后语 and lines from the classics, by theme (F-40) |
| saga | `docs/SAGA.md`, `docs/sayings/` | Story beyond world 6, sourced sayings, culture shelf |
The types in `src/contract/types.ts` stay with the coordinator. The library has its own types in `src/library/types.ts`, owned by hanzi; lexicon proposes changes there.

## Rules for content
1. Facts come from data, and every entry names its sources. Nothing is published as history unless the linguist has checked it. Memory lines are playful and say so.
2. English and Vietnamese are written for their own readers. Vietnamese uses Hán Việt where it truly helps. Every Vietnamese text is marked as not yet read by a native speaker.
3. Licences: every source is named in THIRD_PARTY.md, and share-alike data (CC-CEDICT) stays in separate files, if it is used at all.
4. The game stays simple: a new player meets one new rule at a time, and a mode that needs a paragraph to explain is cut.

5. **Short or cut (F-42).** Where something comes from is told in one to three short sentences, never more. Limits, checked by machine in both languages:
| Text in the game | Sentences | English words | Vietnamese syllables |
|---|---|---|---|
| Origin of a character, idiom or saying | 3 | 45 | 60 |
| Memory line | 2 | 30 | 40 |
| Grammar or usage note | 3 | 45 | 60 |
| Story line (one tap) | 2 | 22 | 30 |
| Instruction on a screen | 1 | 12 | 16 |
References stand beside the text, not in it: work, chapter and, when a stable public page exists, a link. They are for those who want to read on and do not count towards the limit. Longer findings belong in `docs/`, not in the game.

## Rules for sayings, films, songs and people (D-034)
| Source | We may | We do not |
|---|---|---|
| Confucius, Mencius, Laozi, the four great novels | Quote the original with chapter, retell, use the characters as guests in the story | Quote modern translations; invent "old sayings" |
| Jin Yong, Gu Long | Name them and their books, tell who they were, teach the words of the genre (江湖, 侠, 师父), one short famous line with book and year | Use their characters or plots in our story, copy passages |
| Films and dramas | Name them; at most **two short, famous lines** with title and year, when a reliable source confirms the wording; write our own scenes in that mood | Copy scenes or dialogue, use logos, posters or actors' faces |
| Songs, in Mandarin, Cantonese and Hokkien, 1990s to 2020s | Title, singer, lyricist, year, and at most **one short famous line** (about 15 characters) to teach its words; write our own verses | A verse or chorus, several lines of one song spread over chapters, the melody |
| Living or recent people (Bruce Lee, Jack Ma, Stephen Chow, Jet Li, Fan Bingbing, Zhang Yimou and others) | A short quotation that they are on record as saying, with source and date; facts about their work | Make them characters, draw them, put words in their mouths, or suggest that they support the game. No quotation without a source |
Short lines within these limits are marked `rights: "short-quote"` and may ship (owner's decision, 2 January 2027). Anything beyond them or doubtful is marked `"review"` and waits for the owner.
