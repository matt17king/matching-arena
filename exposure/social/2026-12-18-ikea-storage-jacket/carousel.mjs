// Article: /writing/ikea-storage-jacket/
const credit = 'Photo: IKEA Alsulaiman / Droga5 London';
export default {
  ground: '#06183a', pop: '#ffd21f',
  // [top, height] of the light where each slide meets the next
  beam: { photo: 'ikea-storage-jacket-campaign.jpg', column: [852, 250, 800], path: [[215, 300], [240, 260], [560, 330], [760, 500], [500, 210], [330, 190], [330, 190], [-20, 640]] },
  slides: [
    { type: 'light', photo: 'ikea-storage-jacket-campaign.jpg', cut: 'cut-coat.png', box: [-470, -20, 1.1], veil: [[860, 990, '203 206 208', 0, .85]], beamFrom: { x: 520, at: [170, 680] }, ink: '#06183a', title: 'IKEA made a coat you can *hang your clothes* in.', credit },
    { type: 'facts', title: 'The *short* version', rows: [
      ['What', 'One giant puffer with a wardrobe sewn into the lining.'],
      ['Where', 'IKEA in Saudi Arabia and Bahrain.'],
      ['Why', 'To get people in their twenties to care about storage boxes.'],
    ] },
    { type: 'card', photo: 'ikea-storage-jacket-inside.jpg', height: 571, low: true, size: 96, title: 'Every pocket is a *real product.*', text: 'The lining copies four things IKEA already sells: SKUBB, PAX, TJUGO and SPANTAD.', credit },
    { type: 'words', at: 'top', size: 98, title: 'Nobody shares a picture of a storage box. Plenty of people will share *a coat with a wardrobe in it.*' },
    { type: 'side', photo: 'ikea-storage-jacket-details.jpg', width: 640, height: 1094, img: 'width:2048px;height:1152px;object-fit:fill;margin:-28px 0 0 -26px', title: 'The zip pull is an *Allen key.*', size: 84, text: 'Cover the logo and you’d still know who made it.', credit },
    { type: 'words', ground: '#ffd21f', ink: '#06183a', size: 116, title: 'There’s one coat, and *you can’t buy it.*', text: 'I’d sell a plain blue puffer with the Allen key zip. The first thing anyone says when they see this is “I want one.”' },
    { type: 'steal', steps: [
      ['Go to their world', 'Young shoppers were already in fashion. IKEA brought the wardrobes there.'],
      ['Play it completely straight', 'A real designer, a real shoot. The joke lands better.'],
      ['Make every detail yours', 'Bag-handle straps. An Allen key. It could only be IKEA.'],
    ] },
    { type: 'words', size: 104, title: 'If your product is boring, *don’t shout about it.* Find the thing your audience already loves.', sign: true },
  ],
};
