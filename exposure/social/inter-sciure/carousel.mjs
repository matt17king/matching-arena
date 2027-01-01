// Article: /writing/inter-sciure-christmas-campaign/
const credit = 'Photo: Inter';
export default {
  ground: '#f1e4cf', pop: '#1d46c2', ink: '#0d1638', // a light one: ink is the colour of the words
  beam: { photo: 'inter-sciure-lautaro-curlers.jpg', column: [1160, 215, 800], sat: 1.35, path: [[650, 210], [700, 170], [700, 170], [700, 170], [700, 170], [700, 170], [600, 370]] },
  slides: [
    { type: 'light', photo: '../../social/inter-sciure/cover-base.jpg', cut: 'cut-lautaro.png', box: [-400, 0, .9], beamFrom: { x: 760, at: [455, 300] }, veil: [[770, 935, '241 228 207', 0, 1]], size: 108, title: 'Inter’s captain is *doing her curlers.*', credit: 'Photo: Inter, via Forbes' },
    { type: 'words', at: 'top', size: 190, title: 'She’s a *sciura.*', text: 'Say it “shoo-ra”. She’s Milan’s elegant older lady: pearls, perfect hair, an opinion on everything.' },
    { type: 'card', low: true, height: 572, photo: 'inter-sciure-baubles.jpg', pos: '50% 34%', size: 96, title: 'For Christmas, *she made the rules.*', text: 'Rule five: “Arrive late, leave first.” The players did as they were told.', credit },
    { type: 'words', at: 'top', ground: '#1d46c2', ink: '#f1e4cf', size: 108, title: '“We’re not the only club in Milan, so we’re on a mission to *be seen differently.*”', text: 'Luca Adornato, Inter’s director of brand and marketing, to Forbes.' },
    { type: 'card', low: true, height: 572, photo: 'inter-sciure-jumper-tea.jpg', pos: '50% 62%', size: 96, title: 'Then her wardrobe *went on sale.*', text: 'A check jumper for €44.99, and gold pins, because she’d never go out without a brooch.', credit },
    { type: 'steal', size: 250, steps: [
      ['Cast a proper local', ''],
      ['Give them the power', ''],
      ['Take the idea to the till', ''],
    ] },
    { type: 'words', at: 'top', size: 112, title: 'Your rival can use the same cathedral. *They can’t use the same lady.*', sign: true },
  ],
};
