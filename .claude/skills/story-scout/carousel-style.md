# Instagram carousel style

Every article gets a carousel for Matt's Instagram, @by.mattking. He asked for the feel of @behindthe_brief with his own twist. Take their technique, never their words, pictures, logo or upright-serif Title Case headlines.

## What makes @behindthe_brief work (99 slides from 12 posts, looked at on 31 December 2026)

- **Shape:** 4:5 (1080 x 1350), 3 to 13 slides, usually 7 to 10. The cover is one full picture and one headline.
- **Type:** a plain sans and a bookish serif mixed inside the same headline. Each line is about 6% of the slide height, set tight, left aligned, 4% margins, parked in the top or bottom corner.
- **Colour:** borrowed from the subject, new for every post. One or two flat fields plus the photo. Type is often a lighter tint of the background.
- **Rhythm:** picture, words, picture, words. Text slides sit on a full photo or a flat colour. Big numbers get their own blocks. One slide is often a paragraph where each sentence is a different shade.
- **Texture:** grain, paper, cloth, stamps, highlighter behind words.
- **Sign-off:** last slide is just their name on a colour from the post.
- **Captions:** short, chatty, one opinion, credits, about five hashtags.
- **What did best:** one surprising story told simply. McDonald's leather drink tray, 4,040 likes, against 98 to 407 for the four brand identity posts. A profile of two directors got 1,877 and a list of calendars 1,628. The dense text series got 193 and 716.
- **Where they're weak:** body text is about 32px and list slides go far smaller. Too small on a phone. The last slide gives nobody a reason to act.

## Matt's version: Long exposure (his choice, 31 December 2026)

He picked this from three directions (`exposure/social/style-options/`). The page covers sport, fashion and culture. His brief: people should know it's his post at a glance, but never feel they've already seen it.

**Always the same**
1. **Light made from the picture.** The subject stays sharp and its own colours stretch into streaks. Never use a colour that isn't in the photo. The streaks must be obvious at phone size.
2. **The light runs through the whole carousel.** One ribbon leaves the subject on slide 1, always **to the right**, and carries on left to right across every swipe, joined at the edges and at about the same height all the way. Never up, down or left, and no climbing between slides. (Matt, 1 January.)
3. **His type.** Inter Tight, with Instrument Serif italic on the few words that carry the meaning. Sentence case.
4. **"Matt King" and the red dot**, bottom right on the cover and on the last slide. That's the only place his red appears.
5. **Big text.** Nothing people need to read is under 40px. Only credits are smaller.

**Always different from the last post**
- The `ground` and `pop` colours, taken from the story's pictures.
- Headline at the top or the bottom, and how big the subject is.
- The order of the slides, and the height the ribbon sits at.

**Rules learned the hard way**
- Pick stories with a picture that stops you and a hook you get in one second. Matt dropped I LOVE NY because the post didn't sell the story. Six to eight slides, two lines of small text at most.
- Show the thing the story is about. If it's a logo, shirt or product, it goes on slide 1, and in the article. For a before and after, show both. If no picture exists, make a mock-up and label it as one. (Matt, 31 December: the first I LOVE NY version never showed the logo.)
- Never run words across the bright streaks. Move the ribbon, not the words.
- Cut-outs need a clean edge. Check at full size for halos and holes.
- One flat slide in the `pop` colour, about two thirds through, stops it feeling samey.

## Two formats

- **Carousel (7 to 9 slides)** for every article.
- **Quick update (one image)** for news that doesn't need an article: one `light` slide. See `exposure/social/quick-examples/`. It needs a true headline, a source and a credit just the same.

## The slides

| Type | Job |
| --- | --- |
| `light` | The cover, or a quick update. Under 12 words. It has to work alone in a feed. |
| `cover` | Use when the subject can't be cut out. The photo melts downwards. |
| `facts` | Three or four rows: what, where, why. Three if the ribbon crosses the slide. |
| `card` | Picture on top, words below. `low: true` puts the words at the bottom. |
| `side` | Tall picture on the right, words on the left. |
| `split` | Two shares that add up to 100, drawn to size. Only for real shares. |
| `photo` | Full picture with a headline and a paragraph. |
| `words` | One strong line. With `ground: pop` it's the honest bit. `sign: true` makes it the last slide. |
| `say` | Four short sentences in two shades. |
| `steal` | Three things to steal, from the article. |
| `end` | Last slide for a `cover` post. |

Never put the same type side by side.

## Making one

1. Finish the article first. Every fact, number and quote on a slide must already be in it. Keep "reportedly" and the source on the slide when the article has them.
2. Copy `exposure/social/2026-12-18-ikea-storage-jacket/` to `exposure/social/<date-slug>/` and rewrite `carousel.mjs` and `caption.txt`. `*Stars*` set words in the serif.
3. Use the article's pictures from `exposure/public/photos/`, with the same credit on the slide. No Getty or press agency pictures. For Creative Commons, name the licence and say if it was cropped.
4. Cut the subject out as a PNG the same size as the photo. ImageMagick `matte x,y floodfill` with `-fuzz` works on plain backgrounds. Never change the person or the product itself.
5. Set the ribbon: `beam.column` is `[x, top, bottom]` in the photo, so pick a column with several colours. `beam.path` is `[top, height]` where each slide meets the next, one entry per slide.
6. Start the ribbon behind the subject on slide 1 with `beamFrom: { x, at: [top, height] }`, wide at the subject and narrowing to `path[0]`. Keep every `path` entry within about 100px. Put words above or below it. A `steal` slide with empty second lines goes compact, so it fits under a ribbon at 700. Don't use `trail` (up, down or left) for new posts.
7. From `exposure/`: `node tools/carousel/build.mjs social/<date-slug>`. It fails if text runs off or overlaps other text. It can't see words crossing the ribbon, so check that by eye.
8. Look at `overview.jpg` and then every slide at full size. Then read slide 1 at phone size.
9. Write the caption in Matt's voice: two or three short paragraphs with an opinion, one real question, "Full story at bymattking.com", picture credits, three to five hashtags, then alt text for each slide.
10. Commit the folder and send Matt every slide in order with the exact caption, and ask if he's happy for it to go up on @by.mattking.

## Posting it (Matt asked for this on 31 December 2026)

**Nothing is posted until Matt confirms that post, in his own words, after seeing the final slides and caption.** A scheduled task, a notification or silence is not a yes. If a slide or a word of the caption changes afterwards, show him again.

- "Go live" on an article sent with its carousel means both: the article first, then the carousel. "Post it" means Instagram only. If it isn't clear which post he means, ask.
- Account: `@by.mattking`, Composio account `instagram_hilly-ziffs`, publishing id `17841437308933936`. Pass that account on every call. The other connected account, `higherhighsacademy`, is his academy. Never post there.

1. The article must be live and return 200 first.
2. Instagram fetches the slides from a public link, and the preview is private. Copy the approved `01.jpg` onwards to `exposure/public/social/<slug>/` and put them live with the usual release. Nothing links to them. Check each one returns 200 as `image/jpeg`.
3. Look at the account's latest posts (`INSTAGRAM_GET_IG_USER_MEDIA`) to be sure it isn't already up.
4. `INSTAGRAM_POST_IG_USER_MEDIA` once per slide with `image_url`, `is_carousel_item: true` and that slide's `alt_text`. Keep the ids in order. If one fails with "please try to re-create media", send that slide again; nothing is public yet.
5. `INSTAGRAM_CREATE_CAROUSEL_CONTAINER` with the ordered `children` and the caption. Leave the ALT TEXT section out of the caption. A quick update is one `INSTAGRAM_POST_IG_USER_MEDIA` with `image_url`, `caption` and `alt_text`.
6. `INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH` with the parent id, once. If it errors or times out, list the latest posts before trying again, so it never goes up twice.
7. Read the post back with `INSTAGRAM_GET_IG_MEDIA`: caption, hashtags and slide count. Send Matt the link and note it under "Instagram posts" at the end of `log.md`, with its colours, so the next post looks different.

If the story may date quickly, say so when you send it.

**Light posts:** set `ink` beside `ground` for dark words on a pale background (see `exposure/social/inter-sciure/`). Use one now and then so the page isn't all dark.

**Video slides:** Matt wants the clip in the post when the story has one (2 January 2027). Use a `video` slide, straight after the cover: `src` in `public/video`, `crop: [x, y, w, h]` at 4:5 so it matches the other slides, `still` for the picture version, `subs` for subtitles, and a credit. The builder writes `NN.mp4` as well as `NN.jpg`. Leave the clip clean: no ribbon, no colour change. The ribbon picks up again on the next slide. When posting, use `video_url` instead of `image_url` for that slide (no `media_type`, no `alt_text`; it took about 30 seconds on 2 January) and wait for it to read FINISHED before making the carousel. The article gets the full uncropped clip with a `video` block. See `exposure/social/2027-01-02-sinner-northampton/`.
