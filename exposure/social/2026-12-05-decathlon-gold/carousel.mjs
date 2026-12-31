// Article: /writing/decathlon-restored-collection/
const credit = 'Photo: Decathlon';
export default {
  ground: '#0a1470', pop: '#e8b63a',
  beam: { photo: 'decathlon-restored-basketball.jpg', column: [596, 520, 1000], sat: 1.4, path: [[715, 180], [780, 170], [1010, 210], [445, 160], [410, 180], [430, 190], [-40, 640]] },
  slides: [
    { type: 'light', at: 'top', size: 116, photo: 'decathlon-restored-basketball.jpg', cut: 'cut-ball.png', box: [-60, 210, .857], trail: { dir: 'd', at: 760, jit: 60, src: 790, sj: 300, sat: 1.6, from: 240, to: 860 }, veil: [[0, 480, '10 20 112', .55, 0]], floor: '10 20 112', title: 'Looters broke it. Decathlon *mended it with gold.*', credit },
    { type: 'card', low: true, photo: 'decathlon-restored-collection.jpg', height: 630, img: 'transform:scale(1.85);transform-origin:50% 86%', size: 92, title: 'Ten smashed products. *Ten works of art.*', text: 'All damaged when looters hit its shop in Milan on 18 October.', credit },
    { type: 'side', photo: 'decathlon-restored-artist.jpg', width: 540, height: 900, img: 'object-position:42% 50%', size: 84, title: 'They made the cracks *the best bit.*', text: 'Artist Anita Cerrato took the idea from kintsugi, Japan’s way of mending pots with gold.', credit },
    { type: 'words', at: 'top', ground: '#e8b63a', ink: '#0a1470', size: 128, title: 'You can’t play with *any of it.*', text: 'Each one comes with a note: it’s only art now.' },
    { type: 'facts', title: 'Then it *got better*', rows: [
      ['Who', 'Gorlese, a small club in Milan'],
      ['What', 'All ten pieces to auction, with Decathlon adding €50,000'],
      ['Why', 'To help build kids a warm gym'],
    ] },
    { type: 'steal', steps: [
      ['Start with your own people', 'Decathlon spoke to the shop staff before it made anything.'],
      ['Use the problem', 'The broken stock became the whole campaign.'],
      ['End it close to home', 'One club, one gym. Easier to believe than a big promise.'],
    ] },
    { type: 'words', size: 140, title: 'Don’t hide the damage. *Show the repair.*', sign: true },
  ],
};
