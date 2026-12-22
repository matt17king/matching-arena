// Turns what's on screen into something you can keep.
const F = (w, px) => `${w} ${px}px "Mona Sans Variable", "Mona Sans", sans-serif`;
function wrap(c, str, w) { const L = ['']; for (const x of str.split(' ')) { const t = L[L.length - 1] ? L[L.length - 1] + ' ' + x : x; if (c.measureText(t).width > w && L[L.length - 1]) L.push(x); else L[L.length - 1] = t; } return L; }
export function poster(src, { crop = [0, 0, 1, 1], bg, fg, title, lines = [], foot, w = 1440, h = 1800, art = .5 }) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), m = 90; cv.width = w; cv.height = h; c.fillStyle = bg; c.fillRect(0, 0, w, h);
  const [x0, y0, x1, y1] = crop, sw = (x1 - x0) * src.width, sh = (y1 - y0) * src.height, ah = h * art, k = Math.max(w / sw, ah / sh), dw = w / k, dh = ah / k;
  c.drawImage(src, x0 * src.width + (sw - dw) / 2, y0 * src.height + (sh - dh) / 2, dw, dh, 0, 0, w, ah);
  c.fillStyle = fg; c.textBaseline = 'alphabetic'; const max = h - m - 60; let px = 132, L; do { px -= 4; c.font = F(800, px); try { c.fontStretch = 'expanded'; c.letterSpacing = `${-px * .035}px`; } catch {} L = wrap(c, title, w - m * 2); } while (L.length > 3 && px > 60);
  let y = ah + px * 1.05; for (const l of L) { c.fillText(l, m, y); y += px * .98; } try { c.fontStretch = 'normal'; c.letterSpacing = '0px'; } catch {}
  for (const [str, size, weight, gap] of lines) { c.font = F(weight, size); y += gap; for (const l of wrap(c, str, w - m * 2)) { if (y > max) break; c.fillText(l, m, y); y += size * 1.34; } }
  c.font = F(650, 32); c.fillText(foot, m, h - m); c.fillStyle = '#FF5426'; c.beginPath(); c.arc(w - m - 14, h - m - 40, 13, 0, 7); c.fill(); c.beginPath(); c.arc(w - m - 14, h - m + 4, 25, Math.PI, 0); c.fill();
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
