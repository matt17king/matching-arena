// Article: /writing/cheesecake-factory-spaceboycole-fan-merch/
const credit = 'Photo: The Cheesecake Factory / Beyond Studios';
export default {
  ground: '#123f58', pop: '#f2b544',
  beam: { photo: 'cheesecake-factory-spaceboycole-patch-hoodie.jpg', column: [862, 880, 1130], sat: 1.35, path: [[840, 190], [1040, 200], [710, 170], [660, 180], [400, 190], [420, 190], [-40, 640]] },
  slides: [
    { type: 'light', at: 'top', size: 100, photo: 'cheesecake-factory-spaceboycole-patch-hoodie.jpg', cut: 'cut-walk.png', box: [0, 20, .7715], trail: { dir: 'l', at: 640, jit: 60, src: 700, sj: 60, from: 705, to: 920, sat: 1.4 }, floor: '58 26 12', title: 'A designer\nmade this\nmerch up.\n*Then it\nwas real.*', credit },
    { type: 'side', photo: 'cheesecake-factory-spaceboycole-mural-tee.jpg', width: 540, height: 920, size: 92, title: 'Nobody *asked him to.*', text: 'In June, designer Cole Poska posted a clothing range he’d invented for The Cheesecake Factory.', credit },
    { type: 'words', at: 'top', ground: '#a3121c', size: 124, title: 'Five months later, *it was on sale.*', text: 'Seven real pieces. His studio says they were gone in six minutes.' },
    { type: 'card', low: true, photo: 'cheesecake-factory-spaceboycole-bread-tee.jpg', height: 620, pos: '50% 10%', size: 96, title: 'The hat is *the free bread.*', text: 'Brown, dotted with oats, like the loaf they put on every table. Regulars get it straight away.', credit },
    { type: 'photo', at: 'bottom', photo: 'cheesecake-factory-spaceboycole-campaign.jpg', pos: '73% 50%', size: 100, title: 'And his name is *on the shop.*', text: '“The Cheesecake Factory by SpaceboyCole.” So his fans were helping him win.', credit },
    { type: 'steal', steps: [
      ['Let the idea prove itself', 'If a fan’s design gets more love than yours, that’s your research done.'],
      ['Name the creator', 'It costs nothing, and their audience comes too.'],
      ['Make the in-joke', 'Anyone can print a logo. Only regulars get the bread.'],
    ] },
    { type: 'words', size: 124, title: 'Somebody out there is already designing for you. *Go and find them.*', sign: true },
  ],
};
