// Article: /writing/atletico-nacional-own-brand-shirts/
export default {
  ground: '#0b2a1c', pop: '#8fe3a8',
  beam: { photo: 'atletico-nacional-nike-renewal-feb-2026.jpg', column: [700, 250, 760], sat: 1.5, path: [[690, 170], [740, 180], [500, 150], [440, 170], [430, 190], [-40, 640]] },
  slides: [
    { type: 'cover', photo: 'atletico-nacional-nike-renewal-feb-2026.jpg', x: .49, photoHeight: 900, title: 'Atlético Nacional are *leaving Nike* to make their own shirts.', credit: 'Photo: Atlético Nacional.' },
    { type: 'card', low: true, height: 572, photo: 'atanasio-girardot-2024.jpg', pos: '30% 50%', title: 'A home shirt costs *£92.*', size: 96, text: 'That’s nearly a quarter of a month’s pay on Colombia’s minimum wage.', credit: 'Photo: Oo. Denis .oO, CC BY 4.0, cropped' },
    { type: 'words', at: 'top', ground: '#8fe3a8', ink: '#0b2a1c', size: 116, title: 'Nike gets *78% of it.*', text: 'That’s what’s been reported. The club gets the other 22%.' },
    { type: 'card', low: true, height: 572, size: 96, photo: 'atletico-nacional-kit-sketches-teaser.jpg', pos: '50% 62%', title: 'Then a fan said “it’s *official*”.', text: 'Le Barrientos has drawn their own kits for years, and shared the club’s teaser with those words. No designer’s been named.', credit: 'Picture: Atlético Nacional, via Footy Headlines. Quote translated from Spanish.' },
    { type: 'steal', steps: [
      ['Name the thing that stops people', 'The president said it out loud. It’s the price.'],
      ['Find the fan already doing the job', 'Somebody’s designing your product for fun.'],
      ['Share the saving in public', 'Or it looks like you kept the money.'],
    ] },
    { type: 'words', size: 116, title: 'They already love the shirt. *Now let them afford it.*', sign: true },
  ],
};
