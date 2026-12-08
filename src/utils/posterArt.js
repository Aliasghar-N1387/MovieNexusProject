// Generates cinematic placeholder art as inline SVG. Swap for real image URLs later.
const uri = (s) => `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;
const wrap = (t, n = 11) => {
  const lines = []; let cur = '';
  t.split(' ').forEach((w) => {
    if ((cur + ' ' + w).trim().length > n) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  });
  lines.push(cur);
  return lines.filter(Boolean);
};
const defs = (h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},55%,26%)"/><stop offset="1" stop-color="#07070a"/></linearGradient><radialGradient id="r" cx=".5" cy=".3" r=".65"><stop offset="0" stop-color="hsl(${h},85%,58%)" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`;
export const posterArt = (title, hue) => {
  const L = wrap(title.toUpperCase());
  const y = 330 - (L.length - 1) * 22;
  const text = L.map((l, i) => `<text x="200" y="${y + i * 44}" text-anchor="middle" font-family="Georgia,serif" font-size="36" fill="#f5efe0" letter-spacing="3">${l}</text>`).join('');
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">${defs(hue)}<rect width="400" height="600" fill="url(#g)"/><rect width="400" height="600" fill="url(#r)"/><circle cx="200" cy="170" r="64" fill="none" stroke="#e8b84b" stroke-opacity=".55"/><circle cx="200" cy="170" r="40" fill="hsl(${hue},80%,55%)" fill-opacity=".35"/>${text}<line x1="150" x2="250" y1="525" y2="525" stroke="#e8b84b" stroke-opacity=".7"/></svg>`);
};
export const backdropArt = (hue) =>
  uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${defs(hue)}<rect width="1600" height="900" fill="url(#g)"/><ellipse cx="1150" cy="330" rx="620" ry="420" fill="url(#r)"/><circle cx="1150" cy="300" r="170" fill="none" stroke="#e8b84b" stroke-opacity=".25" stroke-width="2"/><path d="M0 760 L260 600 L480 700 L760 520 L1040 690 L1320 560 L1600 700 V900 H0Z" fill="#07070a" fill-opacity=".6"/></svg>`);
