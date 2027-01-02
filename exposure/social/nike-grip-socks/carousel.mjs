// Article: /writing/nike-grip-socks-trusox/
const credit = 'Photo: Nike';
export default {
  ground: '#1d1d21', pop: '#d81f3a',
  beam: { photo: 'nike-vaporfast-grip-socks-sole.jpg', column: [160, 0, 700], sat: 1.25, path: [[690, 170], [730, 180], [660, 170], [480, 180], [400, 190], [440, 190], [-40, 640]] },
  slides: [
    { type: 'light', at: 'top', size: 116, ink: '#1d1d21', photo: 'nike-vaporfast-grip-socks-pair.jpg', cut: 'cut.png', fill: '#f4f4f4', box: [20, 300, .68], trail: { dir: 'r', at: 560, jit: 90, src: 560, sj: 90, from: 392, to: 960, sat: 1.3 }, title: 'Players *cut up* their Nike socks for years.', credit },
    { type: 'card', low: true, photo: 'nike-vaporfast-grip-socks-sole.jpg', height: 572, size: 96, title: 'They wanted *these little pads.*', text: 'They stop your foot sliding in your boot. A small company called Trusox had the idea in 2007.', credit },
    { type: 'words', at: 'top', ground: '#d81f3a', size: 128, title: 'So out came *the scissors.*', text: 'They cut the feet off their club socks and wore Trusox instead. Some were even fined for it.' },
    { type: 'card', low: true, photo: 'nike-vaporfast-grip-socks-on-foot.jpg', height: 560, pos: '50% 88%', size: 96, title: 'Now Nike’s *made its own.*', text: 'It’s £19.99, and Footy Headlines says it’s the first Nike sock with grip pads.', credit },
    { type: 'words', size: 104, title: 'Gareth Bale *washed his own.*', text: 'Trusox’s founder said wearing them was awkward for Bale because of his sponsor. So he took them home every night.' },
    { type: 'steal', steps: [
      ['Look for the bodge', 'Scissors, tape, hiding the logo. That’s your next product.'],
      ['Copy the real habit', 'It’s short because players wear it under something else.'],
      ['Don’t wait', 'The idea was nearly twenty years old.'],
    ] },
    { type: 'words', size: 116, title: 'If people are cutting up your product, *they’re telling you what to make.*', sign: true },
  ],
};
