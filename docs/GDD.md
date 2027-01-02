# Hanling 汉灵: game design
Version 2. Companion files: `docs/STORY.md` (the spine), `docs/design/CHANGE-REQUESTS.md` (work orders), `docs/design/RED-TEAM.md` (our attack on this).

## The promise
**Write 火 in the air and the row burns.** A puzzle adventure in which characters are magic, and the magic is knowing what they mean and how they are written.

## Fantasy
You are Mo, an apprentice with a brush taller than you and a talent for blots. Write a character, stroke by stroke, and the thing it names answers. Stroke order is the form, as in a martial art. An old
master is erasing everything imperfect, and you walk through six lands to write the moon back.

## Pillars. Cut anything that serves none of these
1. **Writing is casting.** Strokes are the coolest verb in the game, never the chore between levels.
2. **Meaning is mechanics.** A power does what its character means. 水 runs down.
3. **Two halves make one.** Joining parts is the verb of the board.
4. **Crooked is fine, missing is not.** Anyone finishes. Third stars and big casts are for those who want more.
5. **One journey.** Every board, lesson and fight is a step in the same story.

## Loops
| Loop | What happens | What pulls you on |
|---|---|---|
| 30 seconds | Spot two halves, join them, the character speaks and bursts, ink rises, choose what to write, write it, the board answers | The next brushful is two fusions away |
| 5 minutes | One landmark on the road, sometimes a short story beat, a clean stop | What did Bai do next? One more landmark |
| Weeks | Six lands regain colour, 72 characters go from met to kept, a three-minute recall | The book is a true picture of what you know |

## The board: complete rules
Parts 1 to 3 already work on `lane/puzzle`. Part 4 is new.

**1. A move.** Swap two neighbours. In order of priority: the pair is a recipe, so they **fuse**; one is a lantern or both are specials, so they **combine**; a line of three or more appears, so it
**matches**. Otherwise the tiles swing back and no move is spent.
**2. Specials.** Four in a line leaves a brush stroke (row or column). An L or T leaves a bloom (3 by 3). Five leaves a lantern (every copy of the character you swap it with).
**3. Fusion.** Two tiles become the character. The burst is a plus; the **calling** character shown above the board bursts 3 by 3. Its recipe card hides more each time you succeed (half, whole, meaning only, and sound only where there are two things to make).
**4. Ink and powers.**
- Up to three characters hang as paper charms from Mo's brush, below the board. They show the character only. Hold one for its picture, sound and meaning.
- A charm that can also be made on this board starts **asleep**. Make it once: it wakes with a brushful of ink. You gain the power from what you just made.
- **Ink:** 1 per matched group, 3 per fusion, 5 when it was calling. Cascades count. Clears caused by a cast give none. A brushful is 10.
- **Casting** costs a brushful and **no move**. Tap the charm, aim (the cells it will touch glow), write the character over the board. **The last stroke sets it off.** Written from memory
  without a hint, some ink comes back. A **Cast** button does the same without writing. Backing out before the last stroke costs nothing.
- **大 is an adjective.** Alone it does nothing. In front of a nature word it makes a real word and a bigger shape: 大火, 大水, 大山, 大雨, 大雪. It costs a second brushful, so from world 2 the question is always: spend now, or save?

### Powers in the beta
| Power | What it does, cut off at the edge | With 大 | Why it is true |
|---|---|---|---|
| 水 water | Runs from the chosen tile to the floor, then pools one tile to each side | That column and both neighbours, down to the floor | Water flows down and pools. 大水 is a flood |
| 火 fire | Burns along the row | Three rows | Fire spreads |
| 山 mountain | A peak rises: 1 tile, 3 below it, 5 below that | From its peak all the way to the floor, ever wider | The shape is the character |
| 明 bright | Every 日 and 月 shines and clears | no | Its parts are what it lights |
| 吃 eat | All copies of a chosen **food** (鱼) | no | Verb plus object |
| 喝 drink | All copies of a chosen **drink** (茶, 水) | no | Verb plus object |
| 去 go | All copies of a chosen character leave | no | Off you go |
| 雨 rain | In every column one drop lands: that tile and the one below | Two drops in every column | Rain falls everywhere, not where you aim |
| 雪 snow | The bottom two rows | The bottom three rows | Snow settles on the ground |
| *P1* 手 hand | Swap any two tiles, anywhere | no | A hand picks up and puts down |
| *P1* 来 come | The four nearest copies of a chosen character gather round it | no | The opposite of 去 |
| *P1* 们 plural | The tiles around a chosen 我 or 你 become the same | no | One becomes several: 我, 我们 |

Words such as 是, 很, 的, 吗 get **no** power. Inventing one would teach a wrong meaning. They live in sentences. We do not teach the five phases (木火土金水) as a system in the beta, since 土 and 金 are not in
the course. Art and sound may use them as families: how wood, fire, earth and water move. One true pair is a P1 secret: **木 feeds 火**.

### Ambiguous cases, settled
1. A swap that both fuses and makes a line does both, in one move. A fusing tile that carries a special sets it off.
2. Only the player fuses. Tiles that fall side by side never join by themselves; the find belongs to the player.
3. 木 swapped with 木 is a fusion whenever 林 is in the level, even inside a longer row.
4. New specials and the burst appear where the tile you moved lands.
5. Specials caught by a cast go off. Cleared tiles count for collect goals. A cast never counts as a fusion.
6. 大 waits for a nature word; other charms dim. Tap 大 again to put it back.
7. 吃 on tea, or 喝 on fish: nothing is spent, Dot says "茶 is a drink. Try 喝." and the verb is recorded as missed.
8. A cast that meets the last goal wins at once.
9. **The last brushful.** With no moves left but ink for a cast that is possible, the game waits for it. It never sells anything.
10. No legal swap left: free shuffle, and it says so. Illegal swaps, hints and opening a charm never cost a move.

**Losing.** "The Blank is thick here today." Retry at once. After two losses: five free moves, and recipes show one step more. After two losses the road beyond also opens, so a puzzle never stands between a learner and a lesson.

## The light RPG layer
Simple test: an eight-year-old can say each rule in one sentence.
| Rule | In one sentence | Detail |
|---|---|---|
| **Party** | Three friends travel with you | Characters you have met. They walk with Mo on the map. On a board they are the charms on the brush. P0: the level brings a set that suits it. P1: swap one for a friend of your own |
| **Gear** | Every guardian gives you one writing tool, and it makes ink better for ever | Inkstone: holds two brushfuls (from w2). Ink stick: start each board with 3 ink (w3). Ladle: start with 5 (w4). Whisker brush: memory gives back 5, not 3 (w5). Paper: for the moon. Gear belongs to the world you play in, so boards stay balanced |
| **Bond** | A character you still remember tomorrow becomes yours | Met, Remembered, Close, Kept: the spaced-repetition strength, nothing else. Its card gains line, wash, full colour, then a red seal. **It cannot be ground, bought or lost.** When memory fades the card says "would like a visit" |
| **Level** | Your level is how many characters you have kept in mind | The count at Remembered or better. It can only rise by remembering on another day |

No experience points, attack numbers, crafting or currency. Bond never changes the strength of a power: knowing more already wins.

**Arriving.** The road crosses into a new land: full-screen painting, pale; the land's name in large characters and your language; two seconds or a tap. Then the arrive beat. As landmarks are finished the colour returns.

## The landmarks: how each one plays
**Lesson, "Four pale cards".** Four characters stand in the land as drawings with no ink. Each correct answer from memory gives one a coat: line, wash, full colour. At the third coat it comes alive as a painted card and joins you. A miss removes nothing;
it shows you and asks again a few steps later. 3 to 4 minutes. *Why it is a game:* you are painting four things back into the world, not filling a bar.
**Puzzle.** 2 to 4 minutes, as above.
**Brush, "Forms".** Mo practises in the air. Each character is traced, written with help, then from nothing, and on the last stroke its element sweeps the screen. One round lacks a single stroke: write only that one. 3 minutes. *Why it is a game:* every form ends in a spectacle that you caused.
**Guardian.** 4 to 5 minutes. Tell, answer, opening; a twist; a finishing move by hand. All six are in `docs/STORY.md`.
**Recall, "Campfire".** Three minutes, up to 12 due items, never the same question for an item twice running. Miss one and, if it lives in a story beat, you see and hear that moment again.

## The difficulty wave
`novice` misses most moves and 6 in 10 characters; its first-try win rate sets the wave, tolerance 7 points. `knows` sees as much as `ignores`, but knows the characters. It wins nearly always, and that is right: knowing is worth a lot (D-026).
Its target is to **use 55 to 70% of the moves** (50% is the floor; the first board is the exception, 12 moves of which `knows` uses 42%, so that it is short and its numbers small), and the tension is in the stars: three ask for 35% of the moves to spare. From w1-p2 on, `knows` beats `ignores` by 25 points or more. Measured on 300 games the boards were not tuned on.
| Level | novice wanted | novice | knows uses % | Role | | Level | novice wanted | novice | knows uses % | Role |
|---|---|---|---|---|---|---|---|---|---|---|
| w1-p1 | 95 | 94 | 42 | Toy: first fusion, first cast | | w4-p1 | 80 | 76 | 55 | Breather |
| w1-p2 | 85 | 86 | 55 | Practice. 水, first aim | | w4-p2 | 60 | 62 | 54 | Climb |
| w1-p3 | 70 | 67 | 53 | Small peak: three charms | | w4-p3 | 50 | 57 | 56 | Peak |
| w2-p1 | 85 | 89 | 58 | Breather. Inkstone and 大 | | w5-p1 | 75 | 77 | 55 | Breather |
| w2-p2 | 65 | 64 | 67 | Climb | | w5-p2 | 55 | 62 | 61 | Climb. 去 |
| w2-p3 | 55 | 53 | 61 | Peak | | w5-p3 | 45 | 50 | 61 | Hardest in the beta |
| w3-p1 | 80 | 76 | 62 | Breather | | w6-p1 | 70 | 72 | 56 | Breather. 明 returns |
| w3-p2 | 70 | 75 | 55 | New toy: 喝 | | w6-p2 | 50 | 52 | 70 | Last peak. 雨, 雪 |
| w3-p3 | 50 | 56 | 58 | Peak: 吃 or 喝? | | w6-p3 | 65 | 69 | 61 | Victory lap before Bai |

Peaks come from more kinds of tile and a barer recipe card, not from a cruel move count.

## Rewards
Cards (72, painted by your own memory), gear (5), lands regaining colour, stars for pride. Stars unlock nothing. P1: one hidden fusion per world that no goal mentions, with a gold edge on its card. No coins, chests, timers, leagues, streaks or ads.

## The first ten minutes
| Time | What happens | Feeling |
|---|---|---|
| 0:00 | Title. One button, language already guessed | |
| 0:10 | A pale valley before dawn. Lift the sleepy sun: 日 speaks and shows its oldest form | I did that |
| 0:35 | The moon is still up. Bring them together: 明, and light runs across the valley | So *that* is how it works |
| 0:55 | Mo and Dot, four short lines. A white figure on the ridge | Who is that? |
| 1:15 | Lesson one. 日 already has its first coat. Paint 月, 山 and 水 back; write 山 | I can write Chinese |
| 4:15 | First board. A hand shows 日 beside 月. Fuse: 明 wakes on the brush with a full brushful | |
| 4:45 | First cast. Every sun and moon lights up, and half the board falls | The wow |
| 6:30 | Won with moves to spare. What you can now do | |
| 7:00 | Lesson two: 人 口 大 小, and the first joke you can read in Chinese: 山大，人小。 | I understood that |
| 10:30 | Second board: 水 is on your brush. Clean stopping point | One more? |

## Moments worth sharing
Writing 大火 and three rows burn. Bai failing to wash off a 山 you wrote. Handing a carp the character for fish. Finishing 我学会了. P1: save your finished brushwork as a picture, made on the device, with no name or link.

## What we do not do
No lives, energy, purchases, ads. No "so close" screens, streak guilt, countdowns or leaderboards. No character sad at the player. No power that bends a meaning. No invented history. No violence: guardians wake, Bai learns. No auto-play into the next level.

## Mechanic to learning goal
| Mechanic | Skill | Recorded when |
|---|---|---|
| Fuse from a hidden recipe | build: meaning or sound to parts | Only without the full recipe (R-28) |
| Choose and cast a charm | read: meaning seen in its consequence | Never. It is practice |
| 吃 or 喝 on a tile | read, verb plus object | Yes: there is a wrong answer |
| Write to cast, finishing move, missing stroke | write: order, direction, from memory | Yes. With an outline or hint it is `hinted` |
| 大 plus nature word | adjective before noun | Never here; in lesson sentences |
| Three coats | three spaced retrievals per new character (R-02) | Yes |
| Guardian pattern | listening, sentence building, memory | Yes |
| Story sentence, and the way back to it | reading in context | The miss, not the replay |

## What we measure
No telemetry. **Simulator:** the wave, what knowing is worth, casts per game (2 to 4 for `knows`). **Property tests:** retrieval share and spacing, every fight finishes. **Panel:** the rubric, the closed-book test, and three questions: what does each power
mean? what does Master Bai want? where did you stop caring? Panel agents are not learners; real players decide the rest.
