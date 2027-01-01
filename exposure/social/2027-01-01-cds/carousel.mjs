// Article: /writing/gen-z-buying-cds-no-cd-player/
export default {
  ground: '#150833', pop: '#ff6a1f',
  beam: { photo: 'cd-rainbow-light-hand.jpg', column: [1000, 262, 1195], sat: 1.4, path: [[600, 200], [700, 170], [700, 170], [700, 170], [700, 170], [700, 170], [600, 370]] },
  slides: [
    { type: 'light', photo: '../../social/2027-01-01-cds/cover-base.jpg', cut: 'cut-cd.png', fill: '#150833', box: [-236, 62, .68], beamFrom: { x: 420, at: [300, 540] }, veil: [[790, 930, '21 8 51', 0, 1]], size: 104, title: 'Half of young CD buyers *don’t own a CD player.*', credit: 'Photo: Teresa / Unsplash' },
    { type: 'words', at: 'top', size: 150, title: 'And sales are *up 16%.*', text: 'America bought 16.3 million CDs in the first half of 2026, say Luminate. Vinyl only grew 2.4%.' },
    { type: 'card', low: true, height: 560, photo: 'bts-arirang-box-contents.jpg', size: 96, title: 'There’s a CD *in here somewhere.*', text: 'One version of the BTS album: a badge, a photobook, a poster, seven photocards. And a disc.', credit: 'Picture: BTS / BigHit Music' },
    { type: 'words', at: 'top', ground: '#ff6a1f', ink: '#150833', size: 116, title: '“Nobody’s buying a CD because they need to *listen to music.*”', text: 'Ian Moore, an analyst at Bernstein, to Reuters. Next line: “It’s merch.”' },
    { type: 'card', low: true, height: 560, photo: 'cd-in-hand-orange.jpg', pos: '30% 40%', size: 96, title: 'And it’s *half the price* of vinyl.', text: 'A record is about $30. A CD is the cheaper way to own a bit of someone you love.', credit: 'Photo: Arturo A / Pexels. Prices: Reuters' },
    { type: 'steal', size: 250, steps: [
      ['Give people something to hold', ''],
      ['Put the extras first', ''],
      ['Make it the affordable way in', ''],
    ] },
    { type: 'words', at: 'top', size: 112, title: 'Streaming gave everyone the music. *It gave nobody anything to hold.*', sign: true },
  ],
};
