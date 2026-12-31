// Article: /writing/barcelona-own-brand-shirts-africa/
const credit = 'Photo: Memorabilia1899, via Footy Headlines';
export default {
  ground: '#0c2440', pop: '#e8b93b',
  beam: { photo: 'barcelona-own-brand-shirt-unreleased.jpg', column: [800, 330, 540], sat: 1.4, path: [[360, 140], [340, 140], [690, 170], [440, 170], [430, 190], [-40, 640]] },
  slides: [
    { type: 'light', at: 'top', size: 112, ink: '#0c2440', photo: 'barcelona-own-brand-shirt-unreleased.jpg', fill: '#ffffff', flat: true, box: [-20, 590, .72], trail: { dir: 'd', at: 1080, jit: 60, src: 1040, sj: 20, sat: 1.4 }, creditInk: '#fff', title: 'Barcelona made 140,000 shirts *nobody was meant to see.*', credit },
    { type: 'facts', title: 'The *short* version', rows: [
      ['What', '140,000 shirts, no Nike tick'],
      ['Why', 'A back-up, in case they left Nike in 2024'],
      ['Now', 'Reported to be heading to Africa for under €20'],
    ] },
    { type: 'card', low: true, photo: 'barcelona-own-brand-shirt-unreleased.jpg', height: 572, img: 'transform:scale(1.7);transform-origin:50% 50%', size: 96, title: 'Two years *in a warehouse.*', text: 'Barcelona stayed with Nike, so these went into storage. Then a collector showed one online.', credit },
    { type: 'words', at: 'top', ground: '#e8b93b', ink: '#0c2440', size: 116, title: 'They’ll lose money *whatever happens.*', text: 'Sell the lot and that’s €2.8m. Reports say they cost at least €3m.' },
    { type: 'steal', steps: [
      ['Read the fakes', 'They show you where your fans are, and what they can pay.'],
      ['Price it for the place', 'A €110 shirt is a big chunk of a month’s pay in some countries.'],
      ['Learn from the loss', 'Find out who buys, where, and how fast.'],
    ] },
    { type: 'words', size: 116, title: 'A fake shirt is a fan telling you they want to buy from you, *and can’t.*', sign: true },
  ],
};
