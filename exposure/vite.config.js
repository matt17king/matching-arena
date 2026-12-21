import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const page = p => fileURLToPath(new URL(p, import.meta.url));
// every page tools/pages.mjs wrote (it lists them in tools/pages.json)
const reading = Object.fromEntries(JSON.parse(readFileSync(page('./tools/pages.json'), 'utf8')).map(f => [f.replace('/index.html', '').replace(/\//g, '-'), page('./' + f)]));

const ai = Object.fromEntries(JSON.parse(readFileSync(page('./tools/ai.json'), 'utf8')).map(f => [f.replace('/index.html', '').replace(/\//g, '-'), page('./' + f)]));

// Relative base so the build works from any host path (root domain, subpath, preview URL).
// The reading pages (thinking, work, plays, press) are written by tools/pages.mjs from src/content.js.
// The others: the story (index.html), the booking page (book/index.html) and the virtual world (world/index.html).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    rollupOptions: { input: { main: page('./index.html'), book: page('./book/index.html'), world: page('./world/index.html'),
      v2: page('./v2/index.html'), 'v2-work': page('./v2/work/index.html'), 'v2-writing': page('./v2/writing/index.html'),
      ...reading, ...ai } },
  },
});
