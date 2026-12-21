import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync } from 'node:fs';

const page = p => fileURLToPath(new URL(p, import.meta.url));
// every page tools/pages.mjs wrote (it lists them in tools/pages.json)
const reading = Object.fromEntries(JSON.parse(readFileSync(page('./tools/pages.json'), 'utf8')).map(f => [f.replace('/index.html', '').replace(/\//g, '-'), page('./' + f)]));

const ai = Object.fromEntries(JSON.parse(readFileSync(page('./tools/ai.json'), 'utf8')).map(f => [f.replace('/index.html', '').replace(/\//g, '-'), page('./' + f)]));

// the v2 preview: every page under v2/
const v2 = Object.fromEntries(readdirSync(page('./v2'), { recursive: true }).filter(f => f.endsWith('index.html')).map(f => ['v2-' + f.replace(/\/?index\.html$/, '').replace(/\//g, '-'), page('./v2/' + f)]));

// Relative base so the build works from any host path (root domain, subpath, preview URL).
// The reading pages (thinking, work, plays, press) are written by tools/pages.mjs from src/content.js.
// The others: the story (index.html), the booking page (book/index.html) and the virtual world (world/index.html).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    rollupOptions: { input: { main: page('./index.html'), book: page('./book/index.html'), world: page('./world/index.html'),
      ...v2,
      ...reading, ...ai } },
  },
});
