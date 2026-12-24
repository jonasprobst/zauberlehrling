# 3.1 art test

Style "B" (bold inked comic), generated with fal (`google/nano-banana-3/edit`) from the 3.0 characters. Not used by the game yet.

- `king-*`, `pot-*`, `slime-*`: poses on transparent 1024x1024. Every pose was drawn from the `idle` picture of the same character so that size and feet line up.
- `corr`: corridor drawn over the 3.0 geometry (vanishing point 50 %/40 %, depth 0.34), so the next room fits in the open archway.
- `hall`: throne hall.
- `<area>-a`, `<area>-b`: two empty rooms per area, drawn over the 3.0 geometry (`gruft-a` is the fork). Monsters only appear in empty rooms. `room-stein-wide` is a landscape extension of `stein-a`.
- `egg-<name>` and `egg-<name>-tap`: one small surprise and its reaction, as a patch over an `-a` room. Top left corner in 864x1152 room pixels: portrait 566/390, switch 580/265, toilet 195/565 (stein); bat 345/383, mouse 605/735 (gruft); shrooms 550/785 (moos); tentacle 175/695 (lila); eyes 160/545 (glut). `egg-switch-tap` is the whole dark room.
- `<name>.mp3`: sound of each surprise (fal, `elevenlabs/sound-effects/v3`, trimmed and levelled).
- Rules: at most one surprise per room, two or three per run, none from the previous run, the toilet in about 1 of 20 runs. Only the patch changes on a tap, the room stays still.
- The archway was generated as flat magenta and cut out afterwards.
