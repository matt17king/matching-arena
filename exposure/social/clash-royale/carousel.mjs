// Article: /writing/clash-royale-sir-loyalty-title/
export default {
  ground: '#10245c', pop: '#f2b52e',
  beam: { photo: 'clash-royale-sir-badge.jpg', column: [640, 0, 640], sat: 1.4, path: [[690, 170], [740, 180], [400, 140], [385, 140], [430, 190], [-40, 640]] },
  slides: [
    { type: 'cover', size: 108, photo: 'clash-royale-sir-badge.jpg', photoHeight: 880, x: .5, sat: 1.4, title: 'Five people have played this game *every day for ten years.*', credit: 'Picture: Supercell / Clash Royale' },
    { type: 'card', low: true, photo: 'clash-royale-sir-king-sword.jpg', height: 572, size: 100, title: 'So the King *knighted them.*', text: 'By name, in a film. Their Clash Royale accounts now say “Sir” for good.', credit: 'Picture: Supercell / L&C' },
    { type: 'words', at: 'top', ground: '#f2b52e', ink: '#10245c', size: 190, title: 'You can’t *buy it.*' },
    { type: 'facts', title: 'What *they got*', rows: [
      ['In the game', '“Sir”, a badge and some secret perks'],
      ['On the wall', 'A real plaque'],
      ['From the King', 'A personal message each'],
    ] },
    { type: 'steal', steps: [
      ['Count turning up', 'They ignored spending and skill, and counted days.'],
      ['Make it unbuyable', 'If it’s in the shop, it isn’t an honour.'],
      ['Keep the number tiny', 'Five people is a story. Two million isn’t.'],
    ] },
    { type: 'words', size: 132, title: 'Somebody has never missed a day with you. *Do you know who?*', sign: true },
  ],
};
