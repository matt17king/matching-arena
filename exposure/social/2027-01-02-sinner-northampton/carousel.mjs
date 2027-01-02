// Article: /writing/jannik-sinner-northampton-town-video/   Slide 2 is the club's own clip, cropped to 4:5
const credit = 'Photo: Northampton Town';
export default {
  ground: '#3d0a17', pop: '#f0a04b',
  beam: { photo: '../../social/2027-01-02-sinner-northampton/cover-base.jpg', column: [1090, 300, 1500], sat: 1.35, path: [[700, 170], [700, 170], [700, 170], [700, 170], [700, 170], [700, 170], [700, 170], [600, 370]] },
  slides: [
    { type: 'light', at: 'top', photo: '../../social/2027-01-02-sinner-northampton/cover-base.jpg', cut: 'cut-sinner.png', box: [0, -225, .9375], beamFrom: { x: 600, at: [610, 330] }, veil: [[0, 620, '61 10 23', .96, 0]], size: 104, title: 'Jannik Sinner has a message *for Northampton Town.*', credit: 'Video still: Northampton Town' },
    { type: 'video', src: 'sinner-northampton-town.mp4', crop: [0, 250, 576, 720], still: 7.5, credit: 'Video: Northampton Town', subs: [
      [1.3, 3.95, 'Ciao a tutti in Northampton Town,'], [4.7, 6.1, 'thank you for the support.'], [6.15, 9.4, 'I wish you a very, very good and Happy New Year'], [9.45, 11.8, 'and I hope to see you very soon again.'], [12.1, 12.9, 'Ciao, ciao.']] },
    { type: 'words', at: 'top', size: 122, title: 'He won Wimbledon. They’re in *League Two.*', text: 'Northampton finished bottom of the league above last season. So how do they know him?' },
    { type: 'card', low: true, height: 600, photo: 'pato-northampton-town-badge.jpg', pos: '50% 5%', size: 96, title: 'Everyone’s guess? *Alexandre Pato.*', text: 'The ex-AC Milan striker is one of the club’s new investors. Sinner is a huge Milan fan.', credit },
    { type: 'words', at: 'top', ground: '#f0a04b', ink: '#3d0a17', size: 168, title: 'Nobody has *confirmed it.*', text: 'But Pato shared the video four minutes after it was posted.' },
    { type: 'card', low: true, height: 572, photo: 'northampton-town-investors-sixfields.jpg', img: 'transform:scale(1.75);transform-origin:44% 24%', size: 84, title: '“I chose Northampton because *I liked the badge.*”', text: 'Pato to ESPN, on playing as them on PlayStation.', credit },
    { type: 'steal', size: 250, steps: [
      ['Ask who your people know', ''],
      ['Keep it rough', ''],
      ['Say the funny bit first', ''],
    ] },
    { type: 'words', at: 'top', size: 124, title: 'Your club’s best post could be *one favour away.*', sign: true },
  ],
};
