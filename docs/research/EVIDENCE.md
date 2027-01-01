# What works: the evidence behind the design rules

## How to read this
- Written for builders. Each section ends with **So we build**, pointing at a rule in `DESIGN-RULES.md`.
- **What we actually saw.** Page fetching was blocked in this session. We searched and read abstracts and excerpts returned by search. No paper here was read
  in full. `[A]` = the abstract or an excerpt of the paper itself; `[S]` = only another source's summary of it. Check the original before quoting a number publicly.
- **Strength** is ours: *strong* = meta-analysis or many studies agree; *moderate* = several studies, or one good one close to our case; *weak* = one small study, or it is a stretch.
- None of this shows that *our game* works. Only real learners can.

## 1. Retrieval practice. Strong, adults; moderate, children
- A meta-analysis of testing versus restudy found about d = 0.50, larger when learners recall than when they only recognise, and better with feedback (Rowland 2014) [S, 1].
  A later review gives g = 0.67 in classrooms (Adesope 2017) [S, 2].
- Adults, 98 learners, 16 word pairs: 5 or 7 retrievals in a session beat 1 or 3 on every later test, but **per minute spent, 1 was best**. Gains from extra
  repetition shrink with time (Nakata 2017) [A, 3]. So 3 is a compromise we chose, and the rest belongs on other days.
- Children about 9: retrieval beat restudy after a week when they had to fill in the word, but not on multiple choice (Goossens) [S, 4]. The benefit grows with age between 7 and 14 [A, 5].
- **So we build:** R-01, R-02, R-09, R-11. For children use hints and easy wins, not harder tests.

## 2. Spacing. Strong, adults; moderate, children
- L2 meta-analysis, 48 experiments, 98 effects, 3,411 people: medium to large benefit. Longer gaps equal shorter gaps right away and **beat them later**. **Equal and
  expanding schedules were equivalent** (Kim & Webb 2022) [A, 6].
- The best gap grows with how long you want to remember, but as a shrinking share: roughly 20 to 40% for a one-week goal and 5 to 10% for a one-year goal, over 1,350 people (Cepeda 2008) [A, 7].
- A large app study reported 12% more daily engagement from a better forgetting model (Settles & Meeder 2016) [A, 8]. That is engagement, not proven learning.
- **So we build:** R-03. Do not spend engineering on a perfect curve. Spend it on getting people back for a 3 minute review.

## 3. Handwriting, typing, recognising. Moderate, and truly mixed
- **For:** adult learners who wrote characters did better on recognising words and linking form to meaning. Typing pinyin helped sound instead (Guan et al. 2011) [A, 9].
  A review reaches the same split (Lyu et al. 2021) [A, 10]. In 131 Beijing children aged 7 to 10, copying skill related strongly to reading (Tan et al. 2005) [A, 11]. That is correlation, in native speakers.
- **Against, or "not for the price":** a replication with delayed tests concluded that extra handwriting practice is an ineffective use of class time. Teachers report giving it
  at least a third of course time (Lu, Ostrow & Heffernan 2019) [A, 12]. They also say simply swapping in more word practice may not be the answer.
- Reading it together: writing helps memory of the *form*; sound needs its own practice; writing is slow. So write less, but from memory.
- **So we build:** R-04, R-05, R-08, R-22. The owner asked for proper writing, and that is right as a goal in itself. Just do not claim it is the fastest route to reading.

## 4. Stroke order. Weak as a memory aid; firm as a convention
- 40 adult learners with alphabetic first languages: **stroke animations lowered recognition accuracy, and component colouring lowered accuracy and slowed responses**. Neither changed
  matching to meaning. The authors call it interference (Hou & Jiang 2022) [A, 13].
- 60 Thai secondary students: stroke animation gave no advantage for learning the form [S, 14]. An older chapter found animation as good as writing and better than reading [S, 14b].
- Children learning made-up characters: repeated writing helped, and the *writing action, not the stroke order*, explained it (Naka 1998) [A, 15].
- We found **no** study showing that correct order by itself improves memory. We teach it because it is the standard, it makes writing legible and quick, and handwriting input expects it.
- **So we build:** R-06, R-07. Never tell users "stroke order improves memory".

## 5. Components (radicals). Moderate, beginners
- Complete beginners recalled better when told about components **before or at first meeting** (Taft & Chung 1999) [A, 16].
- Beginners learned characters that share a radical better **in groups**; for intermediate learners it made no difference (Xu, Chang & Perfetti 2014) [A, 17].
- It does not help with characters whose parts do not show the meaning (Chen & Feng 2020) [A, 18].
- Most characters are meaning plus sound, about 80% by common estimates [S, 19]. But the sound part is fully regular in only about 31 to 41% of school characters, ignoring tone [S, 20].
- **So we build:** R-13, R-14. And a planning idea: group by shared part where the theme allows (妈 吗 share 马; 林 想 相 share 木; 吃 喝 吗 share 口).

## 6. Picture mnemonics and origins. Moderate at first, weak later
- Imagery mnemonics gave **more forgetting** than rote learning over time in one early study (Wang & Thomas 1992) [A, 21]. Others found benefits that last [S, 22]. Studies disagree.
- 66 non-beginners: key images with a short verbal formula gave better **writing** straight after; reading was equal across methods; the edge was gone at one week (Chang et al. 2022) [A and S, 23].
- Combining meaning-based chunking with practice beat rote at one week (Xu & Padilla 2013) [S, 22].
- Where pictures mislead: only 26 of our 72 are pictographs (`ETYMOLOGY-AUDIT.md`), and 13 of 23 fusions are meaning plus sound. A game that says "characters are pictures" teaches a
  false model exactly when learners move to harder characters. False stories are also the easiest thing for a teacher to attack.
- **So we build:** R-15, R-16. Idea worth testing: let learners write or pick *their own* story. Self-made mnemonics are less studied for writing, one pilot only [S, 22].

## 7. Tones. Strong that training works; weak on many voices
- American adults trained on tone pairs in 8 sessions over 2 weeks went from 69% to 90% correct. It carried to new words and speakers and lasted 6 months (Wang et al. 1999) [S, 24].
- Many-talker training in general: g = 0.92 before to after, g = 0.67 against controls; gains last, and spread partly to new sounds (Uchihara et al. 2025) [A, 25].
- But **many voices versus few** is not clearly better: pooled g = 0.46 falls to -0.04 after correction for bias, 18 studies (2021) [A, 26]. With Mandarin tones, 60 English
  speakers, 8 sessions: no advantage in generalising for many voices (Dong et al. 2019) [A, 27].
- First-year students seeing **contour plus pinyin** improved more than those seeing contour only (Liu et al. 2011) [A, 28].
- English speakers confuse T2 with T3 most, then T1 with T4; they listen for height more than direction [S, 29]. Vietnamese speakers confuse T1 with T4 [A, 30]. See `L1-NOTES.md`.
- Tone 3: textbooks' full dip may cause errors; learners overuse it. "Low tone" teaching is promising but not settled [A, 31].
- Children: results for many-voice training are mixed [S, 27].
- **So we build:** R-18 to R-22. Two good voices now beat twelve voices later.

## 8. Pinyin and when to show characters. Moderate, mixed
- Early characters: better reading and writing, no harm to speaking, middle school beginners (Knell & West 2017) [A, 32]. A critic notes the early group simply had more hours (30 versus 20) [A, 33].
- Delaying characters helped sound discrimination and fluency in an older study (Packard 1990) [S, 34]. One review calls the whole literature weak [S].
- Advanced learners judged tones better after learning with characters; complete beginners did better with pinyin (one study) [A, 35].
- We found no eye-tracking proof that pinyin "steals attention". Treat R-23 as sensible design, not proven fact.
- **So we build:** characters from minute one, sound always with them, pinyin as a fading helper.

## 9. Sentences and grammar order. Moderate
- Learners seem to build structures in a stable order across first languages. In one proposed Chinese hierarchy, basic word order and **的 phrases come before classifiers** (thesis, processability framework) [S, 36].
  Our plan has classifiers in w3 and 的 in w6. 的 is also the most frequent character in Chinese [data, 37]. See K-9.
- Older learners move faster with explicit rules. In a mini-language study, instruction type mattered more than age: 5 to 7 year olds also responded to explicit teaching (Lichtman 2016) [A, 38].
- Word sets that are alike in meaning *can* interfere (一 二 三; 妈 爸). Recent results are mixed, and spacing the members out may help (Nakata & Suzuki 2019) [A, 39]. Themed groups are fine.
- **So we build:** R-12, R-24, R-25, R-26.

## 10. The game itself. Moderate, children; weak for languages
- 58 children aged 7 to 11: when the maths *was* the game mechanic, they learned more than when it was bolted on (Habgood & Ainsworth 2011) [A, 40]. Later work agrees on learning but says
  the cause is **attention**, not motivation (Cutting & Iacovides 2022) [A, 41]. Another team warns that integration does not remove distraction (Brom et al. 2022) [A, 42].
- **We found no study of match-three games for learning characters.** Our core idea is a good bet, not a proven one. The bot test in R-27 is the cheapest honest check we have.
- In plain match-three you can win on colour. Then attention goes to colour. So character form must decide moves.
- **So we build:** R-27, R-28.

## 11. Gamification, rewards, streaks. Strong for harm of promised rewards; moderate on streaks
- Gamification overall: small gains for learning (g = 0.49), motivation (g = 0.36) and behaviour; the last two are unstable. Story and social play help behaviour (Sailer & Homner 2020) [A, 43].
- 128 studies: rewards for taking part (d = -0.40), finishing (-0.36) or performing (-0.28) lowered later free-choice interest (Deci, Koestner & Ryan 1999) [A, 44]. This is disputed by some authors.
- A 16-week university course with badges and a leaderboard: motivation fell compared with the same course without them (Hanus & Fox 2015) [A, 45]. Adults, not children.
- Seven studies: showing an unbroken streak raises engagement; **showing a broken one lowers it**, and people treat the streak as the goal. Some switched language rather than restart (Silverman & Barasch 2023) [A, 46].
- **So we build:** R-30. Count what was learned and the days played in total. Never show a break.

## 12. Session length. Weak
- We found no good study comparing, say, 5 and 15 minutes a day for app vocabulary. The end of a question set is a natural exit point [S, 47]. Spacing (section 2) favours short and often.
- **So we build:** R-29, and we measure it.

## 13. Children and adults side by side
| | Children about 6 to 12 | Adults |
|---|---|---|
| Retrieval | Helps, less when young. Use hints, recall with pictures at first | Helps strongly |
| Rules | Example first, rule behind a tap. Explicit rules help more from about 12 [S, 48] | One clear sentence early |
| Rate | Slower in classroom-like settings [S, 48] | Faster at the start |
| New items a day | 2 to 4 (ours) | 4 to 8 (ours) |
| Rewards | Most at risk from promised prizes | Still at risk |
| Writing | Wider tolerance, bigger targets | Normal |

## What we could not settle
1. Best session length. 2. Whether fusion play teaches anything by itself. 3. Whether 2 or 4 voices matter. 4. Whether our spirits help after a week. 5. Any effect for learners over 60.
All five can be answered cheaply in a beta: log item accuracy at 1, 7 and 30 days, and randomise one thing at a time.

## Sources
1. Rowland 2014, Psychological Bulletin. https://pubmed.ncbi.nlm.nih.gov/25150680/ (figure via https://www.doi.org/10.3389/feduc.2021.581216)
2. Adesope et al. 2017, as summarised in https://www.doi.org/10.3389/feduc.2021.581216
3. Nakata 2017, Studies in Second Language Acquisition 39. https://eric.ed.gov/?id=EJ1164199
4. Goossens et al., via https://repub.eur.nl/pub/58790 and https://repub.eur.nl/pub/72816
5. Developmental improvements in the ability to benefit from testing. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11688304/
6. Kim & Webb 2022, Language Learning 72. https://onlinelibrary.wiley.com/doi/10.1111/lang.12479
7. Cepeda et al. 2008, Psychological Science 19. https://pubmed.ncbi.nlm.nih.gov/19076480/
8. Settles & Meeder 2016, ACL. https://aclanthology.org/P16-1174 (seen through a mirror of the same paper)
9. Guan, Liu, Chan, Ye & Perfetti 2011, J. Educational Psychology. https://www.lrdc.pitt.edu/perfettilab/pubpdfs/Writing%20strengthens%20Guan%20JEP.pdf
10. Lyu, Lai, Lin & Gong 2021, synthetic review. https://hub.hku.hk/handle/10722/305075
11. Tan et al. 2005, PNAS 102. https://pmc.ncbi.nlm.nih.gov/articles/PMC1150863
12. Lu, Ostrow & Heffernan 2019, AERA Open 5(4). https://doi.org/10.1177/2332858419890326
13. Hou & Jiang 2022, Frontiers in Psychology. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9403612/
14. Is animation always better for learning Chinese characters? https://www.benjamins.com/catalog/csl.22005.yan ; 14b. https://www.academia.edu/111709798/
15. Naka 1998. https://link.springer.com/content/pdf/10.3758%2FBF03211399.pdf
16. Taft & Chung 1999, Psychologia 42(4). https://cogpsy.educ.kyoto-u.ac.jp/psychologia/ab/4245.htm
17. Xu, Chang & Perfetti 2014, Modern Language Journal 98. https://www.lrdc.pitt.edu/perfettilab/pubpdfs/ChineseRadicalBasedGrouping.pdf
18. Chen & Feng 2020, SAGE Open. https://doaj.org/article/0481ce65bd28440e802d3c961fb5846d
19. Figure attributed to Shu et al. 2003 and Chen et al. 1996, via https://studycli.org/learn-chinese-characters/ and other summaries
20. Shu et al. 1998, cited in Wu et al. 1999. https://czgclinic.pku.edu.cn/static/main/uploads/faculty/zhou_xiao_lin/1999%20Wu%20et%20al.%20LCP.pdf
21. Wang & Thomas 1992, Language Learning 42. https://stars.library.ucf.edu/facultybib1990/600
22. Summaries in a mixed-methods pilot on self-made mnemonic stories. https://arxiv.org/pdf/2611.01973
23. Chang, Tang, Lee & Chen 2022, Frontiers in Psychology. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9125332/
24. Wang, Spence, Jongman & Sereno 1999, via https://pmc.ncbi.nlm.nih.gov/articles/PMC6131621/ and https://core.ac.uk/download/213404727.pdf
25. Uchihara, Karas & Thomson 2025, SSLA 47. https://www.cambridge.org/core/product/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader
26. Talker variability meta-analysis 2021, JSLHR. https://pubs.asha.org/doi/10.1044/2021_JSLHR-21-00181
27. Dong, Clayards, Brown & Wonnacott 2019, PeerJ. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6690337/
28. Liu et al. 2011, Language Learning 61. https://www.lrdc.pitt.edu/perfettilab/pubpdfs/Liu_et_al-2011-Language_Learning.pdf
29. https://pmc.ncbi.nlm.nih.gov/articles/PMC7954216 and related results
30. National Taiwan University study. https://scholars.lib.ntu.edu.tw/entities/publication/1e599d15-9c1f-4767-b745-1ebb240efa3c/details
31. Tone 3 teaching comparison, University of Florida. https://slam.lin.ufl.edu/wp-content/uploads/sites/106/2020/03/paper10.pdf
32. Knell & West 2017, Foreign Language Annals 50(3). https://zendy.io/title/10.1111/flan.12281
33. Krashen 2017. https://mail.sdkrashen.com/content/articles/2017_early_vs_delayed_.pdf
34. Packard 1990, as summarised in later studies of delayed character instruction, for example https://scholarworks.gsu.edu/alesl_diss/21
35. Orthographic input and Mandarin words, 17 advanced, 29 intermediate, 21 new learners. https://www.cambridge.org/core/journals/applied-psycholinguistics/article/effect-of-secondlanguage-orthographic-input-on-the-phonological-encoding-of-mandarin-words/2EBEFD0811B23383FA496616F598566D ; conference version https://mail.sprosig.org/tal2018/180620_oral_session_9/TAL_2018_paper_15.pdf
36. Victoria University of Wellington thesis on processability in Chinese. https://ir.wgtn.ac.nz/handle/123456789/23893
37. Jun Da character frequency list, as shipped in the open `hanzi` npm package
38. Lichtman 2016, Journal of Child Language. https://www.cambridge.org/core/product/457C069A5339D656788E7E8D217B2A3A
39. Nakata & Suzuki 2019, SSLA. https://www.cambridge.org/core/product/F58BA8D70385603B9C42E408BFCB8A10
40. Habgood & Ainsworth 2011, J. Learning Sciences 20(2). https://nottingham-repository.worktribe.com/output/23577510
41. Cutting & Iacovides 2022. https://eprints.whiterose.ac.uk/189921/1/LearningByDoingCuttingAndIacovides090822.pdf
42. Brom et al. 2022, Frontiers in Psychology. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.856623/epub
43. Sailer & Homner 2020, Educational Psychology Review. https://link.springer.com/article/10.1007/s10648-019-09498-w
44. Deci, Koestner & Ryan 1999, Psychological Bulletin 125. https://pubmed.ncbi.nlm.nih.gov/10589297/
45. Hanus & Fox 2015. https://www.smhp.psych.ucla.edu/pdfdocs/gamil.pdf
46. Silverman & Barasch 2023, J. Consumer Research. https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb
47. Quiz app usage study. https://www.cambridge.org/core/product/79C8F00E48D521ED3BCFE0625B5549F3/core-reader (attribution to this link is likely, not certain)
48. Age and instruction. https://eprints.lancs.ac.uk/236876/1/2026WensiZhangPhD.pdf and https://theconversation.com/whats-the-best-way-to-teach-children-a-second-language-new-research-produces-surprising-results-122059
