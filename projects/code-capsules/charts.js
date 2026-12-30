// Charts for Code-Capsules. Each one draws only where its container is on the page.
//   #menu     300 bugs, one square each, with a setting to pick
//   #overlap  the same 300 bugs, Balanced against Agentless
//   #turns    model against turn limit, first 150 bugs
//   #cost     cost per attempt, the three Claude Sonnet settings on all 300
// Every number here is also in a table on the project page.
import { el, svg, usd, tooltip, chart, frame, everyRow } from '../charts.js';
import { PROJECTS } from './bugs.js';

// Costs: Balanced and Agentless are claim C5 (benchmarks/swebench/h2h_canonical_score.py). Cost-min and
// Quality are logged cost over 300 attempts; 1 Cost-min and 5 Quality attempts have no logged cost.
const SETTINGS = [
  { id: 'cost-min', name: 'Cost-min', bit: 1, attempt: 0.177, each: 0.38,
    how: 'Claude Sonnet 4.6 with 10 turns, and it is told so.' },
  { id: 'balanced', name: 'Balanced', bit: 2, attempt: 0.445, each: 0.78,
    how: 'Claude Sonnet 4.6 with 10 turns. It then critiques its own attempt and gets up to 15 more.' },
  { id: 'quality', name: 'Quality', bit: 4, attempt: 0.512, each: 0.75,
    how: 'Claude Sonnet 4.6 with up to 100 turns.' },
  { id: 'quality-max', name: 'Quality-max', bit: 16, half: true,
    how: 'Claude Opus 4.7 with up to 20 turns. Shown for the first 150 bugs. The note below the settings table explains why costs are left out.' },
  { id: 'ceiling', name: 'Ceiling', bit: 32, half: true,
    how: 'Claude Opus 4.7 with up to 100 turns. Shown for the first 150 bugs. The note below the settings table explains why costs are left out.' },
  { id: 'agentless', name: 'Agentless', bit: 8, attempt: 0.456, each: 0.90,
    how: 'The published system it was compared with, also on Claude Sonnet 4.6.' },
];
const list = names => names.length ? names.join(', ') : 'none';
const TURNS = [10, 20, 40, 100];
const MODELS = [
  { name: 'Opus 4.7', color: 'var(--series-2)', fixed: [109, 128, 134, 138] },
  { name: 'Sonnet 4.6', color: 'var(--series-1)', fixed: [84, 93, 104, 111] },
  { name: 'Haiku 4.5', color: 'var(--series-3)', fixed: [17, 47, 87, 93] },
];

// --- One square per bug -------------------------------------------------------------------------------
function bugMap(box, columns) {   // columns: how many counts follow each row
  const rows = Object.entries(PROJECTS).map(([name, { first, bugs }]) => {
    const cells = bugs.map(([number, bits]) => Object.assign(el('i'), { bug: { name, number, bits, first } }));
    const counts = Array.from({ length: columns }, () => el('span', { className: 'n' }));
    const squares = el('span', { className: 'cells' }, ...cells);
    squares.setAttribute('aria-hidden', 'true');
    const row = el('li', {}, el('span', { className: 'p', textContent: name }),
      squares, ...counts);
    return { row, cells, counts, first, bugs };
  });
  const ul = el('ul', { className: 'bugmap' }, ...rows.map(r => r.row));
  ul.setAttribute('role', 'list');   // Safari drops list semantics when the bullets are hidden
  ul.style.setProperty('--counts', columns);
  box.append(ul);

  const tip = tooltip(box);
  let lit;
  const leave = () => { lit?.classList.remove('lit'); lit = undefined; tip.hide(); };
  const point = e => {
    const cell = e.target.closest?.('.cells i');
    if (cell === lit) return;
    leave();
    if (!cell) return;
    lit = cell;
    cell.classList.add('lit');
    const { name, number, bits, first } = cell.bug;
    const ran = SETTINGS.filter(s => first || !s.half);
    const c = cell.getBoundingClientRect(), b = box.getBoundingClientRect();
    tip.show(c.left - b.left + c.width / 2, c.bottom - b.top + 8,
      el('b', { textContent: `${name} ${number}` }),
      el('span', { textContent: `Fixed by: ${list(ran.filter(s => bits & s.bit).map(s => s.name))}` }),
      el('span', { textContent: `Not fixed by: ${list(ran.filter(s => !(bits & s.bit)).map(s => s.name))}` }));
  };
  ul.addEventListener('pointermove', point);
  ul.addEventListener('pointerdown', point);
  ul.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leave(); });
  document.addEventListener('pointerdown', e => { if (!ul.contains(e.target)) leave(); });
  return rows;
}

const menu = document.getElementById('menu');
if (menu) {
  const rows = bugMap(menu.querySelector('.map'), 1);
  const readout = menu.querySelector('.readout');
  const choose = s => {
    let total = 0;
    for (const { row, cells, counts: [n], first, bugs } of rows) {
      const ran = first || !s.half;
      const fixed = bugs.filter(([, bits]) => bits & s.bit).length;
      total += fixed;
      cells.forEach(c => { c.className = !ran ? 'unseen' : c.bug.bits & s.bit ? 'fixed' : ''; });
      n.replaceChildren(...(ran ? [String(fixed), el('small', { textContent: ` of ${bugs.length}` })] : [el('small', { textContent: 'not shown' })]));
      row.classList.toggle('dim', !ran);
    }
    const stat = (k, v) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }));
    readout.replaceChildren(
      el('dl', {}, stat(s.half ? 'fixed, of the first 150' : 'fixed, of 300', total),
        ...(s.half ? [] : [stat('per attempt', usd(s.attempt, 3)), stat('per fix', usd(s.each))])),
      el('p', {}, el('strong', { textContent: s.name }), `. ${s.how}`));
  };
  for (const s of SETTINGS) {
    const input = el('input', { type: 'radio', name: 'setting', value: s.id, id: `set-${s.id}`, checked: s.id === 'balanced' });
    input.addEventListener('change', () => choose(s));
    menu.querySelector('fieldset').append(el('label', {}, input, el('span', { textContent: s.name })));
  }
  choose(SETTINGS[1]);
  menu.hidden = false;
  // Coming back to the page, some browsers restore the last pick without saying so.
  addEventListener('pageshow', () => choose(SETTINGS.find(s => s.id === menu.querySelector('input:checked').value)));
  everyRow([...document.querySelectorAll('.opening ~ details')].at(-1), 'All 300 bugs as a table', ['Bug', 'Fixed by', 'Not fixed by'],
    () => rows.flatMap(({ first, bugs }, i) => bugs.map(([number, bits]) => {
      const ran = SETTINGS.filter(s => first || !s.half), names = yes => list(ran.filter(s => !!(bits & s.bit) === yes).map(s => s.name));
      return [`${Object.keys(PROJECTS)[i]} ${number}`, names(true), names(false)];
    })));
}

const overlap = document.getElementById('overlap');
if (overlap) {
  const [B, A] = [2, 8];
  for (const { cells, counts, bugs } of bugMap(overlap.querySelector('.map'), 2)) {
    cells.forEach(({ bug: { bits } }, i) => { cells[i].className = bits & B ? (bits & A ? 'both' : 'fixed') : bits & A ? 'theirs' : ''; });
    [[B, 'Balanced '], [A, 'Agentless ']].forEach(([bit, who], i) => counts[i].replaceChildren(
      el('span', { className: 'visually-hidden', textContent: who }), String(bugs.filter(([, bits]) => bits & bit).length)));
  }
  overlap.hidden = false;
}

// --- Line charts --------------------------------------------------------------------------------------
const turns = document.getElementById('turns');
if (turns) chart(turns, (W, tip) => {
  const H = 290, m = { l: 34, r: 112, t: 12, b: 28 };
  const x = v => m.l + 14 + Math.log10(v / 10) * (W - m.l - m.r - 14);
  const y = v => H - m.b - (v / 150) * (H - m.t - m.b);
  const out = frame(W, H, m, `Bugs fixed out of the first 150 as the turn limit goes from 10 to 100. ${MODELS.map(s => `${s.name} goes from ${s.fixed[0]} to ${s.fixed[3]}`).join('. ')}.`, y, [0, 50, 100, 150]);
  const cross = svg('line', { class: 'cross', y1: m.t, y2: H - m.b, visibility: 'hidden' });
  out.append(cross);
  for (const v of TURNS) out.append(svg('text', { x: x(v), y: H - 4, 'text-anchor': 'middle' }, String(v)));
  for (const s of MODELS) {
    out.append(svg('polyline', { class: 'path', points: s.fixed.map((f, i) => `${x(TURNS[i])},${y(f)}`).join(' '), stroke: s.color }));
    s.fixed.forEach((f, i) => out.append(svg('circle', { class: 'mark', cx: x(TURNS[i]), cy: y(f), r: 5, fill: s.color })));
    out.append(svg('text', { class: 'name', x: x(100) + 14, y: y(s.fixed[3]) + 5 }, svg('tspan', { class: 'val' }, String(s.fixed[3])), ` ${s.name}`));
    out.append(svg('text', { class: 'name val', x: x(10), y: y(s.fixed[0]) - 12, 'text-anchor': 'middle' }, String(s.fixed[0])));
  }
  const hit = svg('rect', { class: 'hit', x: m.l, y: 0, width: x(100) - m.l + 14, height: H });
  const point = e => {
    const px = e.clientX - out.getBoundingClientRect().left;
    const i = TURNS.reduce((best, v, k) => Math.abs(x(v) - px) < Math.abs(x(TURNS[best]) - px) ? k : best, 0);
    for (const k of ['x1', 'x2']) cross.setAttribute(k, x(TURNS[i]));
    cross.setAttribute('visibility', 'visible');
    tip.show(x(TURNS[i]), H - m.b + 6, el('b', { textContent: `${TURNS[i]} turns` }),
      ...MODELS.map(s => { const k = el('i'); k.style.background = s.color; return el('span', {}, k, `${s.name}: ${s.fixed[i]} of 150`); }));
  };
  hit.addEventListener('pointermove', point);
  hit.addEventListener('pointerdown', point);
  hit.addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); tip.hide(); });
  out.append(hit);
  return out;
});

const cost = document.getElementById('cost');
if (cost) chart(cost, (W, tip) => {
  const H = 290, m = { l: 34, r: 24, t: 12, b: 28 };
  const pts = SETTINGS.slice(0, 3).map((s, i) => ({ ...s, fixed: [139, 172, 204][i], at: [[0, -16, 'middle'], [14, 22, 'start'], [0, -16, 'middle']][i] }));
  const x = v => m.l + (v / 0.6) * (W - m.l - m.r);
  const y = v => H - m.b - (v / 250) * (H - m.t - m.b);
  const out = frame(W, H, m, `Bugs fixed out of 300 against cost per attempt. ${pts.map(s => `${s.name} fixed ${s.fixed} at ${usd(s.attempt, 3)}`).join('. ')}.`, y, [0, 100, 200]);
  for (const v of [0, 0.2, 0.4, 0.6]) out.append(svg('text', { x: x(v), y: H - 4, 'text-anchor': v ? 'middle' : 'start' }, usd(v)));
  out.append(svg('polyline', { class: 'path', points: pts.map(s => `${x(s.attempt)},${y(s.fixed)}`).join(' '), stroke: 'var(--series-1)' }));
  for (const s of pts) {
    const cx = x(s.attempt), cy = y(s.fixed), [dx, dy, anchor] = s.at;
    const hit = svg('circle', { class: 'hit', cx, cy, r: 20 });
    const show = () => tip.show(cx, cy + 14, el('b', { textContent: `${s.fixed} of 300 fixed` }), `${s.name}: ${usd(s.attempt, 3)} per attempt, ${usd(s.each)} per fix`);
    hit.addEventListener('pointerenter', show);
    hit.addEventListener('pointerdown', show);
    hit.addEventListener('pointerleave', tip.hide);
    out.append(svg('circle', { class: 'mark', cx, cy, r: 6, fill: 'var(--series-1)' }),
      svg('text', { class: 'name', x: cx + dx, y: cy + dy, 'text-anchor': anchor }, svg('tspan', { class: 'val' }, String(s.fixed)), ` ${s.name}`), hit);
  }
  return out;
});
