# Writing

One file per article. The build (`node tools/pages.mjs`, run by `npm run build`) finds every file here and:

- builds the article at `/writing/<slug>/`, in the same design as the idea pages
- lists it on `/writing/` (newest first, filterable by topic)
- shows the three newest on the home page
- if it connects to one of the three ideas, lists it on that idea's page
- adds it to `public/sitemap.xml` and `public/feed.xml` (RSS)

## Adding one

1. Copy `_template.js` to `YYYY-MM-DD-the-slug.js` (the date is the publish date; files starting with `_` are ignored).
2. Fill it in. `topic` is one of `Sport` (clubs, leagues, athletes winning fans), `Fashion` (kits, sportswear, fashion brands), `Culture` (music, games, creators, the internet) or `Brands` (campaigns from outside sport worth stealing). Each article has exactly one. `idea` is optional: `dormant-demand`, `the-side-door`, `idols-sell-influencers-inform`, or `null` when it doesn't fit one.
3. Photos go in `public/photos/`. If an image isn't Matt's, credit it: `credit: ['Who', 'https://link']` for the cover, and the fourth item of an `img` block. A tall cover can keep its shape with `coverRatio: '4 / 5'`.
   Use plain words and short sentences.
   Aim for a proper article, like the idea pages: a strong `intro`, four to six headed sections, one pull quote, and a numbered "Steal this" to finish. Around 700 to 1,000 words.
4. Run `npm run build` from `exposure/` and check it on the preview before it goes live.

## Blocks

The body is a list of blocks, so articles are laid out, not one block of text:

| Block | Example |
| --- | --- |
| heading | `['h', 'Where people really watch']` |
| paragraph | `['p', 'Text, may hold <em>, <strong> and <a>.']` |
| pull quote | `['q', 'A line worth quoting.']` |
| list | `['list', ['one', 'two']]` |
| numbered steps | `['steps', [['Title', 'Detail'], ...]]` |
| big number | `['stat', ['+600%', 'Reach, with Molly-Mae Hague and Phil Foden', 'The Couture Club']]` |
| callout box | `['callout', ['The takeaway', 'One or two sentences.']]` |
| photo | `['img', ['file.jpg', 'Caption', 'Alt text', ['Credit', 'https://link']]]` (credit optional) |
| upright photo | add `'tall'` as a fifth item to `img`, so it sits at its own shape with no bars |
| video | `['video', { file: 'name', caption: 'Caption', alt: 'What happens in it', credit: ['Who', 'https://link'], captions: true }]`. Put `name.mp4` (H.264) and a `name.jpg` still in `public/video/`, plus `name.vtt` for captions |
| social posts | `['social', { via: ['Where you found them', 'https://link'], caption: 'Optional', posts: [{ on: 'x', name: 'Optional', handle: '@who', text: 'Exactly what they wrote', date: 'Optional', likes: 'Optional', link: 'Optional', avatar: 'optional-photo.jpg' }] }]`. `on` can be x, tiktok, instagram, threads, reddit, youtube or linkedin. X posts and Instagram posts (with `media: 'photo.jpg'`, the picture in the post) are drawn like the apps draw them. Always give each post its real profile picture with `avatar: 'avatar-<handle>.jpg'` (saved in public/photos). Extra fields: `verified: true` (blue tick, only if the account really has one), `reposts`, `views`. Only real posts, word for word, always with the source; only add numbers you actually saw. The caption is optional context, no need to say the post is recreated |

Links inside an article are written from `/writing/<slug>/`, so another article is `../the-slug/`, an idea is `../../thinking/dormant-demand/`, and the home page is `../../`.
