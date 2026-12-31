// Quick updates: one picture, one headline. Three separate posts, not a carousel.
export default {
  ground: '#090303', pop: '#ffffff',
  slides: [
    { type: 'light', at: 'top', photo: 'dodgers-murakami-superbloom.jpg', cut: 'dodg.png', box: [0, 340, 1], trail: { dir: 'u', at: 640, jit: 200, src: 660, sj: 170, sat: 1.6, from: 345, to: 745 }, veil: [[0, 600, '16 26 98', .7, 0]], floor: '16 26 98', title: 'Baseball is locked out. The Dodgers are *selling flowers.*', credit: 'Photo: Los Angeles Dodgers' },
    { type: 'light', photo: 'decathlon-restored-basketball.jpg', cut: 'ball.png', box: [-60, -110, .857], trail: { dir: 'd', at: -30, jit: 20, src: 470, sj: 300, sat: 1.6 }, veil: [[620, 1350, '12 18 96', 0, .9]], title: 'Looters broke it. Decathlon *mended it with gold.*', credit: 'Photo: Decathlon' },
    { type: 'light', at: 'top', photo: 'burnt-peanut-plush-face.jpg', cut: 'nut.png', fill: '#7f4a30', box: [-337, 330, 1.1333], trail: { dir: 'l', at: 560, jit: 260, src: 640, sj: 140, from: 450, sat: 1.6 }, veil: [[0, 560, '74 34 18', .9, 0]], floor: '74 34 18', title: 'America’s most-watched streamer is *a peanut.*', credit: 'Photo: TheBurntPeanut store' },
  ],
};
