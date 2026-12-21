// v2 preview: the article list for the redesigned pages, from the same posts/ folder the live site uses.
import { writeFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const posts = (await Promise.all(readdirSync(`${root}posts`).filter(f => /^\d{4}-\d\d-\d\d-.+\.js$/.test(f)).sort().reverse().map(async f => (await import(`${root}posts/${f}`)).default)))
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(p => ({ slug: p.slug, date: p.date, topic: p.topic, h: p.h1.replace(/<[^>]+>/g, ''), dek: p.dek, img: p.photo[0], alt: p.photo[3] }));
writeFileSync(`${root}src/v2/posts.json`, JSON.stringify(posts));
console.log(`v2: ${posts.length} articles`);
