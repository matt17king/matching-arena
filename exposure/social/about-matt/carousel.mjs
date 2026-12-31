export default {
  ground: '#e20b21', pop: '#ffffff',
  beam: { photo: 'about-portrait.webp', column: [1420, 120, 1500], sat: 1, path: [[715, 170], [715, 170], [260, 200], [330, 220], [330, 220], [260, 220], [-60, 700]] },
  slides: [
    { type: 'light', size: 116, photo: 'about-portrait.webp', fill: '#e20b21', box: [-246, -30, .83], cut: '../../public/photos/about-portrait.webp', trail: { dir: 'l', at: 560, jit: 150, src: 640, sj: 260, from: 150, to: 780, sat: 1 }, veil: [[760, 1350, '9 3 3', 0, .8]], floor: '9 3 3', title: 'My old job was getting clothes *onto footballers.*', credit: '@by.mattking' },
    { type: 'photo', at: 'bottom', photo: 'yamal-couture.jpg', pos: '50% 0%', size: 132, title: '*Lamine Yamal,* for one.', text: 'That’s him on the right, in The Couture Club.' },
    { type: 'photo', photo: 'man-city-couture.jpg', pos: '50% 100%', size: 112, title: 'I’ve delivered to *Man City’s training ground.*' },
    { type: 'words', size: 150, title: 'It wasn’t selling. *Then they wore it, and it sold out.*' },
    { type: 'photo', photo: 'super-bowl.jpg', pos: '50% 88%', size: 120, title: 'Now I work in football. *Not this kind.*' },
    { type: 'grid', size: 120, top: 330, title: 'The rest of the time, *I’m here.*', photos: [['f1-miami.jpg', '50% 45%'], ['paris-marathon.jpg', '50% 60%'], ['radio.jpg', '50% 35%'], ['goodwood.jpg', '50% 45%']] },
    { type: 'words', size: 124, cta: '@by.mattking', title: 'I post about why things sell out. *Hi, I’m Matt.*', sign: true },
  ],
};
