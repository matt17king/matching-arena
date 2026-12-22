# Matt King — Long Exposure

A second, separate site built from the same story as the Arena site in `../site`. Nothing in `../site` is touched or shared at runtime: this folder has its own `package.json`, its own copies of the photos and logos, and can be lifted into its own repository as it stands.

Where Arena is a night at five stadiums, this one is a single long-exposure photograph. Sport is the blur; the idea is the part that stays sharp. Everything that moves leaves light behind it, and things come into focus when you stop.

> **Home page:** the home page was rebuilt in November 2026 (`index.html`, `src/home.js`, `src/styles/home.css`): eight sections in the walnut, bronze and red look, opening on a hero that says who, what, why and proof. The booking page wears the same look; the virtual world keeps its own. Parts of this README below still describe the earlier sixteen-section home page, whose scripts (`src/main.js`, `src/render.js`) were removed; its words are all still in `src/content.js`.

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/, deploy anywhere
npm run preview  # serve the build
```

## Colour

Three colours, in this order of weight:

| Role | Colour | Where |
| --- | --- | --- |
| Primary | Raven black `#090303` | Most of the page |
| Secondary | Powder blue `#b6dff8` | The idea, frame 03, plays worth stealing, in the stands, the index |
| Accent | Poppy red `#e20b21` | Light in the field, emphasis, buttons, the footer |

Two helpers are derived from those and used only for legibility: `ice` (`#f3f8fc`, powder blue pushed almost to white, for type on black) and `glow` (powder blue's hue with the white taken out, for blue light falling off into black). All of it is set in one place: `THEMES` in `src/main.js`, mirrored by the defaults at the top of `src/styles/site.css`.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | The story: header, index, and the static sections |
| `book/index.html` | The booking page |
| `world/index.html` | The virtual world, in 3D: the penthouse, jet, villa, yacht and Piccadilly |
| `src/world/` | The virtual world: `rooms.js` lists the rooms and what is in them, `main.js` is the arrows, markers and cards, `three/` draws the scenes |
| `tools/world3d/` | Python scripts that model and light the 3D scenes |
| `public/rooms/` | The room pictures |
| `src/kit.js` | Shared by both pages: fonts and styles, helpers, the three colour themes, word splitting, the panned-blur headline, grain |
| `src/book.js` | The booking page: the four questions, the pass, the written brief, the email hand-off |
| `src/content.js` | Everything editable: the fan journey, the five frames (each with its photo), plays, the brief, eleven talent rules, formats, markets, how I work, the record, who Matt has worked with, press, booking |
| `src/render.js` | Turns `content.js` into markup |
| `src/main.js` | The story's behaviour: scroll scenes, reveals, the court, the photo strip, the index |
| `src/gl/field.js` | The WebGL layer behind the page: the cursor's light trail, the grainy red and blue fields, and every photo that arrives out of the blur |
| `src/styles/site.css` | All styling, with the phone layout behind one breakpoint at the end |
| `public/photos`, `public/logos` | Photos (copied from Arena) and logos converted to single-colour masks so they take the page's ink colour |

## How it behaves

- **Scrolling is native.** Nothing is hijacked or snapped. Pinned scenes (the idea, the fan journey, each frame's title card, the three plays, the brief, the eleven rules, the court, the seven markets, the photo strip, the press stories) read the scroll position and ease toward it.
- **The field** is one fullscreen shader: slow red and blue light with grain. A feedback buffer keeps the last frames of the cursor (or a tap), so it leaves a trail that decays like a long exposure. Nothing else moves on its own.
- **Photos arrive out of the blur.** The page only marks where a photo sits; the field draws it in the black-and-blue print with a leak of the page's red light. The portrait in the opening frame resolves on arrival and smears away as you scroll. Each frame's title card is pinned for a moment while its photo streaks in and settles sharp beside the title. Hovering an idea in the list holds its photo up beside the cursor.
- **Hold and reveal.** The three plays resolve one per scroll step (two names start as a double exposure, slide apart into focus, then the outcome lands). The brief builds itself a question at a time. The eleven rules turn over with the scroll; clicking one moves the page to it.
- **Press** is one pinned scene: the section's name sits in its top rule, and each story is a headline (focus pull: the key words come sharp first) beside its picture, shown large at its own shape.
- **Seven markets** (frame 05) is a wheel of names that follows the scroll and settles on one market, which comes into focus.
- **Proof sits beside the idea it proves.** Where one of the record's numbers belongs to a frame's story, it appears there as a card (`stat` in `content.js`), as well as in the record.
- **Focus** is the recurring device. Headlines arrive with a horizontal (panned) blur and settle. The opening statement sharpens word by word as you scroll. Lists sharpen whatever is nearest the middle of the screen. Photos sit in a black and powder blue print until you hover, focus or tap them.
- **The fan journey and the photo strip settle.** Both follow the scroll while it moves and come to rest on the nearest stage or photo when it stops.
- **The photo strip** in "In the stands" is drawn in WebGL with a light directional blur tied to its speed. Scroll or drag it, or click a photo to either side; when the page stops, the strip settles on the nearest photo and that photo develops into colour.
- **Fallbacks.** Without WebGL the page runs on its CSS background and the strip becomes a normal scrolling row. With reduced motion set, reveals are instant and the field holds still.

## The booking page

`book/` is a second page in the same build. Instead of a contact form it asks four questions (what, about what, where and when, who) and does three things with the answers:

- **The pass.** A booking pass hangs from a woven lanyard beside the form and prints each answer as it is given: a three-letter code for the booking type, a date block, topics stuck on as stickers, the asker's initials, and a tear-off stub with a barcode drawn from the answers. It is a damped pendulum: scrolling shoves it, it leans toward the pointer, and it can be grabbed and flung (on a phone, tilting the device moves the light). When all four questions have an answer it is stamped "Ready to send". Everything inside is sized from one variable, `--pw`.
- **The brief.** The answers are written out as one sentence. Parts not yet answered stay in the sentence, soft and out of focus, until they are.
- **The hand-off.** "Send it to Matt" is a `mailto:` link with the subject and the brief filled in, so it opens the visitor's own email app. There is no server and nothing is stored. "Copy the brief" puts the same text on the clipboard.

The six routes and six topics come from `SEATS` and `TOPICS` in `content.js` (each topic is a plain-words title plus the line that goes with it); `BOOK` holds how each route reads on the pass and in the sentence. On the home page, "Pull up a chair" lists what can be booked beside a copy of the pass, which prints whichever one is pointed at (and runs through them when left alone). Those rows link to `book/?for=<key>` and the topic cards to `book/?topic=<n>`, so the booking page opens with that choice already made. The line under the header fills as the brief does.

## The virtual world

`world/` is a third page: Matt's penthouse, jet, villa, yacht and Piccadilly Circus, eleven scenes modelled and lit in 3D and drawn live in the browser.

- **How the 3D works:** every scene is modelled by a script in `tools/world3d/rooms/`, its light is worked out in Blender's Cycles and saved as pictures ("baked"), and `src/world/three/` draws the result with three.js, adding the parts that change: reflections, water, clouds, fire, the F1 cars, the crowd, the rain, the adverts and the camera. The finished files are in `public/world3d/`.
  - Drag to look around, scroll or pinch to move closer, and **Step inside** to walk at eye level (click the floor, or W A S D).
  - `src/world/three/`: `index.js` (loading and drawing), `surface.js` (materials), `outside.js` (sky, sea, cities, clouds, rain), `life.js` (what moves in each scene), `rig.js` (the camera), `post.js` (glow, focus, colour).
  - To rebuild a scene after changing it: `cd tools/world3d && python build.py yacht --samples 20 --size 2048` (needs Python with `bpy`, `pillow`, `numpy` and `scipy`, and Node with the packages `pack.mjs` imports, found through `W3_NODE`). Use `--samples 12 --size 1024` for a quick look.
  - Browsers without WebGL 2, and anyone who adds `?flat` to the address, get the original pictures instead.
- **The rooms** are the list in `src/world/rooms.js`, in walking order: the words, the links and the markers. `img`, `at` and `quad` place things on the flat pictures in `public/rooms/`; in 3D each marker's place is the matching `anchor(...)` in the scene's script, **in the same order as `things`**.
- **Arrows** at either side (a circle that opens into "Enter Office" on hover) go to the next and previous room (the list wraps), as do the left and right arrow keys. **Explore**, bottom left, opens the list of rooms over the blurred room to jump straight to one. The address keeps the room (`world/#office`).
- **Markers** are each room's `things`: a position as a percentage across and down the picture, a hover name, and the card it opens (small line, title, words, and optionally a number, a photo from `public/photos/` and a link). To move a marker in 3D, move its `anchor` in the scene's script and rebuild it.
- **London's light (switched off for now; add `?sky` to the address to see it):** the rooms are relit for the real time of day and weather in London (`src/world/sky.js`). Each room with a `sky` entry has a mask in `public/rooms/masks/` that marks, pixel by pixel, what is glass, what makes its own light, and how far daylight reaches. A shader uses it to dim the view outside to dusk and night and fill it with city lights, fade the daylight on the floor, bring up the room's `lights`, and, when it is raining in London, run rain down the glass. The header shows London's time and weather. In clear daylight an indoor room is exactly its picture.
  - The weather comes from Open-Meteo (free, no key); if it cannot be reached the sky is clear. The time needs nothing.
  - On previews and local builds a **test panel** sits at the bottom of the page, with a button for each time of day and each weather (and `Live` for the real thing). It never appears on `bymattking.com` or `world.bymattking.com` unless `?test` is added, and like everything here it needs `?sky`.
  - To look at a particular moment by address: `?time=night` (or `day`, `golden`, `sunset`, `dusk`, or a London clock time like `21:30`) and `?weather=rain` (or `clear`, `cloudy`, `storm`). All of these need `?sky` as well, for example `?sky&time=night&weather=rain`.
  - A new or changed room picture needs its mask rebuilt: add the window outlines to `tools/masks.py` and run `python3 tools/masks.py` from `exposure/` (needs Pillow and NumPy).
- **Screens:** a room's `screens` lay a video onto a screen in the picture (the living room TV is the first). It plays silently, looped, pinned to the screen's four corners (`quad`, in percentages of the picture), and opens full screen with sound when clicked. To change the video, replace `public/video/tv.mp4` (and the still `tv.jpg`) or point `video` at another file. Keep it short and small: 16:9, 720p, under about 5 MB.
- **Games:** a thing with `game: 'blackjack'` (or `'roulette'`, `'slots'`) is a table to play at. The games are in `src/world/games.js`, use play chips only (remembered in the browser, never real money) and are downloaded only when a table is first opened. No room uses them at the moment (the casino was taken out); `?game=blackjack` on the world page opens one directly.
- **Music:** a thing with `spotify: '<link>'` (a track, album or playlist copied from Spotify's Share menu) is a music marker. It opens Spotify's own player in the corner, which stays open from room to room. Nothing loads from Spotify until the marker is clicked. The speaker in the living room is the first.
- **Photos in cards** are shown whole, at their own shape: an upright photo stands beside the words, a wide one sits above them.
- **Small screens** show the picture at full height and let it be dragged sideways; each room's `focus` is where it starts. The picture is re-measured whenever the screen's size settles, and the page itself cannot be zoomed by a double tap or a pinch.

The story links to it from the footer and the index. The page opens straight into the living room; there is no title screen.

### Its own address

The virtual world is meant to live at `world.bymattking.com`, with the story at `bymattking.com`, both served by this one project.

- `vercel.json` sends the root of `world.bymattking.com` (and `/penthouse`) to the world page. These are `routes`, not `rewrites`, because a rewrite cannot replace a file that exists and the story's `index.html` sits at the root.
- On the world address, links back to the story become absolute (`bymattking.com/#record`); on the live story domain, the links into the world point at the world address. On previews and local builds both stay relative, with the world at `/world/`.
- **Places** are the `LOCATIONS` list at the bottom of `src/world/rooms.js`: the penthouse, the jet, the villa in Miami and the yacht in Monaco. The arrows stay within a place; Explore lists the penthouse's rooms on the left and the other places, by name, in the bottom right corner. The jet is the hub (`hub: true`): on it a small board offers the places to land. A new place needs an entry there, its pictures in `public/rooms/`, and its id added to the second route in `vercel.json`.
- To switch it on: add `world.bymattking.com` to the project's domains in Vercel and add the DNS record Vercel shows.

## The look

Every colour on all three pages comes from five tokens set in `src/styles/site.css` (`--raven-c`, `--sky-c`, `--poppy-c`, `--ice-c`, `--glow-c`) and mirrored in `LOOKS` in `src/kit.js`, which also feeds the WebGL field and the photo duotone. A look is one entry in `LOOKS`; `DEFAULT_LOOK` is the one the live site wears. On previews a small picker on the right edge tries the others on (it is never shown on `bymattking.com` unless `?look=` is in the address).

## Notes

- Fonts (Inter Tight, Geist, Geist Mono) ship in the bundle via Fontsource; nothing loads from a third party at runtime.
- Review switches: `?nogl` forces the no-WebGL fallback, `?still` forces reduced motion, `?debug` exposes `__mk` (pins, `go(id)`).
- Link previews: the story uses `public/og.jpg` and the virtual world uses `public/og-world.jpg`, both by their full live addresses, because social sites ignore relative ones. A preview deployment therefore shows the live site's image.
- The logo masks were made from the Arena logo files; to add one, drop a transparent PNG whose alpha is the mark into `public/logos` and reference it in `content.js`.
