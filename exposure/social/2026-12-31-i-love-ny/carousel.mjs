// Article: /writing/i-love-ny-logo-milton-glaser-taxi/
const cabs = 'Photo: Dan McCoy, US National Archives, 1973 (cropped)';
export default {
  ground: '#150d0e', pop: '#f4bd1c',
  beam: { photo: 'new-york-taxis-1973.jpg', column: [1375, 530, 900], path: [[808, 296], [1060, 180], [990, 230], [860, 300], [250, 260], [330, 200], [420, 230], [-60, 620]] },
  slides: [
    { type: 'light', at: 'top', size: 132, photo: 'new-york-taxis-1973.jpg', cut: 'cut-cab.png', box: [-22, 384, .8], trail: [{ dir: 'l', at: 420, jit: 120, src: 392, sj: 40, from: 738, to: 846, sat: 1.7 }, { dir: 'l', at: 560, jit: 200, src: 590, sj: 90, from: 846, to: 1036, sat: 1.7 }], veil: [[250, 660, '21 13 14', .96, 0]], floor: '21 13 14', title: 'The I LOVE NY logo was *the second choice.*', credit: cabs },
    { type: 'words', at: 'top', size: 120, title: 'New York State had already *said yes* to a different one.', text: 'It was 1976. Milton Glaser had designed it, and the client had signed it off.' },
    { type: 'card', photo: 'new-york-subway-1973.jpg', height: 540, size: 104, title: 'This was *the product.*', text: '300,000 factory jobs gone in six years. Visitors were handed a leaflet called “Welcome to Fear City”.', credit: 'Photo: Erik Calonius, US National Archives, 1973' },
    { type: 'words', at: 'top', size: 108, title: '“And the next day I was in a cab and I said, *‘That’s not good enough’*”', text: 'He scribbled a heart instead, then took it back to a client who’d already signed off the first one.' },
    { type: 'side', photo: 'milton-glaser-2016.jpg', width: 560, height: 1000, img: 'object-position:46% 50%', title: 'His client said: *“You’re right. That’s better.”*', size: 80, text: 'That’s Glaser in the picture. The client was Bill Doyle, who went back and got the approved logo swapped.', credit: 'Photo: Cooper Hewitt, CC BY 3.0 (cropped)' },
    { type: 'words', ground: '#9c2f22', size: 124, title: 'Glaser thought it would last *two weeks.*', text: 'He said he got $2,000 to cover costs. By 2011 it was reportedly selling $30 million of merchandise a year.' },
    { type: 'steal', steps: [
      ['Leave a gap to finish', 'Take a word out. What people complete, they remember.'],
      ['Write it in their voice', 'Nobody wears a line that starts with “we”.'],
      ['Allow one late swap', 'One new idea, once, if it wins at a glance.'],
    ] },
    { type: 'words', size: 132, title: 'A city can’t wear its own T‑shirt. *You can.*', sign: true },
  ],
};
