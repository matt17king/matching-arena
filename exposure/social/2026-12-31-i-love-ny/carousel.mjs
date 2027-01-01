// Article: /writing/i-love-ny-logo-milton-glaser-taxi/
const cabs = 'Photo: Dan McCoy, US National Archives, 1973 (cropped)';
export default {
  ground: '#150d0e', pop: '#f4bd1c',
  beam: { photo: 'new-york-taxis-1973.jpg', column: [1375, 530, 900], path: [[724, 296], [690, 190], [730, 200], [1000, 200], [1020, 210], [530, 185], [440, 230], [-60, 620]] },
  slides: [
    { type: 'light', at: 'top', size: 106, tile: ['logo.png', 360], photo: 'new-york-taxis-1973.jpg', cut: 'cut-cab.png', box: [-22, 300, .8], trail: [{ dir: 'l', at: 420, jit: 120, src: 392, sj: 40, from: 654, to: 762, sat: 1.7 }, { dir: 'l', at: 560, jit: 200, src: 590, sj: 90, from: 762, to: 952, sat: 1.7 }], veil: [[330, 620, '21 13 14', .95, 0]], floor: '21 13 14', title: 'This was New York’s *second choice.*', credit: cabs },
    { type: 'card', low: true, photo: 'i-love-new-york-first-logo-mock-up.jpg', height: 552, size: 92, title: 'They’d approved *this one.*', text: 'That was 1976. (This is my mock-up, drawn from written descriptions of it.)' },
    { type: 'card', low: true, photo: 'i-love-ny-taxi-sketch-1976.jpg', height: 552, size: 92, pos: '50% 30%', title: '*“That’s not good enough.”*', text: 'Milton Glaser, in a cab the next day. He drew this in red crayon and took it back to the client.', credit: 'Sketch: Milton Glaser, 1976. Museum of Modern Art' },
    { type: 'side', photo: 'milton-glaser-2016.jpg', width: 560, height: 1000, img: 'object-position:46% 50%', title: 'His client said: *“You’re right. That’s better.”*', size: 80, text: 'Bill Doyle went back and got it swapped. (That’s Glaser in the picture.)', credit: 'Photo: Cooper Hewitt, CC BY 3.0 (cropped)' },
    { type: 'card', photo: 'new-york-subway-1973.jpg', height: 540, size: 104, title: 'This was *the product.*', text: '300,000 factory jobs gone in six years. Visitors were handed a leaflet called “Welcome to Fear City”.', credit: 'Photo: Erik Calonius, US National Archives, 1973' },
    { type: 'words', at: 'top', ground: '#9c2f22', size: 116, title: 'Glaser thought it would last *two weeks.*', text: 'He said he got $2,000 to cover costs. By 2011 it was reportedly selling $30 million of merchandise a year.' },
    { type: 'steal', steps: [
      ['Leave a gap to finish', 'Take a word out. What people complete, they remember.'],
      ['Write it in their voice', 'Nobody wears a line that starts with “we”.'],
      ['Allow one late swap', 'One new idea, once, if it wins at a glance.'],
    ] },
    { type: 'words', size: 132, title: 'A city can’t wear its own T‑shirt. *You can.*', sign: true },
  ],
};
