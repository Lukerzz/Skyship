# Skyship: The Silent Bells

A pixel-art adventure game seen from above. Sail a flying ship between sky islands, wake four silent bells, solve temple puzzles, and help the people you meet. Play alone or online with up to three friends.

## Play it

It is a plain web page with no build step. Host the folder on any static site (Netlify works), or run it on your own computer:

```
python3 -m http.server 8000
```

Then open http://localhost:8000

## Controls

| | Keyboard | Switch controller | Touch |
|---|---|---|---|
| Move or steer | WASD or arrows | Left stick | Drag on the left |
| Attack | J or click | Y | Sword button |
| Talk, open, board, land | E | A | Tap the prompt |
| Cast magic | K or right-click | X or ZR | Magic button |
| Change power | Q and R | L and R | Swap |
| Dash | Space | B | Dash |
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
| `js/net.js` | Online co-op |
| `js/render.js` | Draws everything on screen |
| `js/ui.js` | Menus, talking and the start-up |
