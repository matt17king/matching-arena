# The Crowd

A portfolio for Matt King where thousands of tiny 3D people act out every idea. The visitor is the one in orange. It is separate from every other site in this repository and nothing else depends on it.

    npm install
    npm run dev      # work on it
    npm run build    # makes dist/, which can be hosted anywhere

## Where things are

- `index.html`: almost all the words.
- `src/main.js`: the results, the articles, the kinds of enquiry, the email address, and the wiring.
- `src/brief.js`: the brief. Six loves by five assets, one idea for each pair.
- `src/scenes.js`: what the crowd does in each section, and the ground colours.
- `src/crowd.js`: how people move, and the camera. `src/figures.js`: the sculpted people you see up close (outfits, faces, light). `src/people.js`: the simpler ones far away, and the ground.
- `src/shapes.js`: words and pictures turned into places to stand.
- `tools/`: turns a portrait into `src/face.json`. Run `darkness.py`, then `portrait.mjs`.
- `tools/sculpt.py` models the people: six outfits, nine heads. Run it from this folder (`pip install numpy scipy scikit-image fast-simplification`) and it rewrites `src/sculpt-near.js` and `src/sculpt-mid.js`.
- `src/post.js` is the lens (shallow focus, glow, grain) and `src/sky.js` is the sky, stars, dust, confetti and the air round the planet. The ground curls into a planet through `C.curlTo`; each scene's light is a row in `MOODS` in `src/scenes.js`.
- `src/bowl.js`: the stadium with the side doors: seats, roof, floodlights, pitch.
- `src/stadium.js`: the tunnel, the pitch, the stands and the floodlights.
- `src/sound.js`: the crowd noise, made from scratch in the browser. It's off until someone presses Sound.
- `src/poster.js`: the pictures people can keep.

## Good to know

- 6,500 people on a computer, 3,400 on a phone. Add `?n=2000` to the address to try another number. It lowers its resolution by itself if a device is slow.
- With reduced motion on, people appear in place and don't travel. Without WebGL, the page is plain words.
- The doors and the T-shirt are toy models and say so. The Wimbledon crowd is to scale: one person is 300 views.
- `index.html` asks search engines not to list it. Delete the `robots` line when it goes live.
