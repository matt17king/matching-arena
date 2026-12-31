# Instagram carousel style

Every article gets a carousel Matt can post on his own Instagram. He asked for the feel of @behindthe_brief with his own twist. Take their technique, never their words, pictures, logo or upright-serif Title Case headlines.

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

## Matt's version

1. **Long exposure.** The cover photo melts into streaks of light made from its own colours, and the headline sits in them. The last slide is the same light. This is the signature, taken from his site. Every post has it.
2. **His type.** Inter Tight, with Instrument Serif italic on the one to three words that carry the meaning. Sentence case, like the site.
3. **Colours from the story.** Pick a deep `ground` and a bright `pop` out of the pictures. His red appears once, as the dot after his name.
4. **Bigger text.** Nothing people need to read is under 40px. Only credits are smaller.
5. **It ends in "Steal this"**, then one line worth sharing, his name and bymattking.com.
6. **Draw the number.** If a figure is a share of something, the slide is split in that proportion.

## The slides (7 to 9)

| # | Type | Job |
| --- | --- | --- |
| 1 | `cover` | The surprise, in under 12 words. It has to work alone in a feed. |
| 2 | `facts` | Four rows: who, before, after, why. |
| 3 | `split` | The number that makes the point. Two shares that add up to 100. |
| 4 | `photo` | Full picture, a short headline and one paragraph. |
| 5 | `card` | The human twist: a person, a post, a detail. |
| 6 | `say` | The honest bit. Four short sentences in two shades. |
| 7 | `steal` | Three things to steal, from the article. |
| 8 | `end` | The article's best line, his name, the site. |

Drop or repeat 3 to 6 to suit the story. Don't force a `split` when there's no real share. Never put the same type side by side.

## Making one

1. Finish the article first. Every fact, number and quote on a slide must already be in it. Keep "reportedly" and the source on the slide when the article has them.
2. Copy `exposure/social/2026-12-29-atletico-nacional/` to `exposure/social/<date-slug>/` and rewrite `carousel.mjs` and `caption.txt`. `*Stars*` set words in the serif.
3. Use the article's pictures from `exposure/public/photos/`, with the same credit on the slide. No Getty or press agency pictures. For Creative Commons, name the licence and say if it was cropped.
4. From `exposure/`: `node tools/carousel/build.mjs social/<date-slug>`. It fails if text runs off or overlaps. Fix the words before shrinking the type.
5. Look at `overview.jpg` and then every slide at full size. Check faces aren't covered, the picture isn't soft and the credit can be read. Then read slide 1 at phone size.
6. Write the caption in Matt's voice: two or three short paragraphs with an opinion, one real question, "Full story at bymattking.com", picture credits, three to five hashtags, then alt text for each slide.
7. Commit the folder and send Matt the slides in order with the caption. Never post it for him. The article must be live before the carousel goes up, because the last slide sends people to it.

If the story may date quickly, say so when you send it.
