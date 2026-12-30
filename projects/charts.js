// Chart helpers shared by the project and research pages.
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
export const svg = (tag, attrs = {}, ...kids) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kids);
  return n;
};
export const usd = (v, d = 2) => `$${v.toFixed(d)}`;

// One tooltip per chart. Escape hides it.
export function tooltip(box) {
  const tip = el('div', { className: 'tip', hidden: true });
  box.append(tip);
  addEventListener('keydown', e => { if (e.key === 'Escape') tip.hidden = true; });
  return {
    show(x, y, ...content) {
      tip.replaceChildren(...content);
      tip.hidden = false;
      tip.style.left = `${Math.max(0, Math.min(box.clientWidth - tip.offsetWidth, x - tip.offsetWidth / 2))}px`;
      tip.style.top = `${y}px`;
    },
    hide() { tip.hidden = true; },
  };
}

// draw(width) returns the new <svg>; it runs again whenever the box changes width.
export function chart(root, draw) {
  root.hidden = false;
  const plot = root.querySelector('.plot');
  const tip = tooltip(plot);
  const redraw = () => {
    if (!plot.clientWidth) return;
    tip.hide();
    plot.querySelector('svg')?.remove();
    plot.prepend(draw(plot.clientWidth, tip));
  };
  redraw();   // now, so the page has its full height before the browser restores a scroll position
  new ResizeObserver(() => requestAnimationFrame(redraw)).observe(plot);
}
export function frame(W, H, m, label, y, ticks, write = String) {
  const out = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': label });
  for (const v of ticks) out.append(svg('line', { class: 'grid', x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }),
    svg('text', { x: m.l - 10, y: y(v) + 5, 'text-anchor': 'end' }, write(v)));
  return out;
}

// Everything the pointer tips say, as a table for keyboards and screen readers. Built when first opened.
export function everyRow(after, summary, head, rows) {
  const box = el('details', { className: 'numbers every' }, el('summary', { textContent: summary }));
  box.addEventListener('toggle', () => {
    if (box.querySelector('table')) return;
    const th = (text, scope) => el('th', { textContent: text, scope });
    const scroll = el('div', { className: 'scroll', tabIndex: 0 },
      el('table', {}, el('thead', {}, el('tr', {}, ...head.map(h => th(h, 'col')))),
        el('tbody', {}, ...rows().map(([name, ...cells]) => el('tr', {}, th(name, 'row'), ...cells.map(c => el('td', { textContent: c })))))));
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', summary);
    box.append(scroll);
  });
  after.after(box);
}

// The charts now carry these numbers. The tables stay one click away.
for (const d of document.querySelectorAll('details.numbers')) d.open = false;
