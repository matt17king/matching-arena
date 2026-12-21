// An article: the touchline runs down the side as you read, with the ball at the point you have reached.
import { $, clamp } from './base.js'; import './pages.css';
const b = $('.body'), p = $('.prog'); let q = 0; const f = () => { q = 0; const r = b.getBoundingClientRect(); p.style.setProperty('--p', clamp((innerHeight * .5 - r.top) / r.height)); }; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(f); }, { passive: true }); f();
document.documentElement.dataset.flow = 'on';
