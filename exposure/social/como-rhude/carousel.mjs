// Article: /writing/como-rhude-collegiate-university-of-football/
const credit = 'Photo: Como 1907';
export default {
  ground: '#14203a', pop: '#d6a13a',
  beam: { photo: 'como-rhude-collegiate-rugby.jpg', column: [330, 330, 900], sat: 1.4, path: [[860, 170], [1040, 200], [710, 170], [660, 180], [400, 190], [420, 190], [-40, 640]] },
  slides: [
    { type: 'cover', size: 112, photo: 'como-rhude-collegiate-rugby.jpg', photoHeight: 900, x: .3, sat: 1.4, title: 'This university doesn’t exist. *You can buy the jumper.*', credit },
    { type: 'side', photo: 'como-rhude-collegiate-fabregas.jpg', width: 540, height: 920, img: 'object-position:38% 50%', size: 88, title: 'The coach is *the model.*', text: 'Cesc Fàbregas, in charge at Como. “This is my university,” he said.', credit },
    { type: 'words', at: 'top', ground: '#d6a13a', ink: '#14203a', size: 124, title: 'No football shirt. *Not one.*', text: 'Sixteen pieces with Rhude, the Los Angeles label. From a €95 T-shirt to a €360 jacket.' },
    { type: 'card', low: true, photo: 'como-rhude-collegiate-varsity.jpg', height: 620, pos: '50% 38%', size: 92, title: 'It works on people *who’ve never seen them play.*', text: 'Only 85,000 people live in Como.', credit },
    { type: 'card', low: true, height: 560, photo: 'como-rhude-collegiate-semm-cumasch.jpg', img: 'transform:scale(1.7);transform-origin:46% 78%', size: 96, title: '“Semm Cumasch.” *We are Como.*', text: 'The club’s motto in local dialect, hidden under the collar.', credit },
    { type: 'steal', steps: [
      ['Sell an idea, not a badge', 'A university is something people want to belong to.'],
      ['Borrow a shape people know', 'Nobody needs a varsity jacket explaining.'],
      ['Build a price ladder', 'Rare shirts make the name. A T-shirt lets you in.'],
    ] },
    { type: 'words', size: 120, title: 'Your shirt only sells to your fans. *What would everyone else wear?*', sign: true },
  ],
};
