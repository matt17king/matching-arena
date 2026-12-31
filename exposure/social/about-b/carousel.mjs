export default {
  ground: '#090303', pop: '#ffffff',
  beam: { photo: '../../social/about-b/colours.png', column: [10, 0, 1500], sat: 1.15, path: [[720, 420], [800, 430], [690, 430], [560, 640]] },
  slides: [
    { type: 'light', size: 148, photo: 'about-portrait.webp', cut: '../../public/photos/about-portrait.webp', fill: '#090303', bare: true, box: [-246, -30, .83], beamFrom: { at: [60, 900], x: 0 }, floor: '9 3 3', veil: [[620, 1350, '9 3 3', 0, .5]], title: 'My brain, *basically.*', credit: 'Every colour here is from one of my posts' },
    { type: 'words', at: 'top', size: 150, title: 'Football shirts. Good adverts. *The odd cheesecake.*' },
    { type: 'words', at: 'top', size: 150, title: 'If everyone’s talking about it, *I want to know why.*' },
    { type: 'words', at: 'top', size: 190, cta: '@by.mattking', title: 'Hi, *I’m Matt.*', sign: true },
  ],
};
