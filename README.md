# Skyship: The Silent Bells

A pixel-art adventure game seen from above. Sail a flying ship between sky islands, wake four silent bells, solve temple puzzles, and help the people you meet. Play alone or online with up to three friends.

## Play it

It is a plain web page with no build step. Host the folder on any static site, or run it on your own computer:

```
python3 -m http.server 8000
```

Then open http://localhost:8000

## Controls

| | Keyboard | Switch controller | Touch |
|---|---|---|---|
| Move or steer | WASD | Left stick | Drag on the left side |
| Attack, fire cannons | Arrow keys, or click to aim | Right stick, or Y | Drag on the right side |
| Talk, open, board, land | E | A | Tap the message |
| Cast magic | K or right-click | ZR or X | Magic button |
| Swap power | Q and R, or 1 to 6 | L and R | Swap button with a power on it |
| Swap weapon | T | D-pad right | Swap button with a weapon on it |
| Dash, boost the ship | Space | B or ZL | Dash |
| Drink a tonic | F red, G blue | D-pad left red, up blue | Tap the bottle |
| Call your ship | H | D-pad down | Ship |
| Map, menu | M, Esc | −, + | Map, Menu |

## What each file does

| File | What is in it |
|---|---|
| `js/core.js` | Maths, controls, sound and music |
| `js/rooms.js` | Every temple and trial, drawn as text maps |
| `js/data.js` | Islands, items, weapons, shops and foes |
| `js/story.js` | Characters, dialogue and quests |
| `js/art.js` | All the pixel art, drawn by code |
| `js/world.js` | Builds the islands and paints the ground |
| `js/game.js` | The player, magic, puzzles, ship and saving |
| `js/foes.js` | How foes and guardians behave |
| `js/cut.js` | Cutscenes: the words and the pictures |
| `js/net.js` | Online co-op |
| `js/render.js` | Draws everything on screen |
| `js/ui.js` | Menus, talking and the start-up |
