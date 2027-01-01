// Article: /writing/porsche-business-card-sequel/
const credit = 'Picture: Porsche / LOOP';
export default {
  ground: '#1c1a19', pop: '#d8c542',
  beam: { photo: 'porsche-decade-or-two-william-classroom.jpg', column: [1130, 60, 1000], sat: 1.7, path: [[690, 170], [740, 180], [400, 140], [385, 140], [430, 190], [-40, 640]] },
  slides: [
    { type: 'cover', size: 104, photo: 'porsche-decade-or-two-william-classroom.jpg', photoHeight: 900, x: .62, sat: 1.7, title: 'In 2004 a boy told Porsche, *“See you in about twenty years.”*', credit },
    { type: 'card', low: true, photo: 'porsche-decade-or-two-title.jpg', height: 572, size: 100, title: 'Now *he’s back.*', text: 'Fans never stopped asking what happened to him. So Porsche filmed his life, from 12 to 31.', credit: 'Picture: Porsche' },
    { type: 'words', at: 'top', ground: '#d8c542', ink: '#1c1a19', size: 132, title: 'It’s the *same actor.*', text: 'William Ullrich, 22 years older.' },
    { type: 'facts', title: 'The *lovely* bits', rows: [
      ['The film', 'Shot on 35mm, like the first one'],
      ['The voice', 'Some of it is from 2004'],
      ['The card', 'Ring the number and you get the salesman’s voicemail'],
    ] },
    { type: 'steal', steps: [
      ['Listen for the question', 'What do people still ask you about?'],
      ['Bring back the real person', 'The same face makes it a reunion.'],
      ['Hide something in it', 'The number on the card really works.'],
    ] },
    { type: 'words', size: 140, title: 'Which story did you *never finish?*', sign: true },
  ],
};
