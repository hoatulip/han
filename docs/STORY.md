# Story: The Blank
Spine of the game. Every line of dialogue, in English and Vietnamese, is in `docs/design/story.json`, ready for the content lane to adopt and polish.
Art direction rules the look; this file rules who, what and why.

## In one breath
A child who makes blots must write the moon back into the sky, against a master who erases everything that is not perfect.

**Theme: crooked is fine, missing is not.** It is also our teaching stance and our grader: a stroke may shake, but it may not be skipped. Nobody is
defeated. The antagonist is taught to write a wobbly character again.

## Rules of this world
1. Writing a character in the air calls the thing it names. **Stroke order is the form**, as in a martial art: out of order, nothing answers.
2. When nobody remembers a character, **the Blank** takes it: its halves fall apart and the thing it names goes pale.
3. **What you have written from memory cannot be washed away.** Traced ink can. So remembering is the strongest thing a person can do.

## Cast
| Who | Want | Fear | Voice |
|---|---|---|---|
| **Mo 墨** (vi: Mặc), about ten, apprentice at an ink maker's, a brush as tall as they are, ink on sleeves and nose | To bring the colour back | That blots prove they are not good enough | Short, warm, stubborn |
| **Dot 点** (vi: Chấm), a river otter whose paws are always wet with ink and leave dots wherever they go | Dumplings, and Mo | Heights | Jokes first, notices feelings first |
| **Jing 净** (vi: Tịnh, "clean"), the rival, Bai's student, spotless grey robe | To be perfect | The first mistake | Precise, then shy, then funny |
| **Master Bai 白** (vi: Bạch tiên sinh, "white, blank"), the Pale Scholar, once the greatest calligrapher, tall, white sleeves like blank scrolls | A world with no crooked stroke in it | His own shaking hand | Quiet and courteous. Never shouts, never threatens anyone |
| **Six guardians**, large, old and troubled | Their own name back | | See below |
| **The Moon Weaver**, host of the festival | Light to weave with | | Tired, kind |

**What happened.** At the first Moon Festival, Bai wrote 月 and it became the moon. One stroke shook. Nobody noticed, but he did, every night, looking up. He washed it off. Then he
saw the next crooked stroke, and the next.

## How the chapters push each other
Writing needs the four treasures of the study (brush, ink, paper, inkstone) and water. Each guardian gives one, and each gift lacks the next.
| World | Arrive | The middle | Guardian, and what was washed away | Gift | So we must go |
|---|---|---|---|---|---|
| 1 Valley of First Light | Pages and mountain went white. A white figure on the far ridge | Halves join. Bai tries to wash off Mo's 山 and **cannot**: it was written from memory | Grandpa Moss, a mountain asleep: 山 | **Inkstone** | A stone needs ink. Follow the lanterns |
| 2 Lantern Village | Nobody greets anybody. Jing "tidied up" the names | Jing mocks the wobbly 妈. "So does my mum, when she laughs" | Auntie Ember, who can greet no one: 好 | **Ink stick** | Ink needs clean water. The market has the last spring |
| 3 Night Market | Blank signs, no one can order | Bai offers to teach Mo, if the blots stop. He has not dared write for years | Captain Ladle, a carp who forgot he is a fish, and sells fish soup: 鱼 | **Endless ladle** | The steam splits Mo's brush. Woods |
| 4 Whisker Woods | Something counts them in the dark | Jing holds the brush, writes 心, hides it. "It looks alive" | Granny Tabby, the kindest cat, now fierce: 心 | **Whisker brush** | Jing joins. Paper is only made in the clouds |
| 5 Cloud Station | Trains leave and never return. Bai took the paper | Bai sees ink on Jing's hand. "I like it there." He has no student left | Stationmaster Crane: 回 | **Cloud paper**, one sheet | The last train goes to the festival |
| 6 Moon Festival | No moon. We learn why | The old guardians walk in to help, with vegetable soup | **Master Bai**: 月 | The moon, a little lopsided | He sails to say sorry to other lands (later languages) |

**Ending.** Bai lifts his brush and cannot. "我不会。" His sentence on the sky has one gap: 我学 _ 了. The player writes **会**, and it reads 我学会了！, "I've learned it!" He says it out loud, and 月 comes back in his
own crooked hand.

## Beats
- `arrive` (3 to 5 lines), two or three `after:<level>` beats (1 to 3 lines), `boss-intro` and `boss-outro` (2 to 6). 36 beats, about 120 lines, longest 81 characters.
- After the title card. Any tap finishes the line; **Skip** ends the beat at once. Seen beats never play again unless asked for; each world's gate has "Hear the story".
- Chinese in a beat is a real sentence from the course, already taught, shown large and spoken, with the speaker's line under it as its meaning. That makes the beat the home of that sentence: miss it in recall and you
  are taken back here.
- No beat between two tries of the same level, and no character is ever sad because the player failed.

## Guardians: how a fight reads
Every fight has the same shape, so a child knows it by the second one: **tell, answer, opening**. The guardian does its one big move with a clear half-second tell; the answer to a learning task dodges it; Mo's ink
strikes and colour floods back into one more part of the guardian. A miss splashes Mo pale for a moment and that question comes round again. You cannot lose.
Four beats of the pattern, a line and three beats of the **twist**, then the **finishing move**: the whole screen is sky, and you write the washed-away character from memory. On the last stroke it wakes.
| Guardian | Pattern (tell, then what you do) | Twist | Finish |
|---|---|---|---|
| Grandpa Moss | **Rolling stones.** Breathes in, mumbles a sound. Catch the stone with that character | Two sounds: a word | 山 |
| Auntie Ember | **Shadow guests.** A shadow knocks. Build the sentence that names it and its lantern lights | Wind blows one word out of each line: fill it | 好, as 女 then 子 |
| Captain Ladle | **Flying orders.** Bangs the pot, shouts a sentence. Hand over what it means | His head is soup: write the order down by ear, in order | 鱼 |
| Granny Tabby | **Peek and pounce.** Eyes open, a character flashes and hides. Find it | Two at a time, in order | 心 |
| Stationmaster Crane | **Departures.** Signal drops. Build the sentence; the train goes where it says, even if that is wrong, then comes back | Fog: build it by ear | 回 |
| Master Bai | **The eraser.** Lifts a sleeve, one stroke vanishes. Write it back | Whole words vanish, and three old guardians each take a beat with their own move | 会 |

Jing needs no fight of their own. Their boss is the first mistake, and they beat it in world 4.

## Checked
A script checked that every Chinese character in every line is already taught at that moment, and that every sentence exists in the content lane's draft, except one new one (`w6-s24`, 我不会。). The Vietnamese was written for this story, not
translated word by word, but no native speaker has read it yet.
