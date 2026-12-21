// v2 preview: the latest articles for the new home page, taken from posts/.
import { writeFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname, plain = s => s.replace(/&amp;/g, '&');
const all = (await Promise.all(readdirSync(`${root}posts`).filter(f => /^\d{4}-\d\d-\d\d-.+\.js$/.test(f)).sort().reverse().slice(0, 12).map(async f => (await import(`${root}posts/${f}`)).default))).sort((a, b) => b.date.localeCompare(a.date));
writeFileSync(`${root}src/v2/posts.json`, JSON.stringify(all.slice(0, 5).map(p => ({ slug: p.slug, date: p.date, topic: p.topic, h: plain(p.h1), dek: p.dek, img: p.photo[0], alt: p.photo[3], pos: p.photo[4] })), null, 1));
console.log('v2: home page posts written');
