// Article: /writing/river-plate-world-highest-attendance/
export default {
  ground: '#2a0d14', pop: '#e9e4dd',
  beam: { photo: 'river-plate-monumental-full-aerial.jpg', column: [900, 0, 480], sat: 1.6, path: [[690, 170], [740, 180], [400, 140], [385, 140], [430, 190], [-40, 640]] },
  slides: [
    { type: 'cover', size: 116, photo: 'river-plate-monumental-full-aerial.jpg', photoHeight: 860, x: .55, sat: 1.6, title: 'Miss four games here and you *could lose your seat.*', credit: 'Photo: River Plate' },
    { type: 'card', low: true, photo: 'river-plate-monumental-empty.jpg', height: 572, size: 96, title: 'They’re worried about *one empty seat.*', text: 'And River Plate have the biggest average crowd in the world: 85,018.', credit: 'Photo: Wikimedia Commons, CC0. Figure: Transfermarkt, 2026' },
    { type: 'words', at: 'top', ground: '#e9e4dd', ink: '#8d1226', size: 132, title: 'Can’t make it? *Just say so.*', text: 'Hand your seat back in time and you’re fine.' },
    { type: 'facts', title: 'The *rules*', rows: [
      ['Three misses', 'Nobody minds'],
      ['After that', 'Turn up, or hand it back in time'],
      ['Break them', 'You lose your priority to renew'],
    ] },
    { type: 'steal', steps: [
      ['Count who came', 'Buying is one day in summer. Turning up is the real thing.'],
      ['Make it easy to give back', 'Set a clear deadline, and thank people for being honest.'],
      ['Let the keen ones in', 'Regulars without a season ticket move up the queue.'],
    ] },
    { type: 'words', size: 150, title: 'Sold out isn’t *the same as full.*', sign: true },
  ],
};
