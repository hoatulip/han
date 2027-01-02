# Card briefs

For the creative director, the blind panel and the judge. One brief per character; the same content as data is in `card-briefs.json` (the data wins if the two ever differ).

Status: 73 of 73 characters.

## How to read a brief
- **Strokes** are numbered in writing order, and the descriptions were checked against the stroke shapes we ship (hanzi-writer-data). Left and right mean the viewer's left and right.
- **Historical**: the picture shows what the oldest known form shows. It does *not* mean each modern stroke was that part in the old form. **Memory**: our own picture for today's shape. The card must say so, for example "Picture to remember", and never "origin".
- **Flourish**: what may grow out of which stroke, and what would read as a false stroke (layer 2 of the three layers in `harness/panel/ART-LOOP.md`).
- **Oracle form** describes one typical old shape; real inscriptions vary. Each was compared with real glyph shapes from two reference sets (the jgw-1203 data set and the font Oracular, see `OLD-FORMS.md`). The number in brackets says how many of the two show it. Where it says none, neither set has one or we never claimed one: do not draw an old form. Both sets are modern drawings, not rubbings, so a paleographer should still look before public launch. Exact lines to draw exist only for world 1 (`old-forms.json`).
- **Confidence** uses the values of `ETYMOLOGY-AUDIT.md`: attested, debated, later-form.
- **Blind**: for clear pictures, any of the listed words counts. For the rest, offer the four options; the right one is in bold.
- **Backup**: use only after the first idea fails its rounds.

## Rules for every card
1. Every stroke is a part of the object. If a stroke would be "just there", stop and ask for a new idea.
2. Strokes that do not touch in the character do not touch in the picture. Hooks stay hooks: each has a job below.
3. A flourish is thinner, paler or softer than every stroke. Nothing in it is stroke-thick, straight and dark at the same time.
4. A part keeps its picture everywhere: 日 is always the golden sun, 月 the crescent, 女 the woman with level sleeves, 子 the baby, 口 the open mouth, 木 the tree with roots, 马 the galloping horse, 目 the upright eye, 心 the beating heart, 门 the open gate, 亻 a person in side view, 犭 an animal reared up in side view.
   Exceptions, because the shape there is *not* that thing: 月 in 有 is meat; the box in 中 国 回 只 is not a mouth.
5. Faces only on people and animals.
6. Scenery must not write a stroke: water under 日 makes 旦, a bright sash on 大 makes 天. Check every rough with `CARD-SCENERY-RULE.md`.

## World 1

### 日 (4 strokes, historical)
- **Oldest form:** Oracle bone. The sun, a round shape with a dot or short line inside. *(attested)*
- **Picture:** A great round pale-gold sun sinking into lit cloud. The strokes are its burning limb, deep red to orange, and one dark cloud bank crosses its face.
- **Strokes:**
  1. left edge of the sun's burning rim
  2. top edge and right edge of the same rim, turning in one sweep
  3. the dark cloud bank across the sun's face (where the old form has its mark)
  4. bottom edge of the rim, closing the sun
- **Flourish:** Soft glow round the disc, thin cloud wisps running on from stroke 3 at the left only. Bright disc, darker strokes: the other way round it reads as a picture frame. False stroke risk: hard spikes, a sharp disc edge, any second bar inside (makes 目).
- **Oracle form (2 of 2):** A closed ring with one short level line or dot in the centre that touches nothing. Meant as round, usually carved as a soft-cornered square.
- **Avoid:** No face on the sun. No window, box or lantern. Do not explain the mark as a sunspot or a bird. Stroke 3 stops short of the right edge: keep the gap.
- **Blind:** says sun
- **Look-alikes:** 目 口 回

### 月 (4 strokes, historical)
- **Oldest form:** Oracle bone. A crescent moon. *(attested)*
- **Picture:** A waxing crescent, horns pointing left, with the dim rest of the moon just visible and two thin clouds drifting across it.
- **Strokes:**
  1. the dim left edge of the moon, trailing off at the foot into a wisp of cloud
  2. the lit crescent: upper horn at the top left, bright back down the right side, the hook is the lower horn curling left
  3. upper thin cloud across the dim part
  4. lower thin cloud across the dim part
- **Flourish:** Moon glow off the outer side of stroke 2; cloud mist trailing away left from the foot of stroke 1 and from the free ends of 3 and 4. False stroke risk: mist closing the open foot (makes 日 or 目), or a third cloud bar.
- **Oracle form (2 of 2):** A crescent of two lines: one almost straight upright and one bow beside it, the ends of the bow running a little past the upright. Some forms have one short line inside, some have none.
- **Avoid:** No full moon. Do not lay the character over a separate crescent: stroke 2 must be the crescent. No face in the moon. Keep the foot open.
- **Blind:** says moon / crescent moon
- **Look-alikes:** 日 目 有

### 山 (3 strokes, historical)
- **Oldest form:** Oracle bone. Three mountain peaks side by side. *(attested)*
- **Picture:** Three peaks rising from one long foothill, the middle one tallest, snow on each top.
- **Strokes:**
  1. the tall middle peak
  2. the left peak, then the long foothill running right along the ground
  3. the right peak
- **Flourish:** Snow dust blowing off the three tips, pines along the top of the foothill, mist pooling pale in the two valleys. False stroke risk: a tree as tall as a side peak (a fourth upright), or a mist band that reads as a level line.
- **Oracle form (2 of 2):** Three pointed peaks in a row on one flat base line, the middle one highest.
- **Avoid:** No fire or volcano: old 山 and old 火 look alike, so keep it cool and snowy. Do not fill the valleys with solid rock, or the strokes vanish.
- **Blind:** says mountain / mountains / peaks
- **Look-alikes:** 上 小 火

### 水 (4 strokes, historical)
- **Oldest form:** Oracle bone. Water flowing in a stream. *(attested)*
- **Picture:** A stream seen from above: one strong current with side streams joining and leaving it.
- **Strokes:**
  1. the main current, its hook an eddy curling back at the foot
  2. the left side stream: a short run right, then a bend down and away to the left
  3. the upper right stream, flowing down into the main current
  4. the lower right stream, leaving the main current and spreading
- **Flourish:** Spray and ripples spilling outward from the lower ends of 2 and 4 and from the hook of 1. False stroke risk: a splash filling the gap between 1 and 2, or a level ripple through the middle (makes 木).
- **Oracle form (2 of 2):** One long winding line from top to bottom, with two or three short dashes or drops on each side of it.
- **Avoid:** No tap, bottle or single drop. No leaves or bark: 木 has nearly the same skeleton. Strokes 1 and 2 do not touch: keep clear ground between them.
- **Blind:** says water / river / stream
- **Look-alikes:** 木 小 火

### 人 (2 strokes, memory)
- **Oldest form:** Oracle bone. A standing person seen from the side, one arm and one leg showing. *(attested)*
- **Picture:** A lone traveller leaning into a long stride, coat and trouser leg making the two sweeps.
- **Strokes:**
  1. head at the top, then body and trailing leg in one long sweep to the lower left
  2. the forward leg and foot, stepping out to the lower right from just under the chest
- **Flourish:** Coat hem and dust streaming back to the left from stroke 1, low and close to it. False stroke risk: a level scarf, staff or arm crossing the body (makes 大), or a stick straight down between the legs (makes 个).
- **Oracle form (2 of 2):** A figure facing left: one long line for head, back and leg, gently bent at the knee, and one shorter line for the arm, slanting down in front from the shoulder.
- **Avoid:** The meaning is old, this pose is not: in the old form the two strokes were an arm and a body, not two legs. No two people leaning on each other.
- **Blind:** says person / walking person / traveller
- **Look-alikes:** 大 个 天

### 口 (3 strokes, historical)
- **Oldest form:** Oracle bone. An open mouth. *(attested)*
- **Picture:** A wide open singing mouth: lips form the frame, dark inside, a hint of teeth and tongue.
- **Strokes:**
  1. left corner and side of the lips
  2. upper lip, then the right corner and side
  3. lower lip
- **Flourish:** Breath or song as a pale ribbon of ink curling out of the opening and away to the upper right. False stroke risk: teeth or tongue forming a bar across the middle (makes 日), a ribbon running straight down through it (makes 中).
- **Oracle form (2 of 2):** A wide U shape whose two sides stick up a little above one level line drawn across near the top.
- **Avoid:** No whole face, no box, no window.
- **Blind:** says mouth / open mouth
- **Look-alikes:** 日 回 中

### 大 (3 strokes, historical)
- **Oldest form:** Oracle bone. A grown person seen from the front, standing. *(attested)*
- **Picture:** A powerful fighter facing us, arms level from fist to fist, legs planted wide and filling the card, tiny hills beside the feet for scale.
- **Strokes:**
  1. both arms, held level from fist to fist
  2. head at the top, then the body and the left leg (our left) in one sweep
  3. the right leg, planted wide
- **Flourish:** Sash and sleeves flying from stroke 1, dust and wind rolling out from both feet. False stroke risk: a hat brim, hair bar or cloud above the head (makes 天), a sash end or hill between the legs or beside them as a dot (makes 太 or 犬).
- **Oracle form (2 of 2):** A front view stick figure: short upright for head and neck, two arms sloping down to either side, then two legs spread apart.
- **Avoid:** Do not caption it as stretching the arms to show size: the old form does not show that.
- **Blind:** small · sky · **big** · person
- **Look-alikes:** 天 人 文

### 小 (3 strokes, memory)
- **Oldest form:** Oracle bone. Three small dots or grains, perhaps sand. *(attested)*
- **Picture:** A thumb-high child gliding down between giant grass stems, holding a green leaf in each hand, a snail close by.
- **Strokes:**
  1. the child: head, narrow robe and both legs together, the hook is the feet trailing left at the very bottom
  2. the left leaf, dark and whole
  3. the right leaf, dark and whole
- **Flourish:** Pale sleeves joining shoulder and leaf in the quiet layer, without outline; giant grass, a dew drop and a snail at the edges. False stroke risk: sleeves dark enough to join the three parts, anything below the hook, a fourth dark mark near the leaves.
- **Oracle form (2 of 2):** Three short separate upright marks that touch nothing, often one above and two below, sometimes side by side.
- **Avoid:** Caption it as a picture to remember: the old form was three marks, not a child. Not something being split in two either. The three strokes must look separate at 40 px.
- **Blind:** big · water · fire · **small**
- **Look-alikes:** 水 火 了
- **Backup:** The same child with arms tucked in; the two side strokes are seeds or petals drifting down beside it.

### 火 (4 strokes, historical)
- **Oldest form:** Oracle bone. Fire, rising flames. *(attested)*
- **Picture:** A campfire of four flames: every stroke is a tongue of fire.
- **Strokes:**
  1. the small left flame, jumping clear
  2. the small right flame, leaning in
  3. the tall central flame, sweeping down to the left ember
  4. the right flame, spreading low to the lower right
- **Flourish:** Thin flame tongues and embers licking upward off every stroke, heat glow behind. False stroke risk: a level flame between 1 and 2 (makes 大 or a person with arms), glow so bright that 1 joins 3.
- **Oracle form (2 of 2):** Flames on a curved base: a rounded bottom line like a shallow bowl, with three points rising, the middle one tallest. Like old 山 but with a round base.
- **Avoid:** Not a person with sparks: no head, no limbs. The left flame must not touch the centre flame. Logs, if any, stay small and below.
- **Blind:** says fire / flame / campfire
- **Look-alikes:** 大 小 人

### 木 (4 strokes, historical)
- **Oldest form:** Oracle bone. A tree, branches above and roots below. *(attested)*
- **Picture:** One whole tree with its roots showing: trunk, a level bough, two big roots reaching out.
- **Strokes:**
  1. the bough, reaching out to both sides
  2. the trunk, from the leafy tip down to the tap root
  3. the left root, curving down and out
  4. the right root, curving down and out
- **Flourish:** A crown of leaves spilling up and outward from the bough and trunk tip, passing behind the strokes; a pale low mound, moss and fine rootlets at the foot; thin twigs that curve upward echo the old form. False stroke risk: a second level branch above the bough (makes 来 or 禾), leaves hanging as two big dots above the bough (makes 米), a dark ground line.
- **Oracle form (2 of 2):** One upright line; near the top two arms curve upward from it like branches; near the foot two lines curve downward like roots.
- **Avoid:** Strokes 3 and 4 are roots, not branches: no leaves on them. No hook at the foot.
- **Blind:** says tree
- **Look-alikes:** 米 林 来

### 林 (8 strokes, historical)
- **Oldest form:** Oracle bone. Two trees side by side, meaning many trees. *(attested)*
- **Picture:** Two trees standing close, the left one drawing in its root to make room for the right one.
- **Strokes:**
  1. left tree: its bough
  2. left tree: its trunk
  3. left tree: its left root
  4. left tree: a short right root, pulled in beside its neighbour
  5. right tree: its bough
  6. right tree: its trunk
  7. right tree: its left root, reaching toward the first tree
  8. right tree: its long right root
- **Flourish:** Two crowns of leaves that meet above and behind, light falling between the trunks. False stroke risk: a third trunk in the background, a vine joining the two boughs into one long line.
- **Oracle form (2 of 2):** Two of the old tree signs side by side, each with branches curving up and roots curving down.
- **Avoid:** Use exactly the 木 picture twice, in two close greens, so the two groups of strokes can be told apart.
- **Blind:** one tree · rice · **woods, forest** · mountain
- **Look-alikes:** 木 米 想

### 明 (8 strokes, historical)
- **Oldest form:** Oracle bone. Two old versions: sun beside moon, and a window beside the moon. *(debated)*
- **Picture:** Sun and crescent moon in the same sky, side by side, the sun's gold light falling on the edge of the moon.
- **Strokes:**
  1. sun: left edge of the rim
  2. sun: top and right edge of the rim
  3. sun: the bright bar across its face
  4. sun: bottom edge of the rim
  5. moon: the dim left edge, trailing into cloud
  6. moon: the lit crescent, its hook the lower horn
  7. moon: upper thin cloud
  8. moon: lower thin cloud
- **Flourish:** Warm light streaming from the sun toward the moon, turning cool as it passes, kept behind the strokes. False stroke risk: a beam that joins stroke 2 to stroke 5, mist closing the foot of the moon.
- **Oracle form (2 of 2):** A small square or round sun with a short mark inside, next to a crescent (one upright, one bow, one short line inside). Left and right are not fixed in the old forms.
- **Avoid:** Do not present sun and moon as the only history: the window version existed too. Use the same sun and moon as on the 日 and 月 cards.
- **Blind:** dark · month · eye · **bright**
- **Look-alikes:** 日 月 的

## World 2

### 你 (7 strokes, memory)
- **Oldest form:** Tang era, regular script. Nothing pictured: 亻 person for meaning plus 尔 for an old sound. *(later-form)*
- **Picture:** Two friends meeting: the one on the left leans forward in greeting, the one on the right, under a broad straw hat, opens both hands: you!
- **Strokes:**
  1. left friend: head and arm, sweeping forward
  2. left friend: straight body and leg
  3. right friend: the left slope of the straw hat
  4. right friend: the hat brim, its turned-down tip
  5. right friend: body and legs, the hook is the turned foot
  6. right friend: the left hand, open
  7. right friend: the right hand, open
- **Flourish:** Sleeves hanging softly behind the two hands, a hat ribbon blowing right, warm light between the friends. False stroke risk: arms drawn dark enough to join hands 6 and 7 to the body, a straw hat on the left friend too.
- **Oracle form:** none to draw
- **Avoid:** No pointing finger as an extra stroke. Do not call it an old picture. 6 and 7 stay free of 5.
- **Blind:** **you** · I, me · they · good
- **Look-alikes:** 们 我 很

### 好 (6 strokes, historical)
- **Oldest form:** Oracle bone. A woman and a child together. Why this came to mean good is not certain. *(attested)*
- **Picture:** A mother turning to her baby, the baby reaching both arms back to her.
- **Strokes:**
  1. mother: head, back and folded leg
  2. mother: front of the robe, sweeping down to the hem
  3. mother: arms and sleeves, held level, short on the baby's side
  4. baby: big head, crown and cheek
  5. baby: body and wrapped legs, the hook is the tucked-up feet
  6. baby: both arms, stretched out, one toward the mother
- **Flourish:** Mother's sleeve cloth curling behind the baby without covering it, soft shared glow. False stroke risk: a sleeve that joins stroke 3 to stroke 6 into one long arm line.
- **Oracle form (2 of 2):** A kneeling woman with crossed arms, and beside her a baby: square head, one slanting line for both arms, one line for the body. The baby may stand on either side.
- **Avoid:** No claim that a son is what makes things good. Use the same woman and baby as on the 女 and 子 cards.
- **Blind:** child · **good** · woman · family
- **Look-alikes:** 女 子 妈

### 女 (3 strokes, historical)
- **Oldest form:** Oracle bone. A woman with folded arms, often kneeling. *(attested)*
- **Picture:** A woman in a low, poised stance, wide sleeves held level, knees bent and crossing under her robe.
- **Strokes:**
  1. head at the top, her back down to the hip, then the folded leg to the foot at the lower right
  2. the front of her robe, curving from the shoulder down to the hem at the lower left
  3. both arms and wide sleeves, held level across the chest
- **Flourish:** Sleeve cloth falling and lifting from both ends of stroke 3, hair flowing back from the head, hem rippling from stroke 2. False stroke risk: a sleeve hanging straight down like an upright, cloth filling the diamond gap in the middle.
- **Oracle form (2 of 2):** A figure in side view, kneeling: one line for head, back and folded leg, and two arms crossing in front of the chest so that they close a small diamond.
- **Avoid:** No message about obedience or housework. Strong and calm, not submissive.
- **Blind:** says woman / girl / dancer
- **Look-alikes:** 好 要 文

### 子 (3 strokes, historical)
- **Oldest form:** Oracle bone. A small child. Written alone: big head, hair and two legs. Inside other old characters such as 好: a baby with arms out and wrapped legs. *(attested)*
- **Picture:** A swaddled baby with a big round head, both arms thrown out for a hug, legs wrapped in one bundle.
- **Strokes:**
  1. the big head: crown across the top, then the cheek folding back to the neck
  2. the body and wrapped legs in one bundle, the hook is the tucked-up feet
  3. both arms, stretched out to the sides
- **Flourish:** A pale round face behind stroke 1, a tuft of hair on top, wrapping cloth trailing from the hook. False stroke risk: a dark outline closing the head into a ball, hair as a level bar above the head.
- **Oracle form (2 of 2):** Two different old forms. Written alone, the references show a big square head with hair standing up on top and two short legs, no arms. The baby with a square head, one line across for the arms and one line for the body appears inside old 好. For the morph use the second one and say so: "as seen inside old 好".
- **Avoid:** Arms must be long and clear: without them it is 了. Do not separate the legs.
- **Blind:** says baby / child
- **Look-alikes:** 了 好 学

### 我 (7 strokes, memory)
- **Oldest form:** Oracle bone. A weapon with a toothed or three-part blade; the word for I was borrowed from it by sound. *(attested)*
- **Picture:** Our young hero in a proud stance: here I am! One arm swings out level, the tall brush banner stands planted at the side.
- **Strokes:**
  1. the banner: its tip, blown to the left
  2. both arms, one long level line from the banner hand to the open hand
  3. the banner: its tall pole, the hook is its curled foot
  4. the banner: a tassel cord, tied across low and rising to the right
  5. the hero: head, long back and trailing leg, the hook is the lifted heel
  6. the hero: front leg, crossing under
  7. the hero's hair tuft, flying free at the upper right
- **Flourish:** Scarf and banner cloth streaming left from 1 and 2, ink swirl rising from the lifted heel. False stroke risk: a scarf as thick as stroke 2, a shadow or ground line under the feet, a second dot near 7.
- **Oracle form (2 of 2):** A tall upright shaft, and joined to one side of it a blade cut into three teeth.
- **Avoid:** Never caption it as a hand (手) holding a spear (戈): that is folk etymology. No fighting pose aimed at someone. If the old form is shown, say: a toothed weapon, borrowed for its sound.
- **Blind:** **I, me** · you · to go · hand
- **Look-alikes:** 你 爱 手
- **Backup:** The old toothed halberd itself, leaning on a rack, as a historical picture with the note that only its sound was borrowed.

### 是 (9 strokes, memory)
- **Oldest form:** Bronze. Unclear. No agreed picture. *(debated)*
- **Picture:** Noon sun right over a level horizon, and below it a traveller who has arrived, one arm pointing at the spot: yes, this is it!
- **Strokes:**
  1. sun: left edge of the rim
  2. sun: top and right edge of the rim
  3. sun: the bright bar across its face
  4. sun: bottom edge of the rim
  5. the long horizon line
  6. the traveller's upright body
  7. the arm, pointing straight out to the right
  8. the back leg, bent to the lower left
  9. the front leg, a long firm step to the lower right
- **Flourish:** Sun glow above the horizon, dust from the front foot, coat hem behind 8. False stroke risk: a head drawn big under the horizon as a dot, a shadow under the long front leg, sun rays touching stroke 5.
- **Oracle form:** none to draw
- **Avoid:** Do not say sun plus correct is the origin: that explains a later shape. Keep the head tiny, tucked under stroke 5 at the top of stroke 6.
- **Blind:** not · **is, yes, that is right** · very · to go
- **Look-alikes:** 明 日 看

### 妈 (6 strokes, memory)
- **Oldest form:** Late, regular script. Nothing pictured as a whole: 女 woman for meaning plus 马 for the sound. *(later-form)*
- **Picture:** A mother with level sleeves, a young horse galloping in beside her and nosing up to her hand.
- **Strokes:**
  1. mother: head, back and folded leg
  2. mother: front of the robe, sweeping down to the hem
  3. mother: arms and sleeves, held level
  4. horse: ears, forelock and mane
  5. horse: chest, long back, hind leg, the hook is the hoof
  6. horse: foreleg and belly, stretched low and level
- **Flourish:** Mane and sleeve cloth blowing the same way, to the right. False stroke risk: reins or a rope between the two, sleeve joining the horse's line 5.
- **Oracle form:** none to draw
- **Avoid:** Never a joke about a mother working like a horse. Caption: 马 mǎ is here for its sound. Same woman and horse as on their own cards.
- **Blind:** horse · woman · **mum** · good
- **Look-alikes:** 吗 好 马

### 爸 (8 strokes, memory)
- **Oldest form:** Late, regular script. Nothing pictured as a whole: 父 father for meaning plus 巴 for the sound. *(later-form)*
- **Picture:** A father bending over, his two long arms crossing and spreading like a roof over the small child sitting in the basket below.
- **Strokes:**
  1. father: left shoulder, a flick of his cape
  2. father: right shoulder, a flick of his cape
  3. father: one arm, sweeping down to the lower left
  4. father: the other arm, crossing over it to the lower right
  5. child: top and right side of the bundled head and back
  6. child: the fold of the blanket down the middle
  7. child: lower edge of the blanket
  8. the basket: down its left side, along the bottom, up into the curled handle
- **Flourish:** Cape cloth hanging pale behind the arms, father's calm face in the gap between 1 and 2, basket straw at the rim. False stroke risk: a dark head outline that joins 1 to 2, a hat above the shoulders.
- **Oracle form:** none to draw
- **Avoid:** Do not explain 巴 as clinging or hoping: it gives the sound bā. The child's face is small and pale, inside 5 to 7.
- **Blind:** love · family · home · **dad**
- **Look-alikes:** 爱 茶 是
- **Backup:** Arms 3 and 4 as the long crossed sleeves of a father sitting, 8 as his folded legs, with the child asleep in his lap.

### 不 (4 strokes, memory)
- **Oldest form:** Oracle bone. Usually read as part of a plant, the base of a flower (others say roots); not was borrowed by sound. *(debated)*
- **Picture:** A gatekeeper under a closed bar, feet together, both arms sweeping down and out with flat palms: no, not this way!
- **Strokes:**
  1. the closed bar across the top
  2. the long left arm and sleeve, sweeping down and out to a flat palm
  3. the straight body, feet together
  4. the right arm, shorter, palm pushed out to the lower right
- **Flourish:** Sleeve cloth swinging from 2 and 4, a rope and tassels hanging short from the bar. False stroke risk: a foot or leg sweeping out at the bottom, cloth that links 4 to the body, tassels as thick as dots.
- **Oracle form (2 of 2):** A level line at the top, a small triangle pointing down from it, and three lines falling from the triangle's tip: the middle one nearly straight, the outer two bending outward.
- **Avoid:** No crossed-out sign or red cross. No bird flying away as history. The head sits small just under the bar, where 2 and 3 begin.
- **Blind:** **not, no** · down · big · to go
- **Look-alikes:** 下 木 小
- **Backup:** A shoot trying to come up under a heavy stone slab: 1 is the slab, 3 the stem, 2 a long leaf, 4 a short leaf. Closer to the old plant reading.

### 很 (9 strokes, memory)
- **Oldest form:** Seal. Nothing pictured as a whole: 彳 step for meaning plus 艮 for the sound. Very is a much later use. *(later-form)*
- **Picture:** A porter bent under a tower of boxes, one leg driving forward, while a friend behind pushes with both arms: very, very heavy!
- **Strokes:**
  1. friend: head and upper arm, pushing
  2. friend: lower arm and back, pushing
  3. friend: the braced leg
  4. the load: top box, across and down its right side
  5. the load: the seam between the boxes
  6. the load: the bottom edge of the boxes
  7. porter: the long straight back under the load, the kick at the foot is the planted heel
  8. porter: the arm, reaching back to hold the load
  9. porter: the long driving leg, out to the lower right
- **Flourish:** Straw and ribbon ends blowing from the boxes, dust at both feet. False stroke risk: a second seam inside the load (makes 目), a rope hanging from the top box, hands that join friend and porter into one shape.
- **Oracle form:** none to draw
- **Avoid:** No tale about walking very far. Boxes, not an eye or a sun: wood grain helps.
- **Blind:** to come · **very** · not · to eat
- **Look-alikes:** 狗 是 你

### 家 (10 strokes, historical)
- **Oldest form:** Oracle bone. A roof with a pig under it; the pig part probably also gave the sound. *(debated)*
- **Picture:** A happy pig under a warm curved roof, lantern on the ridge: home.
- **Strokes:**
  1. the ridge lantern on top of the roof
  2. the left eave, turned down
  3. the long roof line, then the right eave, turned down
  4. pig: the flat brow and ears
  5. pig: the snout and cheek, pushed out to the left
  6. pig: the long curved back, the hook is its curly tail
  7. pig: the front leg
  8. pig: the long hind leg
  9. pig: a tuft of bristles on the right
  10. pig: the round haunch, stretched out to the lower right
- **Flourish:** Smoke or blossom drifting from the ridge, a pale pink pig body wash behind strokes 4 to 10, lamplight under the roof. False stroke risk: walls drawn down from the eaves, a floor line, a hard outline round the pig.
- **Oracle form (2 of 2):** A pointed roof with two walls, no floor, and under it a pig drawn upright: head at the top, one line for the back, short lines for belly and legs.
- **Avoid:** Say: the pig part probably also gave the sound. No claim that the reason is settled. Keep the three left strokes of the pig (5, 7, 8) clearly apart.
- **Blind:** school · rain · **home, family** · pig
- **Look-alikes:** 学 爱 国

### 们 (5 strokes, memory)
- **Oldest form:** Song era. Nothing pictured: 亻 person for meaning plus 门 for the sound. *(later-form)*
- **Picture:** A friend leaning in at an open gate and calling the others to come along: all of us.
- **Strokes:**
  1. the friend: head and arm, waving toward the gate
  2. the friend: straight body and leg
  3. the gate: the small lantern at the top left corner
  4. the gate: the left post
  5. the gate: the lintel, then the right post, its hook the door stone
- **Flourish:** Small pale friends far back in the opening, seen in the light; vines on the right post. False stroke risk: any figure in the opening dark enough to be a stroke, an arm that touches the gate post.
- **Oracle form:** none to draw
- **Avoid:** Caption: 门 mén is here for its sound. Same gate as on the 门 card. Not history.
- **Blind:** door · you · to return · **more than one person, a group**
- **Look-alikes:** 门 你 很
- **Backup:** Three friends arm in arm: 1 and 2 the first, 3 and 4 the second (head, body), 5 the tall third whose long arm reaches over the others.

## World 3

### 一 (1 stroke, historical)
- **Oldest form:** Oracle bone. One line: one. *(attested)*
- **Picture:** One long golden fried dough stick lying on a stall tray.
- **Strokes:**
  1. the one dough stick, left end to right end
- **Flourish:** One curl of steam rising from the middle, a few crumbs. False stroke risk: the edge of the tray or a table line (makes 二): fade the tray out to nothing.
- **Oracle form (2 of 2):** One level line.
- **Avoid:** No second long object anywhere. No talk of heaven and earth. Keep the gentle rise to the right.
- **Blind:** **one** · two · three · long
- **Look-alikes:** 二 三 上
- **Backup:** One plank bridge over a small stream.

### 二 (2 strokes, historical)
- **Oldest form:** Oracle bone. Two lines: two. Once of equal length. *(attested)*
- **Picture:** Two golden fried dough sticks, a short one above a long one.
- **Strokes:**
  1. the short upper dough stick
  2. the long lower dough stick
- **Flourish:** Two curls of steam, one from each, passing behind. False stroke risk: steam linking the two sticks as an upright (makes 上 or 工), a tray edge as a third line.
- **Oracle form (2 of 2):** Two level lines of equal length, one above the other.
- **Avoid:** Not a pair of chopsticks: they would touch and match in length. Keep the lower one clearly longer.
- **Blind:** one · **two** · three · long
- **Look-alikes:** 一 三 上

### 两 (7 strokes, memory)
- **Oldest form:** Bronze. Unclear. Often linked to the paired yokes of a chariot; another view is two copies of one sign side by side. *(debated)*
- **Picture:** Two friends sitting side by side in a small covered stall booth, under one awning: a pair.
- **Strokes:**
  1. the awning pole across the top
  2. the left post of the booth
  3. the curtain rail across, then the right post, its hook the turned foot of the post
  4. left friend: head and back, leaning
  5. left friend: the knee, tucked in
  6. right friend: head and back, leaning
  7. right friend: the knee, tucked in
- **Flourish:** Awning cloth fluttering up from stroke 1, steam from two small cups low in front. False stroke risk: a bench or table line closing the foot, a third figure, a lantern inside the frame.
- **Oracle form:** none to draw
- **Avoid:** No claim of a settled origin. Two friends in two clearly different colours so the count is instant. Not rain drops (that is 雨).
- **Blind:** one · rain · **two of something, a pair** · door
- **Look-alikes:** 雨 二 门

### 三 (3 strokes, historical)
- **Oldest form:** Oracle bone. Three lines: three. *(attested)*
- **Picture:** Three golden fried dough sticks with air between them, the longest at the bottom.
- **Strokes:**
  1. the top dough stick, middling length
  2. the middle dough stick, the shortest
  3. the bottom dough stick, the longest
- **Flourish:** Three faint curls of steam drifting to one side. False stroke risk: one steam column through all three (makes 王 or 丰), a tray edge as a fourth line.
- **Oracle form (2 of 2):** Three level lines of about equal length, one above the other.
- **Avoid:** Heaven, earth and human is later philosophy. The middle one is the shortest: do not draw a neat staircase.
- **Blind:** two · one · many · **three**
- **Look-alikes:** 二 一 羊

### 个 (3 strokes, memory)
- **Oldest form:** Short form of older 箇. Usually explained as half of 竹 bamboo: one stalk. *(later-form)*
- **Picture:** One single bamboo stalk with two long leaves falling from its top: just one of it.
- **Strokes:**
  1. the left leaf, long and arching down
  2. the right leaf, arching down the other way
  3. the stalk, straight, with two or three joints
- **Flourish:** Two or three thin pale leaves far behind, dew falling from the leaf tips. False stroke risk: a second stalk anywhere, a side twig on the stalk (makes 木), joints drawn as bars.
- **Oracle form:** none to draw
- **Avoid:** Do not teach it as a person plus one stroke. There must be exactly one stalk. Keep the small gap between leaves and stalk.
- **Blind:** **one single thing (counting word)** · many · tree · big
- **Look-alikes:** 人 今 木
- **Backup:** One open paper umbrella: 1 and 2 the canopy, 3 the handle.

### 吃 (6 strokes, memory)
- **Oldest form:** Seal. Nothing pictured as a whole: 口 mouth for meaning plus 乞 for the sound. *(later-form)*
- **Picture:** An open mouth on the left and, lifted toward it by chopsticks, one very long looping noodle.
- **Strokes:**
  1. mouth: left corner
  2. mouth: upper lip and right corner
  3. mouth: lower lip
  4. one chopstick, slanting down from the top
  5. the other chopstick, reaching out to the right
  6. the one long noodle: across, looping down and round, its end flicking up
- **Flourish:** Steam and drops of broth rising from the noodle, a pale bowl behind the bottom of the loop, chilli flecks. False stroke risk: a second noodle line, a bowl rim as dark as 6, chopsticks drawn long enough to cross the mouth.
- **Oracle form:** none to draw
- **Avoid:** No begging story. The noodle is one unbroken stroke. Chopstick 4 and 5 touch only where the strokes do.
- **Blind:** to drink · **to eat** · fish · to ask
- **Look-alikes:** 喝 吗 和

### 喝 (12 strokes, memory)
- **Oldest form:** Seal. Nothing pictured as a whole: 口 mouth for meaning plus 曷 for the sound. Drink is a late use. *(later-form)*
- **Picture:** An open mouth on the left; on the right a tall jar tips, and a big arm curls round it to pour into a cup.
- **Strokes:**
  1. mouth: left corner
  2. mouth: upper lip and right corner
  3. mouth: lower lip
  4. jar: left side
  5. jar: top rim and right side
  6. jar: the painted band
  7. jar: the bottom edge
  8. the jar's spout, tipping down to the left
  9. the pourer's sleeve and arm, curling right round the cup, the hook is the hand
  10. the pouring drink, a stream to the left
  11. the pouring drink, a splash to the right
  12. the cup: down its left side and along its base
- **Flourish:** Drops leaping from the cup, steam curling toward the mouth, sleeve cloth outside 9. False stroke risk: drops the size of 10 or 11, a second band on the jar (makes 目), a cup rim closing the top.
- **Oracle form:** none to draw
- **Avoid:** Not history. The jar is not a sun here: give it a glazed band, cool colours. Twelve strokes: keep the props almost empty.
- **Blind:** to eat · mouth · **to drink** · to return
- **Look-alikes:** 吃 吗 明

### 米 (6 strokes, historical)
- **Oldest form:** Oracle bone. Hulled grains; a middle line that may be a sieve. *(attested)*
- **Picture:** Handfuls of white rice thrown in six directions: every stroke is a line of plump grains.
- **Strokes:**
  1. a fat grain at the upper left, flying inward
  2. a fat grain at the upper right, flying inward
  3. the level line of the sieve, rice grains resting along it
  4. the upright line of grains, falling straight through the middle
  5. a stream of grains spilling to the lower left
  6. a stream of grains spilling to the lower right
- **Flourish:** Small loose grains and rice dust scattering outward from the ends of the strokes, a pale bowl low behind. False stroke risk: loose grains lining up as a seventh ray, a dark bowl rim under the feet.
- **Oracle form (2 of 2):** One long line, often slanting up to the right, with three short upright grains above it and three below it. Nothing touches the line.
- **Avoid:** No tree, leaves or roots (that is 木). No star or snowflake look: show grain shapes. Eight, ten, eight is later wordplay.
- **Blind:** says rice / grains / grain
- **Look-alikes:** 木 来 茶

### 茶 (9 strokes, memory)
- **Oldest form:** Mid Tang, from older 荼. Nothing pictured as a whole: 艹 plant for meaning plus an old sound part. *(later-form)*
- **Picture:** A tea picker walking under a wide straw hat, fresh tea leaves above, a basket swinging from each end of the carrying pole.
- **Strokes:**
  1. the row of tea bushes across the top
  2. a tea shoot, left
  3. a tea shoot, right
  4. the left slope of the wide hat
  5. the right slope of the wide hat
  6. the carrying pole
  7. the picker's body and legs, the hook is the turned foot
  8. the left basket
  9. the right basket
- **Flourish:** Fresh two-leaf tips sprouting from 1, 2 and 3, loose leaves floating down, mist of a tea hill behind. False stroke risk: ropes from pole to baskets drawn dark, a leaf as big as a basket, a face under the hat as a dot.
- **Oracle form:** none to draw
- **Avoid:** Say: a picture to remember, not the origin. Baskets do not touch the pole or the body.
- **Blind:** **tea** · rice · tree · to eat
- **Look-alikes:** 米 木 爸

### 鱼 (8 strokes, historical)
- **Oldest form:** Oracle bone. A whole fish with head, scales, fins and tail, usually upright. *(attested)*
- **Picture:** A plump fish leaping straight up, nose at the top, tail fin spread flat at the bottom.
- **Strokes:**
  1. the nose and left side of the head
  2. the brow and right gill, curving back into the body
  3. the left side of the belly
  4. the back: across the shoulders, then down the right side
  5. a level row of scales
  6. the line down the middle of the body, crossing the scales
  7. the lower edge of the body, where the tail begins
  8. the tail fin, spread wide and flat
- **Flourish:** Small side fins from 3 and 4, water spray flung off both ends of the tail. False stroke risk: a level water line under the tail (a second bottom stroke), dark scale rows besides 5.
- **Oracle form (2 of 2):** A fish standing on its tail, head up: pointed head, oval body crossed by scale lines, one small fin on each side, a forked tail at the foot.
- **Avoid:** The bottom stroke is the tail, not water and not a plate. No window inside: strokes 5 and 6 are scales. No fish lying on its side.
- **Blind:** says fish
- **Look-alikes:** 鸟 马 两

### 有 (6 strokes, historical)
- **Oldest form:** Oracle bone. First just a hand 又; later a hand with a piece of meat below it. *(debated)*
- **Picture:** A strong hand reaching in from the upper right and holding up a fine side of ribs: I have it!
- **Strokes:**
  1. the fingers, closed across the top of the meat
  2. the forearm and thumb, one long slant down to the lower left
  3. the meat: left edge
  4. the meat: top and right edge, the hook is the curled end
  5. a rib across the meat
  6. a second rib across the meat
- **Flourish:** Sleeve cloth falling from the arm, drops of glaze and a little smoke from the ribs. False stroke risk: a third rib (makes 目), a butcher's hook above stroke 1, string hanging from the foot.
- **Oracle form (2 of 2):** Just a right hand: one curving line for a finger, wrist and forearm, crossed by one short line, so that three finger ends point to the left.
- **Avoid:** It is not the moon: red-brown meat with pale ribs, no glow, no clouds. Mention that the meat is a later addition.
- **Blind:** moon · hand · **to have** · to eat
- **Look-alikes:** 月 手 看

### 要 (9 strokes, memory)
- **Oldest form:** Early script (date not confirmed). Two hands at a woman's waist: the old word for waist. Want was borrowed by sound. *(debated)*
- **Picture:** A girl at the night market hugging a big steamer basket on top of her head with both hands: I want this one!
- **Strokes:**
  1. the steamer's lid
  2. the steamer: left side
  3. the steamer: top rim and right side
  4. her left hand and wrist, gripping the steamer
  5. her right hand and wrist, gripping the steamer
  6. the steamer: bottom edge, resting on her head
  7. girl: head, back and folded leg
  8. girl: front of the robe, sweeping down to the hem
  9. girl: wide sleeves, held level
- **Flourish:** Steam billowing from the lid, sleeves fluttering at the ends of 9. False stroke risk: arms drawn dark from 9 up to the hands outside the steamer, a third slat inside the basket.
- **Oracle form:** none to draw
- **Avoid:** Not a woman who wants to go west. The grip of the two hands inside the basket is the true echo of the old form, so make the fingers clear.
- **Blind:** woman · to have · west · **to want**
- **Look-alikes:** 女 好 会

### 吗 (6 strokes, memory)
- **Oldest form:** Modern. Nothing pictured: 口 mouth shows a spoken word, 马 gives the sound. *(later-form)*
- **Picture:** An open mouth calls out a question, and a young horse turns its head toward the voice, ears up: hm?
- **Strokes:**
  1. mouth: left corner
  2. mouth: upper lip and right corner
  3. mouth: lower lip
  4. horse: ears, forelock and mane
  5. horse: chest, long back, hind leg, the hook is the hoof
  6. horse: foreleg and belly, stretched low and level
- **Flourish:** A pale ribbon of voice leaving the mouth and curling upward at its end, like a rising question, passing above the horse. False stroke risk: a ribbon drawn as a printed question mark with a dot, a ribbon crossing the horse.
- **Oracle form:** none to draw
- **Avoid:** Caption: 马 mǎ is here for its sound. Same mouth and horse as on their own cards.
- **Blind:** **turns a sentence into a question** · horse · to eat · not
- **Look-alikes:** 妈 马 吃

## World 4

### 马 (3 strokes, historical)
- **Oldest form:** Oracle bone. A horse with a mane, head to the left. *(attested)*
- **Picture:** A horse at full gallop to the left: head up, long back, hind leg kicking.
- **Strokes:**
  1. the ears and forelock across the top, then the mane falling down the neck
  2. the face and chest down the left, the long back to the rump, then the hind leg, its hook the kicked-up hoof
  3. the foreleg and belly stretched low and level in the gallop
- **Flourish:** Mane and tail streaming to the right from 1 and from the rump of 2, dust from the hoof. False stroke risk: a tail as thick as a stroke, a tuft above the top left (that is the crest of 鸟), an eye as a large dot.
- **Oracle form (2 of 2):** A horse in side view turned upright, head at the top facing left with a large eye, three short mane lines on the right of the neck, two legs to the left, a tail that splits at the foot.
- **Avoid:** Do not give it four dots for legs or say there were four. Stroke 3 is not the ground.
- **Blind:** says horse
- **Look-alikes:** 鸟 吗 妈

### 羊 (6 strokes, historical)
- **Oldest form:** Oracle bone. The head of a sheep or goat with horns. *(attested)*
- **Picture:** A ram's head seen from the front, two horns on top, woolly cheeks, a long nose down to the beard.
- **Strokes:**
  1. the left horn
  2. the right horn
  3. the brow with the small ears
  4. the line of the eyes, shorter
  5. the wide woolly cheeks
  6. the long nose, running down to the tip of the beard
- **Flourish:** Soft pale wool curling out from the ends of 3, 4 and 5, grass wisps at the beard, horn tips may curl thinly outward. False stroke risk: dark wool edges adding a fourth bar, big curls that turn the horns into loops, the nose line poking up between the horns.
- **Oracle form (2 of 2):** A front view of the head: two horns bent like an M on top of one upright line, and a V of two short lines lower down for the ears.
- **Avoid:** No body, no four legs. Nose line starts at stroke 3, below the horns.
- **Blind:** says sheep / ram / goat
- **Look-alikes:** 生 年 来

### 鸟 (5 strokes, historical)
- **Oldest form:** Oracle bone. A bird with a tail, seen from the side. *(attested)*
- **Picture:** A round little bird perched on a twig, head turned left, tail dipping behind it.
- **Strokes:**
  1. the crest feather on top of the head
  2. the crown and the back of the head, the hook tucking into the cheek
  3. the eye
  4. the breast down the left, the folded wing across, then the tail down the right with its tip flicked in
  5. the twig it sits on
- **Flourish:** Fine feathers lifting from the wing and tail of stroke 4, two or three leaves at the twig ends, a small pale beak. False stroke risk: a big dark beak (an extra stroke at the left), legs drawn as uprights between 4 and 5.
- **Oracle form (2 of 2):** A bird in side view facing left: small head with a beak, a slim body and tail falling to the right, one or two legs. Some forms add feather lines.
- **Avoid:** The eye dot must be a clear separate mark: without it this is another character. The bottom stroke is a twig here, not feet or fire.
- **Blind:** says bird
- **Look-alikes:** 马 鱼 风

### 狗 (8 strokes, memory)
- **Oldest form:** Late Shang bronze, common later; the older word is 犬. 犭 dog for meaning plus 句 for the sound. *(later-form)*
- **Picture:** A lively dog reared up on its hind legs on the left, begging at the arm that curls round its food bowl.
- **Strokes:**
  1. dog: ear and muzzle, lifted
  2. dog: neck, curved back and hind leg, the hook is the foot
  3. dog: the tail or hind leg, sweeping to the lower left
  4. the owner: head and shoulder, leaning in
  5. the owner: the long arm, over and down round the bowl, the hook is the hand
  6. bowl: left side
  7. bowl: rim and right side
  8. bowl: bottom
- **Flourish:** Shaggy pale fur along the outside of stroke 2, a wagging blur near 3, sleeve cloth outside 5. False stroke risk: a lead or rope to the dog, a front paw dark enough to be a fourth dog stroke, food heaped as a dot.
- **Oracle form:** none to draw
- **Avoid:** No sentence or speech bubble as history. The animal part is the same pose as in 猫, so give the dog floppy ears, a blunt muzzle and a brown coat.
- **Blind:** **dog** · cat · horse · hand
- **Look-alikes:** 猫 很 的

### 手 (4 strokes, historical)
- **Oldest form:** Bronze. A hand with five fingers; the top stroke is the bent middle finger. *(attested)* Bronze form: one upright line for the wrist, curling at the foot, with two pairs of fingers curving up from it and a fifth finger at the top.
- **Picture:** An open hand reaching up, five fingertips, the wrist running down into a sleeve.
- **Strokes:**
  1. the middle finger, its tip bent over to the left
  2. the index finger and ring finger, one to each side
  3. the thumb and little finger, spread widest
  4. the palm, wrist and forearm, the hook is the sleeve cuff
- **Flourish:** Sleeve cloth billowing from the hook, a swirl of ink or wind round the fingertips, a pale palm wash behind the joints. False stroke risk: a sixth finger, a cuff line across the wrist (a fourth bar).
- **Oracle form:** none to draw
- **Avoid:** Do not label it oracle bone: the hand seen there is usually 又. Five fingertips, no more. Bark or leaves would make it 木.
- **Blind:** says hand
- **Look-alikes:** 看 木 年

### 目 (5 strokes, historical)
- **Oldest form:** Oracle bone. An eye, later turned on its side. *(attested)*
- **Picture:** A large eye turned on its side so it stands upright, lids as the frame, iris held between the two inner bars.
- **Strokes:**
  1. one eyelid, now the left side
  2. the corner of the eye at the top, then the other eyelid down the right side
  3. the upper edge of the iris
  4. the lower edge of the iris
  5. the other corner of the eye, closing the shape at the bottom
- **Flourish:** Fine lashes fanning outward from strokes 1 and 2, a tear-bright gleam, the iris colour glowing behind 3 and 4. False stroke risk: a lash as thick as a stroke, a pupil so dark it joins 3 and 4, a third inner bar.
- **Oracle form (2 of 2):** A human eye lying level or slightly tilted: an outline pointed at the corners, with the pupil as a box or curve in the middle.
- **Avoid:** No ladder, shelf or cabinet look: curve the lids a little. Two inner bars, not one (日).
- **Blind:** says eye
- **Look-alikes:** 日 月 耳
- **Backup:** Half a face tilted sideways, one eye open, lids and iris exactly on the strokes.

### 耳 (6 strokes, historical)
- **Oldest form:** Oracle bone. A human ear. *(attested)*
- **Picture:** A human ear with a long lobe and a small ring, the folds of the ear on the strokes.
- **Strokes:**
  1. the top fold of the ear
  2. the inner edge, where the ear meets the head
  3. the outer rim, running down into the long lobe
  4. upper inner ridge
  5. lower inner ridge
  6. the base of the ear, where it joins the cheek and jaw
- **Flourish:** Strands of hair tucked behind and flowing left from strokes 1 and 2, pale sound ripples arriving from the right. False stroke risk: ripples drawn as solid arcs beside stroke 3, a dark ear canal that becomes a dot.
- **Oracle form (2 of 2):** One large curved rim, open to the right, a small curved fold inside it, and a tiny cross mark where the fold meets the open side.
- **Avoid:** No pupil or lashes (that is 目). Do not curve the folds so far that the strokes bend. No animal ear.
- **Blind:** says ear
- **Look-alikes:** 目 月 年
- **Backup:** A listener's head in profile, washed pale, with the ear alone in strong colour on the strokes.

### 心 (4 strokes, historical)
- **Oldest form:** Oracle bone. A heart, drawn simply. *(attested)*
- **Picture:** A warm beating heart: the rounded cup of the heart with three pulses of light leaping from it.
- **Strokes:**
  1. the pulse on the left side
  2. the rounded cup of the heart, its hook the turned-up tip on the right
  3. the pulse in the middle, rising from the opening
  4. the pulse on the right side
- **Flourish:** A pale red wash completing the whole heart behind the strokes, rings of warm light spreading outward. False stroke risk: a hard outline closing the heart above stroke 2, sparks the size of the three pulses.
- **Oracle form (2 of 2):** The outline of a heart: pointed at the foot, two lobes at the top that curl inward and do not meet, and two short lines inside near the foot.
- **Avoid:** Do not claim the modern valentine shape as the source. No boat, bowl of soup or smile. The three pulses must stay clear of the cup.
- **Blind:** says heart
- **Look-alikes:** 小 火 水

### 猫 (11 strokes, memory)
- **Oldest form:** Late, from older 貓. 犭 animal for meaning plus 苗 for the sound miáo. *(later-form)*
- **Picture:** A cat reared up on the left, back arched, paw lifted, peeping over a small field of green seedlings.
- **Strokes:**
  1. cat: ear and lifted head
  2. cat: neck, arched back and hind leg, the hook is the foot
  3. cat: the long tail, sweeping to the lower left
  4. the line of young leaves above the field
  5. a seedling, left
  6. a seedling, right
  7. the field: left edge
  8. the field: top and right edge
  9. the field: the path across
  10. the field: the path down the middle
  11. the field: bottom edge
- **Flourish:** Whiskers fine as hair, leaf tips springing from 4, 5 and 6, a butterfly above. False stroke risk: a tail curling up as a second sweep, field crops filling the four squares so the paths vanish.
- **Oracle form:** none to draw
- **Avoid:** Not a cat guarding crops as history. Pointed ears, slim grey or orange coat: clearly not the dog of 狗.
- **Blind:** dog · **cat** · grass · bird
- **Look-alikes:** 狗 鸟 茶

### 只 (5 strokes, memory)
- **Oldest form:** Oracle bone for 隻, the word meant here; the shape 只 is a different, later sign. 隻: one bird held in a hand. The modern shape was borrowed. *(later-form)*
- **Picture:** One plump square chick standing on two thin legs, feet spread: one little animal.
- **Strokes:**
  1. chick: left side of the body
  2. chick: top of the head and the right side
  3. chick: the round belly line at the bottom
  4. the left leg, stepping out
  5. the right leg, stepping out
- **Flourish:** Yellow down puffing out past the frame, two tiny pale wings, seeds on the ground. False stroke risk: wings as side strokes, a beak big enough to be a dot, an eye line across the body (makes 日 with legs).
- **Oracle form (2 of 2):** For 隻 only: a bird in side view above a right hand that holds it. Label it as the old word, not as this shape.
- **Avoid:** Not a mouth with a moustache. Exactly one chick. The legs do not touch the body: keep the gap small and clean.
- **Blind:** mouth · two · **one (counting word for animals)** · person
- **Look-alikes:** 口 个 鸟

### 爱 (10 strokes, memory)
- **Oldest form:** Warring States, as 㤅. 旡 for the sound plus 心 heart. Today's shape dropped the heart. *(later-form)*
- **Picture:** A gentle hand lowers a blanket over a sleeping friend, tucking them in.
- **Strokes:**
  1. the back of the hand, resting along the top
  2. a fingertip, left
  3. a fingertip, middle
  4. a fingertip, right
  5. the blanket's left corner, hanging down
  6. the blanket's top edge, then its right corner, hanging down
  7. the friend: shoulders and arm under the blanket
  8. the friend: back and long leg, stretched to the lower left
  9. the friend: folded knees, curving down to the left
  10. the friend: the other leg, stretched to the lower right
- **Flourish:** A soft warm glow under the blanket, blanket fringe, petals falling. False stroke risk: a heart symbol anywhere, a fourth fingertip, blanket folds as dark lines.
- **Oracle form:** none to draw
- **Avoid:** If the caption speaks of friendship, call it a picture to remember. The sleeping face is small, at the start of stroke 8.
- **Blind:** friend · to see · cold · **to love**
- **Look-alikes:** 爸 学 看

### 看 (9 strokes, historical)
- **Oldest form:** Seal. A hand above an eye, shading it to look far. *(attested)* Seal form: a hand with five fingers directly above an upright eye.
- **Picture:** A hand held slanting above a large eye, shading it from the light.
- **Strokes:**
  1. the middle finger, its tip bent to the left
  2. the upper pair of fingers
  3. the lower pair of fingers, spread wide
  4. the wrist and forearm, slanting down to the lower left
  5. eye: one eyelid, the left side
  6. eye: the top corner, then the other eyelid down the right side
  7. eye: the upper edge of the iris
  8. eye: the lower edge of the iris
  9. eye: the bottom corner
- **Flourish:** Light rays breaking on the hand, its soft shadow over the eye, sleeve cloth from the foot of 4. False stroke risk: an eyebrow (an extra bar), lashes as thick as strokes, rays crossing the hand.
- **Oracle form:** none to draw
- **Avoid:** Do not call it an oracle bone character. Same hand and eye as on the 手 and 目 cards. The arm tapers and does not hook here.
- **Blind:** **to look, to see** · hand · eye · to have
- **Look-alikes:** 目 手 有

## World 5

### 门 (3 strokes, historical)
- **Oldest form:** Oracle bone. A gate with two leaves. *(attested)*
- **Picture:** A tall town gate standing open: two posts, a lintel, a small lantern at the upper left.
- **Strokes:**
  1. the small lantern hung at the top left corner
  2. the left post with its door leaf folded back
  3. the lintel across the top, then the right post, its hook the door stone at the foot
- **Flourish:** Vines or banners hanging outside the posts, sunlight pouring through the opening along the ground. False stroke risk: a roof above the lintel, a figure or sign in the opening, a doorstep line closing the foot.
- **Oracle form (2 of 2):** Two tall posts, each with a narrow door leaf on its inner side, drawn as a small ladder of two boxes. The two halves do not touch.
- **Avoid:** No closed doors filling the opening. Keep the gap at the top left between 2 and 3: the lantern hangs there.
- **Blind:** says gate / door / doorway
- **Look-alikes:** 们 月 风

### 车 (4 strokes, historical)
- **Oldest form:** Oracle bone. A chariot seen from above, with two wheels and a shaft. *(attested)*
- **Picture:** A two-wheeled cart seen from above, its long shaft running down the card and its axle stretching from wheel to wheel.
- **Strokes:**
  1. the yoke bar at the front
  2. a rein slanting back from the yoke, then the front board of the cart box
  3. the long axle, a wheel rim at each end
  4. the shaft, running straight down the middle of the cart
- **Flourish:** Dust and wheel tracks trailing away behind, straw or cloth spilling from the cart box, pale box floor behind the strokes. False stroke risk: wheels drawn as thick uprights at the ends of 3, tracks as dark as the shaft.
- **Oracle form (2 of 2):** Seen from above: two round wheels with crossing spokes, one axle through both, one long shaft from the axle to a yoke bar. Some forms add the box in the middle.
- **Avoid:** Do not say each modern stroke was a cart part in the old form: today's shape comes from fast handwriting. No train.
- **Blind:** says cart / chariot / wagon
- **Look-alikes:** 年 生 来
- **Backup:** A handcart in side view, tipped up on its handles.

### 上 (3 strokes, historical)
- **Oldest form:** Oracle bone. A short mark above a long line: above. *(attested)*
- **Picture:** A climber near the top of a tall pole, leaning out with one arm, the ground far below.
- **Strokes:**
  1. the tall pole, standing on the ground
  2. the climber's arm and body, leaning out to the right above the ground
  3. the long line of the ground
- **Flourish:** The climber's scarf lifting upward from stroke 2, grass along stroke 3, updraft of small leaves. False stroke risk: a scarf or leg on the left of the pole at the same height (makes a cross), leaves on the pole (makes 生).
- **Oracle form (2 of 2):** A long line curving up at both ends like a shallow bowl, with one short level line above it.
- **Avoid:** Pair it with 下: same climber, same colours, opposite direction.
- **Blind:** down, below · earth · middle · **up, above**
- **Look-alikes:** 下 山 生

### 下 (3 strokes, historical)
- **Oldest form:** Oracle bone. A short mark below a long line: below. *(attested)*
- **Picture:** The same climber going down a rope that hangs from a high ledge, one leg kicked out.
- **Strokes:**
  1. the long ledge at the top
  2. the rope, hanging straight down from the ledge
  3. the climber's body, leaning out to the right below the ledge
- **Flourish:** Roots and grass hanging short from the ledge, pebbles and dust falling beside the rope, scarf trailing up. False stroke risk: a limb or root sweeping down left from the rope (makes 不), any ground line at the foot.
- **Oracle form (2 of 2):** A long line curving down at both ends like a lid, with one short level line below it.
- **Avoid:** Keep the climber clearly under the ledge, on the right side only.
- **Blind:** **down, below** · up, above · not · rain
- **Look-alikes:** 上 不 小

### 来 (7 strokes, memory)
- **Oldest form:** Oracle bone. A wheat plant. Come was borrowed by sound. *(attested)*
- **Picture:** A runner coming straight at us with arms wide and two ears of wheat bobbing from the hat: I'm coming!
- **Strokes:**
  1. the hat brim
  2. an ear of wheat, bobbing on the left
  3. an ear of wheat, bobbing on the right
  4. both arms, flung wide in welcome
  5. head, body and the straight line down the middle
  6. the left leg, flying out
  7. the right leg, flying out
- **Flourish:** Wheat awns fine as hair from 2 and 3, sleeves streaming back, dust behind the feet. False stroke risk: a third wheat ear on top, coat tails as extra legs, a ground line.
- **Oracle form (2 of 2):** A wheat plant: one upright stem, one leaf on each side rising from the stem and bending down, two roots spreading at the foot.
- **Avoid:** Not rice coming. If the old form is shown, say: wheat, borrowed for its sound. Ears of wheat must not touch the arms or the brim.
- **Blind:** to go · **to come** · rice · tree
- **Look-alikes:** 米 木 年
- **Backup:** The wheat plant itself, as a historical picture: 1 top leaves, 2 and 3 grain ears, 4 wide leaves, 5 stem, 6 and 7 drooping lower leaves.

### 去 (5 strokes, memory)
- **Oldest form:** Oracle bone. A person 大 above an opening 口. Read as leaving, or as the first form of open the mouth. *(debated)*
- **Picture:** A traveller with a pack, seen from behind, crossing the horizon, the path zigzagging away from us.
- **Strokes:**
  1. the pack and shoulders
  2. the traveller's head and straight back
  3. the long horizon line, the edge being crossed
  4. the path: slanting down to the left, then turning sharply back to the right
  5. a milestone beside the path
- **Flourish:** Cloak lifting in the wind, grass leaning along the path, birds flying the same way. False stroke risk: path edges drawn as two dark lines, footprints the size of 5, a sun on the horizon.
- **Oracle form (2 of 2):** A front view person, arms and legs spread, with a small open mouth or pit shape, a U with a line across, set between the legs.
- **Avoid:** No claim that the top is earth (土): it was a person. The figure faces away: no face.
- **Blind:** to come · to sit · **to go** · up
- **Look-alikes:** 会 在 来

### 在 (6 strokes, memory)
- **Oldest form:** Oracle bone, written as 才; 士 added later. Two sound parts. 才 itself may show a sprout or a stake. *(attested)*
- **Picture:** A traveller sitting quietly at camp under a lean-to: still here.
- **Strokes:**
  1. the ridge pole of the lean-to
  2. the long sloping canvas, down to the lower left
  3. the tent post under it
  4. the sitter's arms, resting level
  5. the sitter's straight back and head
  6. the ground mat they sit on
- **Flourish:** Pale canvas falling between 2 and 3, campfire smoke, grass round the mat. False stroke risk: canvas edges as new lines, a fire or kettle as a dot, legs drawn in front of the mat.
- **Oracle form (2 of 2):** Written as 才: one upright line, one level line across its upper part, and a small open triangle under that line pointing down.
- **Avoid:** Not a sprout in the soil, so to exist: 土 here is a later slip. Keep the sitter clear of the canvas.
- **Blind:** to go · up · big · **to be at, in a place**
- **Look-alikes:** 去 有 生

### 中 (4 strokes, historical)
- **Oldest form:** Oracle bone. Usually read as a flagpole with a drum or frame in the middle. *(debated)*
- **Picture:** A tall signal pole passing straight through the middle of a broad red drum.
- **Strokes:**
  1. left side of the drum
  2. top edge and right side of the drum
  3. bottom edge of the drum
  4. the pole, running straight through the exact middle
- **Flourish:** Thin pale streamers flying to one side from the pole, above the drum and again below it: a true echo of the old form. False stroke risk: a streamer as thick or as level as a stroke (adds a bar), a bar across the drum (makes 申).
- **Oracle form (2 of 2):** An upright pole through the centre of a small box. Some forms add streamers flying to one side, above the box and again below it; some have none.
- **Avoid:** No arrow in a target. The pole must cut the drum exactly in half. Say usually read as, not is.
- **Blind:** **middle, centre** · up · mouth · country
- **Look-alikes:** 口 国 回

### 国 (8 strokes, memory)
- **Oldest form:** Oracle bone, written as 或; 國 with the border from early Western Zhou bronze. A border plus 或, which gave the sound and was itself an old form. 玉 inside is modern. *(later-form)*
- **Picture:** A walled city seen from the front, a three-tiered tower inside, one small lamp lit at its side.
- **Strokes:**
  1. the city wall: left side
  2. the city wall: top and right side
  3. the tower: top tier
  4. the tower: middle tier
  5. the tower: its central pillar
  6. the tower: bottom tier, the widest
  7. the lamp, hanging by the lower tier
  8. the city wall: bottom, closing the city
- **Flourish:** Banners on the outside of the wall, clouds drifting behind, green hills beyond. False stroke risk: a gate drawn in the bottom wall, battlements that break the smooth wall, more lamps.
- **Oracle form (2 of 2):** For 或 only, the oldest way to write this word: a small box or loop beside a tall bladed pole, with a level line at the foot. Label it as 或.
- **Avoid:** Not jade treasure as ancient history. The tower never touches the wall. If tiers look like a face or a window, add roof tiles.
- **Blind:** house · **country** · mouth · middle
- **Look-alikes:** 回 中 口

### 学 (8 strokes, memory)
- **Oldest form:** Oracle bone, as 學. Two hands with 爻 (sound) at a building; the child was added in bronze. *(attested)*
- **Picture:** A child with arms out under a study roof, three bright drops of ink leaping above: learning!
- **Strokes:**
  1. a leaping ink drop, left
  2. a leaping ink drop, middle
  3. a leaping ink drop, right, with a longer tail
  4. the left eave of the roof
  5. the long roof line, then the right eave, turned down
  6. child: big head, crown and cheek
  7. child: body and legs, the hook is the tucked-up feet
  8. child: both arms, stretched wide
- **Flourish:** Ink trails curling behind the drops into little written shapes, paper sheets fluttering, lamplight under the roof. False stroke risk: a fourth drop, paper edges as bars, walls or a desk line.
- **Oracle form (2 of 2):** Simplest form: one X above a pointed roof. Fuller forms have two hands reaching down on either side of the X marks. One of our two references shows the hands.
- **Avoid:** Do not give the three top strokes an old meaning: today they only shorten the old hands. Same baby pose as 子, a little older.
- **Blind:** child · home · **to learn, to study** · snow
- **Look-alikes:** 子 家 爱

### 文 (4 strokes, historical)
- **Oldest form:** Oracle bone. A person with a marked, painted or tattooed chest: first pattern, then writing. *(attested)*
- **Picture:** A front-facing figure in a patterned robe, arms level, the robe crossing over in two long patterned panels.
- **Strokes:**
  1. the head with its small cap
  2. both arms, held level
  3. the robe panel sweeping down to the lower left
  4. the robe panel crossing over it to the lower right
- **Flourish:** The robe's painted pattern lifting off the ends of 3 and 4 and turning into swirls of ink in the air. False stroke risk: a solid swirl under an arm, a belt line across the panels, a neck that joins 1 to 2.
- **Oracle form (2 of 2):** A person seen from the front: short neck, two arms sloping down, two lines that cross and become the legs, leaving a broad open chest. Some forms have a small mark on the chest, some have none.
- **Avoid:** Not a hat on crossed legs. Put the painted pattern along strokes 3 and 4 and at their crossing.
- **Blind:** big · person · sky · **writing, pattern**
- **Look-alikes:** 大 天 女

### 回 (6 strokes, historical)
- **Oldest form:** Early script (earliest date not confirmed). A spiral, something turning round. *(attested)* Early form: one line winding inward as a spiral, one or two turns (from reference works, no glyph shape seen by us). The seal form is already two closed rings.
- **Picture:** A whirlpool pulling round and back to its centre, a tiny leaf boat riding it.
- **Strokes:**
  1. outer current, running down the left side
  2. outer current, across the top and down the right side
  3. inner current, left side
  4. inner current, top and right side
  5. inner current, closing at the bottom
  6. outer current, closing along the bottom
- **Flourish:** Spray thrown outward from the outer ring, thin pale flow lines spiralling in the gap between the rings. False stroke risk: a flow line strong enough to join the rings or make a third ring.
- **Oracle form:** none to draw
- **Avoid:** Not a small mouth in a big mouth. No house or window. The two rings must not touch.
- **Blind:** **to return, go back** · to go out · mouth · sun
- **Look-alikes:** 口 国 日
- **Backup:** A garden path that loops right round a small house and comes back to its door.

## World 6

### 今 (4 strokes, memory)
- **Oldest form:** Oracle bone. Unclear. Often read as a closed mouth, 曰 upside down. Now was borrowed by sound. *(debated)*
- **Picture:** A night traveller sheltering under a steep little roof, one drop falling, a bent arm held out to catch it at this very instant: now!
- **Strokes:**
  1. the left slope of the roof
  2. the right slope of the roof
  3. the single drop, caught in mid-air
  4. the arm: the level upper arm, then bending sharply down to the cupped hand
- **Flourish:** Sleeve cloth hanging behind 4, a tiny ring of light round the drop, moonlit silver grass beyond. False stroke risk: a second drop, a pillar under the roof (makes 个), a sleeve edge that closes the arm into a box.
- **Oracle form (2 of 2):** A peak like an upside-down V closed by a level line, so that it looks like a letter A, and one short level line below it.
- **Avoid:** Not people under a roof as history. Just one drop: it is the moment.
- **Blind:** house · **now, today** · rain · to eat
- **Look-alikes:** 会 个 人

### 天 (4 strokes, memory)
- **Oldest form:** Oracle bone. A person with a large head; first top of the head, then sky. *(attested)*
- **Picture:** A standing figure with arms spread wide, a long bank of cloud resting on the crown of the head: the sky starts here.
- **Strokes:**
  1. the long bank of cloud, the sky, touching the top of the head
  2. both arms, spread level and wider than the cloud
  3. head and body, then the left leg (our left) in one sweep
  4. the right leg, planted wide
- **Flourish:** Tall lit cloud towering up from stroke 1, birds far off, sleeves streaming from 2. False stroke risk: cloud drifting below stroke 1 as another bar, a topknot poking above the cloud (makes 夫).
- **Oracle form (2 of 2):** A front view person like old 大 with a large square head. Other forms have one or two level lines in place of the head.
- **Avoid:** Caption must not say the top line was the sky in the old form: it was the head.
- **Blind:** big · earth · **sky, day** · down
- **Look-alikes:** 大 人 年

### 年 (6 strokes, historical)
- **Oldest form:** Oracle bone. A person carrying or standing under ripe grain: the harvest. *(attested)*
- **Picture:** A farmer walking home with a tall sheaf of ripe grain on the shoulders: one harvest, one year.
- **Strokes:**
  1. the heavy ear of grain, drooping to the left
  2. the top of the sheaf
  3. the lower tie of the sheaf
  4. the farmer's arm, bent up to steady the load
  5. the carrying pole across the shoulders
  6. the grain stalk running down into the farmer's straight body and leg
- **Flourish:** Ears of grain nodding outward from the ends of 2 and 3, chaff blowing on the wind, a pale robe behind the lower part of 6. False stroke risk: legs drawn as two sweeps under the pole, a second drooping ear on the right.
- **Oracle form (2 of 2):** A grain plant with a drooping ear, leaves and roots, set directly on top of a person in side view facing left.
- **Avoid:** Do not claim each modern stroke matches an old part: the shape changed a great deal. No New Year monster as the origin.
- **Blind:** rain · tree · cart · **year**
- **Look-alikes:** 生 车 手

### 生 (5 strokes, historical)
- **Oldest form:** Oracle bone. A sprout coming out of the ground. *(attested)*
- **Picture:** A young shoot pushing up out of the earth, leaves opening on both sides.
- **Strokes:**
  1. the first leaf, curling down on the left
  2. the upper pair of leaves, opening to both sides
  3. the lower pair of leaves, smaller
  4. the stem, pushing straight up from the soil
  5. the line of the earth
- **Flourish:** Leaf tips curling thinly upward, dew and light motes, small grass along stroke 5, crumbs of soil. False stroke risk: a leaf curling down on the right to match stroke 1, roots below the ground line.
- **Oracle form (2 of 2):** A small plant: an upright stem with two straight leaves opening in a V, standing on one level line for the ground.
- **Avoid:** Not an ox on a line. The stem stops at the ground. No flower.
- **Blind:** **to be born, to grow** · year · up · tree
- **Look-alikes:** 年 羊 上

### 雨 (8 strokes, historical)
- **Oldest form:** Oracle bone. Drops falling from a cloud; the top line was added later. *(attested)*
- **Picture:** A low rain cloud with its edges hanging down on both sides, a streak of rain in the middle and four fat drops.
- **Strokes:**
  1. the flat top of the cloud
  2. the left edge of the cloud, hanging down
  3. the belly of the cloud across, then its right edge hanging down, the hook a curl of mist
  4. the long streak of rain straight down the middle
  5. upper left drop
  6. lower left drop
  7. upper right drop
  8. lower right drop
- **Flourish:** Cloud billowing up and outward from 1, 2 and 3; fine pale rain threads below the frame; splash rings low down. False stroke risk: extra drops inside the frame near the size of 5 to 8, a puddle line closing the foot.
- **Oracle form (2 of 2):** One level line at the top, three lines hanging from it, and below them a row of short separate drops. Some forms have a second line on top.
- **Avoid:** No window with rain behind it, no umbrella. All four drops separate and slanting as the strokes do.
- **Blind:** says rain / rain cloud
- **Look-alikes:** 雪 两 门

### 雪 (11 strokes, historical)
- **Oldest form:** Oracle bone. 雨 rain above 彗 (the sound, and the word for broom), now cut down to 彐. *(attested)*
- **Picture:** A snow cloud dropping soft flakes onto a big bristle broom that sweeps the snow aside.
- **Strokes:**
  1. the flat top of the cloud
  2. the left edge of the cloud, hanging down
  3. the belly of the cloud, then its right edge, turned down
  4. the streak of falling snow in the middle
  5. upper left flake
  6. lower left flake
  7. upper right flake
  8. lower right flake
  9. broom: the top row of bristles, then the binding down the right side
  10. broom: the middle row of bristles
  11. broom: the bottom row of bristles
- **Flourish:** Powder snow flying left off the bristle ends of 9, 10 and 11, cloud billowing up from 1. False stroke risk: a broom handle drawn dark (an extra line), a fourth row of bristles, a snow bank line at the foot.
- **Oracle form (1 of 2):** The old rain sign above two feathery shapes side by side, usually read as brooms.
- **Avoid:** Not snow you can hold in a hand as history. Flakes are soft dabs, not six-pointed stars. The bristle rows point left and stay open on the left.
- **Blind:** rain · tea · **snow** · wind
- **Look-alikes:** 雨 学 要

### 风 (4 strokes, memory)
- **Oldest form:** Oracle bone, borrowing 鳳. A phoenix, which stood for the same-sounding word wind. *(attested)*
- **Picture:** A great gust curling round a bird with crossed, swept wings: you see the wind by what it carries.
- **Strokes:**
  1. the left gust, sweeping down and out to the lower left
  2. the great gust: over the top, down the right side and curling up at its end
  3. one wing of the bird, sweeping down to the left
  4. the other wing and tail, crossing over it to the lower right
- **Flourish:** Loose long tail plumes, leaves and silver grass seeds streaming along the outside of stroke 2. False stroke risk: a third line crossing the wings, a closed foot, plumes as thick as the wings.
- **Oracle form (2 of 2):** For 鳳: a tall bird with a crown-like crest and long tail plumes that branch or end in loops. Some forms add a second sign beside it for the sound.
- **Avoid:** Not wind brings insects. If the old form is shown, say: a phoenix, borrowed for its sound. Small crested head at the crossing, pale.
- **Blind:** gate · rain · moon · **wind**
- **Look-alikes:** 门 月 文

### 的 (8 strokes, memory)
- **Oldest form:** Seal, as 旳. 日 for meaning plus 勺 for the sound: bright. The particle was borrowed. *(later-form)*
- **Picture:** A child bending right over to hug a round paper lantern with its little name tag: this one is mine!
- **Strokes:**
  1. the lantern's hanging loop
  2. the lantern: left side
  3. the lantern: top and right side
  4. the lantern: the paper rib across
  5. the lantern: bottom edge
  6. the child: head and shoulder, leaning in
  7. the child: the long curved back and leg, the hook is the foot
  8. the name tag, swinging in between
- **Flourish:** Lantern glow on the child's sleeve, tassel threads under the lantern, scarf flying right from 7. False stroke risk: arms drawn dark from child to lantern, a tag string, a second rib (makes 目).
- **Oracle form:** none to draw
- **Avoid:** Not a white spoon as history. The lantern is paper, not the sun of 明: cool white paper with a warm centre.
- **Blind:** **of, belonging to (mine, yours)** · bright · white · to see
- **Look-alikes:** 明 狗 日

### 了 (2 strokes, memory)
- **Oldest form:** Seal. By tradition a child with arms or legs wrapped. Finish was probably borrowed by sound. *(debated)*
- **Picture:** A little child wrapped tight in a quilt, arms tucked away, standing asleep: the day is done.
- **Strokes:**
  1. the head: crown across the top, then the cheek folding back to the neck
  2. the wrapped body in one bundle, the hook is the tucked-up feet
- **Flourish:** Quilt corner and tie hanging loose from the hook, a sleepy pale face behind stroke 1, moonlight and silver grass. False stroke risk: any arm, elbow or quilt fold to the side: that makes 子.
- **Oracle form:** none to draw
- **Avoid:** No firm claim about the origin. Same child as 子 so that the missing arms are the joke. No clock, no tick mark.
- **Blind:** child · **done, finished** · small · no
- **Look-alikes:** 子 不 小

### 会 (6 strokes, memory)
- **Oldest form:** Oracle bone, as 會. A stack of three parts, usually read as a lidded container; others see 合 meet plus a sound part. Today's shape comes from fast handwriting. *(later-form)*
- **Picture:** An acrobat under a peaked tent, squatting on one bent leg, balancing a long plank and a tray on the head: I can do it!
- **Strokes:**
  1. the left slope of the tent
  2. the right slope of the tent
  3. the small tray, balanced on top
  4. the long plank, balanced level
  5. the acrobat: back slanting down to the hip, then the thigh pushed forward
  6. the acrobat: the lower leg and foot, held out to the right
- **Flourish:** Sash ribbons curling from the hip, lanterns glowing faintly outside the tent, sparkles of applause. False stroke risk: cups on the tray as dots, arms drawn dark up to the plank, a tent pole down the middle.
- **Oracle form (2 of 2):** Three parts stacked: a pointed lid with a level line under it, a box with marks inside, a second open box at the foot. Usually read as a lidded container; the reading is debated.
- **Avoid:** Not people speaking under a roof as history. The head is small, just under the plank at the start of 5. 3 is clearly shorter than 4 and they do not touch.
- **Blind:** to go · now · **can, know how to** · home
- **Look-alikes:** 今 去 个
- **Backup:** Two friends meeting under one roof, bowing to each other: 3 and 4 the table between them, 5 and 6 one friend's folded legs.

### 想 (13 strokes, memory)
- **Oldest form:** Seal. Nothing pictured as a whole: 心 heart for meaning plus 相 for the sound. *(later-form)*
- **Picture:** An eye gazing at a far tree while a heart beats underneath: thinking of someone.
- **Strokes:**
  1. tree: the bough
  2. tree: the trunk
  3. tree: the left root
  4. tree: a short right root, pulled in
  5. eye: one eyelid, the left side
  6. eye: the top corner, then the other eyelid down the right side
  7. eye: the upper edge of the iris
  8. eye: the lower edge of the iris
  9. eye: the bottom corner
  10. heart: the pulse on the left
  11. heart: the rounded cup, its hook the turned-up tip on the right
  12. heart: the pulse in the middle
  13. heart: the pulse on the right
- **Flourish:** Leaves drifting from the tree past the eye and down into the heart, all behind the strokes; a red glow under the heart. False stroke risk: a tear as large as a pulse, a drifting leaf near 12 that counts as another pulse.
- **Oracle form:** none to draw
- **Avoid:** Caption: 相 xiāng is here for its sound. Same tree, eye and heart as on their own cards. Thirteen strokes: almost no props.
- **Blind:** to see · forest · heart · **to think, to miss someone**
- **Look-alikes:** 林 看 心

### 和 (8 strokes, memory)
- **Oldest form:** Bronze; its relative 龢 already in oracle bone. 口 mouth for meaning plus 禾 for the sound. *(attested)*
- **Picture:** A tall stalk of ripe rice nodding toward an open singing mouth: the field and the song together.
- **Strokes:**
  1. the heavy ear of rice, nodding to the left
  2. the long leaves, spread level
  3. the stalk
  4. the long left root
  5. the short right root, pulled in beside the mouth
  6. mouth: left corner
  7. mouth: upper lip and right corner
  8. mouth: lower lip
- **Flourish:** Rice grains fine along stroke 1, a pale ribbon of song from the mouth winding behind the stalk, joining the two. False stroke risk: a ribbon that reads as a bar, a second drooping ear, grains falling as dots beside 5.
- **Oracle form (2 of 2):** For 龢 only, an older relative: a bundle of pipes with a pointed top, beside a grain plant. Label it as 龢.
- **Avoid:** Not grain in the mouth brings peace as history. The ear and leaves must set it apart from the tree of 木. Caption: 禾 hé is here for its sound.
- **Blind:** **and, with** · to eat · rice field · to drink
- **Look-alikes:** 米 吗 吃
