// Article: /writing/ishowspeed-balun/
const credit = 'Photo: Balun';
export default {
  ground: '#5a0415', pop: '#f3f8fc',
  beam: { photo: 'ishowspeed-balun-globe.jpg', column: [1500, 60, 760], sat: 1.3, path: [[690, 170], [730, 180], [660, 170], [480, 180], [400, 190], [440, 190], [-40, 640]] },
  slides: [
    { type: 'light', size: 136, photo: 'ishowspeed-balun-flip.jpg', cut: 'cut.png', box: [-420, -140, .8], trail: { dir: 'u', at: 420, jit: 120, src: 380, sj: 160, from: 330, to: 905, sat: 1.3 }, floor: '90 4 21', title: 'IShowSpeed doesn’t *need Nike.*', credit },
    { type: 'card', low: true, photo: 'ishowspeed-balun-globe.jpg', height: 572, pos: '62% 50%', size: 96, title: 'So he made *his own brand.*', text: 'It’s called Balun, a nod to the Ballon d’Or. He told Teen Vogue it took four years.', credit },
    { type: 'words', at: 'top', ground: '#f3f8fc', ink: '#5a0415', size: 150, title: '$59.99. *Everywhere.*', text: 'One price in every country. He’s streamed from around 94 of them, and lots of his fans can’t spend $150 on trainers.' },
    { type: 'card', low: true, photo: 'ishowspeed-balun-spd01.jpg', height: 560, pos: '50% 50%', size: 96, title: 'This is *the Speedy 01.*', text: 'A foam slip-on with no laces. If you’re thinking Crocs, so was everybody else.', credit },
    { type: 'words', size: 104, title: 'He wore it at the World Cup *and nobody knew.*', text: 'He performed in it at the closing ceremony in July, months before he showed it to anyone.' },
    { type: 'steal', steps: [
      ['Own it, don’t rent it', 'A shoe deal ends. A brand you own keeps going.'],
      ['Price it for your fans', 'One price tells every country the shoe’s for them.'],
      ['Show it before you sell it', 'By launch day, people had already seen it.'],
    ] },
    { type: 'words', size: 132, title: 'The biggest names don’t need *a big brand* any more.', sign: true },
  ],
};
