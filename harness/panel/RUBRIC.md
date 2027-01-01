# Rubric and beta gate
Written before the first line of game code. Changing a threshold needs a decision record and never happens in the cycle it would rescue.

## Scores (1 to 5, half points allowed, each with evidence: a screen, a step, a quote)
| Key | Question | 5 looks like | 2 looks like |
|---|---|---|---|
| first | First two minutes | I knew what to do and did something delightful within a minute | I read instructions, or was lost |
| fun | Fusion board | I wanted one more go, and the characters mattered to winning | Generic, or the Chinese was decoration |
| write | Stroke practice | It caught my mistakes fairly, showed me how, and I wrote one from memory | It accepted scribbles or rejected good strokes |
| learn | Learning | I can recall characters, sounds and a sentence after I stop | I tapped through without thinking |
| accurate | Chinese, origins, tones | Nothing a teacher would correct | Errors in tone, stroke, meaning or history |
| look | Art and feel | One painted world I want to step into (average of the Art rubric) | Mixed styles, placeholder feel |
| story | Story and bosses | I know who I am, who I face, why this boss, and I want the next chapter | Text between levels, interchangeable bosses |
| sound | Voice, effects, music | Clear natural voice, satisfying effects, pleasant music | Missing, harsh or wrong |
| clear | Usability and access | Readable, reachable, forgiving on a small phone | Small targets, clipped, trapped |
| native | Made for my language | Explanations speak from my own language | Translated feel, leaks |
| return | Would I open it tomorrow | Yes, and I know what for | No |

Reviewers score only what they could observe. An agent cannot hear: `sound` is scored from the audio lane's measured evidence and is
marked "measured, not heard". `learn` is scored by a closed-book recall test the reviewer takes after playing.

## Art rubric (1 to 5 each)
| Key | Question | 5 | 2 |
|---|---|---|---|
| beauty | Is it beautiful? | I would use it as a wallpaper | I would be embarrassed to be seen with it |
| meaning | Cover the caption: does the picture give the meaning and keep the character exact? | Instantly, and every stroke is visible | Guesswork, or strokes hidden or altered |
| one-hand | Do all screens look made by one artist? | Shuffled crops belong together | Several styles |
| hero | Are the hero, companion, villain and bosses appealing and recognisable? | Someone would draw them | Stiff, generic or interchangeable |
| world | Does it feel like a journey through a place? | Every world known from a thumbnail | Backgrounds behind buttons |
| original | Is it its own thing? | Familiar tradition, new work | I can name what it copies (this is a **blocker**) |

Findings carry a severity: **blocker** (cannot finish, teaches something wrong, loses progress), **major**, **minor**.

## Beta gate: all must hold in the same cycle
1. Every automated gate passes: types, unit tests, content validation, browser checks on the full device matrix, zero page errors.
2. No open blocker, and no open major in `accurate` or `write`.
3. Mean of each dimension across reviewers is at least 4.0.
4. Art `beauty` averages at least 4.0 by itself.
5. No single reviewer's mean is under 3.5.
6. At least 80% of player reviewers answer yes to "would you open it tomorrow".

## Honesty rules
- Reviewers are fresh agents each cycle and do not see earlier scores. Only the critic keeps memory.
- The coordinator never edits a review. Disagreement goes in the triage, next to the finding.
- If a dimension falls between cycles, the ledger says so.
