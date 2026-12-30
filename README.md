# New Year QR Trail

Wugu JSHS Grade 7 English, Happy New Year! unit, Lesson 3 (January 11, 2027).
Each student taps their class number (1–26) once, scans the nine station QR codes, wins a game at each one, and collects the letters of their own secret word.

## Links

| Page | Address |
|---|---|
| Stations (the QR codes) | `https://zatygold.github.io/new-year-qr-trail/#s1` … `#s9` |
| Teacher mode | `https://zatygold.github.io/new-year-qr-trail/#teacher` |

Testing without the QR codes: open `#teacher`, or tap the title five times on any page. Teacher mode lists all nine stations, the voice sampler, a microphone check and the 26 secret words. It switches off after 50 minutes or with "Leave teacher mode".

## Files

```
index.html          page shell
css/
  base.css          colours, layout, buttons, tiles, animation
  components.css    word board, station, prize, number picker, teacher page
  games.css         one section per game
js/
  app.js            start-up
  router.js         #s1–#s9, #teacher, home
  data.js           stations, words, secret words (generated — see below)
  core/             utils, store (number, letters, teacher mode), content (word lists),
                    speech (voices), listen (speech recognition), effects (sky, fireworks, sounds)
  ui/               shared buttons and the word board
  games/            pop, yesno, match, jumble, say, spell, blank; index.js lists them
  pages/            picker, home, station, prize, teacher
```

## Changing the content

`js/data.js` is generated: run `python3 l3_site.py "../../Week 20 - New Year/QR Trail website"` in `Week 18 - New Year/build`. It reads `data.py`, which holds the stations, games, word lists and the 26 secret words. To make every iPad use one voice, put its name in `voicePrefer` in `l3_site.py` and rebuild.

Station 5 (Say It!) uses the iPad's speech recognition: allow the microphone for Safari on each iPad. If an iPad can't listen, or a student misses three times, a teacher holds the "Teacher: hold 2 s" button to pass them.
