# 3.1 art test

Style "B" (bold inked comic), generated with fal (`google/nano-banana-3/edit`) from the 3.0 characters. Not used by the game yet.

- `king-*`, `pot-*`, `slime-*`: poses on transparent 1024x1024. Every pose was drawn from the `idle` picture of the same character so that size and feet line up.
- `corr`: corridor drawn over the 3.0 geometry (vanishing point 50 %/40 %, depth 0.34), so the next room fits in the open archway.
- `hall`: throne hall.
- `<area>-a`, `<area>-b`: two empty rooms per area, drawn over the 3.0 geometry (`gruft-a` is the fork). Monsters only appear in empty rooms. `room-stein-wide` is a landscape extension of `stein-a`.
- `egg-<name>` and `egg-<name>-tap`: one small surprise and its reaction, as a patch over an `-a` room. Top left corner in 864x1152 room pixels: portrait 566/390, switch 580/265, toilet 195/565 (stein); bat 345/383, mouse 605/735 (gruft); shrooms 550/785 (moos); tentacle 175/695 (lila); eyes 160/545 (glut). `egg-switch-tap` is the whole dark room.
- `<name>.mp3`: sound of each surprise, `squeak` and `giggle` taking turns for the mouse (fal, `elevenlabs/sound-effects/v3`, trimmed and levelled).
- Rules: at most one surprise per room, two or three per run, none from the previous run, the toilet in about 1 of 20 runs. Only the patch changes on a tap, the room stays still.
- `bolt`, `boom`: the player's spell and its impact in black, white and grey. The game maps grey to the rune colour, black and white stay. `bolt` flies up, its head is at 50 %/22.8 %.
- `hand`, `hero-*`: wand hand and the young wizard. Hat, robe and sleeve are magenta and get the player's colour (see `dye` in the test page).
- Entering: `gate` (opening x 298-565, y 396-781, next room at depth 0.463), `door-l`/`door-r` (at 294/392), `dark` (first room with eyes, before the torches light up); `gate-side` is the gate without the moon, for the mirrored landscape sides. Sounds `cast`, `hit`, `gate`, `torches`.
- Boss door: `tor` (double size; opening x 336-528, y 377-701 in room units, next room at depth 0.35), `iron-l`/`iron-r` (box x 332-532, y 372-704), `lock`/`lock-wake` (skull lock asleep and awake, same position; socket centres in % are `SOCK` in the test page), `rune` (grey, takes the rune colour, the syllable is written on top). Sounds `socket`, `wake`, `spin`, `lid`, `iron`, `laugh`.
- Winning: `king-run`, `book-shut`, `book`, `hero-win`. Sounds `run`, `book`, `win`.
- `test-page.html`: source of the test page that plays all of this.
- The archway was generated as flat magenta and cut out afterwards.
